from fastapi import APIRouter, HTTPException

from ......use_cases.dtos.allocation_input_dto import AllocationParams
from ......use_cases.dtos.allocation_output_dto import AllocationResult
from ......use_cases.interactors.seoul_interactor import SeoulService

router = APIRouter(prefix="/seoul")
seoul_service = SeoulService()


@router.post("/allocation")
def post_allocation(params: AllocationParams) -> AllocationResult:
    try:
        return seoul_service.allocate(params)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except (OSError, KeyError) as error:
        raise HTTPException(status_code=500, detail="서울 배분 데이터를 읽을 수 없습니다.") from error
