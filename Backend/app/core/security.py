
from datetime import datetime, timedelta, timezone

import jwt
import secrets
import hashlib

from argon2 import PasswordHasher
from argon2.exceptions import VerificationError




from app.core.config import (
    JWT_SECRET_KEY,
    JWT_ALGORITHM,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

password_hasher = PasswordHasher()


# Hash the user's password
def hash_password(password: str) -> str:
    return password_hasher.hash(password)


# Verify the entered password
def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:

    try:
        return password_hasher.verify(
            hashed_password,
            plain_password
        )
    except VerificationError:
        return False


# Generate JWT token
def create_access_token(user_id: int) -> str:

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "exp": expire
    }

    token = jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )

    return token


# Generate secure password reset token
def generate_reset_token():

    # Generate a secure random token
    token = secrets.token_urlsafe(32)

    # Generate SHA-256 hash of token
    token_hash = hashlib.sha256(
        token.encode()
    ).hexdigest()

    return token, token_hash


# Hash the received password reset token
def hash_reset_token(token: str):

    return hashlib.sha256(
        token.encode()
    ).hexdigest()
