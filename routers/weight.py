
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import date

from database.connection import get_db

from models.user import User

from schemas.weight import (
    WeightCreate,
    WeightUpdate,
    WeightResponse
)

from services.weight import (
    create_weight,
    get_all_weights,
    get_weight_by_id,
    update_weight,
    delete_weight
)

from security.authentication import get_current_user


router = APIRouter(
    prefix="/weights",
    tags=["Weight Management"]
)


# Add Weight
@router.post("/", response_model=WeightResponse)
def add_weight(
    weight_data: WeightCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    record = create_weight(
        db,
        weight_data,
        current_user
    )

    if record is None:
        raise HTTPException(
            status_code=400,
            detail="Weight record already exists for this date"
        )

    return record


# Get All Weight Records
@router.get("/", response_model=list[WeightResponse])
def list_weights(
    start_date: date = None,
    end_date: date = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    return get_all_weights(
        db,
        current_user,
        start_date,
        end_date
    )


# Get Weight By ID
@router.get("/{weight_id}", response_model=WeightResponse)
def get_weight(
    weight_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    record = get_weight_by_id(
        db,
        weight_id,
        current_user
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Weight record not found"
        )

    return record


# Update Weight
@router.put("/{weight_id}", response_model=WeightResponse)
def edit_weight(
    weight_id: int,
    weight_data: WeightUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    record = update_weight(
        db,
        weight_id,
        weight_data,
        current_user
    )

    if record is None:
        raise HTTPException(
            status_code=400,
            detail="Record not found or another record already exists for this date"
        )

    return record


# Delete Weight
@router.delete("/{weight_id}")
def remove_weight(
    weight_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    result = delete_weight(
        db,
        weight_id,
        current_user
    )

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Weight record not found"
        )

    return {
        "message": "Weight record deleted successfully"
    }
