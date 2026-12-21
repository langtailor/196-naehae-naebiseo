from typing import Union

from fastapi import APIRouter, HTTPException, Query

from ..schema.titanic_schema import ColumnDiagnosis, LearningResult, PreprocessingResult, PreprocessingRules
from .....outbound.csv_passenger_repository import CsvPassengerRepository
from ......domain.entities.processing_model import PredictRequest, PredictResponse, TrainPage
from ......use_cases.interactors.extract_interactor import ExtractInteractor
from ......use_cases.interactors.predict_interactor import PredictInteractor
from ......use_cases.interactors.titanic_interactor import TitanicInteractor
from ......use_cases.ports.passenger_repository import DataSourceError

router = APIRouter(prefix="/titanic")
repository = CsvPassengerRepository()
extract_service = ExtractInteractor(repository)
predict_service = PredictInteractor(repository)
DATA_ERROR_DETAIL = "타이타닉 데이터를 읽을 수 없습니다."


@router.get("")
def get_titanic() -> dict[str, Union[int, float]]:
    try:
        return extract_service.extract_train_data()
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error


@router.get("/train")
def get_train(column: str = "", query: str = "", missing: bool = False,
              page: int = Query(1, ge=1)) -> TrainPage:
    try:
        return extract_service.train_page(column, query, missing, page)
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error
    except ValueError as error:
        raise HTTPException(status_code=422, detail="검색할 열을 확인해 주세요.") from error


@router.get("/test")
def get_test_passengers():
    return None


@router.get("/survivors")
def get_survivors():
    return None


@router.get("/diagnosis")
def get_diagnosis() -> list[ColumnDiagnosis]:
    try:
        return extract_service.diagnose()
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error


@router.get("/learning")
def get_learning() -> LearningResult:
    try:
        return TitanicInteractor(repository).evaluate_strategies()
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error


@router.post("/preprocess")
def preprocess(rules: PreprocessingRules) -> PreprocessingResult:
    try:
        return extract_service.preprocess(rules)
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error
    except ValueError as error:
        raise HTTPException(status_code=422, detail="분석에 사용할 피처를 확인해 주세요.") from error


@router.post("/predict")
def predict(passenger: PredictRequest) -> PredictResponse:
    try:
        return predict_service.predict(passenger)
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error
