import React, { createContext, useContext, useEffect, useRef, useState } from 'react'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const [notifications, setNotifications] = useState([])

  const clearNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const addNotification = (notif) => {
    setNotifications(prev => [{ ...notif, id: Date.now(), read: false }, ...prev.slice(0, 49)])
  }

  return (
    <SocketContext.Provider value={{
      socket: null,
      connected: false,
      notifications,
      unreadNotifCount: notifications.filter(n => !n.read).length,
      clearNotification,
      markAllRead,
      addNotification
    }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
