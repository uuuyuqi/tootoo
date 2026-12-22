import unittest
from unittest.mock import patch

import server


class WeatherTests(unittest.TestCase):
    def setUp(self):
        self._orig_cache = server._WEATHER_CACHE
        self._orig_next = server._WEATHER_NEXT_TS
        server._WEATHER_CACHE = None
        server._WEATHER_NEXT_TS = 0.0

    def tearDown(self):
        server._WEATHER_CACHE = self._orig_cache
        server._WEATHER_NEXT_TS = self._orig_next

    def test_wmo_code_mapping(self):
        self.assertEqual(server._classify_wmo_weather(0, 0, 5, 0.0), "sunny")
        self.assertEqual(server._classify_wmo_weather(2, 40, 5, 0.0), "cloudy")
        self.assertEqual(server._classify_wmo_weather(3, 95, 5, 0.0), "overcast")
        self.assertEqual(server._classify_wmo_weather(45, 50, 5, 0.0), "fog")
        self.assertEqual(server._classify_wmo_weather(61, 80, 10, 1.2), "rain")
        self.assertEqual(server._classify_wmo_weather(73, 90, 8, 0.5), "snow")
        self.assertEqual(server._classify_wmo_weather(95, 90, 20, 3.0), "thunder")
        self.assertEqual(server._KIND_TO_CONDITION["sunny"], "clear")
        self.assertEqual(server._KIND_TO_CONDITION["overcast"], "cloudy")
        self.assertEqual(server._KIND_TO_CONDITION["thunder"], "thunder")
        self.assertEqual(server._KIND_TO_CONDITION["fog"], "fog")

    def test_wwo_code_mapping(self):
        self.assertEqual(server._classify_wwo_weather(113, 0, 5, 0.0), "sunny")
        self.assertEqual(server._classify_wwo_weather(116, 40, 5, 0.0), "cloudy")
        self.assertEqual(server._classify_wwo_weather(122, 90, 5, 0.0), "overcast")
        self.assertEqual(server._classify_wwo_weather(248, 80, 5, 0.0), "fog")
        self.assertEqual(server._classify_wwo_weather(296, 90, 10, 1.5), "rain")
        self.assertEqual(server._classify_wwo_weather(326, 90, 10, 0.5), "snow")
        self.assertEqual(server._classify_wwo_weather(389, 95, 22, 4.0), "thunder")

    def test_open_meteo_fetch_and_cache(self):
        calls = {"n": 0}

        def fake_get(url, timeout=3.5, max_bytes=262144):
            calls["n"] += 1
            if "ip-api.com" in url:
                return {"status": "success", "city": "Hangzhou", "lat": 30.29, "lon": 120.16}
            if "open-meteo.com" in url:
                return {
                    "current": {
                        "weather_code": 61,
                        "temperature_2m": 16.4,
                        "cloud_cover": 88,
                        "wind_speed_10m": 11.2,
                        "precipitation": 1.4,
                    }
                }
            raise AssertionError(f"unexpected url: {url}")

        with patch.object(server, "_http_get_json", side_effect=fake_get), \
             patch.object(server, "_load_disk_weather", return_value=None), \
             patch.object(server, "_save_disk_weather"):
            res1 = server.fetch_local_weather(force=True)
            self.assertTrue(res1["ok"])
            self.assertEqual(res1["condition"], "rain")
            self.assertEqual(res1["kind"], "rain")
            self.assertEqual(res1["temp_c"], 16)
            self.assertEqual(res1["city"], "Hangzhou")
            self.assertEqual(res1["code"], 61)
            self.assertEqual(res1["source"], "open-meteo")
            self.assertTrue(res1["fetched_at"].endswith("Z"))
            n_after_first = calls["n"]
            # Second call within TTL hits in-memory cache without network
            res2 = server.fetch_local_weather(force=False)
            self.assertEqual(res2, res1)
            self.assertEqual(calls["n"], n_after_first)

    def test_fallback_to_wttr_when_open_meteo_fails(self):
        def fake_get(url, timeout=3.5, max_bytes=262144):
            if "wttr.in" in url:
                return {
                    "current_condition": [{
                        "weatherCode": "389",
                        "cloudcover": "90",
                        "windspeedKmph": "20",
                        "precipMM": "5.0",
                        "temp_C": "22",
                    }],
                    "nearest_area": [{"areaName": [{"value": "Shanghai"}]}],
                }
            raise OSError("blocked")

        with patch.object(server, "_http_get_json", side_effect=fake_get), \
             patch.object(server, "_load_disk_weather", return_value=None), \
             patch.object(server, "_save_disk_weather"):
            res = server.fetch_local_weather(force=True)
            self.assertTrue(res["ok"])
            self.assertEqual(res["condition"], "thunder")
            self.assertEqual(res["kind"], "thunder")
            self.assertEqual(res["city"], "Shanghai")
            self.assertEqual(res["source"], "wttr.in")

    def test_offline_fallback(self):
        with patch.object(server, "_http_get_json", side_effect=OSError("offline")), \
             patch.object(server, "_load_disk_weather", return_value=None):
            res = server.fetch_local_weather(force=True)
            self.assertFalse(res["ok"])
            self.assertEqual(res["condition"], "clear")
            self.assertEqual(res["kind"], "sunny")
            self.assertIsNone(res["temp_c"])
            self.assertEqual(res["source"], "fallback")


if __name__ == "__main__":
    unittest.main()


class WeatherIsDayTests(unittest.TestCase):
    def test_is_day_from_sunrise_sunset(self):
        from datetime import datetime, timedelta
        now = datetime.now()
        day = now.date().isoformat()
        before = (now - timedelta(hours=1)).strftime("%H:%M")
        self.assertFalse(server._compute_is_day({"sunrise": f"{day}T00:00", "sunset": f"{day}T{before}"}))
        self.assertTrue(server._compute_is_day({"sunrise": f"{day}T00:00", "sunset": f"{day}T23:59"}))
        self.assertIsNone(server._weather_fallback()["is_day"])
