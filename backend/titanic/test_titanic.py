import unittest

from fastapi import FastAPI
from fastapi.testclient import TestClient

from .controller.titanic_controller import router
from .service.extract_service import read_train


class TitanicTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app = FastAPI()
        app.include_router(router)
        cls.client = TestClient(app)
        cls.original = read_train()

    def test_summary_and_diagnosis(self):
        summary = self.client.get("/titanic").json()
        self.assertEqual(summary, dict(count=891, test_count=418, survivor_count=342, survival_rate=38.38))
        columns = {item["column"]: item for item in self.client.get("/titanic/diagnosis").json()}
        self.assertEqual(list(columns), list(self.original[0]))
        self.assertEqual(columns["Age"]["missing_count"], 177)
        self.assertEqual(columns["Age"]["missing_percent"], 19.87)
        self.assertEqual(columns["Cabin"]["missing_count"], 687)
        self.assertEqual(columns["Fare"]["outlier_count"], 116)
        self.assertAlmostEqual(columns["Fare"]["upper_bound"], 65.6344)
        self.assertIsNone(columns["Survived"]["outlier_count"])

    def test_filter_before_pagination(self):
        page = self.client.get("/titanic/train?column=Age&missing=true&page=9").json()
        self.assertEqual(page["total"], 177)
        self.assertEqual(page["rows"], [r for r in self.original if not r["Age"]][160:])
        last = self.original[-1]
        for column in ("", "Name"):
            result = self.client.get("/titanic/train", params={"query": last["Name"].lower(), "column": column})
            self.assertEqual(result.json()["rows"], [last])
        self.assertEqual(self.client.get("/titanic/train?column=unknown").status_code, 422)
        self.assertEqual(self.client.get("/titanic/train?page=0").status_code, 422)

    def test_median_and_exclusion_preserve_source_and_target(self):
        result = self.client.post("/titanic/preprocess", json={"Age": "median", "Cabin": "exclude"}).json()
        self.assertEqual((result["before_count"], result["after_count"]), (891, 891))
        self.assertEqual(result["age_median"], 28)
        self.assertEqual(result["filled_count"], 177)
        self.assertEqual(result["changed_ids"], [r["PassengerId"] for r in self.original if not r["Age"]])
        self.assertEqual(result["excluded_columns"], ["Cabin"])
        self.assertNotIn("Survived", result["feature_columns"])
        self.assertNotIn("Cabin", result["feature_columns"])
        self.assertEqual(len(result["rows"]), 891)
        for source, processed in zip(self.original, result["rows"]):
            expected = source.copy()
            expected.pop("Cabin")
            expected["Age"] = source["Age"] or "28"
            self.assertEqual(processed, expected)
        self.assertEqual(read_train(), self.original)
        self.assertEqual(self.client.get("/titanic/train").json()["rows"], self.original[:20])

    def test_keep_and_exclusion_only(self):
        kept = self.client.post("/titanic/preprocess", json={}).json()
        self.assertEqual(kept["rows"], self.original)
        excluded = self.client.post("/titanic/preprocess", json={"Cabin": "exclude"}).json()
        self.assertEqual(excluded["changed_ids"], [])
        self.assertEqual(excluded["filled_count"], 0)
        self.assertNotIn("Cabin", excluded["rows"][0])
        for invalid in ({"Age": "delete"}, {"Survived": "exclude"}, {"query": "Smith"}):
            self.assertEqual(self.client.post("/titanic/preprocess", json=invalid).status_code, 422)

    def test_selection_without_passenger_id(self):
        excluded = ["PassengerId", "Name", "Ticket", "Cabin"]
        rules = {"Age": "median", "excluded_columns": excluded}
        result = self.client.post("/titanic/preprocess", json=rules).json()
        self.assertEqual(result["excluded_columns"], excluded)
        self.assertEqual(len(result["feature_columns"]), 7)
        self.assertEqual(result["changed_ids"], [])
        self.assertEqual(result["changed_indices"], [i for i, row in enumerate(self.original) if not row["Age"]])
        for row in result["rows"]:
            self.assertEqual(set(row), set(result["feature_columns"]) | {"Survived"})
            self.assertTrue(set(row).isdisjoint(excluded))
        self.assertTrue(all(result["rows"][i]["Age"] == "28" for i in result["changed_indices"]))

    def test_excluded_age_and_invalid_selection(self):
        rules = {"Age": "median", "excluded_columns": ["Age", "Fare"]}
        result = self.client.post("/titanic/preprocess", json=rules).json()
        self.assertEqual(result["filled_count"], 0)
        self.assertEqual(result["changed_indices"], [])
        self.assertIsNone(result["age_median"])
        self.assertNotIn("Age", result["rows"][0])
        self.assertNotIn("Fare", result["rows"][0])
        features = [key for key in self.original[0] if key != "Survived"]
        for invalid in (features, ["Survived"], ["unknown"]):
            response = self.client.post("/titanic/preprocess", json={"excluded_columns": invalid})
            self.assertEqual(response.status_code, 422)

    def test_measurement_scales_and_analysis_choice(self):
        columns = self.client.get("/titanic/diagnosis").json()
        scales = {item["column"]: item["measurement_scale"] for item in columns}
        self.assertEqual(set(scales), set(self.original[0]))
        self.assertEqual(scales["Pclass"], "ordinal")
        for name in ["Age", "SibSp", "Parch", "Fare"]:
            self.assertEqual(scales[name], "ratio")
        for name in ["PassengerId", "Survived", "Name", "Sex", "Ticket", "Cabin", "Embarked"]:
            self.assertEqual(scales[name], "nominal")

        default = self.client.post("/titanic/preprocess", json={}).json()
        self.assertEqual(default["feature_scales"]["Pclass"], "ordinal")
        rules = {"pclass_scale": "nominal", "excluded_columns": ["Name"]}
        result = self.client.post("/titanic/preprocess", json=rules).json()
        self.assertEqual(result["feature_scales"]["Pclass"], "nominal")
        self.assertEqual(set(result["feature_scales"]), set(result["feature_columns"]))
        self.assertNotIn("Survived", result["feature_scales"])
        self.assertEqual(result["changed_indices"], [])
        self.assertEqual([r["Pclass"] for r in result["rows"]], [r["Pclass"] for r in self.original])
        rules["excluded_columns"] = ["Pclass"]
        excluded = self.client.post("/titanic/preprocess", json=rules).json()
        self.assertNotIn("Pclass", excluded["feature_scales"])
        for invalid in ("interval", "ratio"):
            response = self.client.post("/titanic/preprocess", json={"pclass_scale": invalid})
            self.assertEqual(response.status_code, 422)
