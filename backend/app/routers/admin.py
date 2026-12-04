from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.database import get_db
from app.deps import require_admin

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])


@router.get("/alerts")
def list_alerts(
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin),
):
    alerts = db.scalars(
        select(models.Alert).order_by(models.Alert.created_at.desc())
    ).all()
    return {
        "success": True,
        "data": [
            {
                "id": a.id,
                "item_id": a.item_id,
                "user_id": a.user_id,
                "client_ip": a.client_ip,
                "origin": a.origin,
                "event_type": a.event_type,
                "detail": a.detail,
                "created_at": a.created_at,
            }
            for a in alerts
        ],
    }


@router.get("/access-logs")
def list_access_logs(
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin),
):
    logs = db.scalars(
        select(models.AccessLog).order_by(models.AccessLog.accessed_at.desc())
    ).all()
    return {
        "success": True,
        "data": [
            {
                "id": log.id,
                "item_id": log.item_id,
                "user_id": log.user_id,
                "client_ip": log.client_ip,
                "origin": log.origin,
                "accessed_at": log.accessed_at,
            }
            for log in logs
        ],
    }


@router.get("/users")
def list_users(
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin),
):
    users = db.scalars(select(models.User).order_by(models.User.id)).all()
    return {
        "success": True,
        "data": [
            {
                "id": u.id,
                "email": u.email,
                "role": u.role,
                "created_at": u.created_at,
            }
            for u in users
        ],
    }
