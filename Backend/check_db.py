
import asyncio
from sqlalchemy import text
from app.infrastructure.database import engine

async def check_connection():
    try:
        async with engine.connect() as connection:
            result = await connection.execute(text("SELECT 1"))
            print("PostgreSQL connected successfully!")
            print("Test result:", result.scalar())

    except Exception as e:
        print("Database connection failed:", e)

    finally:
        await engine.dispose()

asyncio.run(check_connection())
