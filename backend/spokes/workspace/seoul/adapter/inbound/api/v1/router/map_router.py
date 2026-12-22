from fastapi import APIRouter, HTTPException

from ......use_cases.dtos.map_output_dto import DistrictMap
from ......use_cases.interactors.map_interactor import MapService

router = APIRouter(prefix="/seoul")
map_service = MapService()


@router.get("/map")
def get_map() -> list[DistrictMap]:
    pass
