from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, func
from utils.database import get_db
from utils.auth import get_current_user
from utils.socket_manager import emit_new_message, emit_message_status, emit_notification
import models, schemas

router = APIRouter()

@router.post("/messages", response_model=schemas.MessageOut)
async def send_message(
    data: schemas.MessageCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    receiver = db.query(models.User).filter(models.User.id == data.receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=404, detail="Receiver not found")

    message = models.Chat(
        sender_id=current_user.id,
        receiver_id=data.receiver_id,
        message=data.message,
        message_type=data.message_type,
        product_ref=data.product_ref,
        status=models.MessageStatus.sent
    )
    db.add(message)
    db.commit()
    db.refresh(message)

    msg_data = {
        "id": message.id,
        "sender_id": message.sender_id,
        "receiver_id": message.receiver_id,
        "message": message.message,
        "message_type": message.message_type,
        "status": message.status,
        "product_ref": message.product_ref,
        "created_at": message.created_at.isoformat(),
        "sender": {"id": current_user.id, "name": current_user.name, "business_name": current_user.business_name},
        "files": []
    }

    await emit_new_message(data.receiver_id, msg_data)
    await emit_notification(data.receiver_id, {
        "type": "new_message",
        "title": f"New message from {current_user.name}",
        "body": data.message[:60] if data.message else "Sent a file",
        "sender_id": current_user.id
    })

    message.status = models.MessageStatus.delivered
    db.commit()
    await emit_message_status(current_user.id, message.id, "delivered")

    db.refresh(message)
    return message

@router.get("/messages/{user_id}", response_model=list[schemas.MessageOut])
def get_chat_history(
    user_id: int,
    skip: int = 0,
    limit: int = 50,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    messages = (
        db.query(models.Chat)
        .filter(
            or_(
                and_(models.Chat.sender_id == current_user.id, models.Chat.receiver_id == user_id),
                and_(models.Chat.sender_id == user_id, models.Chat.receiver_id == current_user.id)
            )
        )
        .order_by(models.Chat.created_at.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return messages

@router.get("/conversations", response_model=list[schemas.ConversationOut])
def get_conversations(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    partner_ids = (
        db.query(
            func.coalesce(models.Chat.sender_id, models.Chat.receiver_id)
        )
        .filter(
            or_(
                models.Chat.sender_id == current_user.id,
                models.Chat.receiver_id == current_user.id
            )
        )
        .distinct()
        .all()
    )

    all_partner_ids = set()
    messages_all = (
        db.query(models.Chat)
        .filter(
            or_(
                models.Chat.sender_id == current_user.id,
                models.Chat.receiver_id == current_user.id
            )
        )
        .all()
    )
    for m in messages_all:
        pid = m.receiver_id if m.sender_id == current_user.id else m.sender_id
        all_partner_ids.add(pid)

    result = []
    for pid in all_partner_ids:
        partner = db.query(models.User).filter(models.User.id == pid).first()
        if not partner:
            continue

        last_msg = (
            db.query(models.Chat)
            .filter(
                or_(
                    and_(models.Chat.sender_id == current_user.id, models.Chat.receiver_id == pid),
                    and_(models.Chat.sender_id == pid, models.Chat.receiver_id == current_user.id)
                )
            )
            .order_by(models.Chat.created_at.desc())
            .first()
        )

        unread_count = (
            db.query(func.count(models.Chat.id))
            .filter(
                models.Chat.sender_id == pid,
                models.Chat.receiver_id == current_user.id,
                models.Chat.status != models.MessageStatus.read
            )
            .scalar()
        )

        result.append(schemas.ConversationOut(
            partner=partner,
            last_message=last_msg.message if last_msg else None,
            last_message_time=last_msg.created_at if last_msg else None,
            last_message_type=last_msg.message_type if last_msg else None,
            unread_count=unread_count or 0
        ))

    result.sort(key=lambda x: x.last_message_time or "", reverse=True)
    return result

@router.post("/mark-read")
async def mark_as_read(
    data: schemas.MarkReadRequest,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    messages = (
        db.query(models.Chat)
        .filter(
            models.Chat.sender_id == data.sender_id,
            models.Chat.receiver_id == current_user.id,
            models.Chat.status != models.MessageStatus.read
        )
        .all()
    )
    for msg in messages:
        msg.status = models.MessageStatus.read
        await emit_message_status(data.sender_id, msg.id, "read")
    db.commit()
    return {"message": f"Marked {len(messages)} messages as read"}
