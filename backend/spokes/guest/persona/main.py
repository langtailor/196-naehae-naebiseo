from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .adapter.inbound.api.v1.router.saju_router import router

app = FastAPI()
app.include_router(router)

FRONTEND_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173", "https://naebiseo.com", "https://www.naebiseo.com"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
