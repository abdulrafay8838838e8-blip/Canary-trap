import os
from sqlalchemy.orm import Session
from app import models

LOCAL_IPS = {"127.0.0.1", "::1"}


def origin_of(ip: str) -> str:
    own = os.getenv("SERVER_IP", "")
    return "local" if ip in LOCAL_IPS or ip == own else "remote"


def record_alert(db: Session, *, item_id, user_id, client_ip: str,
                 event_type: str, detail: str = "") -> models.Alert:
    alert = models.Alert(item_id=item_id, user_id=user_id, client_ip=client_ip,
                         origin=origin_of(client_ip), event_type=event_type,
                         detail=detail[:255])
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert