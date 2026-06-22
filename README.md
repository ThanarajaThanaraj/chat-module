# TradeChat — Vendor & Supplier Chat Module

Real-time chat system for direct communication between Vendors and Suppliers.

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Socket.IO Client
- **Backend**: Python FastAPI, Socket.IO (python-socketio), SQLAlchemy
- **Database**: MySQL 8+
- **Auth**: JWT (python-jose)
- **Real-time**: WebSocket via Socket.IO

---

## Project Structure

```
chat-module/
├── backend/
│   ├── main.py               # FastAPI app + Socket.IO mount
│   ├── models.py             # SQLAlchemy ORM models
│   ├── schemas.py            # Pydantic request/response schemas
│   ├── schema.sql            # MySQL DDL
│   ├── requirements.txt
│   ├── routers/
│   │   ├── auth.py           # Register, login, user list
│   │   ├── chat.py           # Messages, history, mark-read
│   │   └── files.py          # Image/PDF upload
│   └── utils/
│       ├── database.py       # SQLAlchemy engine + session
│       ├── auth.py           # JWT helpers, get_current_user
│       └── socket_manager.py # Socket.IO server + events
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx            # Router + auth guard
        ├── main.jsx
        ├── index.css
        ├── context/
        │   ├── AuthContext.jsx   # Login/register/logout state
        │   └── SocketContext.jsx # Socket.IO connection + notifications
        ├── hooks/
        │   └── useChat.js        # Chat state, send, file upload, typing
        ├── utils/
        │   ├── api.js            # Axios instance
        │   └── helpers.js        # Date/format utils
        ├── pages/
        │   ├── AuthPage.jsx      # Login + Register
        │   └── ChatPage.jsx      # Main layout
        └── components/chat/
            ├── ChatList.jsx      # Sidebar: conversations + unread counts
            ├── ChatWindow.jsx    # Message thread + input
            ├── MessageBubble.jsx # Single message (sent/received/files)
            ├── Avatar.jsx        # User avatar with online indicator
            ├── NotificationPanel.jsx  # Bell dropdown
            └── ProductRefModal.jsx    # Product reference tagger
```

---

## Setup

### 1. MySQL Database

```bash
mysql -u root -p < backend/schema.sql
```

Update the connection string in `backend/utils/database.py`:
```python
DATABASE_URL = "mysql+pymysql://USER:PASSWORD@localhost:3306/vendor_chat"
```

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Start server
uvicorn main:socket_app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at http://localhost:5173

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Sign in, get JWT |
| POST | /api/auth/logout | Sign out |
| GET | /api/auth/me | Current user |
| GET | /api/auth/users | All other users |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/chat/messages | Send text message |
| GET | /api/chat/messages/{user_id} | Chat history |
| GET | /api/chat/conversations | Conversation list with unread counts |
| POST | /api/chat/mark-read | Mark messages as read |

### Files
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/files/upload | Upload image or PDF |

### Socket.IO Events

**Client → Server:**
- `join_conversation` `{ conversation_id }` — join a chat room
- `typing` `{ conversation_id, user_id, is_typing }` — typing indicator

**Server → Client:**
- `new_message` — new message received
- `message_status` `{ message_id, status }` — sent/delivered/read updates
- `user_typing` `{ user_id, is_typing }` — partner is typing
- `notification` `{ type, title, body, sender_id }` — in-app alert

---

## Features

### ✅ Chat List
- Conversation list with partner name, business name
- Last message preview (text / 📷 Image / 📄 PDF)
- Unread message badge count
- Last message timestamp
- Online/offline indicator
- New conversation search

### ✅ Chat Window
- Real-time message bubbles (sent right, received left)
- Message status: Sent ✓ / Delivered ✓✓ / Read ✓✓ (blue)
- Date dividers (Today, Yesterday, date)
- Typing indicator (animated dots)
- Timestamps on click

### ✅ File Sharing
- Image upload with inline preview
- PDF upload with filename + size
- 10MB file size limit
- Stored in `/uploads/` directory

### ✅ Product Discussion
- Attach product reference (SKU/name) to any message
- Tag shown above message bubble

### ✅ Notifications
- In-app notification bell with unread count
- Real-time dropdown notification list
- Browser push notifications (with permission)
- Separate icons for message vs file notifications

### ✅ Security
- JWT Bearer authentication on all routes
- Socket.IO auth handshake with token
- Role-based user roles (vendor/supplier)
- File type and size validation

---

## Environment Variables

Create `backend/.env`:
```
DATABASE_URL=mysql+pymysql://root:password@localhost:3306/vendor_chat
SECRET_KEY=your-super-secret-key-change-this
```

---

## Production Notes

1. Change `SECRET_KEY` to a strong random value
2. Use environment variables for all secrets
3. Configure CORS `allow_origins` to your domain only
4. Serve uploads via nginx or cloud storage (S3/GCS)
5. Use a process manager (gunicorn + uvicorn workers)
6. Enable SSL/TLS for WebSocket security
