"""Opt-in MiniMax Token Plan quota. Never reads mcode's configuration."""
from __future__ import annotations

import http.client
import json
import os
import re
import stat
import threading
import time
from pathlib import Path

from quota_runtime import data_root, publish

HOSTS = {"global": "www.minimax.io", "cn": "api.minimaxi.com"}
LEGACY_HOSTS = {"global": "api.minimax.io", "cn": "api.minimaxi.com"}
KEY = re.compile(r"sk-cp-[A-Za-z0-9_-]{12,240}\Z")
MAX_AGE = 86400
_LOCK = threading.Lock()
_slot = None


def _settings(root):
    # The native prompt writes this file atomically with 0600, separately
    # from app settings, using the same isolated data directory as the backend.
    path = Path(root) / "minimax_token_plan.json"
    # An explicitly supplied TooToo variable is opt-in, unlike scraping an
    # ambient generic model-provider key or reading mcode's login state.
    explicit = os.environ.get("TOOTOO_MINIMAX_TOKEN_PLAN_KEY", "").strip()
    if explicit:
        region = os.environ.get("TOOTOO_MINIMAX_REGION", "global").strip().lower()
        if region not in HOSTS or not KEY.fullmatch(explicit):
            return None, "invalid_config"
        return (str(path), region, explicit), ""
    fd = None
    try:
        fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
        meta = os.fstat(fd)
        if (not stat.S_ISREG(meta.st_mode) or meta.st_uid != os.getuid()
                or meta.st_mode & 0o077 or meta.st_size > 2048):
            return None, "invalid_config"
        doc = json.loads(os.read(fd, 2049))
    except FileNotFoundError:
        return None, "not_configured"
    except (OSError, ValueError):
        return None, "invalid_config"
    finally:
        if fd is not None:
            os.close(fd)
    if not isinstance(doc, dict):
        return None, "invalid_config"
    region, key = doc.get("region"), doc.get("key")
    if not isinstance(region, str) or region not in HOSTS or not isinstance(key, str) or not KEY.fullmatch(key):
        return None, "invalid_config"
    return (str(path), region, key), ""


def _number(x):
    return x if type(x) in (int, float) and -1e18 < x < 1e18 else None


def _parse(payload, now):
    if not isinstance(payload, dict):
        return None, "bad_response"
    meta = payload.get("base_resp")
    code = meta.get("status_code") if isinstance(meta, dict) else payload.get("code")
    if code != 0:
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
            if row.get(prefix + "_status") == 3 or (name == "weekly" and row.get(prefix + "_status") == 0):
                continue  # Disabled or unlimited: neither is a real percentage.
            pct = _number(row.get(prefix + "_remaining_percent"))
            if pct is None:
                total = _number(row.get(prefix + "_total_count"))
                remaining = _number(row.get(prefix + "_usage_count"))  # MiniMax's field is remaining, not used.
                if total is not None and total > 0 and remaining is not None:
                    pct = 100 * remaining / total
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
    return {"source": "minimax_api", "buckets": list(buckets.values()), "plan": plan}, ""


def _request(host, path, key):
    # Fixed official destinations and no redirect following, even on 30x.
    conn = http.client.HTTPSConnection(host, timeout=5)
    try:
        conn.request("GET", path, headers={"Authorization": f"Bearer {key}",
                                           "Accept": "application/json", "User-Agent": "TooToo"})
        res = conn.getresponse()
        if res.status != 200:
            return res.status, None
        raw = res.read(262145)
        return res.status, json.loads(raw) if len(raw) <= 262144 else None
    finally:
        conn.close()


def _collect(slot):
    _, region, key = slot["config"]
    try:
        status, data = _request(HOSTS[region], "/v1/token_plan/remains", key)
        if status in (404, 410):
            status, data = _request(LEGACY_HOSTS[region], "/v1/api/openplatform/coding_plan/remains", key)
        if status == 200:
            quota, reason = _parse(data, time.time())
        else:
            quota, reason = None, "auth" if status in (401, 403) else "network"
    except (OSError, ValueError, http.client.HTTPException):
        quota, reason = None, "network"
    with _LOCK:
        if slot is not _slot:
            return
        now = time.time()
        if quota is not None:
            slot.update(quota=quota, fetched=now)
        elif reason in ("auth", "no_quota"):
            slot.update(quota=None, fetched=0)
        slot.update(busy=False, reason=reason, next=now + (180 if quota else 900 if reason == "auth" else 60))
    publish()


def fetch_minimax_quota(root=None, *, force=False):
    global _slot
    config, invalid = _settings(root if root is not None else data_root())
    with _LOCK:
        if config is None:
            _slot = None
            return None, {"state": invalid}
        if _slot is None or _slot["config"] != config:
            _slot = {"config": config, "quota": None, "busy": False, "fetched": 0, "next": 0, "reason": ""}
        slot = _slot
        now = time.time()
        if not slot["busy"] and (now >= slot["next"] or (force and now - slot.get("started", 0) >= 15)):
            slot.update(busy=True, started=now)
            threading.Thread(target=_collect, args=(slot,), name="minimax-quota", daemon=True).start()
        quota = slot["quota"]
        if quota and now - slot["fetched"] < MAX_AGE:
            buckets = [b for b in quota["buckets"] if not b["resets_at"] or b["resets_at"] > now]
            if buckets:
                historical = bool(slot["reason"]) or now - slot["fetched"] >= 180
                return {**quota, "buckets": buckets, "historical": historical}, {
                    "state": "cached" if historical else "live", "reason": slot["reason"]}
        return None, {"state": "loading" if slot["busy"] else "unavailable", "reason": slot["reason"]}
