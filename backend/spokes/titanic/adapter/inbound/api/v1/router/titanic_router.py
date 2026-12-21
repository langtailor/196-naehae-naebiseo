from typing import Union

from fastapi import APIRouter, HTTPException, Query

from ...domain.model.processing_model import (
    ColumnDiagnosis, LearningResult, PredictRequest, PredictResponse, PreprocessingResult, PreprocessingRules, TrainPage,
)
from ...app.service.extract_service import DataSourceError, ExtractService
from ...app.service.predict_service import PredictService
from ...app.service.titanic_service import TitanicService

router = APIRouter(prefix="/titanic")
extract_service = ExtractService()
predict_service = PredictService()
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
        return TitanicService().evaluate_strategies()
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
