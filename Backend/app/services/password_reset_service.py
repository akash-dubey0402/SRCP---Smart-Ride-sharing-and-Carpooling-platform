
import asyncio
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.password_reset import (
    get_user_by_email,
    create_reset_token,
    get_reset_token
)

from app.core.security import (
    generate_reset_token,
    hash_reset_token,
    hash_password
)

from app.core.config import settings
from app.services.email_service import (
    send_reset_password_email,
    send_reset_password_email_safe
)


async def forgot_password(
    db: AsyncSession,
    email: str,
    background_tasks: Optional[BackgroundTasks] = None
):

    user = await get_user_by_email(db, email)

    # Do not reveal whether the email exists
    if not user:
        return

    # Generate token and its hash
    token, token_hash = generate_reset_token()

    # Token expires after 15 minutes
    expiry = datetime.now(timezone.utc) + timedelta(minutes=15)

    # Save hashed token in PostgreSQL
    await create_reset_token(
        db,
        user.id,
        token_hash,
        expiry
    )

    # Create frontend reset link
    reset_link = (
        f"{settings.FRONTEND_URL}/reset-password"
        f"?token={token}"
    )

    # Send email in background when called from an endpoint so the API responds immediately
    if background_tasks is not None:
        background_tasks.add_task(
            send_reset_password_email_safe,
            user.email,
            reset_link
        )
    else:
        await send_reset_password_email(
            user.email,
            reset_link
        )


async def verify_reset_token(
    db: AsyncSession,
    token: str
):

    token_hash = hash_reset_token(token)

    reset_record = await get_reset_token(
        db,
        token_hash
    )

    if not reset_record:
        return False

    now = datetime.now(timezone.utc)

    # Handle timezone-naive values if returned by the database
    expiry = reset_record.expires_at

    if expiry.tzinfo is None:
        expiry = expiry.replace(tzinfo=timezone.utc)

    if reset_record.used_at is not None:
        return False

    if expiry <= now:
        return False

    return True


async def reset_password(
    db: AsyncSession,
    token: str,
    new_password: str
):

    token_hash = hash_reset_token(token)

    reset_record = await get_reset_token(
        db,
        token_hash
    )

    if not reset_record:
        return False

    now = datetime.now(timezone.utc)

    expiry = reset_record.expires_at

    if expiry.tzinfo is None:
        expiry = expiry.replace(tzinfo=timezone.utc)

    if reset_record.used_at is not None:
        return False

    if expiry <= now:
        return False

    # Find the associated user
    from app.models.user import User

    user = await db.get(User, reset_record.user_id)

    if not user:
        return False

    # Hash new password using Argon2id off the event loop
    user.hashed_password = await asyncio.to_thread(hash_password, new_password)

    # Mark token as used
    reset_record.used_at = now

    await db.commit()

    return True
