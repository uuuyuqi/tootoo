import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import qoder_quota as qoder
import scanner

CREDIT = {"total": 100, "remaining": 0, "unit": "credits"}
RESPONSE = {"usage": {
    "userId": "never surface this",
    "userQuota": CREDIT,
    "addOnQuota": {"total": 50, "remaining": 12.5, "unit": "credits"},
    "orgResourcePackage": {"cap": 200, "remaining": 150, "unit": "credits", "available": True},
}, "session": {"total_credits": 4}}
QUOTA = qoder._parse(RESPONSE)

FAKE_CLI = '''
import json, sys, time
for line in sys.stdin:
    req = json.loads(line)
    subtype = req["request"]["subtype"]
    assert req["type"] == "control_request" and subtype in ("initialize", "get_usage_info")
    if subtype == "initialize":
        print(json.dumps({"type":"control_response","response":{"request_id":"wrong","subtype":"success"}}), flush=True)
    body = {} if subtype == "initialize" else PAYLOAD
    if MODE == "timeout":
        time.sleep(30)
    if MODE == "old" and subtype == "get_usage_info":
        result = {"subtype":"error"}
    else:
        result = {"subtype":"success","response":body}
    print(json.dumps({"type":"control_response","response":{"request_id":req["request_id"], **result}}), flush=True)
'''


class QoderQuotaTests(unittest.TestCase):
    def test_account_buckets_are_independent_and_identifiers_not_returned(self):
        self.assertEqual([b["remaining"] for b in QUOTA["credit_buckets"]], [0, 12.5, 150])
        self.assertEqual([b["total"] for b in QUOTA["credit_buckets"]], [100, 50, 200])
        self.assertNotIn("never surface", json.dumps(QUOTA))
        self.assertIsNone(qoder._parse({"session": {"total_credits": 0}}))
        self.assertIsNone(qoder._parse({"usage": {"userQuota": {"total": 100, "unit": "credits"}}}))
        self.assertIsNone(qoder._parse({"usage": {"userQuota": {"unit": "requests", "remaining": 1}}}))
        self.assertIsNone(qoder._parse({"usage": {"orgResourcePackage": {"available": False, "unit": "credits", "remaining": 0}}}))

    def test_sdk_wire_exchange_and_safe_fallbacks(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            cmd = root / ".local/bin/qoder"
            cmd.parent.mkdir(parents=True)
            for mode in ("new", "old", "timeout"):
                cmd.write_text(f"#!{sys.executable}\nMODE = {mode!r}\nPAYLOAD = {RESPONSE!r}\n" + FAKE_CLI)
                cmd.chmod(0o755)
                config = qoder._settings(root)
                self.assertIsNotNone(config)
                self.assertEqual(qoder._query(config, timeout=0.3), QUOTA if mode == "new" else None)

    def test_quota_only_card_without_local_usage(self):
        with patch.object(scanner, "fetch_qoder_quota", return_value=QUOTA), \
                patch.object(scanner, "scan_all_events", return_value=([], {}, 0)), \
                patch.object(scanner, "trigger_background_sync_if_stale"):
            result = scanner.build_telemetry("today", "qoder")
        row = next(t for t in result["tools"] if t["tool"] == "qoder")
        self.assertEqual(row["quota"], QUOTA)
        self.assertEqual(row["tokens"], 0)
        self.assertNotIn("credits", row)


class QoderCliDetectionTests(unittest.TestCase):
    def setUp(self):
        self.home = Path(self.enterContext(tempfile.TemporaryDirectory())).resolve()
        self.enterContext(patch.dict(os.environ))
        os.environ.pop("TOOTOO_QODER_QUOTA", None)
        # Keep host /usr/bin and Homebrew prefixes from satisfying a home-only case.
        self.enterContext(patch.object(qoder, "_PREFIXES", ()))

    def cli(self, path):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text("#!/bin/sh\nexit 0\n")
        path.chmod(0o755)
        return path

    def link(self, path, target):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.symlink_to(target)
        return path

    def extra_home(self):
        return Path(self.enterContext(tempfile.TemporaryDirectory())).resolve()

    def found(self, home=None):
        config = qoder._settings(self.home if home is None else home)
        self.assertIsNotNone(config)
        return config[0]

    def test_versioned_symlink_target_is_accepted(self):
        current = self.cli(self.home / ".qoder/bin/qodercli/qodercli-1.1.93")
        self.cli(self.home / ".qoder/bin/qodercli/qodercli-1.1.85")
        self.cli(self.home / ".qoder/bin/qodercli/qodercli-1.1.100")
        link = self.home / ".local/bin/qodercli"
        link.parent.mkdir(parents=True)
        link.symlink_to(Path("../../.qoder/bin/qodercli/qodercli-1.1.93"))
        self.link(self.home / ".qoder/entry/qoder", self.cli(self.home / ".qoder/pkg/qodercli-1.1.85"))
        found = self.found()
        self.assertEqual(found, current.resolve())
        self.assertEqual(found.name, "qodercli-1.1.93")

    def test_qoder_versioned_symlink_is_accepted(self):
        target = self.cli(self.home / ".qoder/bin/qoder-2.3.4")
        link = self.home / ".local/bin/qoder"
        link.parent.mkdir(parents=True)
        link.symlink_to(Path("../../.qoder/bin/qoder-2.3.4"))
        self.assertEqual(self.found(), target.resolve())

    def test_version_directory_fallback_picks_highest(self):
        for name in ("qodercli-1.1.85", "qodercli-1.1.89", "qodercli-1.1.93", "qodercli-1.1.100",
                     "qodercli-latest", "qoder-9.9.9", "qodercli-1.1.93-evil", "qodercli-v1.1.93", "not-qoder"):
            self.cli(self.home / ".qoder/bin/qodercli" / name)
        skipped = self.home / ".qoder/bin/qodercli/qodercli-2.0.0"
        skipped.write_text("")
        skipped.chmod(0o644)
        outside = self.cli(self.home / "outside/qodercli-9.9.9")
        self.link(self.home / ".qoder/bin/qodercli/qodercli-9.9.9", outside)
        found = self.found()
        self.assertEqual(found.name, "qodercli-1.1.100")

    def test_symlink_to_version_directory_picks_highest(self):
        best = self.cli(self.home / ".qoder/bin/qodercli/qodercli-1.1.100")
        self.cli(self.home / ".qoder/bin/qodercli/qodercli-1.1.93")
        self.link(self.home / ".local/bin/qodercli", self.home / ".qoder/bin/qodercli")
        self.assertEqual(self.found(), best.resolve())

    def test_entry_qoder_file_and_versioned_symlink_are_candidates(self):
        entry = self.cli(self.home / ".qoder/entry/qoder")
        self.assertEqual(self.found(), entry.resolve())
        home = self.extra_home()
        target = self.cli(home / ".qoder/libexec/qodercli-1.1.93")
        self.link(home / ".qoder/entry/qoder", target)
        self.assertEqual(self.found(home), target.resolve())

    def test_unrelated_names_and_locations_are_rejected(self):
        for name in ("qodercli-latest", "qodercli-1.1.93-evil", "qodercli-v1.1.93",
                     "qodercli-1.1.93.exe", "notqoder", "qodercli-1..2", "Qodercli-1.0"):
            with self.subTest(name=name):
                home = self.extra_home()
                target = self.cli(home / ".qoder/bin/qodercli" / name)
                self.link(home / ".local/bin/qodercli", target)
                self.assertIsNone(qoder._settings(home))

        home = self.extra_home()
        outside = self.cli(home / ".local/lib/qodercli-1.1.93")
        self.link(home / ".local/bin/qodercli", outside)
        self.assertIsNone(qoder._settings(home))

        home = self.extra_home()
        self.cli(home / ".qoder/qodercli-1.1.93")
        self.cli(home / "bin/qodercli")
        self.assertIsNone(qoder._settings(home))

        home = self.extra_home()
        other = self.cli(home / ".qoder/other/qodercli-1.0.0")
        self.link(home / ".local/bin/qodercli", other.parent)
        self.assertIsNone(qoder._settings(home))

        home = self.extra_home()
        link = home / ".local/bin/qodercli"
        link.parent.mkdir(parents=True)
        link.symlink_to(link)
        self.assertIsNone(qoder._settings(home))

        target = self.cli(self.home / ".qoder/bin/qodercli/qodercli-1.1.93")
        target.chmod(0o777)
        self.link(self.home / ".local/bin/qodercli", target)
        self.assertIsNone(qoder._settings(self.home))

        home = self.extra_home()
        leaked = self.cli(home / "outside/qodercli-1.1.93")
        self.link(home / ".qoder/entry/qoder", leaked)
        self.assertIsNone(qoder._settings(home))

        prefix = self.home / "prefix"
        placed = self.cli(prefix / "lib/qodercli-1.1.93")
        self.link(prefix / "bin/qodercli", placed)
        with patch.object(qoder, "_PREFIXES", (prefix,)):
            self.assertIsNone(qoder._settings(self.extra_home()))

    def test_exact_names_and_npm_bundle_unchanged(self):
        exact = self.cli(self.home / ".local/bin/qoder")
        self.cli(self.home / ".qoder/bin/qodercli/qodercli-9.9.9")
        self.cli(self.home / ".qoder/entry/qoder")
        self.assertEqual(self.found(), exact.resolve())

        home = self.extra_home()
        exact_cli = self.cli(home / ".local/bin/qodercli")
        self.cli(home / ".qoder/bin/qodercli/qodercli-9.9.9")
        self.assertEqual(self.found(home), exact_cli.resolve())

        home = self.extra_home()
        qoder_bin = self.cli(home / ".qoder/bin/qodercli")
        self.assertEqual(self.found(home), qoder_bin.resolve())

        home = self.extra_home()
        bundle = self.cli(home / ".local/lib/node_modules/@qoder-ai/qodercli/bundle/qodercli.js")
        dispatcher = bundle.with_name("qoder-npm-dispatcher.cjs")
        dispatcher.write_text("")
        self.link(home / ".local/bin/qodercli", dispatcher)
        self.assertEqual(self.found(home), bundle.resolve())

        prefix = self.extra_home() / "prefix"
        prefixed = self.cli(prefix / "bin/qodercli")
        with patch.object(qoder, "_PREFIXES", (prefix,)):
            self.assertEqual(self.found(self.extra_home()), prefixed.resolve())

        with patch.dict(os.environ, {"TOOTOO_QODER_QUOTA": "off"}):
            self.assertIsNone(qoder._settings(self.home))

    def test_auth_markers_stay_on_legacy_filenames(self):
        self.cli(self.home / ".local/bin/qoder")
        user = self.home / ".qoder/.auth/user"
        user.parent.mkdir(parents=True)
        user.write_text("opaque")
        config = qoder._settings(self.home)
        self.assertEqual(config[5], (None, None))
        self.assertNotIn("opaque", repr(config))
        marker = self.home / ".qoder/oauth_creds.json"
        marker.write_text("{}\n")
        info = marker.stat()
        self.assertEqual(qoder._settings(self.home)[5], ((info.st_ino, info.st_mtime_ns), None))
