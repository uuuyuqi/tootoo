import json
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
