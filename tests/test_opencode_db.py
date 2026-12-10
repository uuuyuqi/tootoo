import json
import os
import sqlite3
import tempfile
import unittest
from contextlib import ExitStack
from datetime import datetime, timedelta
from pathlib import Path
from unittest.mock import patch

import scanner


def _ms(when):
    return int(when.timestamp() * 1000)


def _tokens(inp, out, reasoning=0, read=0, write=0):
    return {
        "input": inp,
        "output": out,
        "reasoning": reasoning,
        "cache": {"read": read, "write": write},
    }


def _legacy_message(model, created, cwd=None, role="assistant"):
    data = {"role": role, "modelID": model, "time": {"created": created}}
    if cwd:
        data["path"] = {"cwd": cwd}
    return json.dumps(data)


def _v2_message(created, tokens, *, model="gemini-4-hydrogen", first_offset=None,
                completed_offset=None, cost=0, cwd=None):
    timing = {"created": created}
    if first_offset is not None:
        timing["firstToken"] = created + first_offset
    if completed_offset is not None:
        timing["streamed"] = created + completed_offset - 1
        timing["completed"] = created + completed_offset
    data = {
        "time": timing,
        "agent": "build",
        "model": {"id": model, "providerID": "google-ai-plan", "variant": "high"},
        "finish": "stop",
        "cost": cost,
        "tokens": tokens,
    }
    if cwd:
        data["path"] = {"cwd": cwd}
    return json.dumps(data)


def _shown(event):
    return event["in"] + event["out"] + event["cr"] + event["cw"] + event.get("reason", 0)


class OpenCodeDbTests(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.home = self.tmp / "home"
        self.db = self.home / ".local" / "share" / "opencode" / "opencode.db"
        self.db.parent.mkdir(parents=True)
        # Noon keeps offsets on the same local day, including when the test
        # runs just before or after midnight.
        self.now = datetime.now().astimezone().replace(hour=12, minute=0, second=0, microsecond=0)
        self.conn = sqlite3.connect(self.db)
        self.addCleanup(self.conn.close)

    def _finish(self):
        self.conn.commit()
        self.conn.close()

    def _legacy_schema(self):
        self.conn.executescript("""
            CREATE TABLE session (id TEXT, directory TEXT);
            CREATE TABLE message (
                id TEXT, session_id TEXT, time_created INTEGER, data TEXT
            );
            CREATE TABLE part (
                id TEXT, message_id TEXT, time_created INTEGER, data TEXT
            );
            CREATE TABLE session_message (note TEXT);
        """)
        self.conn.execute("INSERT INTO session_message (note) VALUES ('not the v2 ledger')")

    def _v2_schema(self):
        self.conn.executescript("""
            CREATE TABLE session_v2 (id TEXT, directory TEXT);
            CREATE TABLE session_message (
                id TEXT PRIMARY KEY,
                session_id TEXT NOT NULL,
                type TEXT NOT NULL,
                time_created INTEGER NOT NULL,
                time_updated INTEGER NOT NULL,
                data TEXT NOT NULL
            );
            CREATE TABLE session_part (
                message_id TEXT, session_id TEXT, ordinal INTEGER,
                type TEXT, time_created INTEGER, data TEXT
            );
        """)

    def _message(self, mid, sid, created, data):
        self.conn.execute(
            "INSERT INTO message (id, session_id, time_created, data) VALUES (?, ?, ?, ?)",
            (mid, sid, created, data),
        )

    def _part(self, mid, written, data):
        self.conn.execute(
            "INSERT INTO part (id, message_id, time_created, data) VALUES (?, ?, ?, ?)",
            (f"part-{mid}-{written}", mid, written, data),
        )

    def _session_message(self, mid, sid, kind, created, data):
        self.conn.execute(
            """INSERT INTO session_message
               (id, session_id, type, time_created, time_updated, data)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (mid, sid, kind, created, created, data),
        )

    def _overview(self, range_key, *, stale=False):
        cache = self.home / ".tootoo"
        cache.mkdir(exist_ok=True)
        stack = ExitStack()
        self.addCleanup(stack.close)
        unavailable = {"quota": None, "status": {"state": "unavailable"}}
        stack.enter_context(patch.dict(os.environ, {
            "HOME": str(self.home),
            "CODEX_HOME": str(self.home / ".codex"),
            "TOOTOO_CODEX_QUOTA_AUTO": "off",
            "TOOTOO_AGY_CLI": "off",
            "TOOTOO_MMX_QUOTA": "off",
        }))
        stack.enter_context(patch.multiple(
            scanner,
            HOME=str(self.home),
            CACHE_DIR=str(cache),
            CACHE_FILE=str(cache / "scan_cache_v6.json"),
            CONFIG_FILE=str(cache / "config.json"),
            CARROT_STATE_FILE=str(cache / "carrot_state.json"),
            EVO_STATE_FILE=str(cache / "evo_state.json"),
            _MEM_FILE_CACHE=None,
            _MEM_SCAN_EVENTS=None,
            _MEM_SCAN_QUOTAS={},
            _MEM_SCAN_TS=0.0,
            _MEM_OBSERVED_TS=-1.0,
            _MEM_OBSERVED_RATES={},
            _MEM_EVO_STATE=None,
            _REAL_DAY_TOTAL=None,
            _CACHE_NEEDS_SAVE=False,
            _LAST_DISK_SAVE_TS=0.0,
        ))
        stack.enter_context(patch.object(scanner, "trigger_background_sync_if_stale"))
        stack.enter_context(patch.object(scanner, "_observe_evo_telemetry", return_value=(0, 0)))
        stack.enter_context(patch.object(
            scanner, "select_antigravity_quota", return_value=(unavailable, False)))
        stack.enter_context(patch.object(
            scanner, "select_codex_quota", return_value=(None, unavailable["status"])))
        stack.enter_context(patch.object(
            scanner, "fetch_minimax_quota", return_value=(None, unavailable["status"])))
        stack.enter_context(patch.object(scanner, "fetch_qoder_quota", return_value=None))
        stack.enter_context(patch.object(scanner, "grokbot_activity", return_value=None))
        if stale:
            scanner._save_cache({"version": 1, "files": {
                f"opencode:{self.db}": {
                    "sig": scanner._file_sig(str(self.db)),
                    "data": {"events": [], "projects_by_session": {}},
                },
            }})
        return scanner.build_telemetry(range_key, "opencode", force=True)

    def _card(self, payload):
        cards = [row for row in payload["tools"] if row["tool"] == "opencode"]
        self.assertEqual(len(cards), 1)
        return cards[0]

    def test_legacy_only_database_keeps_step_finish_usage(self):
        self._legacy_schema()
        today = _ms(self.now)
        old = _ms(self.now - timedelta(days=40))
        self.conn.execute("INSERT INTO session VALUES ('ses-old', '/work/legacy')")
        self._message("msg-today", "ses-old", today - 5000, _legacy_message(
            "openai/gpt-test", today - 5000, cwd="/work/today"))
        self._part("msg-today", today - 4000, json.dumps({"type": "step-start"}))
        self._part("msg-today", today - 3000, json.dumps(
            {"type": "reasoning", "time": {"start": today - 3000}}))
        self._part("msg-today", today, json.dumps({
            "type": "step-finish",
            "tokens": _tokens(10, 4, 1, 2, 3),
            "cost": 1.25,
        }))
        self._message("msg-zero", "ses-old", old, _legacy_message("openai/gpt-test", old))
        self._part("msg-zero", old, json.dumps({
            "type": "step-finish",
            "tokens": _tokens(0, 0),
            "cost": 0,
        }))
        self._message("msg-user", "ses-old", today, _legacy_message(
            "openai/gpt-test", today, role="user"))
        self._part("msg-user", today, json.dumps({
            "type": "step-finish",
            "tokens": _tokens(999, 999),
        }))
        self._message("msg-old", "ses-old", old, _legacy_message("old-model", old))
        self._part("msg-old", old + 1000, json.dumps({
            "type": "step-finish",
            "tokens": _tokens(100, 1),
        }))
        self._finish()

        parsed = scanner.parse_opencode_db(str(self.db))
        self.assertEqual(parsed["opencode_parser_rev"], 1)
        events = {event["in"]: event for event in parsed["events"]}
        self.assertEqual(set(events), {10, 100})
        today_event = events[10]
        self.assertEqual(today_event["model"], "gpt-test")
        self.assertEqual(today_event["out"], 5)
        self.assertEqual(today_event["cr"], 2)
        self.assertEqual(today_event["cw"], 3)
        self.assertEqual(today_event["reason"], 1)
        self.assertEqual(today_event["gen"], 3.0)
        self.assertEqual(today_event["ttft"], 2.0)
        self.assertEqual(today_event["native_cost"], 1.25)
        self.assertEqual(today_event["project"], "/work/today")
        self.assertEqual(today_event["session"], "ses-old")
        self.assertEqual(today_event["ts"], today / 1000.0)
        self.assertEqual(events[100]["project"], "/work/legacy")

        missing = scanner.parse_opencode_db(str(self.db) + ".missing")
        self.assertEqual(missing["events"], [])
        self.assertEqual(missing["opencode_parser_rev"], 1)

        today_view = self._overview("today")
        week = self._overview("7d")
        month = self._overview("30d")
        everything = self._overview("all")
        self.assertEqual(self._card(today_view)["tokens"], _shown(today_event))
        self.assertEqual(self._card(today_view)["requests"], 1)
        self.assertEqual(self._card(week)["requests"], 1)
        self.assertEqual(self._card(month)["requests"], 1)
        self.assertEqual(self._card(everything)["tokens"], _shown(today_event) + _shown(events[100]))
        self.assertEqual(self._card(everything)["requests"], 2)
        self.assertIn("opencode", [row["tool"] for row in today_view["available_tools"]])

    def test_v2_only_database_reads_session_message(self):
        self._v2_schema()
        today = _ms(self.now)
        recent = _ms(self.now - timedelta(days=3))
        old = _ms(self.now - timedelta(days=40))
        self.conn.execute("INSERT INTO session_v2 VALUES ('ses-v2', '/work/app')")
        self._session_message("msg-today", "ses-v2", "assistant", today, _v2_message(
            today, _tokens(2498, 427, 810, 242573, 0),
            first_offset=3940, completed_offset=7610, cost=0))
        self._session_message("msg-recent", "ses-v2", "assistant", recent, _v2_message(
            recent, _tokens(10, 2, 0, 3, 0), completed_offset=2000, cost=1.25))
        self._session_message("msg-old", "ses-v2", "assistant", old, _v2_message(
            old, _tokens(7, 1), completed_offset=1000))
        self._session_message("msg-zero", "ses-v2", "assistant", today, _v2_message(
            today, _tokens(0, 0, 0, 0, 0)))
        self._session_message("msg-user", "ses-v2", "user", today, _v2_message(
            today, _tokens(888888, 1)))
        self._session_message("msg-compact", "ses-v2", "compaction", today + 1000, _v2_message(
            today + 1000, _tokens(100, 20, 5, 10, 1), completed_offset=500))
        self._session_message("msg-bad", "ses-v2", "assistant", today, "{")
        self.conn.execute(
            "INSERT INTO session_part VALUES ('msg-today', 'ses-v2', 0, 'text', ?, ?)",
            (today, json.dumps({"tokens": _tokens(999999, 999999)})),
        )
        self._finish()

        events = scanner.parse_opencode_db(str(self.db))["events"]
        by_input = {event["in"]: event for event in events}
        self.assertEqual(set(by_input), {2498, 10, 7, 100})
        current = by_input[2498]
        self.assertEqual(current["model"], "gemini-4-hydrogen")
        self.assertEqual(current["out"], 427 + 810)
        self.assertEqual(current["cr"], 242573)
        self.assertEqual(current["cw"], 0)
        self.assertEqual(current["reason"], 810)
        self.assertEqual(current["gen"], 3.67)
        self.assertEqual(current["ttft"], 3.94)
        self.assertEqual(current["cost"], 0.0)
        self.assertNotIn("native_cost", current)
        self.assertEqual(current["project"], "/work/app")
        self.assertEqual(current["session"], "ses-v2")
        self.assertEqual(current["ts"], (today + 7610) / 1000.0)
        self.assertEqual(by_input[10]["native_cost"], 1.25)
        self.assertIsNone(by_input[7]["ttft"])
        self.assertEqual(by_input[7]["gen"], 1.0)
        self.assertNotIn(999999, by_input)
        self.assertNotIn(888888, by_input)

        today_view = self._overview("today", stale=True)
        week = self._overview("7d")
        month = self._overview("30d")
        everything = self._overview("all")
        today_tokens = _shown(by_input[2498]) + _shown(by_input[100])
        recent_tokens = _shown(by_input[10])
        old_tokens = _shown(by_input[7])
        self.assertEqual(self._card(today_view)["tokens"], today_tokens)
        self.assertEqual(self._card(today_view)["requests"], 2)
        self.assertEqual(self._card(week)["tokens"], today_tokens + recent_tokens)
        self.assertEqual(self._card(week)["requests"], 3)
        self.assertEqual(self._card(month)["tokens"], today_tokens + recent_tokens)
        self.assertEqual(self._card(everything)["tokens"], today_tokens + recent_tokens + old_tokens)
        self.assertEqual(self._card(everything)["requests"], 4)
        self.assertIn("opencode", [row["tool"] for row in today_view["available_tools"]])
        cached = scanner._load_cache()["files"][f"opencode:{self.db}"]["data"]
        self.assertEqual(cached["opencode_parser_rev"], scanner._OPENCODE_PARSER_REV)
        self.assertEqual(len(cached["events"]), 4)

    def test_overlapping_ids_are_not_double_counted(self):
        self._legacy_schema()
        self.conn.execute("DROP TABLE session_message")
        self._v2_schema()
        self.conn.execute("INSERT INTO session VALUES ('ses-old', '/work/old')")
        self.conn.execute("INSERT INTO session_v2 VALUES ('ses-old', '/work/old')")
        self.conn.execute("INSERT INTO session_v2 VALUES ('ses-new', '/work/new')")
        old = _ms(self.now - timedelta(days=40))
        today = _ms(self.now)
        self._message("msg-shared", "ses-old", old, _legacy_message("shared-model", old, cwd="/work/old"))
        self._part("msg-shared", old + 1000, json.dumps({
            "type": "step-finish",
            "tokens": _tokens(400, 4, 0, 40, 0),
        }))
        self._part("msg-shared", old + 2000, json.dumps({
            "type": "step-finish",
            "tokens": _tokens(600, 6, 0, 60, 0),
        }))
        self._message("msg-legacy-only", "ses-old", old, _legacy_message("legacy-only", old))
        self._part("msg-legacy-only", old + 3000, json.dumps({
            "type": "step-finish",
            "tokens": _tokens(7777, 1),
        }))
        self._session_message("msg-shared", "ses-old", "assistant", old, _v2_message(
            old, _tokens(1000, 10, 0, 100, 0), model="shared-model", completed_offset=2000))
        self._session_message("msg-zero", "ses-old", "assistant", old, _v2_message(
            old, _tokens(0, 0), model="shared-model"))
        self._session_message("msg-new", "ses-new", "assistant", today, _v2_message(
            today, _tokens(50, 5, 1, 20, 2), model="new-model",
            first_offset=1000, completed_offset=2500, cwd="/work/explicit"))
        self.conn.execute(
            "INSERT INTO session_part VALUES ('msg-new', 'ses-new', 0, 'tool', ?, ?)",
            (today, json.dumps({"tokens": _tokens(123456, 1)})),
        )
        self._finish()

        events = scanner.parse_opencode_db(str(self.db))["events"]
        self.assertEqual([(event["session"], event["in"], event["out"], event["cr"], event["reason"])
                          for event in events], [
            ("ses-old", 1000, 10, 100, 0),
            ("ses-new", 50, 6, 20, 1),
        ])
        self.assertEqual(events[0]["project"], "/work/old")
        self.assertEqual(events[1]["project"], "/work/explicit")
        self.assertEqual(events[1]["cw"], 2)
        self.assertNotIn(7777, [event["in"] for event in events])
        self.assertNotIn(400, [event["in"] for event in events])
        self.assertNotIn(600, [event["in"] for event in events])

        today_view = self._overview("today", stale=True)
        everything = self._overview("all")
        self.assertEqual(self._card(today_view)["tokens"], _shown(events[1]))
        self.assertEqual(self._card(today_view)["requests"], 1)
        self.assertEqual(self._card(everything)["tokens"], _shown(events[0]) + _shown(events[1]))
        self.assertEqual(self._card(everything)["requests"], 2)
        self.assertIn("opencode", [row["tool"] for row in today_view["available_tools"]])
