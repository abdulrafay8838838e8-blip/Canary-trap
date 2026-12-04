from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.crypto import decrypt
from app.database import get_db
from app.deps import get_current_user
from app.services.alerts import origin_of, record_alert

router = APIRouter(prefix="/api/v1/vault", tags=["vault"])


@router.get("/items")
def list_items(
    db: Session = Depends(get_db),
    currentUser: models.User = Depends(get_current_user),
):
    items = db.scalars(select(models.VaultItem).order_by(models.VaultItem.id)).all()
    return {
        "success": True,
        "data": [
            {
                "id": item.id,
                "title": item.title,
                "created_at": item.created_at,
            }
            for item in items
        ],
    }


@router.get("/items/{itemId}")
def get_item(
    itemId: int,
    request: Request,
    db: Session = Depends(get_db),
    currentUser: models.User = Depends(get_current_user),
):
    item = db.get(models.VaultItem, itemId)
    if not item:
        raise HTTPException(status_code=404, detail="Vault item not found")

    clientIp = request.client.host if request.client else "127.0.0.1"
    accessLog = models.AccessLog(
        item_id=item.id,
        user_id=currentUser.id,
        client_ip=clientIp,
        origin=origin_of(clientIp),
    )
    db.add(accessLog)
    db.commit()

    if item.is_decoy:
        record_alert(
            db,
            item_id=item.id,
            user_id=currentUser.id,
            client_ip=clientIp,
            event_type="decoy_opened",
            detail=f"User {currentUser.email} opened decoy item #{item.id} ({item.title})",
        )

    return {
        "success": True,
        "data": {
            "id": item.id,
            "title": item.title,
            "content": decrypt(item.content_encrypted),
            "created_at": item.created_at,
        },
    }
