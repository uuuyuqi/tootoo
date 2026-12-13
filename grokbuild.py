"""Read Grok Build (agent-host-daemon) sessions from ~/.grok/agent-host-daemon."""
from __future__ import annotations

import json
import os
import sqlite3
from pathlib import Path
from typing import Any

_GROKBUILD_PARSER_REV = 1
_ACTIVITY_ROLES = frozenset({"user", "assistant"})
_SKIP_CREDENTIAL_NAMES = frozenset({"byok.json", "mcp-auth.json"})


def grokbuild_daemon_root(home: str | None = None) -> Path | None:
    root = Path(home or os.path.expanduser("~")) / ".grok" / "agent-host-daemon"
    return root if root.is_dir() else None


def discover_grokbuild_session_dirs(home: str | None = None) -> list[str]:
    root = grokbuild_daemon_root(home)
    if root is None:
        return []
    sess = root / "sessions"
    if not sess.is_dir():
        return []
    out: list[str] = []
    for child in sorted(sess.iterdir()):
        if not child.is_dir():
            continue
        meta = child / "meta.json"
        if meta.is_file():
            out.append(str(child))
    return out


def _read_meta(session_dir: Path) -> dict[str, Any] | None:
    meta_path = session_dir / "meta.json"
    try:
        with open(meta_path, "r", encoding="utf-8") as f:
            raw = json.load(f)
    except (OSError, json.JSONDecodeError, TypeError):
        return None
    return raw if isinstance(raw, dict) else None


def _workspace_from_meta(meta: dict[str, Any]) -> str | None:
    paths = meta.get("workspacePaths")
    if isinstance(paths, list) and paths:
        first = paths[0]
        if isinstance(first, str) and first.strip():
            return first.strip()
    return None


def _session_times(meta: dict[str, Any]) -> tuple[float, float]:
    created = meta.get("createdAtMs")
    updated = meta.get("updatedAtMs")
    c = float(created) / 1000.0 if isinstance(created, (int, float)) and created > 0 else 0.0
    u = float(updated) / 1000.0 if isinstance(updated, (int, float)) and updated > 0 else c
    if u < c:
        u = c
    return c, u


def _model_from_blob(obj: dict[str, Any]) -> str | None:
    content = obj.get("content")
    if not isinstance(content, list):
        po = obj.get("providerOptions")
        if isinstance(po, dict):
            cur = po.get("cursor")
            if isinstance(cur, dict):
                name = cur.get("modelName") or cur.get("systemPromptFingerprint", {}).get("model")
                if isinstance(name, str) and name.strip():
                    return name.strip()
        return None
    for part in content:
        if not isinstance(part, dict):
            continue
        po = part.get("providerOptions")
        if isinstance(po, dict):
            cur = po.get("cursor")
            if isinstance(cur, dict):
                name = cur.get("modelName")
                if isinstance(name, str) and name.strip():
                    return name.strip()
    po = obj.get("providerOptions")
    if isinstance(po, dict):
        cur = po.get("cursor")
        if isinstance(cur, dict):
            name = cur.get("modelName")
            if isinstance(name, str) and name.strip():
                return name.strip()
    return None


def _decode_blob_value(raw: bytes | memoryview | None) -> dict[str, Any] | None:
    if raw is None:
        return None
    if isinstance(raw, memoryview):
        raw = raw.tobytes()
    if not raw:
        return None
    try:
        text = bytes(raw).decode("utf-8")
        parsed = json.loads(text)
    except (UnicodeError, json.JSONDecodeError, TypeError):
        return None
    return parsed if isinstance(parsed, dict) else None


def _messages_from_sqlite(db_path: Path) -> list[tuple[str, str | None]]:
    if not db_path.is_file():
        return []
    try:
        conn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
    except sqlite3.Error:
        return []
    rows: list[tuple[str, str | None]] = []
    try:
        for key, val in conn.execute(
            "SELECT key, value FROM cursorDiskKV WHERE key LIKE 'agentKv:blob:%' ORDER BY key"
        ):
            if not isinstance(key, str):
                continue
            obj = _decode_blob_value(val)
            if not obj:
                continue
            role = obj.get("role")
            if not isinstance(role, str) or role not in _ACTIVITY_ROLES:
                continue
            rows.append((role, _model_from_blob(obj)))
    except sqlite3.Error:
        pass
    finally:
        conn.close()
    return rows


def _messages_from_transcript(daemon_root: Path, session_id: str) -> list[tuple[str, str | None]]:
    projects = daemon_root / "projects"
    if not projects.is_dir() or not session_id:
        return []
    pattern = f"**/agent-transcripts/{session_id}/{session_id}.jsonl"
    for path in sorted(projects.glob(pattern)):
        if path.name in _SKIP_CREDENTIAL_NAMES:
            continue
        rows: list[tuple[str, str | None]] = []
        try:
            with open(path, "r", encoding="utf-8", errors="ignore") as f:
                for line in f:
                    line = line.strip()
                    if not line:
                        continue
                    try:
                        obj = json.loads(line)
                    except json.JSONDecodeError:
                        continue
                    if not isinstance(obj, dict):
                        continue
                    role = obj.get("role")
                    if role not in _ACTIVITY_ROLES:
                        continue
                    rows.append((role, None))
        except OSError:
            continue
        if rows:
            return rows
    return []


def _requested_model(daemon_root: Path | None, session_id: str) -> str | None:
    if not daemon_root or not session_id:
        return None
    db = daemon_root / "data.sqlite"
    if not db.is_file():
        return None
    key = f"agentHostDaemon:requestedModel:{session_id}"
    try:
        conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
        row = conn.execute("SELECT value FROM cursorDiskKV WHERE key = ?", (key,)).fetchone()
        conn.close()
    except sqlite3.Error:
        return None
    if not row or row[0] is None:
        return None
    raw = row[0]
    if isinstance(raw, memoryview):
        raw = raw.tobytes()
    if not isinstance(raw, (bytes, bytearray)):
        return None
    for name in (b"grok-4.7-high", b"grok-4.7", b"composer-2.5-fast", b"composer-2.5"):
        if name in raw:
            return name.decode("ascii")
    # Best-effort ASCII run inside protobuf-ish blob.
    text = bytes(raw).decode("latin-1", errors="ignore")
    for token in ("grok-4.7-high", "grok-4.7", "composer-2.5-fast", "composer-2.5"):
        if token in text:
            return token
    return None


def _spread_timestamps(start: float, end: float, count: int) -> list[float]:
    if count <= 0:
        return []
    if count == 1:
        return [end if end > 0 else start]
    span = max(end - start, 1.0)
    step = span / max(count - 1, 1)
    return [start + i * step for i in range(count)]


def parse_grokbuild_session(session_dir: str, home: str | None = None) -> dict[str, Any]:
    """Parse one Grok Build session directory into token-less activity events."""
    path = Path(session_dir)
    meta = _read_meta(path)
    if not meta:
        return {"events": [], "project": None, "quota": None, "grokbuild_parser_rev": _GROKBUILD_PARSER_REV}

    session_id = str(meta.get("sessionId") or path.name)
    created, updated = _session_times(meta)
    project = _workspace_from_meta(meta)
    daemon_root = grokbuild_daemon_root(home)

    db_path = path / "session.sqlite"
    messages = _messages_from_sqlite(db_path)
    if not messages and daemon_root:
        messages = _messages_from_transcript(daemon_root, session_id)

    fallback_model = _requested_model(daemon_root, session_id) or "grok-build"
    timestamps = _spread_timestamps(created, updated, len(messages))

    events: list[dict[str, Any]] = []
    for idx, (role, model) in enumerate(messages):
        ts = timestamps[idx] if idx < len(timestamps) else updated
        events.append({
            "ts": ts,
            "model": model or fallback_model,
            "in": 0,
            "out": 0,
            "cr": 0,
            "cw": 0,
            "session": session_id,
            "activity_role": role,
            "activity_only": True,
        })

    if not events and (created > 0 or updated > 0):
        ts = updated or created
        events.append({
            "ts": ts,
            "model": fallback_model,
            "in": 0,
            "out": 0,
            "cr": 0,
            "cw": 0,
            "session": session_id,
            "activity_only": True,
        })

    title = meta.get("title")
    if isinstance(title, str) and title.strip():
        for ev in events:
            ev.setdefault("session_title", title.strip()[:120])

    return {
        "events": events,
        "project": project,
        "quota": None,
        "grokbuild_parser_rev": _GROKBUILD_PARSER_REV,
    }