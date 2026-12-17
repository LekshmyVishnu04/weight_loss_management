
from pydantic import BaseModel, Field
from datetime import date, datetime


# Schema for adding weight
class WeightCreate(BaseModel):
    weight: float = Field(gt=0, le=500)
    date: date


# Schema for updating weight
class WeightUpdate(BaseModel):
    weight: float = Field(gt=0, le=500)
    date: date


# Schema for displaying weight
class WeightResponse(BaseModel):
    id: int
    user_id: int
    weight: float
    date: date
    created_at: datetime
    updated_at: datetime | None = None

    model_config = {
        "from_attributes": True
    }
