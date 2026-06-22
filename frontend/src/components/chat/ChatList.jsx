import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Search, MessageSquare } from 'lucide-react'
import Avatar from './Avatar'
import { formatMessageTime } from '../../utils/helpers'
import { USERS } from '../../context/UserContext'

// Mock conversations - shows all other users
export default function ChatList({ currentUser }) {
  const [search, setSearch] = useState('')
  const { partnerId } = useParams()
  const navigate = useNavigate()

  if (!currentUser) return null

  const others = USERS.filter(u => u.id !== currentUser.id)
  const filtered = others.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.business_name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-100">
      {/* Header */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold text-slate-900">Messages</h2>
            <p className="text-xs text-slate-400 mt-0.5 capitalize">
              {currentUser.role} · {currentUser.business_name}
            </p>
          </div>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-surface-100 pl-9 pr-4 py-2 text-sm rounded-lg text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition"
          />
        </div>
      </div>

      {/* User list */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-2 space-y-0.5 pt-1">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageSquare size={32} className="text-slate-200 mb-3" />
            <p className="text-sm text-slate-400">No users found</p>
          </div>
        ) : (
          filtered.map(user => {
            const isActive = String(user.id) === String(partnerId)
            return (
              <button
                key={user.id}
                onClick={() => navigate(`/chat/${user.id}`)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all text-left ${
                  isActive ? 'bg-primary-50' : 'hover:bg-surface-50'
                }`}
              >
                <Avatar name={user.name} online={user.is_online} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className={`text-sm font-medium truncate ${isActive ? 'text-primary-700' : 'text-slate-800'}`}>
                      {user.name}
                    </p>
                    <span className={`text-[10px] ml-1 px-1.5 py-0.5 rounded-full capitalize flex-shrink-0 ${
                      user.role === 'vendor' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {user.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{user.business_name}</p>
                  <p className={`text-[11px] mt-0.5 ${user.is_online ? 'text-emerald-500' : 'text-slate-300'}`}>
                    {user.is_online ? 'Online' : 'Offline'}
                  </p>
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
