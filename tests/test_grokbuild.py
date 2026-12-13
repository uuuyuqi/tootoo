import json
import os
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import grokbuild
import scanner


def _write_session(
    root: Path,
    session_id: str,
    *,
    created_ms: int,
    updated_ms: int,
    workspace: str | None = "/tmp/demo",
    blobs: list[dict] | None = None,
) -> Path:
    sess = root / "sessions" / session_id
    sess.mkdir(parents=True)
    meta = {
        "schemaVersion": 1,
        "sessionId": session_id,
        "origin": "host-native",
        "createdAtMs": created_ms,
        "updatedAtMs": updated_ms,
        "workspacePaths": [workspace] if workspace else [],
        "title": "Fix telemetry",
    }
    (sess / "meta.json").write_text(json.dumps(meta), encoding="utf-8")
    db = sess / "session.sqlite"
    conn = sqlite3.connect(db)
    conn.execute("CREATE TABLE cursorDiskKV (key TEXT PRIMARY KEY, value BLOB)")
    conn.execute("CREATE TABLE ItemTable (key TEXT PRIMARY KEY, value BLOB)")
    for idx, blob in enumerate(blobs or []):
        conn.execute(
            "INSERT INTO cursorDiskKV (key, value) VALUES (?, ?)",
            (f"agentKv:blob:{'a' * 62}{idx:02x}", json.dumps(blob).encode("utf-8")),
        )
    conn.commit()
    conn.close()
    return sess


class GrokBuildParserTest(unittest.TestCase):
    def test_parse_session_emits_tokenless_activity_events(self):
        with tempfile.TemporaryDirectory() as tmp:
            home = Path(tmp)
            daemon = home / ".grok" / "agent-host-daemon"
            daemon.mkdir(parents=True)
            sid = "05ab8568-3237-4d41-a357-16827da575a3"
            sess = _write_session(
                daemon,
                sid,
                created_ms=1_735_999_000_000,
                updated_ms=1_735_999_300_000,
                blobs=[
                    {
                        "role": "user",
                        "content": [{"type": "text", "text": "hi"}],
                    },
                    {
                        "role": "assistant",
                        "content": [{
                            "type": "text",
                            "text": "hello",
                            "providerOptions": {"cursor": {"modelName": "grok-4.7-high"}},
                        }],
                    },
                ],
            )
            out = grokbuild.parse_grokbuild_session(str(sess), home=str(home))
            self.assertEqual(len(out["events"]), 2)
            self.assertEqual(out["project"], "/tmp/demo")
            self.assertEqual(out["events"][0]["in"], 0)
            self.assertEqual(out["events"][1]["model"], "grok-4.7-high")
            self.assertTrue(all(ev.get("activity_only") for ev in out["events"]))

    def test_discover_grokbuild_sessions_without_grok_cli_logs(self):
        with tempfile.TemporaryDirectory() as tmp:
            home = Path(tmp)
            daemon = home / ".grok" / "agent-host-daemon"
            daemon.mkdir(parents=True)
            _write_session(
                daemon,
                "sess-a",
                created_ms=1_735_999_000_000,
                updated_ms=1_735_999_100_000,
                blobs=[{"role": "user", "content": [{"type": "text", "text": "x"}]}],
            )
            paths = grokbuild.discover_grokbuild_session_dirs(str(home))
            self.assertEqual(len(paths), 1)
            self.assertTrue((Path(paths[0]) / "meta.json").is_file())
            self.assertFalse((home / ".grok" / "logs").exists())

    def test_build_telemetry_marks_grokbuild_activity_only(self):
        from datetime import datetime

        now = datetime.now().astimezone()
        gb_events = [
            {
                "tool": "grokbuild", "model": "composer-2.5-fast", "session": "sess-b",
                "day": now.date().isoformat(), "hour": now.hour,
                "ts": now.timestamp(), "in": 0, "out": 0, "cr": 0, "cw": 0,
                "activity_only": True,
            },
            {
                "tool": "grokbuild", "model": "composer-2.5-fast", "session": "sess-b",
                "day": now.date().isoformat(), "hour": now.hour,
                "ts": now.timestamp() + 1, "in": 0, "out": 0, "cr": 0, "cw": 0,
                "activity_only": True,
            },
        ]
        unavailable = {"quota": None, "status": {"state": "unavailable"}}
        ranged = scanner._RangedEvents()
        for idx, ev in enumerate(gb_events):
            ranged.add_hot(idx, [ev], tool="grokbuild")
        ranged.seal()
        with mock.patch.multiple(scanner, _MEM_OBSERVED_TS=-1.0, _MEM_OBSERVED_RATES={}), \
             mock.patch.object(scanner, "scan_all_events", return_value=(ranged, {}, 0)), \
             mock.patch.object(scanner, "trigger_background_sync_if_stale"), \
             mock.patch.object(scanner, "_record_evo_telemetry", return_value=0), \
             mock.patch.object(scanner, "grokbot_activity", return_value=None), \
             mock.patch.object(scanner, "select_antigravity_quota", return_value=(unavailable, False)), \
             mock.patch.object(scanner, "select_codex_quota", return_value=(None, unavailable["status"])):
            data = scanner.build_telemetry("today", "all")
        gb = next(t for t in data["tools"] if t["tool"] == "grokbuild")
        self.assertTrue(gb.get("activity_only"))
        self.assertEqual(gb["tokens"], 0)
        self.assertEqual(gb["requests"], 2)
        self.assertIn("composer-2.5-fast", gb.get("activity_models", []))
        chip = next(t for t in data["available_tools"] if t["tool"] == "grokbuild")
        self.assertTrue(chip.get("activity_only"))


if __name__ == "__main__":
    unittest.main()