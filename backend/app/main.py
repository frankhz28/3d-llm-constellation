from fastapi import FastAPI
from app.core.middleware import register_middleware
from app.api.endpoints import router as api_router

app = FastAPI(
    title="API de Constelaciones Históricas",
    description="Backend para interactuar con Gemini y gestionar nodos 3D",
    version="1.0.0",
    swagger_ui_parameters={"persistAuthorization":True}
)

register_middleware(app=app)

app.include_router(api_router, prefix="/api", tags=["Chat"])

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "El servidor de Constelaciones está en línea"}