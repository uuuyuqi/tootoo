"""Read account credit buckets from the signed-in Qoder CLI.

Current CLIs answer `qodercli --sdk` (daemon.initialize, then
daemon.get_usage_info). A legacy sdk-ts session is used only when that
daemon does not initialize. No prompts or tool requests are sent.
"""
from __future__ import annotations

import json
import os
import re
import selectors
import signal
import stat
import subprocess
import tempfile
import threading
import time
import uuid
from pathlib import Path

from quota_runtime import publish

_PREFIXES = (Path("/opt/homebrew"), Path("/usr/local"), Path("/usr"))
# Official installers keep versioned binaries such as qodercli-1.1.93.
_VERSIONED_NAME = re.compile(r"^(qodercli|qoder)-\d+(\.\d+)*$")
_MAX_FRAME = 256 * 1024
_TTL = 180
_LOCK = threading.Lock()
_slot = None


def _qodercli_version_key(name):
    match = _VERSIONED_NAME.fullmatch(name)
    if match is None or match.group(1) != "qodercli":
        return None
    return tuple(int(part) for part in name.split("-", 1)[1].split("."))


def _candidate_paths(home):
    for root in (home / ".local", home / ".qoder", *_PREFIXES):
        for name in ("qodercli", "qoder"):
            yield root / "bin" / name
    # Not under bin/. Installers still put an entrypoint on PATH here.
    yield home / ".qoder" / "entry" / "qoder"


def _version_dir_commands(cmd, home):
    """Yield qodercli-<version> files in ~/.qoder/bin/qodercli, highest version first."""
    try:
        version_dir = (home / ".qoder" / "bin" / "qodercli").resolve(strict=True)
    except OSError:
        return
    if cmd != version_dir:
        return
    found = []
    for child in version_dir.iterdir():
        key = _qodercli_version_key(child.name)
        if key is None:
            continue
        try:
            target = child.resolve(strict=True)
        except (OSError, RuntimeError):
            continue
        if _qodercli_version_key(target.name) is None or (home / ".qoder") not in target.parents:
            continue
        found.append((key, target.name, target))
    for _, _, target in sorted(found, reverse=True):
        yield target


def _resolved_commands(entry, home):
    cmd = entry.resolve(strict=True)
    if stat.S_ISDIR(cmd.stat().st_mode):
        yield from _version_dir_commands(cmd, home)
        return
    if cmd.name == "qoder-npm-dispatcher.cjs":
        cmd = cmd.with_name("qodercli.js").resolve(strict=True)
    yield cmd


def _name_allowed(cmd, home, roots):
    npm = any(cmd == root / "lib/node_modules/@qoder-ai/qodercli/bundle/qodercli.js" for root in roots)
    if npm:
        return True
    if not any(root in cmd.parents for root in roots):
        return False
    if cmd.name in ("qoder", "qodercli"):
        return True
    # Versioned names are the official ~/.qoder tree only, never an arbitrary PATH binary.
    return _VERSIONED_NAME.fullmatch(cmd.name) is not None and (home / ".qoder") in cmd.parents


def _accepted(cmd, home, roots):
    if not _name_allowed(cmd, home, roots) or not os.access(cmd, os.X_OK):
        return None
    info = cmd.stat()
    if not stat.S_ISREG(info.st_mode):
        return None
    r = max((p for p in roots if p in cmd.parents), key=lambda p: len(p.parts))
    # Launch only from installation roots, never PATH or the current project.
    if any((p.stat().st_uid not in (0, os.getuid()) or p.stat().st_mode & 0o002)
           for p in (cmd, *cmd.parents) if p == r or r in p.parents):
        return None
    # Stat only, never read the CLI's credentials. ~/.qoder/.auth/user is the
    # login file whose mtime changes on refresh. The JSON names are older markers.
    auth = []
    for marker_path in (home / ".qoder" / ".auth" / "user",
                        home / ".qoder" / "oauth_creds.json",
                        home / ".qoder" / "qoder_oauth_creds.json"):
        try:
            marker = marker_path.stat()
            auth.append((marker.st_ino, marker.st_mtime_ns))
        except OSError:
            auth.append(None)
    return cmd, home, info.st_dev, info.st_ino, info.st_mtime_ns, tuple(auth)


def _settings(home):
    if os.environ.get("TOOTOO_QODER_QUOTA") == "off":
        return None
    home = Path(home).resolve()
    roots = (*_PREFIXES, home / ".local", home / ".qoder")
    for entry in _candidate_paths(home):
        try:
            for cmd in _resolved_commands(entry, home):
                config = _accepted(cmd, home, roots)
                if config is not None:
                    return config
        except (OSError, RuntimeError, ValueError):
            continue
    return None


def _number(value):
    return value if type(value) in (int, float) and 0 <= value < 1e15 else None


def _parse(response):
    data = response.get("usage") if isinstance(response, dict) else None
    if not isinstance(data, dict):
        return None
    buckets = []
    for key, alt, label, total_key in (
            ("userQuota", None, "套餐", "total"),
            ("addOnQuota", "add_on_quota", "加购", "total"),
            ("orgResourcePackage", None, "组织", "cap")):
        bucket = data.get(key)
        if not isinstance(bucket, dict) and alt:
            bucket = data.get(alt)
        if not isinstance(bucket, dict) or bucket.get("available") is False:
            continue
        remaining = _number(bucket.get("remaining"))
        unit = bucket.get("unit")
        # Older or non-credit responses are not interchangeable with credits.
        if remaining is None or not isinstance(unit, str) or unit.strip().lower() not in ("credit", "credits"):
            continue
        total = _number(bucket.get(total_key))
        # An empty 0/0 bucket is not a balance to display.
        if remaining == 0 and total == 0:
            continue
        buckets.append({"key": key, "label": label, "remaining": remaining, "total": total})
    if not buckets:
        return None
    return {"source": "qoder_cli", "credit_buckets": buckets}


_DAEMON_INIT = {
    "subtype": "daemon.initialize",
    "daemon_protocol_version": 2,
    "sdk_version": "tootoo",
    "capabilities": ["multi_session_v2"],
    # Borrows the local qodercli login read-only. Required for get_usage_info.
    "auth": {"type": "qodercli"},
}
_LEGACY_ARGS = (
    "--print", "--input-format", "stream-json", "--output-format", "stream-json",
    "--no-session-persistence", "--strict-mcp-config", "--disable-builtin-skills",
    "--tools", "", "--setting-sources", "",
    "--settings", '{"disableAllHooks":true,"general":{"enableAutoUpdate":false}}',
)


def _talk(cmd, home, cwd, deadline, args, extra_env, steps, shutdown=None):
    """One CLI session. Return (initialize_succeeded, parsed_quota_or_none)."""
    env = {"HOME": str(home), "PATH": "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin", "CI": "1"}
    env.update(extra_env)
    decoder = bytearray()
    with selectors.DefaultSelector() as sel:
        with subprocess.Popen(
            [str(cmd), *args],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
            cwd=cwd, env=env, start_new_session=True,
        ) as proc:
            try:
                sel.register(proc.stdout, selectors.EVENT_READ)

                def request(payload):
                    rid = str(uuid.uuid4())
                    proc.stdin.write(json.dumps({"type": "control_request", "request_id": rid,
                                                 "request": payload}).encode() + b"\n")
                    proc.stdin.flush()
                    while time.monotonic() < deadline:
                        end = decoder.find(b"\n")
                        if end < 0:
                            if not sel.select(max(0, deadline - time.monotonic())):
                                break
                            chunk = os.read(proc.stdout.fileno(), 8192)
                            if not chunk:
                                break
                            decoder.extend(chunk)
                            if len(decoder) > _MAX_FRAME:
                                break
                            continue
                        line = bytes(decoder[:end])
                        del decoder[:end + 1]
                        try:
                            message = json.loads(line)
                        except (ValueError, RecursionError):
                            continue
                        result = message.get("response") if isinstance(message, dict) and message.get("type") == "control_response" else None
                        if isinstance(result, dict) and result.get("request_id") == rid:
                            if result.get("subtype") == "success":
                                return result.get("response") or {}
                            break
                    return None

                if request(steps[0]) is None:
                    return False, None
                usage = request(steps[1])
                return True, None if usage is None else _parse(usage)
            finally:
                if shutdown is not None:
                    try:
                        proc.stdin.write(json.dumps({
                            "type": "control_request", "request_id": str(uuid.uuid4()),
                            "request": shutdown,
                        }).encode() + b"\n")
                        proc.stdin.flush()
                    except (OSError, ValueError):
                        pass
                # Close the isolated process group even on timeout or unsupported CLI.
                try:
                    os.killpg(proc.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass


def _query(config, timeout=8):
    cmd, home = config[:2]
    deadline = time.monotonic() + timeout
    with tempfile.TemporaryDirectory(prefix="tootoo-qoder-") as cwd:
        ready, quota = _talk(
            cmd, home, cwd, deadline, ("--sdk",), {},
            (_DAEMON_INIT, {"subtype": "daemon.get_usage_info"}),
            shutdown={"subtype": "daemon.shutdown"},
        )
        if ready:
            return quota
        # CLIs at or below 1.1.80 speak the old sdk-ts session. Unverified live.
        _, legacy = _talk(
            cmd, home, cwd, deadline, _LEGACY_ARGS,
            {"QODER_AGENT_SDK_ENTRYPOINT": "sdk-ts"},
            ({"subtype": "initialize"}, {"subtype": "get_usage_info"}),
        )
        return legacy


def _collect(slot):
    try:
        quota = _query(slot["config"])
    except (OSError, ValueError):
        quota = None
    with _LOCK:
        if slot is not _slot:
            return
        now = time.monotonic()
        before = slot["quota"]
        slot.update(busy=False, quota=quota, expires=now + _TTL,
                    next=now + (_TTL if quota is not None else 600))
    if before != quota:
        publish()


def fetch_qoder_quota(home, *, force=False):
    global _slot
    config = _settings(home)
    with _LOCK:
        if _slot is not None and _slot["config"] != config and _slot["busy"]:
            return None
        if config is None:
            _slot = None
            return None
        if _slot is None or _slot["config"] != config:
            _slot = {"config": config, "quota": None, "busy": False, "expires": 0, "next": 0}
        slot = _slot
        now = time.monotonic()
        if not slot["busy"] and (now >= slot["next"] or (force and now - slot.get("started", -60) >= 60)):
            slot.update(busy=True, started=now)
            threading.Thread(target=_collect, args=(slot,), daemon=True, name="qoder-quota").start()
        return slot["quota"] if now < slot["expires"] else None
