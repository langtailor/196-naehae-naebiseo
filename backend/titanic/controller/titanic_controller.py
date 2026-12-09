from fastapi import APIRouter

from ..service.titanic_service import TitanicService

router = APIRouter()

@router.get("/titanic")
def get_titanic() -> dict[str, int | float]:
    return TitanicService().extract_train_data()
