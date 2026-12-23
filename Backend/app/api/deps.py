from app.infrastructure.database import AsyncSessionLocal
from app.infrastructure.database import get_db
async def get_db():
    async with AsyncSessionLocal() as session:
        yield session