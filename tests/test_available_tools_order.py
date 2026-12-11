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
        # not affect the today view. Qoder and Grok have quota only, so they
        # stay off the chips and cards.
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
        self.assertEqual([row["tool"] for row in today["available_tools"]], usage_desc)
        self.assertEqual([row["tokens"] for row in today["available_tools"]], [200, 140, 50, 10, 5])
        self.assertEqual(
            [row["tool"] for row in today["available_tools"]],
            [row["tool"] for row in today["tools"]],
        )
        self.assertTrue(all(row["tokens"] > 0 for row in today["tools"]))
        for name in ("qoder", "grok"):
            self.assertNotIn(name, [row["tool"] for row in today["available_tools"]])
            self.assertNotIn(name, [row["tool"] for row in today["tools"]])
            self.assertIn(name, today["quotas"])
        self.assertNotIn("grokbot", [row["tool"] for row in today["available_tools"]])
        self.assertEqual(today["grokbot"], grokbot)
        # Selecting one tool must not pull quota-only chips ahead of usage.
        self.assertEqual(filtered["available_tools"], today["available_tools"])
        self.assertEqual([row["tool"] for row in filtered["tools"]], ["codex"])
        # The yesterday spike counts only in the wider range. Quota-only tools stay hidden.
        self.assertEqual(week["available_tools"][0]["tool"], "antigravity")
        self.assertEqual(week["available_tools"][0]["tokens"], 1_000_009)
        self.assertTrue(all(row["tokens"] > 0 for row in week["available_tools"]))
        self.assertNotIn("qoder", [row["tool"] for row in week["available_tools"]])
        self.assertNotIn("grok", [row["tool"] for row in week["tools"]])

    def test_every_range_hides_quota_without_usage_and_keeps_real_usage(self):
        now = datetime.now().astimezone()
        today = now.date()
        yesterday = now - timedelta(days=1)
        long_ago = now - timedelta(days=40)
        events = [
            _event("codex", 50, now),
            _event("qoder", 20, yesterday),
            _event("grok", 15, long_ago),
        ]
        quotas = {
            "qoder": {"source": "qoder_cli", "credit_buckets": [{"remaining": 3, "total": 10}]},
            "grok": {"source": "session_log", "buckets": [{"id": "weekly", "used_percent": 18,
                     "resets_at": now.timestamp() + 86400}]},
            "mcode": {"buckets": [{"used_percent": 10}]},
        }
        budget = {"source": "local_custom", "is_custom": True, "unit": "credits", "used_percent": 40}
        unavailable = {"quota": None, "status": {"state": "unavailable"}}

        def covers(when, key):
            day = when.date()
            if key == "today":
                return day == today
            if key == "week":
                return today - timedelta(days=today.weekday()) <= day <= today
            if key == "month":
                return day.year == today.year and day.month == today.month and day <= today
            if key == "all":
                return day <= today
            raise AssertionError(key)

        with patch.multiple(
            scanner, _MEM_OBSERVED_TS=-1.0, _MEM_OBSERVED_RATES={},
        ), patch.object(scanner, "scan_all_events", return_value=(events, quotas, 0)), \
                patch.object(scanner, "trigger_background_sync_if_stale"), \
                patch.object(scanner, "_observe_evo_telemetry", return_value=(0, 0)), \
                patch.object(scanner, "select_antigravity_quota", return_value=(unavailable, False)), \
                patch.object(scanner, "select_codex_quota", return_value=(None, unavailable["status"])), \
                patch.object(scanner, "fetch_minimax_quota", return_value=(None, unavailable["status"])), \
                patch.object(scanner, "fetch_qoder_quota", return_value=None), \
                patch.object(scanner, "_droid_credit_budget", return_value=budget), \
                patch.object(scanner, "grokbot_activity", return_value=None):
            views = {key: scanner.build_telemetry(key, "all") for key in ("today", "week", "month", "all")}
            filtered = scanner.build_telemetry("today", "codex")

        for key, view in views.items():
            names = [row["tool"] for row in view["available_tools"]]
            cards = [row["tool"] for row in view["tools"]]
            self.assertEqual(names, cards, key)
            self.assertIn("codex", names, key)
            self.assertEqual("qoder" in names, covers(yesterday, key), key)
            self.assertNotIn("mcode", names, key)
            self.assertNotIn("droid", names, key)
            self.assertEqual("grok" in names, covers(long_ago, key), key)
            self.assertIn("mcode", view["quotas"])
            self.assertIn("grok", view["quotas"])
            self.assertIn("qoder", view["quotas"])
            if "qoder" in names:
                qoder = next(row for row in view["tools"] if row["tool"] == "qoder")
                self.assertEqual(qoder["tokens"], 20)
                self.assertEqual(qoder["quota"], quotas["qoder"])
            if "grok" in names:
                grok = next(row for row in view["tools"] if row["tool"] == "grok")
                self.assertEqual(grok["tokens"], 15)
                self.assertEqual(grok["quota"]["buckets"][0]["used_percent"], 18)
            else:
                self.assertNotIn("grok", cards)
        self.assertEqual([row["tool"] for row in filtered["available_tools"]],
                         [row["tool"] for row in views["today"]["available_tools"]])
        self.assertEqual([row["tool"] for row in filtered["tools"]], ["codex"])
        self.assertNotIn("qoder", [row["tool"] for row in views["today"]["tools"]])

        credit = {
            "tool": "qoder", "model": "test-model", "session": "qoder-credits",
            "day": today.isoformat(), "hour": now.hour, "ts": now.timestamp(),
            "in": 0, "out": 0, "cr": 0, "cw": 0, "credits": 0.5,
        }
        with patch.multiple(
            scanner, _MEM_OBSERVED_TS=-1.0, _MEM_OBSERVED_RATES={},
        ), patch.object(scanner, "scan_all_events", return_value=([credit], {"qoder": quotas["qoder"]}, 0)), \
                patch.object(scanner, "trigger_background_sync_if_stale"), \
                patch.object(scanner, "_observe_evo_telemetry", return_value=(0, 0)), \
                patch.object(scanner, "select_antigravity_quota", return_value=(unavailable, False)), \
                patch.object(scanner, "select_codex_quota", return_value=(None, unavailable["status"])), \
                patch.object(scanner, "fetch_minimax_quota", return_value=(None, unavailable["status"])), \
                patch.object(scanner, "fetch_qoder_quota", return_value=None), \
                patch.object(scanner, "_droid_credit_budget", return_value=None), \
                patch.object(scanner, "grokbot_activity", return_value=None):
            charged = scanner.build_telemetry("today", "all")
        self.assertEqual([row["tool"] for row in charged["available_tools"]], ["qoder"])
        self.assertEqual(charged["tools"][0]["credits"], 0.5)
        self.assertEqual(charged["tools"][0]["tokens"], 0)
        self.assertEqual(charged["tools"][0]["quota"], quotas["qoder"])
        self.assertEqual(charged["kpi"]["requests"], 0)
