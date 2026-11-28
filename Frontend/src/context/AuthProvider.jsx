import { useState } from 'react'
import api, { tokenStorage } from '../api/axios'
import { AuthContext } from './AuthContext'

export default function AuthProvider({ children }) {
  const [username, setUsername] = useState(() => tokenStorage.getUsername())
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(tokenStorage.getAccess()),
  )

  async function login(credentials) {
    const { data } = await api.post('/login/', credentials)
    tokenStorage.setTokens({ access: data.access, refresh: data.refresh })
    tokenStorage.setUsername(credentials.username)
    setUsername(credentials.username)
    setIsAuthenticated(true)
    return data
  }

  async function register(payload) {
    await api.post('/register/', payload)
    return login({ username: payload.username, password: payload.password })
  }

  function logout() {
    tokenStorage.clear()
    setUsername(null)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider
      value={{ username, isAuthenticated, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}
