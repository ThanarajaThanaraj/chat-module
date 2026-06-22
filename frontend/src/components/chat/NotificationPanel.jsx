import React from 'react'
import { Bell, MessageSquare, FileText, X, Check } from 'lucide-react'
import { useSocket } from '../../context/SocketContext'
import { formatTimeAgo } from '../../utils/helpers'

export default function NotificationPanel({ onClose }) {
  const { notifications, clearNotification, markAllRead } = useSocket()

  return (
    <div className="w-80 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-primary-500" />
          <span className="font-semibold text-slate-800 text-sm">Notifications</span>
        </div>
        <div className="flex items-center gap-1">
          {notifications.some(n => !n.read) && (
            <button
              onClick={markAllRead}
              className="text-xs text-primary-600 hover:text-primary-800 font-medium px-2 py-1 rounded hover:bg-primary-50 transition"
            >
              Mark all read
            </button>
          )}
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Bell size={28} className="text-slate-200 mb-2" />
            <p className="text-sm text-slate-400">No notifications</p>
          </div>
        ) : (
          <div>
            {notifications.map(n => (
              <div
                key={n.id}
                className={`flex items-start gap-3 px-4 py-3 border-b border-slate-50 last:border-0 ${
                  !n.read ? 'bg-primary-50/50' : ''
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  n.type === 'file_received' ? 'bg-orange-100' : 'bg-primary-100'
                }`}>
                  {n.type === 'file_received'
                    ? <FileText size={14} className="text-orange-600" />
                    : <MessageSquare size={14} className="text-primary-600" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800">{n.title}</p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{n.body}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{formatTimeAgo(new Date(n.id))}</p>
                </div>
                <button
                  onClick={() => clearNotification(n.id)}
                  className="text-slate-300 hover:text-slate-500 flex-shrink-0 mt-0.5"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
