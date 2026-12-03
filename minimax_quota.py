"""Read MiniMax quota through an already-configured official mmx CLI."""
from __future__ import annotations

import grp
import json
import os
import stat
import subprocess
import threading
import time
from pathlib import Path

from quota_runtime import publish

_PREFIXES = (Path("/opt/homebrew"), Path("/usr/local"))
_BIN_PATH = "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
_MAX_AGE = 900
_LOCK = threading.Lock()
_slot = None


def _identity(path):
    info = path.stat()
    return (info.st_dev, info.st_ino, info.st_mtime_ns, info.st_size, info)


def _settings(home):
    if os.environ.get("TOOTOO_MMX_QUOTA") == "off":
        return None, "off"
    # Only accept the official npm package in standard installation prefixes.
    # Never resolve arbitrary executables from a project or a shell's PATH.
    try:
        admin = grp.getgrnam("admin").gr_gid
    except KeyError:
        admin = None
    for prefix in _PREFIXES:
        try:
            target = (prefix / "bin/mmx").resolve(strict=True)
            expected = prefix / "lib/node_modules/mmx-cli/dist/mmx.mjs"
            if target != expected or not os.access(target, os.X_OK):
                continue
            for path in (target, *[p for p in target.parents if p == prefix or prefix in p.parents]):
                props = path.stat()
                if (props.st_uid not in (0, os.getuid()) or props.st_mode & 0o002
                        or (props.st_mode & 0o020 and props.st_gid != admin)):
                    break
            else:
                if not stat.S_ISREG(target.stat().st_mode):
                    continue
                home = Path(home).expanduser().resolve(strict=True)
                profile = os.environ.get("MMX_CONFIG_DIR")
                profile = Path(profile).expanduser() if profile else home / ".mmx"
                if not profile.is_absolute():
                    return None, "unconfigured"
                config = profile / "config.json"
                dev, ino, mtime, size, props = _identity(config)
                # Only filesystem metadata is used to invalidate the cache at
                # sign-out/account change. mmx owns its credentials and refresh.
                if not stat.S_ISREG(props.st_mode) or props.st_uid != os.getuid():
                    return None, "unconfigured"
                return (target, home, profile, dev, ino, mtime, size), ""
        except (OSError, RuntimeError):
            continue
    return None, "unconfigured"


def _number(x):
    return x if type(x) in (int, float) and -1e18 < x < 1e18 else None


def _parse(payload, now):
    if not isinstance(payload, dict):
        return None, "bad_response"
    meta = payload.get("base_resp")
    code = meta.get("status_code") if isinstance(meta, dict) else payload.get("code")
    if code not in (None, 0):
        return None, "auth" if code in (1004, 2049, 401, 403) else "bad_response"
    data = payload.get("data") if isinstance(payload.get("data"), dict) else payload
    rows = data.get("model_remains")
    if not isinstance(rows, list):
        return None, "no_quota"
    rows = [r for r in rows[:30] if isinstance(r, dict)]
    general = next((r for r in rows if str(r.get("model_name", "")).lower() == "general"), None)
    if general is not None:
        rows = [general]  # Do not double-count a shared account pool as model-specific quotas.
    buckets = {}
    for row in rows:
        model = row.get("model_name")
        group = model[:40] if isinstance(model, str) and model.lower() != "general" else ""
        if "video" in group.lower():  # This card is for coding, not video credits.
            continue
        for name, minutes, end in (("interval", 300, "end_time"), ("weekly", 10080, "weekly_end_time")):
            prefix = "current_" + name
            status = row.get(prefix + "_status")
            if status == 3 or (name == "weekly" and status == 0):
                continue  # Disabled or unlimited: neither is a real percentage.
            pct = _number(row.get(prefix + "_remaining_percent"))
            if pct is None:
                total = _number(row.get(prefix + "_total_count"))
                remaining = _number(row.get(prefix + "_usage_count"))  # MiniMax's field is remaining, not used.
                if total is not None and total > 0 and remaining is not None:
                    pct = 100 * remaining / total
            if pct is None and status == 2:
                pct = 0
            if pct is None or not 0 <= pct <= 100:
                continue
            reset = _number(row.get(end))
            if reset is not None and reset >= 1e11:
                reset /= 1000
            if reset is not None and reset > 0 and (reset <= now or reset >= 253402214400):
                continue
            key = f"mcode:{group}:{minutes}"
            buckets[key] = {"key": key, "model_group": group, "window_minutes": minutes,
                            "used_percent": round(100 - pct, 2), "resets_at": reset if reset and reset > 0 else None}
    if not buckets:
        return None, "no_quota"
    plan = data.get("plan") or data.get("plan_name") or data.get("plan_tier")
    if isinstance(plan, dict):
        plan = plan.get("name") or plan.get("tier")
    plan = plan.strip()[:48] if isinstance(plan, str) else ""
    return {"source": "mmx_cli", "buckets": list(buckets.values()), "plan": plan}, ""


def _run(config):
    binary, home, profile = config[:3]
    # No shell, login command, terminal, ambient keys, endpoint overrides or
    # Node injection variables. The official CLI manages its own account.
    return subprocess.run(
        [str(binary), "quota", "show", "--non-interactive", "--quiet",
         "--output", "json", "--timeout", "6"],
        stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
        cwd=str(home), env={"HOME": str(home), "MMX_CONFIG_DIR": str(profile),
                            "PATH": _BIN_PATH, "CI": "1"},
        timeout=45, check=False,
    )


def _collect(slot):
    try:
        result = _run(slot["config"])
        if result.returncode == 0 and len(result.stdout) <= 262144:
            quota, reason = _parse(json.loads(result.stdout), time.time())
        elif result.returncode == 3:
            quota, reason = None, "auth"
        else:
            quota, reason = None, "unavailable"
    except (OSError, ValueError, subprocess.TimeoutExpired):
        quota, reason = None, "unavailable"
    with _LOCK:
        if slot is not _slot:
            return
        now = time.time()
        if quota is not None:
            slot.update(quota=quota, fetched=now)
        elif reason in ("auth", "no_quota"):
            slot.update(quota=None, fetched=0)
        slot.update(busy=False, reason=reason, next=now + (180 if quota else 900 if reason == "auth" else 120))
    publish()


def fetch_minimax_quota(home=None, *, force=False):
    global _slot
    config, why = _settings(home if home is not None else Path.home())
    with _LOCK:
        if config is None:
            _slot = None
            return None, {"state": why}
        if _slot is None or _slot["config"] != config:
            # Do not display an old profile's quota after mmx rewrites state.
            if _slot is not None and _slot["busy"]:
                return None, {"state": "loading"}
            _slot = {"config": config, "quota": None, "busy": False, "fetched": 0, "next": 0, "reason": ""}
        slot = _slot
        now = time.time()
        if not slot["busy"] and (now >= slot["next"] or (force and now - slot.get("started", 0) >= 15)):
            slot.update(busy=True, started=now)
            threading.Thread(target=_collect, args=(slot,), name="minimax-quota", daemon=True).start()
        quota = slot["quota"]
        if quota and now - slot["fetched"] < _MAX_AGE:
            buckets = [b for b in quota["buckets"] if not b["resets_at"] or b["resets_at"] > now]
            if buckets:
                historical = bool(slot["reason"]) or now - slot["fetched"] >= 180
                return {**quota, "buckets": buckets, "historical": historical}, {
                    "state": "cached" if historical else "live", "reason": slot["reason"]}
        return None, {"state": "loading" if slot["busy"] else "unavailable", "reason": slot["reason"]}
