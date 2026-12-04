from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.crypto import encrypt          # Person 2 provides
from app.database import get_db
from app.deps import require_admin      # Person 2 provides

router = APIRouter(prefix="/api/v1/vault", tags=["vault-admin"])


class ItemIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1)
    is_decoy: bool = False


@router.post("/items", status_code=201)
def create_item(body: ItemIn, db: Session = Depends(get_db),
                admin=Depends(require_admin)):
    item = models.VaultItem(title=body.title,
                            content_encrypted=encrypt(body.content),
                            is_decoy=body.is_decoy, created_by=admin.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"success": True,
            "data": {"id": item.id, "title": item.title, "is_decoy": item.is_decoy}}


@router.get("/admin/items")
def list_all_items(db: Session = Depends(get_db), admin=Depends(require_admin)):
    items = db.scalars(select(models.VaultItem).order_by(models.VaultItem.id)).all()
    return {"success": True,
            "data": [{"id": i.id, "title": i.title, "is_decoy": i.is_decoy}
                     for i in items]}