import csv
import logging
from pathlib import Path


logger = logging.getLogger(__name__)


class TitanicService:
    def __init__(self):
        pass


    def extract_train_data(self, data=None) -> dict[str, int | float]:
        data_dir = Path(__file__).resolve().parents[1] / "data"
        with (data_dir / "train.csv").open(encoding="utf-8-sig", newline="") as train_file:
            rows = list(csv.DictReader(train_file))
        with (data_dir / "test.csv").open(encoding="utf-8-sig", newline="") as test_file:
            test_count = sum(1 for _ in csv.DictReader(test_file))

        count = len(rows)
        survivor_count = sum(row["Survived"] == "1" for row in rows)
        summary = {
            "count": count,
            "test_count": test_count,
            "survivor_count": survivor_count,
            "survival_rate": round(survivor_count * 100 / count, 2) if count else 0.0,
        }
        logger.info("Titanic data summary: %s", summary)
        return summary


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    TitanicService().extract_train_data()
