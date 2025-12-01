from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.core.database import get_db, engine
from app.core.config import settings
import httpx


router = APIRouter()


@router.get("/ping")
async def ping():
    return {"status": "ok"}


@router.get("/db")
async def db_health(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(text("SELECT 1"))
        value = result.scalar_one()
        # Sanitize URL (hide password)
        safe_url = str(engine.url).replace(engine.url.password or "", "****") if getattr(engine, "url", None) else "unknown"
        return {
            "ok": value == 1,
            "driver": getattr(engine, "dialect", type("d", (), {"name": "unknown"})) .name,
            "url": safe_url,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"DB check failed: {exc}")


@router.get("/supabase")
async def supabase_health():
    if not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
        raise HTTPException(status_code=400, detail="SUPABASE_URL or SUPABASE_KEY not configured")
    try:
        # Use Auth settings endpoint as a lightweight ping
        url = settings.SUPABASE_URL.rstrip("/") + "/auth/v1/settings"
        headers = {
            "apikey": settings.SUPABASE_KEY,
            "Authorization": f"Bearer {settings.SUPABASE_KEY}",
        }
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(url, headers=headers)
        return {"ok": resp.status_code == 200, "status_code": resp.status_code}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Supabase check failed: {exc}")


