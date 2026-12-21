from fastapi import APIRouter, HTTPException

from ..model.map_model import DistrictMap
from ..service.map_service import MapService

router = APIRouter(prefix="/seoul")
map_service = MapService()


@router.get("/map")
def get_map() -> list[DistrictMap]:
    pass
