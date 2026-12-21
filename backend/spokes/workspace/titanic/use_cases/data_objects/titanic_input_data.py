"""이전 import 경로를 사용하는 코드도 같은 DTO를 참조한다."""

from ..dtos.titanic_input_data import (
    GetByIdInputData, PassengerInputData, BookingInputData,
)

__all__ = ['GetByIdInputData', 'PassengerInputData', 'BookingInputData']
