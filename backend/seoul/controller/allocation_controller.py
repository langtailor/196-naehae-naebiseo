from fastapi import APIRouter, HTTPException

from ..model.allocation_request import AllocationParams
from ..service.allocation_service import AllocationService

router = APIRouter(prefix="/seoul")
allocation_service = AllocationService()


@router.post("/allocation")
def post_allocation(params: AllocationParams) -> AllocationParams:
    try:
        request = allocation_service.create_request(params)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    return allocation_service.to_params(request)
