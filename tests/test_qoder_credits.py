import json
from datetime import datetime, timedelta
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import scanner


def snapshot(key, when, credits=None, tokens=0):
    usage = {"input_tokens": tokens, "original_credits": 99}
    if credits is not None:
        usage["credits"] = credits
    return {"timestamp": when.isoformat(), "requestId": key,
            "message": {"model": "test-model", "usage": usage}}


class QoderCreditsTests(unittest.TestCase):
    def test_latest_credit_per_request_and_no_token_only_loss(self):
        now = datetime.now().astimezone()
        rows = [
            snapshot("a", now, 1.125, 15),
            snapshot("a", now + timedelta(seconds=2), 2.5),
            snapshot("a", now + timedelta(seconds=1), 1.25),
            snapshot("b", now, 0.125),
            snapshot("c", now, True, 4),
            snapshot("d", now, 0, 5),
            snapshot("e", now, -1, 6),
            snapshot("f", now, "4", 7),
            snapshot("g", now, tokens=3),
        ]
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "session.jsonl"
            path.write_text("".join(json.dumps(row) + "\n" for row in rows))
            events = scanner.parse_qoder_file(str(path))["events"]
            self.assertEqual([e.get("credits") for e in events], [2.5, None, 0, None, None, None, 0.125])
            tokens_before = scanner.parse_claude_file(str(path))["events"]
            self.assertEqual([e for e in tokens_before], [
                {k: v for k, v in e.items() if k != "credits"} for e in events if e["in"]
            ])

    def test_legacy_cache_reparses_and_credits_follow_time_range_not_kpi(self):
        now = datetime.now().astimezone()
        with tempfile.TemporaryDirectory() as tmp:
            home = Path(tmp)
            path = home / ".qoder" / "projects" / "session.jsonl"
            path.parent.mkdir(parents=True)
            path.write_text("".join(json.dumps(row) + "\n" for row in [
                snapshot("a", now, 0.125),
                snapshot("b", now - timedelta(days=1), 2.75, tokens=15),
            ]))
            cache = home / ".tootoo"
            unavailable = {"quota": None, "status": {"state": "unavailable"}}
            with patch.dict(scanner.os.environ, {"CODEX_HOME": str(home / ".codex")}), patch.multiple(
                scanner, HOME=tmp, CACHE_DIR=str(cache), CACHE_FILE=str(cache / "cache.json"),
                CONFIG_FILE=str(cache / "config.json"),
                _MEM_FILE_CACHE=None, _MEM_SCAN_EVENTS=None, _MEM_SCAN_QUOTAS={}, _MEM_SCAN_TS=0.0,
                _MEM_OBSERVED_TS=-1.0, _MEM_OBSERVED_RATES={},
                _CACHE_NEEDS_SAVE=False, _LAST_DISK_SAVE_TS=0.0,
            ), patch.object(scanner, "trigger_background_sync_if_stale"), \
                patch.object(scanner, "_observe_evo_telemetry", return_value=(0, 0)), \
                patch.object(scanner, "select_antigravity_quota", return_value=(unavailable, False)), \
                patch.object(scanner, "select_codex_quota", return_value=(None, unavailable["status"])), \
                patch.object(scanner, "grokbot_activity", return_value=None):
                scanner._save_cache({"version": 1, "files": {
                    f"qoder:{path}": {"sig": scanner._file_sig(str(path)), "data": {"events": [], "project": None}},
                }})
                with patch.object(scanner, "parse_qoder_file", wraps=scanner.parse_qoder_file) as parse:
                    today = scanner.build_telemetry("today", "qoder", force=True)
                    week = scanner.build_telemetry("7d", "qoder", force=True)
                    other = scanner.build_telemetry("today", "codex", force=True)
                self.assertEqual(parse.call_count, 1)
        self.assertEqual([t["tool"] for t in today["available_tools"]], ["qoder"])
        self.assertEqual(today["tools"][0]["credits"], 0.125)
        self.assertIsNone(today["tools"][0]["quota"])
        self.assertEqual(today["kpi"]["tokens"], 0)
        self.assertEqual(today["kpi"]["requests"], 0)
        self.assertEqual(week["tools"][0]["credits"], 2.875)
        self.assertEqual(week["kpi"]["tokens"], 15)
        self.assertEqual(week["kpi"]["requests"], 1)
        self.assertFalse(other["tools"])
