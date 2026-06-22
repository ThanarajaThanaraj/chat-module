import React, { useState } from 'react'
import { Check, CheckCheck, Clock, FileText, Tag, X } from 'lucide-react'
import { formatFullTime, formatFileSize } from '../../utils/helpers'

function StatusIcon({ status }) {
  if (status === 'read') return <CheckCheck size={12} className="text-primary-400" />
  if (status === 'delivered') return <CheckCheck size={12} className="text-slate-400" />
  return <Check size={12} className="text-slate-400" />
}

function FilePreview({ file }) {
  const isImage = file.file_type === 'image'
  if (isImage) {
    return (
      <a href={file.file_path} target="_blank" rel="noreferrer" className="block">
        <img
          src={file.file_path}
          alt={file.file_name}
          className="max-w-xs rounded-lg max-h-48 object-cover w-full"
        />
        <p className="text-[11px] mt-1 opacity-70 truncate">{file.file_name}</p>
      </a>
    )
  }
  return (
    <a
      href={file.file_path}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 bg-white/20 rounded-lg px-3 py-2 hover:bg-white/30 transition-colors"
    >
      <FileText size={20} className="flex-shrink-0" />
      <div className="min-w-0">
        <p className="text-sm font-medium truncate">{file.file_name}</p>
        <p className="text-[11px] opacity-70">{formatFileSize(file.file_size)} · PDF</p>
      </div>
    </a>
  )
}

export default function MessageBubble({ msg, isMine }) {
  const [showTime, setShowTime] = useState(false)

  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} group`}>
      <div className={`max-w-[75%] ${isMine ? 'items-end' : 'items-start'} flex flex-col gap-0.5`}>
        {/* Product reference tag */}
        {msg.product_ref && (
          <div className={`flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-lg ${
            isMine ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-600'
          }`}>
            <Tag size={11} />
            <span className="font-medium">Product:</span>
            <span>{msg.product_ref}</span>
          </div>
        )}

        <button
          onClick={() => setShowTime(p => !p)}
          className={`rounded-2xl px-4 py-2.5 text-sm text-left transition-all ${
            isMine
              ? 'bg-primary-600 text-white rounded-tr-sm'
              : 'bg-white border border-slate-100 text-slate-800 rounded-tl-sm shadow-sm'
          }`}
        >
          {/* Files */}
          {msg.files?.length > 0 && (
            <div className="mb-2 space-y-1">
              {msg.files.map(f => <FilePreview key={f.id} file={f} />)}
            </div>
          )}
          {/* Text */}
          {msg.message && <p className="leading-relaxed break-words whitespace-pre-wrap">{msg.message}</p>}
        </button>

        {/* Meta row */}
        <div className={`flex items-center gap-1.5 px-1 ${isMine ? 'flex-row-reverse' : ''}`}>
          {showTime && (
            <span className="text-[10px] text-slate-400">{formatFullTime(msg.created_at)}</span>
          )}
          {!showTime && (
            <span className="text-[10px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
              {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          {isMine && <StatusIcon status={msg.status} />}
        </div>
      </div>
    </div>
  )
}
