from typing import Union

from fastapi import APIRouter, HTTPException, Query

from ..model.titanic_model import ColumnDiagnosis, PreprocessingResult, PreprocessingRules, TrainPage
from ..service.titanic_service import TitanicService

router = APIRouter(prefix="/titanic")
service = TitanicService()


@router.get("")
def get_titanic() -> dict[str, Union[int, float]]:
    return service.extract_train_data()


@router.get("/train")
def get_train(column: str = "", query: str = "", missing: bool = False,
              page: int = Query(1, ge=1)) -> TrainPage:
    try:
        return service.train_page(column, query, missing, page)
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
    return service.diagnose()


@router.post("/preprocess")
def preprocess(rules: PreprocessingRules) -> PreprocessingResult:
    try:
        return service.preprocess(rules)
    except ValueError as error:
        raise HTTPException(status_code=422, detail="분석에 사용할 피처를 확인해 주세요.") from error
