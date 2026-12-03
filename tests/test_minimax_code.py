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

    def record(self, *, days=0, sid="test-session", counts=(100, 20, 5, 40, 10), cost=0.025):
        ts = self.today - timedelta(days=days)
        self.conn.execute(
            """INSERT INTO local_runtime_token_usage
               (session_id, agent_name, framework_type, model, ts, input_tokens, output_tokens,
                reasoning_tokens, cache_read_tokens, cache_write_tokens, cost_usd, raw)
               VALUES (?, 'mcode', 'pi-agent', 'minimax/MiniMax-M2.7', ?, ?, ?, ?, ?, ?, ?, ?)""",
            (sid, int(ts.timestamp() * 1000), *counts, cost, "not telemetry; never copy this"),
        )
        self.conn.commit()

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
        self.record()
        self.record(days=1, sid="older")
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
                self.assertNotIn("mcode", data["quotas"])
                self.assertEqual(read("range=all&tool=mcode")["tools"][0]["sessions"], 2)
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
