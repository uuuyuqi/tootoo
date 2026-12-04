from datetime import datetime, timedelta
import json
import os
from pathlib import Path
import sqlite3
import tempfile
import threading
import unittest
from unittest.mock import patch
from urllib.request import urlopen

import scanner
import server


# Upstream MiniMax-AI/minimax-code local_runtime_token_usage schema (009354d).
DDL = """CREATE TABLE local_runtime_token_usage (
    id INTEGER PRIMARY KEY AUTOINCREMENT, session_id TEXT NOT NULL,
    agent_name TEXT NOT NULL, framework_type TEXT NOT NULL, turn_id TEXT, model TEXT,
    ts INTEGER NOT NULL, input_tokens INTEGER NOT NULL, output_tokens INTEGER NOT NULL,
    reasoning_tokens INTEGER NOT NULL, cache_read_tokens INTEGER NOT NULL,
    cache_write_tokens INTEGER NOT NULL, cost_usd REAL, raw TEXT
)"""


class MiniMaxCodeTests(unittest.TestCase):
    def setUp(self):
        root = Path(self.enterContext(tempfile.TemporaryDirectory()))
        home = root / "home"
        state = root / "state"
        state.mkdir()
        self.enterContext(patch.dict(os.environ, {
            "HOME": str(home), "TOOTOO_HOME": str(state), "MINIMAX_DATA_DIR": "",
            "MAVIS_DATA_DIR": "", "CODEX_HOME": str(home / ".codex"),
            "TOOTOO_CODEX_QUOTA_AUTO": "off", "TOOTOO_AGY_CLI": "off",
        }))
        self.enterContext(patch.multiple(
            scanner, HOME=str(home), CACHE_DIR=str(state),
            CACHE_FILE=str(state / "scan_cache_v6.json"), CONFIG_FILE=str(state / "config.json"),
            CARROT_STATE_FILE=str(state / "carrot_state.json"), EVO_STATE_FILE=str(state / "evo_state.json"),
            _ARCHIVE_OWNER=None, _MEM_SCAN_ARCHIVES=None, _MEM_SCAN_EVENTS=None,
            _MEM_SCAN_QUOTAS={}, _MEM_FILE_CACHE=None, _MEM_SCAN_TS=0.0,
            _LAST_DISK_SAVE_TS=0.0, _CACHE_NEEDS_SAVE=False, _MEM_OBSERVED_TS=-1.0,
            _MEM_OBSERVED_RATES={}, _MEM_EVO_STATE=None, _REAL_DAY_TOTAL=None,
        ))
        self.enterContext(patch.object(scanner, "trigger_background_sync_if_stale"))
        self.addCleanup(lambda: scanner._ARCHIVE_OWNER and scanner._ARCHIVE_OWNER.close())
        self.db = Path(scanner.minimax_code_db_path())
        self.db.parent.mkdir(parents=True)
        self.conn = sqlite3.connect(self.db)
        self.addCleanup(self.conn.close)
        self.conn.execute("PRAGMA journal_mode=WAL")
        self.conn.execute(DDL)
        self.today = datetime.now().astimezone().replace(hour=0, minute=0, second=0, microsecond=0)

    def record(self, *, days=0, sid="test-session", turn=None, counts=(100, 20, 5, 40, 10), cost=0.025):
        ts = self.today - timedelta(days=days)
        self.conn.execute(
            """INSERT INTO local_runtime_token_usage
               (session_id, agent_name, framework_type, model, turn_id, ts, input_tokens, output_tokens,
                reasoning_tokens, cache_read_tokens, cache_write_tokens, cost_usd, raw)
               VALUES (?, 'mcode', 'pi-agent', 'minimax/MiniMax-M2.7', ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (sid, turn, int(ts.timestamp() * 1000), *counts, cost, "not telemetry; never copy this"),
        )
        self.conn.commit()

    def messages_table(self):
        self.conn.execute("""CREATE TABLE local_runtime_message_rows (
            session_id TEXT, turn_id TEXT, role TEXT, data_json TEXT
        )""")

    def reply(self, turn, *, sid="test-session", role="assistant", payload=None, **usage):
        if payload is None:
            fields = {"input_tokens": 100, "output_tokens": 20, "cache_read": 40,
                      "cache_write": 10, **usage}
            payload = json.dumps({"usage": fields, "content": "not telemetry; never copy this"})
        self.conn.execute("INSERT INTO local_runtime_message_rows VALUES (?, ?, ?, ?)",
                          (sid, turn, role, payload))
        self.conn.commit()

    def test_only_unambiguous_generation_timing(self):
        self.messages_table()
        cases = {
            "valid": ({"decode_duration_ms": 500, "request_duration_ms": 2300}, 0.5),
            "decode-only": ({"decode_duration_ms": 1000}, 1.0),
            "request-only": ({"request_duration_ms": 2000}, None),
            "inconsistent": ({"decode_duration_ms": 1000, "request_duration_ms": 500}, None),
            "bad-type": ({"decode_duration_ms": "1000"}, None),
            "bad-total-type": ({"decode_duration_ms": 1000, "request_duration_ms": True}, None),
            "too-long": ({"decode_duration_ms": 1800001}, None),
            "bad-counters": ({"decode_duration_ms": 1000, "cache_read": 41}, None),
        }
        for turn, (timing, _) in cases.items():
            self.record(turn=turn)
            self.reply(turn, **timing)
        self.record(turn="zero-cache", counts=(100, 20, 5, 0, 0))
        self.reply("zero-cache", cache_read=None, cache_write=None, decode_duration_ms=2500)
        self.record(turn="duplicate-reply")
        self.reply("duplicate-reply", decode_duration_ms=500)
        self.reply("duplicate-reply")  # Untimed reply still makes identity ambiguous.
        for _ in range(2):
            self.record(turn="duplicate-usage")
        self.reply("duplicate-usage", decode_duration_ms=1000)
        for turn, sid, role, payload in (
            ("bad-json", "test-session", "assistant", "{malformed"),
            ("wrong-role", "test-session", "user", None),
            ("wrong-session", "another", "assistant", None),
        ):
            self.record(turn=turn)
            self.reply(turn, sid=sid, role=role, payload=payload, decode_duration_ms=1000)
        events = scanner.parse_minimax_code_db(str(self.db))["events"]
        self.assertEqual([row["gen"] for row in events],
                         [expected for _, expected in cases.values()] + [2.5] + [None] * 6)
        self.assertTrue(all(row["ttft"] is None for row in events))

    def test_usage_survives_missing_turn_column_and_json_sql(self):
        self.record(turn="valid")
        self.messages_table()
        self.reply("valid", decode_duration_ms=1000)
        real_open = scanner.sqlite_open_ro

        def no_json(path):
            conn = real_open(path)
            conn.create_function("json_valid", 1, None)
            return conn

        with patch.object(scanner, "sqlite_open_ro", side_effect=no_json):
            events = scanner.parse_minimax_code_db(str(self.db))["events"]
        self.assertIsNone(events[0]["gen"])
        self.conn.execute("ALTER TABLE local_runtime_token_usage DROP COLUMN turn_id")
        self.conn.commit()
        events = scanner.parse_minimax_code_db(str(self.db))["events"]
        self.assertEqual(len(events), 1)
        self.assertIsNone(events[0]["gen"])

    def test_speed_uses_only_paired_token_counts_and_refreshes_old_cache(self):
        self.messages_table()
        self.record(turn="fast")
        self.reply("fast", decode_duration_ms=500, request_duration_ms=5000)
        self.record(turn="slow", counts=(100, 60, 5, 40, 10))
        self.reply("slow", output_tokens=60, decode_duration_ms=2000)
        self.record(turn="none", counts=(100, 5000, 5, 40, 10))
        self.reply("none", output_tokens=5000, request_duration_ms=5000)
        with patch.object(scanner, "_minimax_decode_timings", return_value={}):
            tool = scanner.build_telemetry("all", tool_filter="mcode", force=True)["tools"][0]
        self.assertIsNone(tool["tps"])
        cache = scanner._MEM_FILE_CACHE
        del next(entry["data"] for key, entry in cache["files"].items()
                 if key.startswith("mcode:"))["mcode_parser_rev"]
        data = scanner.build_telemetry("all", tool_filter="mcode", force=True)
        tool = data["tools"][0]
        self.assertEqual(tool["tps"], 32.0)  # (20 + 60) / (0.5 + 2)
        self.assertEqual(tool["perf_samples"], 2)
        self.assertIsNone(tool["ttft_p50"])
        self.assertEqual(tool["out"], 5080)

    def test_ro_usage_columns_and_path_override(self):
        self.record()
        self.record(counts=(-1, 0, 0, 0, 0))
        self.record(counts=(0, 0, 0, 0, 0))
        wal = Path(str(self.db) + "-wal")
        self.assertGreater(wal.stat().st_size, 0)
        before = self.db.read_bytes(), wal.read_bytes()
        expected = {"ts": self.today.timestamp(), "model": "MiniMax-M2.7", "in": 100,
                    "out": 20, "reason": 5, "cr": 40, "cw": 10,
                    "session": "test-session", "gen": None, "ttft": None, "native_cost": 0.025}
        self.assertEqual(scanner.parse_minimax_code_db(str(self.db)), {"events": [expected]})
        self.assertEqual((self.db.read_bytes(), wal.read_bytes()), before)
        with patch.dict(os.environ, {"MINIMAX_DATA_DIR": "~/custom", "MAVIS_DATA_DIR": "/unused"}):
            self.assertEqual(scanner.minimax_code_db_path(),
                             str(Path(scanner.HOME) / "custom/v2/sqlite/runtime-state.sqlite"))
            self.assertFalse(scanner.build_telemetry("all", force=True)["tools"])

    def test_real_http_range_filter_and_wal_refresh(self):
        self.messages_table()
        self.record(turn="today")
        self.reply("today", decode_duration_ms=500, request_duration_ms=2500)
        self.record(days=1, sid="older", turn="yesterday")
        self.reply("yesterday", sid="older", decode_duration_ms=1500)
        with server.TooTooServer(("127.0.0.1", 0), server.TooTooHandler) as http:
            t = threading.Thread(target=http.serve_forever, daemon=True)
            t.start()
            def read(query):
                with urlopen(f"http://127.0.0.1:{http.server_port}/api/telemetry?{query}&force=1", timeout=5) as response:
                    return json.load(response)
            try:
                data = read("range=today")
                tool, = data["tools"]
                self.assertEqual((tool["label"], tool["tokens"], tool["cost"], tool["cache_hit"]),
                                 ("MiniMax Code", 175, 0.025, 26.7))
                self.assertEqual(data["today_tokens"], 175)
                self.assertIsNone(tool["quota"])
                self.assertIsNone(tool["ttft_p50"])
                self.assertEqual(tool["tps"], 40.0)
                self.assertNotIn("mcode", data["quotas"])
                all_mcode = read("range=all&tool=mcode")["tools"][0]
                self.assertEqual((all_mcode["sessions"], all_mcode["tps"]), (2, 20.0))
                self.assertEqual(read("range=all&tool=codex")["tools"], [])
                self.record()
                self.assertEqual(read("range=today")["tools"][0]["tokens"], 350)
            finally:
                http.shutdown()
                t.join(timeout=2)

    def test_transient_db_failure_keeps_previous_usage(self):
        self.record()
        self.assertEqual(scanner.build_telemetry("all", force=True)["tools"][0]["tokens"], 175)
        self.record()
        with patch.object(scanner, "sqlite_open_ro", side_effect=sqlite3.OperationalError("database is locked")):
            self.assertEqual(scanner.build_telemetry("all", force=True)["tools"][0]["tokens"], 175)
        self.assertEqual(scanner.build_telemetry("all", force=True)["tools"][0]["tokens"], 350)
