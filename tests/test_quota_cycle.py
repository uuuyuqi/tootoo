import unittest
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

import scanner


def _utc(*parts):
    return datetime(*parts, tzinfo=timezone.utc).timestamp()


def _at(ts, tool="codex", out=0, model="gpt-5", **extra):
    dt = datetime.fromtimestamp(ts).astimezone()
    row = {
        "ts": ts,
        "day": dt.date().isoformat(),
        "hour": dt.hour,
        "tool": tool,
        "model": model,
        "session": "s1",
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
            _at(self.start - 5, tool="antigravity", model="claude-sonnet", out=70),
        ]
        rows = {row["key"]: row["tokens"] for row in self.annotate(quotas, events)["antigravity"]["local_weeks"]}
        self.assertEqual(rows, {"antigravity:gemini_7d": 11, "antigravity:cg_7d": 25})

    def test_antigravity_pool_coverage_is_per_model_group(self):
        quotas = {"antigravity": {"source": "provider", "buckets": [
            {"key": "antigravity:gemini_7d", "window_minutes": 10080, "resets_at": self.end},
            {"key": "antigravity:cg_7d", "window_minutes": 10080, "resets_at": self.end},
        ]}}
        # Only Gemini records (pre-window + in-window) -> cg must be None, not 0.
        gemini_only = self.annotate(quotas, [
            _at(self.start - 5, tool="antigravity", model="gemini-3", out=50),
            _at(self.start + 10, tool="antigravity", model="gemini-3", out=11),
        ])["antigravity"]["local_weeks"]
        self.assertEqual(
            {row["key"]: row["tokens"] for row in gemini_only},
            {"antigravity:gemini_7d": 11, "antigravity:cg_7d": None},
        )

        # Gemini covered with zero in-window usage -> gemini is 0, cg is still None.
        gemini_zero = self.annotate(quotas, [
            _at(self.start - 5, tool="antigravity", model="gemini-3", out=0),
        ])["antigravity"]["local_weeks"]
        self.assertEqual(
            {row["key"]: row["tokens"] for row in gemini_zero},
            {"antigravity:gemini_7d": 0, "antigravity:cg_7d": None},
        )

        # Pre-window Gemini does not cover an in-window Claude/GPT event.
        cg_uncovered = self.annotate(quotas, [
            _at(self.start - 5, tool="antigravity", model="gemini-3", out=50),
            _at(self.start + 10, tool="antigravity", model="claude-sonnet", out=22),
        ])["antigravity"]["local_weeks"]
        self.assertEqual(
            {row["key"]: row["tokens"] for row in cg_uncovered},
            {"antigravity:gemini_7d": 0, "antigravity:cg_7d": None},
        )

        # Unknown/missing Antigravity models cannot prove Gemini coverage.
        unknown_only = self.annotate(quotas, [
            _at(self.start - 5, tool="antigravity", model="unknown", out=50),
            _at(self.start - 5, tool="antigravity", model="", out=10),
        ])["antigravity"]["local_weeks"]
        self.assertEqual(
            {row["key"]: row["tokens"] for row in unknown_only},
            {"antigravity:gemini_7d": None, "antigravity:cg_7d": None},
        )

        # Argon events cannot cover either Gemini or cg.
        argon_only = self.annotate(quotas, [
            _at(self.start - 5, tool="antigravity", model="gemini-argon", out=50),
        ])["antigravity"]["local_weeks"]
        self.assertEqual(
            {row["key"]: row["tokens"] for row in argon_only},
            {"antigravity:gemini_7d": None, "antigravity:cg_7d": None},
        )

        # Covered cg with 0 in-window usage stays 0 while uncovered Gemini stays None.
        cg_zero = self.annotate(quotas, [
            _at(self.start - 5, tool="antigravity", model="claude-sonnet", out=0),
        ])["antigravity"]["local_weeks"]
        self.assertEqual(
            {row["key"]: row["tokens"] for row in cg_zero},
            {"antigravity:gemini_7d": None, "antigravity:cg_7d": 0},
        )

    def test_minimax_model_specific_weekly_buckets_keep_separate_coverage(self):
        quotas = {"mcode": {"source": "mmx_cli", "buckets": [
            {"key": "mcode:Model-A:10080", "model_group": "Model-A", "window_minutes": 10080, "resets_at": self.end},
            {"key": "mcode:Model-B:10080", "model_group": "Model-B", "window_minutes": 10080, "resets_at": self.end},
        ]}}
        events = [
            _at(self.start - 5, tool="mcode", model="Model-A", out=9),
            _at(self.start + 10, tool="mcode", model="Model-A", out=42),
        ]
        rows = {row["key"]: row["tokens"] for row in self.annotate(quotas, events)["mcode"]["local_weeks"]}
        self.assertEqual(rows, {"mcode:Model-A:10080": 42, "mcode:Model-B:10080": None})

        # A shared general bucket still covers and aggregates across models.
        shared = {"mcode": {"source": "mmx_cli", "buckets": [
            {"key": "mcode::10080", "model_group": "", "window_minutes": 10080, "resets_at": self.end},
        ]}}
        self.assertEqual(self.annotate(shared, events)["mcode"]["local_weeks"][0]["tokens"], 42)

    def test_timezone_shifted_cached_day_still_counts_opening_tokens(self):
        # Simulate an event cached in an earlier timezone whose stored `day` is one day behind.
        cached_ev = _at(self.start + 60, tool="grok", out=123)
        cached_ev["day"] = (datetime.fromtimestamp(self.start).astimezone().date() - timedelta(days=1)).isoformat()
        pre_ev = _at(self.start - 5, tool="grok", out=1)
        quotas = {"grok": {"buckets": [
            {"id": "weekly", "key": "grok:weekly", "window_minutes": 10080, "resets_at": self.end},
        ]}}
        ranged = scanner._RangedEvents()
        ranged.add_hot(0, [pre_ev, cached_ev])
        ranged.seal()
        self.assertEqual(self.annotate(quotas, ranged)["grok"]["local_weeks"][0]["tokens"], 123)

    def test_hydrate_caches_local_week_earliest_for_add_hot(self):
        evs = [
            {"ts": self.start - 5, "model": "gemini-3", "in": 0, "out": 1, "cr": 0, "cw": 0},
            {"ts": self.start + 10, "model": "claude-sonnet", "in": 0, "out": 2, "cr": 0, "cw": 0},
        ]
        parsed = {"events": evs, "project": "p"}
        self.assertTrue(scanner._hydrate_parsed("antigravity", "/tmp/agy.db", parsed))
        self.assertEqual(parsed["local_week_earliest"], {"gemini": self.start - 5, "cg": self.start + 10})

        ranged = scanner._RangedEvents()
        with patch.object(scanner, "_local_week_pool_keys", side_effect=AssertionError("unexpected per-event scan")):
            ranged.add_hot(0, parsed["events"], tool="antigravity", earliest=parsed["local_week_earliest"])
        ranged.seal()
        self.assertEqual(ranged.earliest, {
            ("antigravity", "gemini"): self.start - 5,
            ("antigravity", "cg"): self.start + 10,
        })

    def test_weekly_sum_scans_only_current_window_and_today_skips_old_records(self):
        now_dt = datetime.now().astimezone()
        now_ts = now_dt.timestamp()
        end_ts = now_ts + 3 * 86400
        start_ts = end_ts - scanner._WEEK_SECONDS
        start_date = datetime.fromtimestamp(start_ts).astimezone().date()
        end_date = datetime.fromtimestamp(end_ts).astimezone().date()
        min_day = (start_date - timedelta(days=1)).isoformat()
        max_day = (end_date + timedelta(days=1)).isoformat()

        ranged = scanner._RangedEvents()
        old_events = [
            _at(start_ts - days * 86400, tool="antigravity", model="gemini-3", out=100)
            for days in range(10, 70)
        ] + [
            _at(start_ts - days * 86400, tool="grok", model="grok-4", out=200)
            for days in range(10, 70)
        ]
        today_ts = max(now_ts - 60, now_dt.replace(hour=0, minute=0, second=1, microsecond=0).timestamp())
        week_events = [
            _at(start_ts + 60, tool="antigravity", model="gemini-3", out=15),
            _at(today_ts, tool="antigravity", model="gemini-3", out=5),
            _at(today_ts, tool="grok", model="grok-4", out=8),
        ]
        ranged.add_hot(0, old_events + week_events)
        ranged.seal()

        quotas = {
            "antigravity": {"source": "provider", "buckets": [
                {"key": "antigravity:gemini_7d", "window_minutes": 10080, "resets_at": end_ts},
                {"key": "antigravity:cg_7d", "window_minutes": 10080, "resets_at": end_ts},
            ]},
            "grok": {"source": "session_log", "buckets": [
                {"id": "weekly", "key": "grok:weekly", "window_minutes": 10080, "resets_at": end_ts},
            ]},
        }

        calls = []
        visited = []
        orig_iter = ranged.iter_range

        def spy_iter(minimum="0000-01-01", maximum="9999-12-31"):
            calls.append((minimum, maximum))
            for ev in orig_iter(minimum, maximum):
                visited.append(ev)
                yield ev

        with patch.object(ranged, "iter_range", side_effect=spy_iter):
            annotated = scanner._annotate_local_weeks(
                quotas, ranged, history_pending=False, now=now_ts,
            )

        self.assertEqual(calls, [(min_day, max_day)])
        self.assertTrue(all(ev["day"] >= min_day for ev in visited))
        self.assertEqual(
            {row["key"]: row["tokens"] for row in annotated["antigravity"]["local_weeks"]},
            {"antigravity:gemini_7d": 20, "antigravity:cg_7d": None},
        )
        self.assertEqual(annotated["grok"]["local_weeks"][0]["tokens"], 8)

        # Today-tab build_telemetry must not walk old records either.
        calls.clear()
        visited.clear()
        with (
            patch.object(ranged, "iter_range", side_effect=spy_iter),
            patch.object(scanner, "trigger_background_sync_if_stale"),
            patch.object(scanner, "scan_all_events", return_value=(ranged, quotas, 0.1)),
            patch.object(
                scanner, "select_antigravity_quota",
                return_value=({"quota": quotas["antigravity"], "status": "ok"}, False),
            ),
            patch.object(scanner, "select_codex_quota", return_value=(None, None)),
            patch.object(scanner, "fetch_minimax_quota", return_value=(None, None)),
            patch.object(scanner, "grokbot_activity", return_value=None),
            patch.object(scanner, "_observe_evo_telemetry", return_value=(0, 0)),
            patch.object(scanner, "calibrate_observed_rates", return_value={}),
        ):
            telemetry = scanner.build_telemetry(range_key="today", tool_filter="all")

        self.assertTrue(calls)
        self.assertTrue(all(minimum >= min_day for minimum, _ in calls))
        self.assertTrue(all(ev["day"] >= min_day for ev in visited))
        agy_rows = {row["key"]: row["tokens"] for row in telemetry["quotas"]["antigravity"]["local_weeks"]}
        self.assertEqual(agy_rows, {"antigravity:gemini_7d": 20, "antigravity:cg_7d": None})
        self.assertEqual(telemetry["quotas"]["grok"]["local_weeks"][0]["tokens"], 8)

    def test_plain_list_separates_summation_range_from_coverage_probe(self):
        # When coverage is already proved within [min_day, max_day], old events are not scanned.
        same_day_before = _at(self.start - 60, tool="grok", out=50)
        in_win = _at(self.start + 60, tool="grok", out=12)
        old_ev = _at(self.start - 20 * 86400, tool="grok", out=999)
        start_date = datetime.fromtimestamp(self.start).astimezone().date()
        end_date = datetime.fromtimestamp(self.end).astimezone().date()
        min_day = (start_date - timedelta(days=1)).isoformat()
        max_day = (end_date + timedelta(days=1)).isoformat()
        quotas = {"grok": {"buckets": [
            {"id": "weekly", "key": "grok:weekly", "window_minutes": 10080, "resets_at": self.end},
        ]}}

        ranges = []
        orig = scanner._iter_window

        def spy_window(events, minimum, maximum):
            ranges.append((minimum, maximum))
            return orig(events, minimum, maximum)

        with patch.object(scanner, "_iter_window", side_effect=spy_window):
            res = self.annotate(quotas, [old_ev, same_day_before, in_win])
        self.assertEqual(res["grok"]["local_weeks"][0]["tokens"], 12)
        self.assertEqual(ranges, [(min_day, max_day)])

        # When pre-min_day coverage is needed, summation still uses [min_day, max_day]
        # and the coverage probe uses a separate bounded pre-window call.
        ranges.clear()
        prev_day = (start_date - timedelta(days=2)).isoformat()
        with patch.object(scanner, "_iter_window", side_effect=spy_window):
            res2 = self.annotate(quotas, [old_ev, in_win])
        self.assertEqual(res2["grok"]["local_weeks"][0]["tokens"], 12)
        self.assertEqual(ranges, [(min_day, max_day), ("0000-01-01", prev_day)])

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