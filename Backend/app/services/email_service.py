
import logging
from email.message import EmailMessage
import aiosmtplib

from app.core.config import settings

logger = logging.getLogger(__name__)


async def send_reset_password_email(
    recipient_email: str,
    reset_link: str
):

    message = EmailMessage()

    message["Subject"] = "SRCP - Reset Your Password"
    message["From"] = settings.SMTP_USERNAME
    message["To"] = recipient_email

    message.set_content(
        f"""
Hello,

We received a request to reset your SRCP account password.

Click the link below to reset your password:

{reset_link}

This link will expire in 15 minutes.

If you did not request a password reset,
please ignore this email.

Regards,
SRCP Team
"""
    )

    message.add_alternative(
        f"""
        <html>
        <body>
            <h2>Reset Your SRCP Password</h2>

            <p>We received a request to reset
            your account password.</p>

            <p>Click the button below:</p>

            <a href="{reset_link}"
               style="
               background-color:#2563eb;
               color:white;
               padding:12px 20px;
               text-decoration:none;
               border-radius:6px;
               ">
               Reset Password
            </a>

            <p>This link expires in 15 minutes.</p>

            <p>If you did not request this,
            please ignore this email.</p>

            <p>Regards,<br>SRCP Team</p>
        </body>
        </html>
        """,
        subtype="html"
    )

    await aiosmtplib.send(
        message,
        hostname=settings.SMTP_HOST,
        port=settings.SMTP_PORT,
        start_tls=True,
        username=settings.SMTP_USERNAME,
        password=settings.SMTP_PASSWORD,
        timeout=15
    )


async def send_reset_password_email_safe(
    recipient_email: str,
    reset_link: str
):
    """Send reset email in background without crashing silently on SMTP errors."""
    try:
        await send_reset_password_email(recipient_email, reset_link)
    except Exception:
        logger.exception("Failed to send password reset email to %s", recipient_email)
