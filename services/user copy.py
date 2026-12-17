
from sqlalchemy.orm import Session

from models.user import User
from schemas.user import UserCreate

from security.authentication import (
    hash_password,
    verify_password
)


# User Registration
def create_user(db: Session, user_data: UserCreate):

    # Check whether email already exists
    existing_email = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_email:
        return None

    # Check whether username already exists
    existing_username = db.query(User).filter(
        User.username == user_data.username
    ).first()

    if existing_username:
        return None

    # Hash password
    hashed_password = hash_password(user_data.password)

    # Create user object
    new_user = User(
        username=user_data.username,
        email=user_data.email,
        password=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# User Login
def authenticate_user(
    db: Session,
    email: str,
    password: str
):

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        return None

    if not verify_password(password, user.password):
        return None

    return user
