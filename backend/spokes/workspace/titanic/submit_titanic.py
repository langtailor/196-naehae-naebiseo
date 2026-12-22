from pathlib import Path

from backend.spokes.workspace.titanic.adapter.outbound.repositories.csv_passenger_repository import CsvPassengerRepository
from backend.spokes.workspace.titanic.use_cases.interactors.titanic_interactor import TitanicInteractor

OUTPUT_PATH = Path(__file__).resolve().parent / "data" / "output" / "submission.csv"


def main() -> None:
    service = TitanicInteractor(CsvPassengerRepository())
    service.preprocess()

    scores = service.learning()
    for name, score in sorted(scores.items(), key=lambda item: -item[1]):
        print(f"{name}: {score:.4f}")

    best = max(service.strategies, key=lambda strategy: scores[strategy.name])
    service.modeling(best)
    service.postprocessing()
    rows = service.submit(OUTPUT_PATH)

    print(f"selected: {best.name} ({scores[best.name]:.4f})")
    print(f"saved {len(rows)} rows to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
