
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.password_reset import PasswordResetToken


async def get_user_by_email(db: AsyncSession, email: str):

    result = await db.execute(
        select(User).where(User.email == email)
    )

    return result.scalar_one_or_none()


async def create_reset_token(
    db: AsyncSession,
    user_id: int,
    token_hash: str,
    expires_at
):

    # Remove previous unused reset tokens for this user
    await db.execute(
        delete(PasswordResetToken).where(
            PasswordResetToken.user_id == user_id,
            PasswordResetToken.used_at.is_(None)
        )
    )

    reset_record = PasswordResetToken(
        user_id=user_id,
        token_hash=token_hash,
        expires_at=expires_at
    )

    db.add(reset_record)

    await db.commit()


async def get_reset_token(
    db: AsyncSession,
    token_hash: str
):

    result = await db.execute(
        select(PasswordResetToken).where(
            PasswordResetToken.token_hash == token_hash
        )
    )

    return result.scalar_one_or_none()
