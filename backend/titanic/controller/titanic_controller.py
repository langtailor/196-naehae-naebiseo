from fastapi import APIRouter
from ..model.titanic_model import TitanicSummary

router = APIRouter()


@router.get("/titanic")
async def get_titanic() -> TitanicSummary:
    return TitanicSummary(
        training_count=0,
        test_count=0,
        survivor_count=0,
        survival_rate=0,
    )

