import unittest
from datetime import datetime, timezone

import scanner


def _utc(*parts):
    return datetime(*parts, tzinfo=timezone.utc).timestamp()


def _at(ts, tool="codex", out=0, model="gpt-5", **extra):
    row = {
        "ts": ts,
        "day": datetime.fromtimestamp(ts).astimezone().date().isoformat(),
        "tool": tool,
        "model": model,
        "in": 0,
        "out": out,
        "cr": 0,
        "cw": 0,
    }
    row.update(extra)
    return row


class LocalWeekTests(unittest.TestCase):
    def setUp(self):
        self.now = 1_765_000_000.0  # 2025-12-06 12:26:40 UTC, mid-day locally too
        self.end = self.now + 3 * 86400
        self.start = self.end - scanner._WEEK_SECONDS

    def week(self, **extra):
        bucket = {"used_percent": 40, "window_minutes": 10080, "resets_at": self.end}
        bucket.update(extra)
        return bucket

    def annotate(self, quotas, events, history_pending=False, history_unavailable=0):
        return scanner._annotate_local_weeks(
            quotas, events, history_pending=history_pending,
            history_unavailable=history_unavailable, now=self.now)

    def test_window_includes_start_and_excludes_reset_across_midnight(self):
        # The reset is three days ahead, so the start falls on an earlier calendar day.
        before = _at(self.start - 1, out=9)
        at_start = _at(self.start, out=10)
        next_day = _at(self.start + 86400 + 3600, out=20)
        at_end = _at(self.end, out=40)
        same_morning = _at(self.start + 60, out=5, cr=1, reason=2)
        quotas = {"codex": {"source": "app_server", "secondary": self.week(), "primary": {
            "used_percent": 10, "window_minutes": 300, "resets_at": self.now + 3600,
        }}}
        result = self.annotate(quotas, [before, at_start, next_day, at_end, same_morning])
        row = result["codex"]["local_weeks"][0]
        self.assertEqual(row["slot"], "secondary")
        self.assertEqual(row["start"], self.start)
        self.assertEqual(row["end"], self.end)
        self.assertEqual(row["tokens"], 10 + 20 + 5 + 1 + 2)
        self.assertNotIn("local_weeks", quotas["codex"])
        self.assertEqual(len(result["codex"]["local_weeks"]), 1)

    def test_primary_week_is_recognized_without_binding_the_slot_name(self):
        quotas = {"codex": {"primary": self.week(), "secondary": {
            "used_percent": 1, "window_minutes": 300, "resets_at": self.end,
        }}}
        row = self.annotate(quotas, [_at(self.start + 5, out=7)])["codex"]["local_weeks"][0]
        self.assertEqual(row["slot"], "primary")
        self.assertEqual(row["tokens"], 7)

    def test_missing_expired_and_pending_history_are_unknown(self):
        expired = self.week(resets_at=self.now - 10)
        missing = self.week(resets_at=None)
        live = self.week()
        quotas = {"codex": {"primary": live, "buckets": [expired, missing]}}
        pending = self.annotate(quotas, [_at(self.start + 5, out=50)], history_pending=True)
        self.assertIsNone(pending["codex"]["local_weeks"][0]["tokens"])
        self.assertEqual(pending["codex"]["local_weeks"][0]["start"], self.start)
        self.assertTrue(all(row["tokens"] is None for row in pending["codex"]["local_weeks"][1:]))

        counted = self.annotate({"mcode": {"buckets": [live]}}, [
            _at(self.start - 5, tool="mcode", out=1),
            _at(self.start + 5, tool="mcode", out=4),
        ], history_pending=True)
        self.assertEqual(counted["mcode"]["local_weeks"][0]["tokens"], 4)

    def test_empty_log_is_unknown_until_an_event_proves_coverage(self):
        bucket = {"id": "weekly", "key": "grok:weekly", "window_minutes": 10080, "resets_at": self.end}
        empty = self.annotate({"grok": {"buckets": [bucket]}}, [])["grok"]["local_weeks"][0]
        self.assertIsNone(empty["tokens"])
        self.assertEqual(empty["key"], "grok:weekly")
        # A zero-token event before the opening still proves the log reaches it.
        covered = self.annotate({"grok": {"buckets": [bucket]}}, [
            _at(self.start - 1, tool="grok", out=0),
        ])["grok"]["local_weeks"][0]
        self.assertEqual(covered["tokens"], 0)
        self.assertEqual(covered["start"], self.start)

    def test_grok_month_and_minimax_five_hour_are_skipped(self):
        quotas = {
            "grok": {"buckets": [{"id": "monthly", "window_minutes": 43200, "resets_at": self.end}]},
            "mcode": {"buckets": [
                {"key": "mcode::300", "window_minutes": 300, "resets_at": self.now + 1000},
                {"key": "mcode::10080", "window_minutes": 10080, "resets_at": self.end},
            ]},
        }
        result = self.annotate(quotas, [
            _at(self.start - 1, tool="grok", out=1),
            _at(self.start + 1, tool="grok", out=8),
            _at(self.start - 1, tool="mcode", out=1),
            _at(self.start + 1, tool="mcode", out=6),
        ])
        self.assertNotIn("local_weeks", result["grok"])
        rows = result["mcode"]["local_weeks"]
        self.assertEqual([row["key"] for row in rows], ["mcode::10080"])
        self.assertEqual(rows[0]["tokens"], 6)

    def test_antigravity_pools_do_not_share_events(self):
        quotas = {"antigravity": {"source": "provider", "buckets": [
            {"key": "antigravity:gemini_7d", "window_minutes": 10080, "resets_at": self.end},
            {"key": "antigravity:cg_7d", "window_minutes": 10080, "resets_at": self.end},
            {"key": "antigravity:gemini_5h", "window_minutes": 300, "resets_at": self.now + 1000},
            {"id": "argon_7d", "window_minutes": 10080, "resets_at": self.end},
        ]}}
        events = [
            _at(self.start + 10, tool="antigravity", model="gemini-3", out=11),
            _at(self.start + 10, tool="antigravity", model="claude-sonnet", out=22),
            _at(self.start + 10, tool="antigravity", model="gpt-5", out=3),
            _at(self.start + 10, tool="antigravity", model="gemini-argon", out=100),
            _at(self.start - 5, tool="antigravity", model="gemini-3", out=50),
        ]
        rows = {row["key"]: row["tokens"] for row in self.annotate(quotas, events)["antigravity"]["local_weeks"]}
        self.assertEqual(rows, {"antigravity:gemini_7d": 11, "antigravity:cg_7d": 25})

    def test_codex_compaction_is_counted_once(self):
        ranged = scanner._RangedEvents()
        first = _at(self.start + 10, out=100, codex_compaction_id="same")
        replay = _at(self.start + 20, out=999, codex_compaction_id="same")
        extra = _at(self.start + 30, out=4)
        ranged.add_hot(0, [first, replay, extra])
        ranged.seal()
        row = self.annotate({"codex": {"primary": self.week()}}, ranged)["codex"]["local_weeks"][0]
        self.assertEqual(row["tokens"], 104)

    def test_unavailable_codex_archive_is_unknown_without_blocking_other_tools(self):
        ranged = scanner._RangedEvents(history_unavailable=2)
        ranged.add_hot(0, [_at(self.start + 5, out=50)])
        ranged.seal()
        codex = self.annotate({"codex": {"primary": self.week()}}, ranged)["codex"]["local_weeks"][0]
        self.assertIsNone(codex["tokens"])
        self.assertEqual(codex["start"], self.start)
        counted = self.annotate(
            {"mcode": {"buckets": [self.week(key="mcode::10080")]}},
            [_at(self.start - 2, tool="mcode", out=1), _at(self.start + 5, tool="mcode", out=4)],
            history_unavailable=2,
        )["mcode"]["local_weeks"][0]
        self.assertEqual(counted["tokens"], 4)

    def test_log_that_starts_inside_the_window_is_unknown(self):
        bucket = {"id": "weekly", "key": "grok:weekly", "window_minutes": 10080, "resets_at": self.end}
        late = self.annotate({"grok": {"buckets": [bucket]}}, [
            _at(self.start, tool="grok", out=9),
            _at(self.start + 10, tool="grok", out=4),
        ])["grok"]["local_weeks"][0]
        self.assertIsNone(late["tokens"])
        covered = self.annotate({"grok": {"buckets": [bucket]}}, [
            _at(self.start - 1, tool="grok", out=0),
            _at(self.start + 10, tool="grok", out=4),
        ])["grok"]["local_weeks"][0]
        self.assertEqual(covered["tokens"], 4)

    def test_early_official_reset_drops_the_previous_cycle(self):
        # Original week would have been Dec 1 12:00 → Dec 8 12:00. On Dec 5 the
        # official reset moves to Dec 12, so the new window opens at Dec 5 12:00.
        now = _utc(2026, 12, 5, 12, 0)
        new_end = _utc(2026, 12, 12, 12, 0)
        new_start = new_end - scanner._WEEK_SECONDS
        self.assertEqual(new_start, now)
        events = [
            _at(_utc(2026, 12, 1, 12, 0), tool="mcode", out=100),
            _at(_utc(2026, 12, 5, 11, 0), tool="mcode", out=40),
            _at(new_start, tool="mcode", out=7),
            _at(_utc(2026, 12, 7, 12, 0), tool="mcode", out=3),
            _at(new_end, tool="mcode", out=9),
        ]
        row = scanner._annotate_local_weeks(
            {"mcode": {"buckets": [self.week(key="mcode::10080", resets_at=new_end)]}},
            events, history_pending=False, now=now,
        )["mcode"]["local_weeks"][0]
        self.assertEqual(row["start"], new_start)
        self.assertEqual(row["end"], new_end)
        self.assertEqual(row["tokens"], 10)

    def test_grok_official_start_wins_over_the_seven_day_fallback(self):
        now = _utc(2026, 12, 5, 12, 0)
        new_end = _utc(2026, 12, 12, 12, 0)
        official = _utc(2026, 12, 6, 9, 0)
        self.assertNotEqual(official, new_end - scanner._WEEK_SECONDS)
        events = [
            _at(_utc(2026, 12, 4, 12, 0), tool="grok", out=1),
            _at(_utc(2026, 12, 5, 18, 0), tool="grok", out=50),
            _at(official, tool="grok", out=9),
        ]
        bucket = {
            "id": "weekly", "key": "grok:weekly", "window_minutes": 10080,
            "resets_at": new_end, "starts_at": official,
        }
        row = scanner._annotate_local_weeks(
            {"grok": {"buckets": [bucket]}}, events, history_pending=False, now=now,
        )["grok"]["local_weeks"][0]
        self.assertEqual(row["start"], official)
        self.assertEqual(row["tokens"], 9)
        invalid = dict(bucket, starts_at=new_end)
        fallback = scanner._annotate_local_weeks(
            {"grok": {"buckets": [invalid]}}, events, history_pending=False, now=now,
        )["grok"]["local_weeks"][0]
        self.assertEqual(fallback["start"], new_end - scanner._WEEK_SECONDS)
        self.assertEqual(fallback["tokens"], 59)


if __name__ == "__main__":
    unittest.main()
