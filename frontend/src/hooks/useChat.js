import { useState, useEffect, useCallback, useRef } from 'react'
import { useSocket } from '../context/SocketContext'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'

export function useChat(partnerId) {
  const { socket } = useSocket()
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const typingTimer = useRef(null)
  const bottomRef = useRef(null)

  const fetchHistory = useCallback(async () => {
    if (!partnerId) return
    setLoading(true)
    try {
      const { data } = await api.get(`/api/chat/messages/${partnerId}`)
      setMessages(data)
      // mark as read
      await api.post('/api/chat/mark-read', { sender_id: parseInt(partnerId) })
    } catch (e) {
      toast.error('Failed to load messages')
    } finally {
      setLoading(false)
    }
  }, [partnerId])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  useEffect(() => {
    if (!socket || !partnerId) return

    socket.emit('join_conversation', {
      conversation_id: [user.id, parseInt(partnerId)].sort().join('-')
    })

    const handleNewMessage = (msg) => {
      if (
        (msg.sender_id === parseInt(partnerId) && msg.receiver_id === user.id) ||
        (msg.sender_id === user.id && msg.receiver_id === parseInt(partnerId))
      ) {
        setMessages(prev => {
          if (prev.some(m => m.id === msg.id)) return prev
          return [...prev, { ...msg, created_at: msg.created_at || new Date().toISOString() }]
        })
        // mark as read immediately if we're in the conversation
        if (msg.sender_id === parseInt(partnerId)) {
          api.post('/api/chat/mark-read', { sender_id: parseInt(partnerId) }).catch(() => {})
        }
      }
    }

    const handleStatus = ({ message_id, status }) => {
      setMessages(prev => prev.map(m => m.id === message_id ? { ...m, status } : m))
    }

    const handleTyping = ({ user_id, is_typing }) => {
      if (user_id === parseInt(partnerId)) setIsTyping(is_typing)
    }

    socket.on('new_message', handleNewMessage)
    socket.on('message_status', handleStatus)
    socket.on('user_typing', handleTyping)

    return () => {
      socket.off('new_message', handleNewMessage)
      socket.off('message_status', handleStatus)
      socket.off('user_typing', handleTyping)
    }
  }, [socket, partnerId, user])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text, productRef = null) => {
    if (!text?.trim()) return
    setSending(true)
    try {
      const { data } = await api.post('/api/chat/messages', {
        receiver_id: parseInt(partnerId),
        message: text,
        message_type: 'text',
        product_ref: productRef || undefined
      })
      setMessages(prev => prev.some(m => m.id === data.id) ? prev : [...prev, data])
    } catch {
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const sendFile = async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('receiver_id', partnerId)
    setSending(true)
    try {
      const { data } = await api.post('/api/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setMessages(prev => prev.some(m => m.id === data.id) ? prev : [...prev, data])
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to upload file')
    } finally {
      setSending(false)
    }
  }

  const emitTyping = (typing) => {
    if (!socket) return
    socket.emit('typing', {
      conversation_id: [user.id, parseInt(partnerId)].sort().join('-'),
      user_id: user.id,
      is_typing: typing
    })
    if (typingTimer.current) clearTimeout(typingTimer.current)
    if (typing) {
      typingTimer.current = setTimeout(() => emitTyping(false), 2000)
    }
  }

  return { messages, loading, sending, isTyping, sendMessage, sendFile, emitTyping, bottomRef }
}
