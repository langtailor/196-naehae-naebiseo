from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from ..presenter.titanic_presenter import TitanicPresenter
from ..schema.titanic_schema import PredictRequest, PreprocessingRules, TrainPageRequest
from ..view_model.titanic_view_model import (
    ColumnDiagnosis, LearningResult, PredictResponse, PreprocessingResult, TrainPage, TrainSummaryViewModel,
)
from .....outbound.repositories.csv_passenger_repository import CsvPassengerRepository
from ......use_cases.ports.extract_input_port import ExtractInputPort
from ......use_cases.interactors.extract_interactor import ExtractInteractor
from ......use_cases.interactors.predict_interactor import PredictInteractor
from ......use_cases.interactors.titanic_interactor import TitanicInteractor
from ......use_cases.ports.passenger_repository import DataSourceError

router = APIRouter(prefix="/titanic")
repository = CsvPassengerRepository()
# CSV 포트는 원본 행과 학습·제출 기능을 제공한다. 비동기 DB 저장소와 계약이 다르다.
extract_service: ExtractInputPort = ExtractInteractor(repository)
presenter = TitanicPresenter()
predict_service = PredictInteractor(repository)
DATA_ERROR_DETAIL = "타이타닉 데이터를 읽을 수 없습니다."


@router.get("")
def get_titanic() -> TrainSummaryViewModel:
    try:
        return extract_service.get_summary(presenter)
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error


@router.get("/train")
def get_train(request: Annotated[TrainPageRequest, Query()]) -> TrainPage:
    try:
        return extract_service.search_train(request.to_input(), presenter)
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
        return presenter.present_diagnosis(extract_service.diagnose())
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error


@router.get("/learning")
def get_learning() -> LearningResult:
    try:
        return presenter.present_learning(TitanicInteractor(repository).evaluate_strategies())
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error


@router.post("/preprocess")
def preprocess(rules: PreprocessingRules) -> PreprocessingResult:
    try:
        result = extract_service.preprocess(rules.to_input())
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error
    except ValueError as error:
        raise HTTPException(status_code=422, detail="분석에 사용할 피처를 확인해 주세요.") from error
    return presenter.present_preprocessing(result)


@router.post("/predict")
def predict(passenger: PredictRequest) -> PredictResponse:
    try:
        return predict_service.predict(passenger)
    except DataSourceError as error:
        raise HTTPException(status_code=500, detail=DATA_ERROR_DETAIL) from error
