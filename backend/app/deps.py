import os
from datetime import datetime, timedelta, timezone
import jwt
from dotenv import load_dotenv
from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app import models
from app.database import get_db

load_dotenv()

jwtSecret = os.environ["JWT_SECRET"]
jwtAlgorithm = "HS256"
cookieName = "access_token"


def create_access_token(userId: int, role: str, expiresMinutes: int = 120) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=expiresMinutes)
    payload = {"sub": str(userId), "role": role, "exp": expire}
    return jwt.encode(payload, jwtSecret, algorithm=jwtAlgorithm)


def get_current_user(request: Request, db: Session = Depends(get_db)) -> models.User:
    token = request.cookies.get(cookieName)
    if not token:
        authHeader = request.headers.get("Authorization", "")
        if authHeader.startswith("Bearer "):
            token = authHeader[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        payload = jwt.decode(token, jwtSecret, algorithms=[jwtAlgorithm])
        userId = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user = db.get(models.User, userId)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


def require_admin(currentUser: models.User = Depends(get_current_user)) -> models.User:
    if currentUser.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return currentUser
