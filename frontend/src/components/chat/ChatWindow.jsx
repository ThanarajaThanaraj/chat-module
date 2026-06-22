import React, { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Send, Paperclip, Tag, MoreVertical,
  Info, Image, FileText, ChevronLeft, Loader2
} from 'lucide-react'
import Avatar from './Avatar'
import MessageBubble from './MessageBubble'
import ProductRefModal from './ProductRefModal'
import { format, isToday, isYesterday } from 'date-fns'
import { USERS } from '../../context/UserContext'
import toast from 'react-hot-toast'

function DateDivider({ date }) {
  const d = new Date(date)
  const label = isToday(d) ? 'Today' : isYesterday(d) ? 'Yesterday' : format(d, 'EEEE, d MMM yyyy')
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-slate-100" />
      <span className="text-[11px] text-slate-400 font-medium px-2">{label}</span>
      <div className="flex-1 h-px bg-slate-100" />
    </div>
  )
}

export default function ChatWindow({ currentUser }) {
  const { partnerId } = useParams()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [productRef, setProductRef] = useState(null)
  const [showProductModal, setShowProductModal] = useState(false)
  const [showAttachMenu, setShowAttachMenu] = useState(false)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef()
  const fileRef = useRef()
  const imageRef = useRef()

  const partner = USERS.find(u => String(u.id) === String(partnerId))

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Clear messages when switching conversations
  useEffect(() => {
    setMessages([])
    setText('')
    setProductRef(null)
  }, [partnerId])

  const handleSend = () => {
    if (!text.trim() && !productRef) return
    if (!currentUser) { toast.error('Select a user first'); return }

    const msg = {
      id: Date.now(),
      sender_id: currentUser.id,
      receiver_id: parseInt(partnerId),
      message: text.trim(),
      message_type: 'text',
      status: 'sent',
      product_ref: productRef || null,
      created_at: new Date().toISOString(),
      files: []
    }

    setSending(true)
    setMessages(prev => [...prev, msg])
    setText('')
    setProductRef(null)

    // Simulate delivered status after 800ms
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, status: 'delivered' } : m))
      setSending(false)
    }, 800)

    // Simulate read status after 2s
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, status: 'read' } : m))
    }, 2000)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!currentUser) { toast.error('Select a user first'); return }

    const isImage = file.type.startsWith('image/')
    const isPdf = file.type === 'application/pdf'
    if (!isImage && !isPdf) { toast.error('Only images and PDFs allowed'); return }
    if (file.size > 10 * 1024 * 1024) { toast.error('File too large (max 10MB)'); return }

    const fileUrl = URL.createObjectURL(file)
    const msg = {
      id: Date.now(),
      sender_id: currentUser.id,
      receiver_id: parseInt(partnerId),
      message: null,
      message_type: isImage ? 'image' : 'pdf',
      status: 'sent',
      product_ref: null,
      created_at: new Date().toISOString(),
      files: [{
        id: Date.now(),
        file_name: file.name,
        file_path: fileUrl,
        file_type: isImage ? 'image' : 'pdf',
        file_size: file.size
      }]
    }

    setMessages(prev => [...prev, msg])
    e.target.value = ''
    setShowAttachMenu(false)

    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, status: 'delivered' } : m))
    }, 800)
  }

  // Group messages by date
  const grouped = []
  let lastDate = null
  for (const msg of messages) {
    const dateKey = format(new Date(msg.created_at), 'yyyy-MM-dd')
    if (dateKey !== lastDate) {
      grouped.push({ type: 'date', date: msg.created_at, key: `d-${dateKey}` })
      lastDate = dateKey
    }
    grouped.push({ type: 'msg', data: msg, key: msg.id })
  }

  if (!partnerId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-surface-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send size={24} className="text-primary-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-700">Select a conversation</h3>
          <p className="text-sm text-slate-400 mt-1">Choose someone from the list to start chatting</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-surface-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center gap-3 flex-shrink-0">
        <button onClick={() => navigate('/chat')} className="lg:hidden text-slate-500 hover:text-slate-700 mr-1">
          <ChevronLeft size={22} />
        </button>

        {partner ? (
          <>
            <Avatar name={partner.name} online={partner.is_online} />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-slate-900 text-sm">{partner.name}</h3>
              <p className="text-xs text-slate-400 truncate">
                {partner.is_online
                  ? <span className="text-emerald-500 font-medium">Online</span>
                  : 'Offline'
                } · {partner.business_name} · <span className="capitalize">{partner.role}</span>
              </p>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-400">User not found</p>
        )}

        <div className="flex items-center gap-1">
          <button className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-surface-100 rounded-lg transition">
            <Info size={18} />
          </button>
          <button className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-surface-100 rounded-lg transition">
            <MoreVertical size={18} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-1">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center mb-3">
              <Send size={20} className="text-primary-300" />
            </div>
            <p className="text-sm text-slate-400">No messages yet</p>
            <p className="text-xs text-slate-300 mt-1">Send a message to start the conversation</p>
          </div>
        ) : (
          grouped.map(item =>
            item.type === 'date'
              ? <DateDivider key={item.key} date={item.date} />
              : <MessageBubble
                  key={item.key}
                  msg={item.data}
                  isMine={currentUser && item.data.sender_id === currentUser.id}
                />
          )
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-slate-100 px-4 py-3 flex-shrink-0">
        {productRef && (
          <div className="flex items-center gap-2 mb-2 px-3 py-1.5 bg-primary-50 rounded-lg">
            <Tag size={12} className="text-primary-500" />
            <span className="text-xs font-medium text-primary-700 flex-1">{productRef}</span>
            <button onClick={() => setProductRef(null)} className="text-primary-400 hover:text-primary-600 text-lg leading-none">×</button>
          </div>
        )}

        <div className="flex items-end gap-2">
          {/* Attach */}
          <div className="relative">
            <button
              onClick={() => setShowAttachMenu(p => !p)}
              className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-surface-100 rounded-xl transition flex-shrink-0"
            >
              <Paperclip size={18} />
            </button>
            {showAttachMenu && (
              <div className="absolute bottom-full left-0 mb-2 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden w-40 z-10">
                <button onClick={() => imageRef.current?.click()} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-surface-50 transition">
                  <Image size={16} className="text-primary-500" /> Image
                </button>
                <button onClick={() => fileRef.current?.click()} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-surface-50 transition">
                  <FileText size={16} className="text-orange-500" /> PDF
                </button>
              </div>
            )}
            <input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
            <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={handleFile} />
          </div>

          {/* Product ref */}
          <div className="relative">
            <button
              onClick={() => setShowProductModal(p => !p)}
              className={`w-9 h-9 flex items-center justify-center rounded-xl transition flex-shrink-0 ${
                productRef ? 'bg-primary-100 text-primary-600' : 'text-slate-400 hover:text-slate-600 hover:bg-surface-100'
              }`}
            >
              <Tag size={18} />
            </button>
            {showProductModal && (
              <ProductRefModal
                onSelect={ref => { setProductRef(ref); setShowProductModal(false) }}
                onClose={() => setShowProductModal(false)}
              />
            )}
          </div>

          {/* Text input */}
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Type a message... (Enter to send)"
            rows={1}
            className="flex-1 resize-none bg-surface-100 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:bg-white transition max-h-32 scrollbar-thin leading-relaxed"
            style={{ minHeight: '40px' }}
            onInput={e => {
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px'
            }}
          />

          {/* Send */}
          <button
            onClick={handleSend}
            disabled={!text.trim() && !productRef}
            className="w-10 h-10 flex items-center justify-center bg-primary-600 hover:bg-primary-700 disabled:opacity-40 text-white rounded-xl transition flex-shrink-0"
          >
            {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  )
}
