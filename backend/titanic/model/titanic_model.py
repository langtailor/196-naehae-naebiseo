from pydantic import BaseModel


class TitanicSummary(BaseModel):
    
    training_count: int
    test_count: int
    survivor_count: int
    survival_rate: float
