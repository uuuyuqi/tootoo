import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import scanner


WEEKLY = "USAGE_PERIOD_TYPE_WEEKLY"
START = "2026-11-23T07:00:00Z"
END = "2026-11-30T07:00:00.123456+00:00"


def billing(hour, **overrides):
    return {
        "msg": "billing: fetched credits config",
        "ts": f"2026-11-28T{hour:02}:00:00Z",
        "ctx": {
            "subscriptionTier": "SuperGrok",
            "config": {
                "currentPeriod": {"type": WEEKLY, "start": START, "end": END},
                "isUnifiedBillingUser": True,
                **overrides,
            },
        },
    }


class GrokCliQuotaTests(unittest.TestCase):
    def setUp(self):
        self.home = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.logs = self.home / ".grok" / "logs"
        self.logs.mkdir(parents=True)

    def log(self, *records, name="unified.jsonl"):
        path = self.logs / name
        path.write_text("".join(json.dumps(row) + "\n" for row in records), encoding="utf-8")
        return path

    def test_uses_newest_valid_ts_not_line_order_and_preserves_usage_events(self):
        usage = {
            "msg": "shell.turn.inference_done", "ts": "2026-11-28T06:00:00Z",
            "ctx": {"prompt_tokens": 20, "cached_prompt_tokens": 4, "completion_tokens": 5},
        }
        result = scanner.parse_grok_log(str(self.log(
            billing(5, creditUsagePercent=22.0), usage, billing(1, creditUsagePercent=3),
            billing(8, creditUsagePercent=None), billing(9, currentPeriod=None),
        )))
        self.assertEqual(result["quota"], {
            "source": "session_log", "ts": scanner.parse_iso_ts("2026-11-28T05:00:00Z"),
            "plan": "SuperGrok", "unified_billing": True,
            "buckets": [{"id": "weekly", "key": "grok:weekly", "label": "周额度",
                         "window_minutes": 10080, "used_percent": 22.0,
                         "resets_at": scanner.parse_iso_ts(END),
                         "starts_at": scanner.parse_iso_ts(START)}],
        })
        self.assertEqual([(e["in"], e["cr"], e["out"]) for e in result["events"]], [(16, 4, 5)])

    def test_omitted_zero_clamp_monthly_and_inferred_windows(self):
        for overrides, expected in [
            ({}, ("weekly", 10080, 0.0)),
            ({"creditUsagePercent": -3}, ("weekly", 10080, 0.0)),
            ({"creditUsagePercent": 105}, ("weekly", 10080, 100.0)),
            ({"currentPeriod": {"type": "USAGE_PERIOD_TYPE_MONTHLY"}, "billingPeriodEnd": END}, ("monthly", 43200, 0.0)),
            ({"currentPeriod": {"start": START, "end": END}}, ("current", 10080, 0.0)),
        ]:
            with self.subTest(overrides=overrides):
                q = scanner.parse_grok_log(str(self.log(billing(4, **overrides))))["quota"]
                b = q["buckets"][0]
                self.assertEqual((b["id"], b["window_minutes"], b["used_percent"]), expected)
                self.assertEqual(b["resets_at"], scanner.parse_iso_ts(END))
                if b["id"] == "monthly":
                    self.assertNotIn("starts_at", b)
                else:
                    self.assertEqual(b["starts_at"], scanner.parse_iso_ts(START))

    def test_legacy_cache_reparsed_and_latest_across_files_reaches_telemetry(self):
        old = self.log(billing(4, creditUsagePercent=50))
        self.log(billing(5), name="rotated.jsonl")
        cache = self.home / ".tootoo"
        cache_dir = str(cache)
        unavailable = {"quota": None, "status": {"state": "unavailable"}}
        with patch.dict(scanner.os.environ, {"CODEX_HOME": str(self.home / ".codex")}), patch.multiple(
            scanner, HOME=str(self.home), CACHE_DIR=cache_dir, CACHE_FILE=str(cache / "cache.json"),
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
                f"grok:{old}": {"sig": scanner._file_sig(str(old)), "data": {"events": [], "project": None}},
            }})
            with patch.object(scanner, "parse_grok_log", wraps=scanner.parse_grok_log) as parse:
                data = scanner.build_telemetry("today", "grok", force=True)
                scanner.build_telemetry("today", "grok", force=True)
            self.assertEqual(parse.call_count, 2)  # Once for each file, including legacy cache.
        self.assertEqual(data["kpi"]["tokens"], 0)
        self.assertEqual(data["kpi"]["requests"], 0)
        self.assertEqual([t["tool"] for t in data["available_tools"]], ["grok"])
        self.assertEqual(data["tools"][0]["tool"], "grok")
        q = data["quotas"]["grok"]
        self.assertEqual(data["tools"][0]["quota"], q)
        self.assertEqual(q["buckets"][0]["used_percent"], 0.0)
        # Keep the reset in telemetry even if expired; the UI shows a status, not stale percent.
        self.assertEqual(q["buckets"][0]["resets_at"], scanner.parse_iso_ts(END))
