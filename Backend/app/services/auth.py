import asyncio
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.user import (
    get_user_by_email,
    create_user
)

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)


# Registration service
async def register_user(
    db: AsyncSession,
    full_name: str,
    email: str,
    password: str
):

    # Check if user already exists
    existing_user = await get_user_by_email(db, email)

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    # Hash password off the event loop so concurrent async requests don't stall
    hashed_password = await asyncio.to_thread(hash_password, password)

    # Save user in database
    user = await create_user(
        db,
        full_name,
        email,
        hashed_password
    )

    return user


# Login service
async def login_user(
    db: AsyncSession,
    email: str,
    password: str
):

    # Find user by email
    user = await get_user_by_email(db, email)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Verify password off the event loop so concurrent async requests don't stall
    is_valid_password = await asyncio.to_thread(
        verify_password,
        password,
        user.hashed_password
    )
    if not is_valid_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    # Generate JWT
    token = create_access_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer"
    }