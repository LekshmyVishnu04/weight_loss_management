
from sqlalchemy.orm import Session
from sqlalchemy import and_

from models.weight import WeightRecord
from schemas.weight import WeightCreate, WeightUpdate


# Add Weight
def create_weight(
    db: Session,
    weight_data: WeightCreate,
    current_user
):

    existing_record = db.query(WeightRecord).filter(
        WeightRecord.user_id == current_user.id,
        WeightRecord.date == weight_data.date
    ).first()

    if existing_record:
        return None

    new_record = WeightRecord(
        user_id=current_user.id,
        weight=weight_data.weight,
        date=weight_data.date
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


# Get All Weight Records
def get_all_weights(
    db: Session,
    current_user,
    start_date=None,
    end_date=None
):

    query = db.query(WeightRecord).filter(
        WeightRecord.user_id == current_user.id
    )

    if start_date:
        query = query.filter(
            WeightRecord.date >= start_date
        )

    if end_date:
        query = query.filter(
            WeightRecord.date <= end_date
        )

    return query.order_by(
        WeightRecord.date.desc()
    ).all()


# Get Weight By ID
def get_weight_by_id(
    db: Session,
    weight_id: int,
    current_user
):

    return db.query(WeightRecord).filter(
        WeightRecord.id == weight_id,
        WeightRecord.user_id == current_user.id
    ).first()


# Update Weight
def update_weight(
    db: Session,
    weight_id: int,
    weight_data: WeightUpdate,
    current_user
):

    record = get_weight_by_id(
        db,
        weight_id,
        current_user
    )

    if not record:
        return None

    # Check duplicate date
    duplicate = db.query(WeightRecord).filter(
        WeightRecord.user_id == current_user.id,
        WeightRecord.date == weight_data.date,
        WeightRecord.id != weight_id
    ).first()

    if duplicate:
        return None

    record.weight = weight_data.weight
    record.date = weight_data.date

    db.commit()
    db.refresh(record)

    return record


# Delete Weight
def delete_weight(
    db: Session,
    weight_id: int,
    current_user
):

    record = get_weight_by_id(
        db,
        weight_id,
        current_user
    )

    if not record:
        return None

    db.delete(record)
    db.commit()

    return True
