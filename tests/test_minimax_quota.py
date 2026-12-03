import json
from pathlib import Path
import os
import subprocess
import tempfile
import threading
import time
import unittest
from unittest.mock import patch

import minimax_quota as mm


class MiniMaxQuotaTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(self.enterContext(tempfile.TemporaryDirectory())).resolve()
        self.home = self.root / "home"
        self.profile = self.home / ".mmx"
        self.profile.mkdir(parents=True)
        self.config = self.profile / "config.json"
        self.prefix = self.root / "npm"
        self.link = self.prefix / "bin/mmx"
        self.link.parent.mkdir(parents=True)
        self.target = self.prefix / "lib/node_modules/mmx-cli/dist/mmx.mjs"
        self.target.parent.mkdir(parents=True)
        self.target.touch(mode=0o700)
        self.link.symlink_to(self.target)
        self.enterContext(patch.object(mm, "_slot", None))
        self.enterContext(patch.object(mm, "_PREFIXES", (self.prefix,)))
        self.enterContext(patch.dict(os.environ, {"MMX_CONFIG_DIR": "", "TOOTOO_MMX_QUOTA": ""}))

    def configure(self):
        self.config.write_text("this is intentionally not parsed by TooToo")
        self.config.chmod(0o600)

    def payload(self, now):
        return {"model_remains": [{
            "model_name": "general", "current_interval_remaining_percent": 73,
            "end_time": int((now + 120) * 1000), "current_weekly_status": 1,
            "current_weekly_total_count": 100, "current_weekly_usage_count": 0,
            "weekly_end_time": int((now + 5000) * 1000),
        }, {"model_name": "video", "current_interval_remaining_percent": 20}], "plan_name": "Plus"}

    def test_real_mmx_json_shape_and_expired_windows(self):
        now = 1796281112
        q, error = mm._parse(self.payload(now), now)
        self.assertEqual((q["plan"], q["source"], error), ("Plus", "mmx_cli", ""))
        self.assertEqual([(b["window_minutes"], b["used_percent"], b["resets_at"]) for b in q["buckets"]],
                         [(300, 27, now + 120), (10080, 100, now + 5000)])
        row = self.payload(now)
        row["model_remains"][0].update(end_time=(now - 1)*1000, current_weekly_status=3)
        self.assertEqual(mm._parse(row, now), (None, "no_quota"))
        self.assertEqual(mm._parse({"base_resp": {"status_code": 1004}}, now), (None, "auth"))
        self.assertEqual(mm._parse({"available_amount": "123"}, now), (None, "no_quota"))

    def test_only_supported_installed_cli_with_existing_config_is_probed(self):
        with patch.object(mm, "_run") as launch:
            self.assertEqual(mm.fetch_minimax_quota(self.home), (None, {"state": "unconfigured"}))
            self.configure()
            with patch.dict(os.environ, {"TOOTOO_MMX_QUOTA": "off"}):
                self.assertEqual(mm.fetch_minimax_quota(self.home), (None, {"state": "off"}))
            self.link.unlink()
            self.link.symlink_to("/bin/sh")
            self.assertEqual(mm.fetch_minimax_quota(self.home), (None, {"state": "unconfigured"}))
            launch.assert_not_called()

    def test_command_is_noninteractive_and_receives_no_ambient_key(self):
        self.configure()
        with patch.dict(os.environ, {"MINIMAX_API_KEY": "dummy", "NODE_OPTIONS": "--dummy"}):
            with patch.object(mm.subprocess, "run") as command:
                mm._run(mm._settings(self.home)[0])
        args, opts = command.call_args
        self.assertEqual(args[0][1:], ["quota", "show", "--non-interactive", "--quiet",
                                     "--output", "json", "--timeout", "6"])
        self.assertEqual(opts["stdin"], subprocess.DEVNULL)
        self.assertEqual(opts["stderr"], subprocess.DEVNULL)
        self.assertEqual(set(opts["env"]), {"HOME", "MMX_CONFIG_DIR", "PATH", "CI"})

    def test_no_cross_profile_cache_and_sse_notification(self):
        self.configure()
        notified = threading.Semaphore(0)
        payload = json.dumps(self.payload(time.time())).encode()
        with patch.object(mm, "publish", notified.release), patch.object(mm, "_run") as launch:
            launch.return_value = subprocess.CompletedProcess([], 0, stdout=payload)
            self.assertEqual(mm.fetch_minimax_quota(self.home), (None, {"state": "loading", "reason": ""}))
            self.assertTrue(notified.acquire(timeout=2))
            self.assertEqual(mm.fetch_minimax_quota(self.home)[0]["buckets"][0]["used_percent"], 27)
            launch.side_effect = OSError("temporary")
            mm._slot["next"] = 0
            self.assertIsNotNone(mm.fetch_minimax_quota(self.home)[0])
            self.assertTrue(notified.acquire(timeout=2))
            self.assertEqual(mm.fetch_minimax_quota(self.home)[1]["state"], "cached")
            self.config.unlink()
            self.assertEqual(mm.fetch_minimax_quota(self.home), (None, {"state": "unconfigured"}))
            self.configure()
            self.assertIsNone(mm.fetch_minimax_quota(self.home)[0])
            self.assertTrue(notified.acquire(timeout=2))
