from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from models import UserRole, MessageStatus

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: UserRole
    business_name: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: UserRole
    business_name: Optional[str]
    avatar_url: Optional[str]
    is_online: bool
    created_at: datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class ChatFileOut(BaseModel):
    id: int
    file_name: str
    file_path: str
    file_type: Optional[str]
    file_size: Optional[int]
    uploaded_at: datetime

    class Config:
        from_attributes = True

class MessageCreate(BaseModel):
    receiver_id: int
    message: Optional[str] = None
    message_type: str = "text"
    product_ref: Optional[str] = None

class MessageOut(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    message: Optional[str]
    message_type: str
    status: MessageStatus
    product_ref: Optional[str]
    created_at: datetime
    sender: UserOut
    receiver: UserOut
    files: List[ChatFileOut] = []

    class Config:
        from_attributes = True

class ConversationOut(BaseModel):
    partner: UserOut
    last_message: Optional[str]
    last_message_time: Optional[datetime]
    last_message_type: Optional[str]
    unread_count: int

class MarkReadRequest(BaseModel):
    sender_id: int
