import os
import threading
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app import decoy_listener, models
from app.database import Base, engine, get_db
from app.routers import admin, auth, vault, vault_admin
from app.services.alerts import origin_of

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    listenerThread = threading.Thread(target=decoy_listener.main, daemon=True)
    listenerThread.start()
    yield


app = FastAPI(title="Canary Trap API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(vault_admin.router)
app.include_router(vault.router)
app.include_router(admin.router)


@app.get("/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {
        "success": True,
        "data": {
            "status": "ok",
            "database": "connected",
        },
    }


@app.get("/whoami")
def whoami(request: Request):
    clientIp = request.client.host if request.client else "127.0.0.1"
    return {
        "success": True,
        "data": {
            "client_ip": clientIp,
            "origin": origin_of(clientIp),
            "server_ip": os.getenv("SERVER_IP", ""),
        },
    }
