
from fastapi import APIRouter, BackgroundTasks, Depends, status, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database import get_db


from app.schemas.auth import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest
)

from app.services.auth import (
    register_user,
    login_user
)

# Forgot Password Service Imports
from app.services.password_reset_service import (
    forgot_password,
    verify_reset_token,
    reset_password
)


router = APIRouter()


# Registration API
@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
async def register(
    user_data: UserRegister,
    db: AsyncSession = Depends(get_db)
):

    user = await register_user(
        db,
        user_data.full_name,
        user_data.email,
        user_data.password
    )

    return user


# Login API
@router.post(
    "/login",
    response_model=TokenResponse
)
async def login(
    user_data: UserLogin,
    db: AsyncSession = Depends(get_db)
):

    result = await login_user(
        db,
        user_data.email,
        user_data.password
    )

    return result


# ==========================================
# FORGOT PASSWORD API
# ==========================================

# Step 1: Request Password Reset Email
@router.post(
    "/forgot-password",
    status_code=status.HTTP_200_OK
)
async def forgot_password_endpoint(
    request: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):

    await forgot_password(
        db,
        request.email,
        background_tasks=background_tasks
    )

    return {
        "message": (
            "If an account exists with this email, "
            "a password reset link will be sent."
        )
    }


# Step 2: Verify Password Reset Token
@router.get(
    "/verify-reset-token",
    status_code=status.HTTP_200_OK
)
async def verify_reset_token_endpoint(
    token: str,
    db: AsyncSession = Depends(get_db)
):

    is_valid = await verify_reset_token(
        db,
        token
    )

    if not is_valid:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset link."
        )

    return {
        "valid": True,
        "message": "Reset token is valid."
    }


# Step 3: Reset Password
@router.post(
    "/reset-password",
    status_code=status.HTTP_200_OK
)
async def reset_password_endpoint(
    request: ResetPasswordRequest,
    db: AsyncSession = Depends(get_db)
):

    success = await reset_password(
        db,
        request.token,
        request.new_password
    )

    if not success:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset link."
        )

    return {
        "message": "Password reset successfully."
    }
