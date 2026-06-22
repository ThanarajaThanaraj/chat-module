import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Bell, MessageSquare, ChevronDown } from 'lucide-react'
import ChatList from '../components/chat/ChatList'
import ChatWindow from '../components/chat/ChatWindow'
import NotificationPanel from '../components/chat/NotificationPanel'
import Avatar from '../components/chat/Avatar'
import { useSocket } from '../context/SocketContext'
import { USERS } from '../context/UserContext'

// User Switcher
function UserPicker({ currentUser, onSelect }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 rounded-xl px-3 py-2 bg-zinc-900 border border-red-700 hover:bg-red-900 transition duration-300"
      >
        {currentUser ? (
          <>
            <Avatar name={currentUser.name} size="sm" online />
            <div className="text-left hidden sm:block">
              <p className="text-xs font-semibold text-red-400 leading-none">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-gray-400 mt-1 capitalize">
                {currentUser.role}
              </p>
            </div>
          </>
        ) : (
          <span className="text-sm text-gray-300 font-medium">
            Select User
          </span>
        )}

        <ChevronDown size={14} className="text-red-400" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 bg-zinc-950 border border-red-700 rounded-2xl shadow-2xl shadow-red-700/30 w-60 z-50 overflow-hidden">
          <p className="text-xs text-red-400 font-semibold px-4 py-3 border-b border-red-900">
            Chat as...
          </p>

          {USERS.map((u) => (
            <button
              key={u.id}
              onClick={() => {
                onSelect(u)
                setOpen(false)
              }}
              className={`flex items-center gap-3 w-full px-4 py-3 text-left transition duration-300
              ${
                currentUser?.id === u.id
                  ? 'bg-red-700'
                  : 'bg-black hover:bg-red-900'
              }`}
            >
              <Avatar name={u.name} size="sm" online={u.is_online} />

              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {u.name}
                </p>
                <p className="text-[11px] text-gray-400 capitalize">
                  {u.role} · {u.business_name}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ChatPage() {
  const { partnerId } = useParams()
  const { unreadNotifCount } = useSocket()

  const [showNotif, setShowNotif] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [currentUser, setCurrentUser] = useState(USERS[0])

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gradient-to-br from-black via-zinc-950 to-red-950 text-white">

      {/* Navbar */}
      <header className="bg-black border-b border-red-700 px-4 py-3 flex items-center gap-3 flex-shrink-0 z-20 shadow-lg">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-600/50">
            <MessageSquare size={16} className="text-white" />
          </div>

          <span className="font-bold text-red-500 text-lg hidden sm:block tracking-wide">
            TradeChat
          </span>
        </div>

        <div className="flex-1" />

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotif(!showNotif)
              setShowUserMenu(false)
            }}
            className="relative w-10 h-10 flex items-center justify-center text-red-400 hover:text-white hover:bg-red-600 rounded-xl transition duration-300"
          >
            <Bell size={18} />

            {unreadNotifCount > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 bg-red-600 border border-black text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute right-0 top-full mt-2 z-50">
              <NotificationPanel onClose={() => setShowNotif(false)} />
            </div>
          )}
        </div>

        {/* User Picker */}
        <UserPicker
          currentUser={currentUser}
          onSelect={setCurrentUser}
        />
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">

        {/* Sidebar */}
        <div
          className={`w-full sm:w-72 lg:w-80 flex-shrink-0 h-full border-r border-red-900 bg-black
          ${
            partnerId
              ? 'hidden sm:flex sm:flex-col'
              : 'flex flex-col'
          }`}
        >
          <ChatList currentUser={currentUser} />
        </div>

        {/* Chat Window */}
        <div
          className={`flex-1 h-full bg-zinc-950
          ${
            partnerId
              ? 'flex flex-col'
              : 'hidden sm:flex sm:flex-col'
          }`}
        >
          <ChatWindow currentUser={currentUser} />
        </div>
      </div>

      {/* Overlay */}
      {(showNotif || showUserMenu) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowNotif(false)
            setShowUserMenu(false)
          }}
        />
      )}
    </div>
  )
}