import json
import os
from pathlib import Path
import tempfile
import threading
import time
import unittest
from unittest.mock import patch

import minimax_quota as mm


class MiniMaxQuotaTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.file = self.root / "minimax_token_plan.json"
        self.enterContext(patch.object(mm, "_slot", None))
        self.enterContext(patch.dict(os.environ, {"TOOTOO_MINIMAX_TOKEN_PLAN_KEY": "", "TOOTOO_MINIMAX_REGION": "global"}))
        self.key = "sk-cp-" + "example_for_test_only"

    def configure(self, region="global"):
        self.file.write_text(json.dumps({"region": region, "key": self.key}))
        self.file.chmod(0o600)

    def payload(self, now):
        return {"base_resp": {"status_code": 0}, "model_remains": [{
            "model_name": "general", "current_interval_remaining_percent": 73,
            "end_time": int((now + 120) * 1000), "current_weekly_status": 1,
            "current_weekly_total_count": 100, "current_weekly_usage_count": 0,
            "weekly_end_time": int((now + 5000) * 1000),
        }, {"model_name": "video", "current_interval_remaining_percent": 20}], "plan_name": "Plus"}

    def test_windows_distinguish_zero_remaining_used_and_expired(self):
        now = 1796281112
        q, error = mm._parse(self.payload(now), now)
        self.assertEqual(error, "")
        self.assertEqual(q["plan"], "Plus")
        self.assertEqual([(b["window_minutes"], b["used_percent"], b["resets_at"]) for b in q["buckets"]],
                         [(300, 27, now + 120), (10080, 100, now + 5000)])
        row = self.payload(now)
        row["model_remains"][0].update(end_time=(now - 1)*1000, current_weekly_status=3)
        self.assertEqual(mm._parse(row, now), (None, "no_quota"))
        row["model_remains"][0].update(end_time=(now + 120)*1000, current_interval_remaining_percent=100)
        q, _ = mm._parse(row, now)
        self.assertEqual(q["buckets"][0]["used_percent"], 0)
        self.assertEqual(q["buckets"][0]["resets_at"], now + 120)
        self.assertEqual(mm._parse({"base_resp": {"status_code": 1004}}, now), (None, "auth"))

    def test_opt_in_private_file_and_no_loading_unconfigured(self):
        with patch.object(mm, "_request") as request:
            self.assertEqual(mm.fetch_minimax_quota(self.root), (None, {"state": "not_configured"}))
            self.configure()
            self.file.chmod(0o644)
            self.assertEqual(mm.fetch_minimax_quota(self.root), (None, {"state": "invalid_config"}))
            self.file.rename(self.root / "elsewhere")
            self.file.symlink_to(self.root / "elsewhere")
            self.assertEqual(mm.fetch_minimax_quota(self.root), (None, {"state": "invalid_config"}))
            request.assert_not_called()

    def test_probe_keeps_good_data_then_clears_on_opt_out_and_wakes_sse(self):
        self.configure("cn")
        notifications = threading.Semaphore(0)
        with patch.object(mm, "publish", notifications.release), patch.object(mm, "_request") as request:
            request.return_value = (200, self.payload(time.time()))
            q, state = mm.fetch_minimax_quota(self.root)
            self.assertIsNone(q)
            self.assertEqual(state["state"], "loading")
            self.assertTrue(notifications.acquire(timeout=2))
            q, state = mm.fetch_minimax_quota(self.root)
            self.assertEqual(q["buckets"][0]["used_percent"], 27)
            request.assert_called_once_with("api.minimaxi.com", "/v1/token_plan/remains", self.key)
            self.assertNotIn(self.key, json.dumps([q, state]))
            request.side_effect = OSError("timeout")
            mm._slot["next"] = 0
            self.assertEqual(mm.fetch_minimax_quota(self.root)[0]["buckets"], q["buckets"])
            self.assertTrue(notifications.acquire(timeout=2))
            self.assertEqual(mm.fetch_minimax_quota(self.root)[1], {"state": "cached", "reason": "network"})
            self.file.unlink()
            self.assertEqual(mm.fetch_minimax_quota(self.root), (None, {"state": "not_configured"}))

    def test_only_explicit_environment_key_is_read_and_takes_precedence(self):
        with patch.dict(os.environ, {"MINIMAX_API_KEY": self.key, "MINIMAX_CODING_API_KEY": self.key}):
            self.assertEqual(mm._settings(self.root), (None, "not_configured"))
        self.configure("global")
        new = "sk-cp-a_different_fake_key"
        with patch.dict(os.environ, {"TOOTOO_MINIMAX_TOKEN_PLAN_KEY": new, "TOOTOO_MINIMAX_REGION": "cn"}):
            self.assertEqual(mm._settings(self.root)[0][1:], ("cn", new))
        with patch.dict(os.environ, {"TOOTOO_MINIMAX_TOKEN_PLAN_KEY": new, "TOOTOO_MINIMAX_REGION": "untrusted"}):
            self.assertEqual(mm._settings(self.root), (None, "invalid_config"))

    def test_request_stops_at_redirect_without_forwarding_credentials(self):
        with patch.object(mm.http.client, "HTTPSConnection") as connect:
            conn = connect.return_value
            conn.getresponse.return_value.status = 302
            self.assertEqual(mm._request("www.minimax.io", "/v1/token_plan/remains", self.key), (302, None))
            connect.assert_called_once_with("www.minimax.io", timeout=5)
            conn.request.assert_called_once()
            conn.close.assert_called_once()
