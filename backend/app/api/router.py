from fastapi import APIRouter
from app.api.endpoints import auth, dashboard, parasite, vector, grc, health

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(parasite.router, prefix="/parasite", tags=["Parasite Data"])
api_router.include_router(vector.router, prefix="/vector", tags=["Vector Data"])
api_router.include_router(grc.router, prefix="/grc", tags=["GRC Reports"]) 
api_router.include_router(health.router, prefix="/health", tags=["Health"]) 