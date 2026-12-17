import json
import unittest
from io import BytesIO
from unittest.mock import patch

from fastapi.testclient import TestClient

from .main import app

client = TestClient(app)
birth = {"date": "2000-01-07", "time": "10:00"}


class SajuTest(unittest.TestCase):
    def test_examples(self):
        result = client.post("/saju/analyze", json=birth).json()
        self.assertEqual(result["pillars"], ["己卯", "丁丑", "甲子", "己巳"])
        self.assertEqual(result["counts"], [2, 2, 3, 0, 1])
        self.assertEqual(result["annual"], "상관 · 정재")
        noon = client.post("/saju/analyze", json={**birth, "time": "12:00"}).json()
        self.assertEqual(noon["pillars"][-1], "庚午")
        tomorrow = client.post("/saju/analyze", json={"date": "2000-01-08", "time": "12:00"}).json()
        self.assertEqual(tomorrow["stars"], "편재 · 식신 · 일간 · 정인")

    def test_spring_boundary(self):
        for time, expected in [("18:03", ["己亥", "丁丑"]), ("18:04", ["庚子", "戊寅"])]:
            result = client.post("/saju/analyze", json={"date": "2020-02-04", "time": time})
            self.assertEqual(result.json()["pillars"][:2], expected)

    def test_range(self):
        for date in ("1970-01-01", "2020-12-31"):
            self.assertEqual(client.post("/saju/analyze", json={**birth, "date": date}).status_code, 200)
        for invalid in ({"date": "2021-01-01"}, {"date": "2001-02-29"}, {"time": "24:00"}):
            self.assertEqual(client.post("/saju/analyze", json={**birth, **invalid}).status_code, 422)

    @patch.dict("os.environ", GEMINI_API_KEY="test", GEMINI_FREE_MODEL="gemini-test")
    @patch("persona.service.gemini.urlopen")
    def test_report(self, request):
        self.assertEqual(client.post("/saju/report", json=birth).status_code, 422)
        request.assert_not_called()
        payload = {**birth, "fictional_adult_practice": True}
        report = dict(overview="a", career="b", money="c", relationships="d", monthly=["e"] * 12)
        body = {"candidates": [{"content": {"parts": [{"text": json.dumps(report)}]}}]}
        request.return_value = BytesIO(json.dumps(body).encode())
        self.assertEqual(client.post("/saju/report", json=payload).json(), report)
        for value in birth.values():
            self.assertNotIn(value.encode(), request.call_args.args[0].data)
        request.side_effect = TimeoutError
        self.assertIsNone(client.post("/saju/report", json=payload).json())
