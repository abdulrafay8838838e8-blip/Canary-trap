import os
import threading
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from app import decoy_listener, models  # noqa: F401  (models registers the tables)
from app.database import Base, engine, get_db
from app.routers import account, admin, auth, vault, vault_admin
from app.services.alerts import origin_of


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    listenerThread = threading.Thread(target=decoy_listener.main, daemon=True)
    listenerThread.start()
    yield


app = FastAPI(title="Canary-Trap", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=400,
        content={
            "success": False,
            "error": "Validation error",
            "details": [
                {"field": ".".join(str(p) for p in e["loc"]), "message": e["msg"]}
                for e in exc.errors()
            ],
        },
    )


app.include_router(auth.router)
app.include_router(vault_admin.router)
app.include_router(account.router)
app.include_router(vault.router)
app.include_router(admin.router)


@app.get("/api/v1/health")
def health(db: Session = Depends(get_db)):
    import socket

    try:
        db.execute(text("SELECT 1"))
        database = True
    except Exception:
        database = False
    return {
        "success": True,
        "data": {
            "hostname": socket.gethostname(),
            "ip": os.getenv("SERVER_IP", ""),
            "database": database,
        },
    }


@app.get("/api/v1/whoami")
def whoami(request: Request):
    clientIp = request.client.host if request.client else "127.0.0.1"
    return {
        "success": True,
        "data": {
            "client_ip": clientIp,
            "origin": origin_of(clientIp),
            "server_ip": os.getenv("SERVER_IP", ""),
            "x_real_ip": request.headers.get("x-real-ip", ""),
            "x_forwarded_for": request.headers.get("x-forwarded-for", ""),
        },
    }