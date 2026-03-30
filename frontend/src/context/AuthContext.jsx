import { createContext, useContext, useState, useEffect } from 'react'
import { setLogoutHandler } from '../api/tasks'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [username, setUsername] = useState(() => localStorage.getItem('username'))
  const [authMessage, setAuthMessage] = useState('')

  function login(token, username) {
    localStorage.setItem('token', token)
    localStorage.setItem('username', username)
    setToken(token)
    setUsername(username)
    setAuthMessage('')
  }

  function logout(message = null) {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    setToken(null)
    setUsername(null)
    setAuthMessage(message)
  }

  useEffect(() => {
    setLogoutHandler((message) => logout(message))
  }, [])

  return (
    <AuthContext.Provider value={{ token, username, login, logout, isAuthenticated: !!token, authMessage }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
