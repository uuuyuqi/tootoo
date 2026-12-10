import unittest
from datetime import datetime, timedelta
from unittest.mock import patch

import scanner


def _event(tool, tokens, when):
    return {
        "tool": tool,
        "model": "test-model",
        "session": f"{tool}-session",
        "day": when.date().isoformat(),
        "hour": when.hour,
        "ts": when.timestamp(),
        "in": tokens,
        "out": 0,
        "cr": 0,
        "cw": 0,
    }


class AvailableToolsOrderTests(unittest.TestCase):
    def test_chips_follow_selected_range_usage_not_catalog_order(self):
        now = datetime.now().astimezone()
        yesterday = now - timedelta(days=1)
        # Catalog order is antigravity, codex, qoder, droid, opencode, grok, mcode.
        # Today's usage is the reverse of that, plus a yesterday spike that must
        # not affect the today view. Qoder and Grok have quota only.
        events = [
            _event("codex", 50, now),
            _event("droid", 140, now),
            _event("opencode", 200, now),
            _event("antigravity", 10, now),
            _event("mcode", 5, now),
            _event("antigravity", 999_999, yesterday),
        ]
        quotas = {
            "qoder": {"buckets": [{"used_percent": 12}]},
            "grok": {"buckets": [{"used_percent": 40}]},
        }
        grokbot = {"sessions": 1, "user_messages": 2, "bot_replies": 2, "quota": {"buckets": []}}
        unavailable = {"quota": None, "status": {"state": "unavailable"}}
        with patch.multiple(
            scanner, _MEM_OBSERVED_TS=-1.0, _MEM_OBSERVED_RATES={},
        ), patch.object(scanner, "scan_all_events", return_value=(events, quotas, 0)), \
                patch.object(scanner, "trigger_background_sync_if_stale"), \
                patch.object(scanner, "_observe_evo_telemetry", return_value=(0, 0)), \
                patch.object(scanner, "select_antigravity_quota", return_value=(unavailable, False)), \
                patch.object(scanner, "select_codex_quota", return_value=(None, unavailable["status"])), \
                patch.object(scanner, "fetch_minimax_quota", return_value=(None, unavailable["status"])), \
                patch.object(scanner, "fetch_qoder_quota", return_value=None), \
                patch.object(scanner, "grokbot_activity", return_value=grokbot):
            today = scanner.build_telemetry("today", "all")
            filtered = scanner.build_telemetry("today", "codex")
            week = scanner.build_telemetry("7d", "all")

        usage_desc = ["opencode", "droid", "codex", "antigravity", "mcode"]
        quota_only = ["qoder", "grok"]
        self.assertEqual([row["tool"] for row in today["available_tools"]], usage_desc + quota_only)
        self.assertEqual([row["tokens"] for row in today["available_tools"]], [200, 140, 50, 10, 5, 0, 0])
        self.assertEqual(
            [row["tool"] for row in today["available_tools"] if row["tokens"] > 0],
            [row["tool"] for row in today["tools"] if row["tokens"] > 0],
        )
        self.assertTrue(all(row["tokens"] == 0 for row in today["tools"] if row["tool"] in quota_only))
        self.assertNotIn("grokbot", [row["tool"] for row in today["available_tools"]])
        self.assertEqual(today["grokbot"], grokbot)
        # Selecting one tool must not pull quota-only chips ahead of usage.
        self.assertEqual(filtered["available_tools"], today["available_tools"])
        self.assertEqual([row["tool"] for row in filtered["tools"]], ["codex"])
        # The yesterday spike counts only in the wider range.
        self.assertEqual([row["tool"] for row in week["available_tools"] if row["tokens"] > 0][0], "antigravity")
        self.assertEqual(week["available_tools"][0]["tokens"], 1_000_009)
        self.assertLess(
            week["available_tools"][-2]["tokens"] + week["available_tools"][-1]["tokens"],
            1,
        )
