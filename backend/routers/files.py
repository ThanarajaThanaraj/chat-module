from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from utils.database import get_db
from utils.auth import get_current_user
from utils.socket_manager import emit_new_message, emit_notification
import models, schemas
import os, uuid, shutil

router = APIRouter()

ALLOWED_TYPES = {
    "image/jpeg": ".jpg", "image/png": ".png", "image/gif": ".gif",
    "image/webp": ".webp", "application/pdf": ".pdf"
}
MAX_FILE_SIZE = 10 * 1024 * 1024

@router.post("/upload", response_model=schemas.MessageOut)
async def upload_file(
    receiver_id: int = Form(...),
    file: UploadFile = File(...),
    message: str = Form(default=None),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="File type not allowed. Only images and PDFs.")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File exceeds 10MB limit")

    ext = ALLOWED_TYPES[file.content_type]
    unique_name = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join("uploads", unique_name)

    with open(file_path, "wb") as f:
        f.write(content)

    file_type = "image" if file.content_type.startswith("image/") else "pdf"

    chat_msg = models.Chat(
        sender_id=current_user.id,
        receiver_id=receiver_id,
        message=message,
        message_type=file_type,
        status=models.MessageStatus.sent
    )
    db.add(chat_msg)
    db.commit()
    db.refresh(chat_msg)

    chat_file = models.ChatFile(
        chat_id=chat_msg.id,
        file_name=file.filename,
        file_path=f"/uploads/{unique_name}",
        file_type=file_type,
        file_size=len(content)
    )
    db.add(chat_file)
    db.commit()
    db.refresh(chat_msg)

    msg_data = {
        "id": chat_msg.id,
        "sender_id": chat_msg.sender_id,
        "receiver_id": chat_msg.receiver_id,
        "message": chat_msg.message,
        "message_type": chat_msg.message_type,
        "status": "sent",
        "created_at": chat_msg.created_at.isoformat(),
        "sender": {"id": current_user.id, "name": current_user.name},
        "files": [{"file_name": file.filename, "file_path": f"/uploads/{unique_name}", "file_type": file_type}]
    }

    await emit_new_message(receiver_id, msg_data)
    await emit_notification(receiver_id, {
        "type": "file_received",
        "title": f"File from {current_user.name}",
        "body": f"Sent a {file_type}: {file.filename}",
        "sender_id": current_user.id
    })

    return chat_msg
