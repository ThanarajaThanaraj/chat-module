import React, { createContext, useContext, useState } from 'react'

const UserContext = createContext(null)

// Hardcoded users - no login needed
export const USERS = [
  { id: 1, name: 'Alice Vendor', business_name: 'ABC Trading Co', role: 'vendor', is_online: true },
  { id: 2, name: 'Bob Supplier', business_name: 'XYZ Supplies Ltd', role: 'supplier', is_online: true },
  { id: 3, name: 'Carol Vendor', business_name: 'Global Traders', role: 'vendor', is_online: false },
  { id: 4, name: 'David Supplier', business_name: 'Prime Materials', role: 'supplier', is_online: true },
]

export function UserProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)

  return (
    <UserContext.Provider value={{ currentUser, setCurrentUser, allUsers: USERS }}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => useContext(UserContext)
