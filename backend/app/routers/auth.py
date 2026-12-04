import os
from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app import models
from app.crypto import decrypt, encrypt, hash_password, verify_password
from app.database import get_db
from app.deps import cookieName, create_access_token, get_current_user

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])
cookieSecure = os.getenv("COOKIE_SECURE", "false").lower() == "true"


class RegisterIn(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)
    phone: str | None = Field(default=None, max_length=30)


class LoginIn(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=1, max_length=128)


@router.post("/register", status_code=201)
def register(body: RegisterIn, db: Session = Depends(get_db)):
    normalizedEmail = body.email.strip().lower()
    if "@" not in normalizedEmail or "." not in normalizedEmail.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Invalid email format")

    existing = db.scalar(select(models.User).where(models.User.email == normalizedEmail))
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")

    userCount = db.scalar(select(func.count(models.User.id))) or 0
    assignedRole = "admin" if userCount == 0 else "user"
    encryptedPhone = encrypt(body.phone.strip()) if body.phone and body.phone.strip() else None

    user = models.User(
        email=normalizedEmail,
        password_hash=hash_password(body.password),
        role=assignedRole,
        phone_encrypted=encryptedPhone,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "success": True,
        "data": {
            "id": user.id,
            "email": user.email,
            "role": user.role,
            "phone": body.phone.strip() if body.phone and body.phone.strip() else None,
        },
    }


@router.post("/login")
def login(body: LoginIn, response: Response, db: Session = Depends(get_db)):
    normalizedEmail = body.email.strip().lower()
    user = db.scalar(select(models.User).where(models.User.email == normalizedEmail))
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(user.id, user.role)
    response.set_cookie(
        key=cookieName,
        value=token,
        httponly=True,
        samesite="lax",
        secure=cookieSecure,
        max_age=7200,
        path="/",
    )

    return {
        "success": True,
        "data": {
            "id": user.id,
            "email": user.email,
            "role": user.role,
        },
    }


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(key=cookieName, path="/")
    return {"success": True, "data": {"message": "Logged out"}}


@router.get("/me")
def me(currentUser: models.User = Depends(get_current_user)):
    decryptedPhone = decrypt(currentUser.phone_encrypted) if currentUser.phone_encrypted else None
    return {
        "success": True,
        "data": {
            "id": currentUser.id,
            "email": currentUser.email,
            "role": currentUser.role,
            "phone": decryptedPhone,
        },
    }
