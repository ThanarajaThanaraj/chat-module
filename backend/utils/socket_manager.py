import socketio
from utils.auth import decode_token

sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins=["http://localhost:5173", "http://localhost:3000"],
    logger=False,
    engineio_logger=False
)

connected_users = {}

@sio.event
async def connect(sid, environ, auth):
    token = None
    if auth and isinstance(auth, dict):
        token = auth.get("token")
    if not token:
        raise ConnectionRefusedError("Authentication required")

    payload = decode_token(token)
    if not payload:
        raise ConnectionRefusedError("Invalid token")

    user_id = str(payload.get("sub"))
    connected_users[user_id] = sid
    await sio.enter_room(sid, f"user_{user_id}")
    print(f"User {user_id} connected: {sid}")

@sio.event
async def disconnect(sid):
    for user_id, s in list(connected_users.items()):
        if s == sid:
            del connected_users[user_id]
            print(f"User {user_id} disconnected")
            break

@sio.event
async def join_conversation(sid, data):
    conversation_id = data.get("conversation_id")
    if conversation_id:
        await sio.enter_room(sid, f"conv_{conversation_id}")

@sio.event
async def typing(sid, data):
    conversation_id = data.get("conversation_id")
    user_id = data.get("user_id")
    is_typing = data.get("is_typing", False)
    await sio.emit(
        "user_typing",
        {"user_id": user_id, "is_typing": is_typing},
        room=f"conv_{conversation_id}",
        skip_sid=sid
    )

async def emit_new_message(receiver_id: int, message_data: dict):
    room = f"user_{receiver_id}"
    await sio.emit("new_message", message_data, room=room)

async def emit_message_status(receiver_id: int, message_id: int, status: str):
    room = f"user_{receiver_id}"
    await sio.emit("message_status", {"message_id": message_id, "status": status}, room=room)

async def emit_notification(user_id: int, notification: dict):
    room = f"user_{user_id}"
    await sio.emit("notification", notification, room=room)
