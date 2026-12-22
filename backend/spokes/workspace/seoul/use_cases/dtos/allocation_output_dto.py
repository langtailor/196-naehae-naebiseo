from pydantic import BaseModel

from .allocation_input_dto import AllocationStrategy


class DistrictAllocation(BaseModel):
    district: str
    current_cctv: int
    added_cctv: int
    current_arrest_rate: float
    expected_arrest_rate: float


class AllocationResult(BaseModel):
    year: int
    total: int
    minimum: int
    maximum: int
    strategy: AllocationStrategy
    current_arrest_rate: float
    expected_arrest_rate: float
    districts: list[DistrictAllocation]
