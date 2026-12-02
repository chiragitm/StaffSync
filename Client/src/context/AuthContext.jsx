import { createContext, useContext, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    try {
      const savedAuth = sessionStorage.getItem('staffsync_auth')
      return savedAuth ? JSON.parse(savedAuth) : null
    } catch {
      sessionStorage.removeItem('staffsync_auth')
      return null
    }
  })

  const login = async (email, password) => {
    const response = await api.post('/auth/login', {
      email,
      password,
    })

    const authData = {
      token: response.data.token,
      user: response.data.user,
    }

    sessionStorage.setItem(
      'staffsync_auth',
      JSON.stringify(authData)
    )

    setAuth(authData)

    return authData.user
  }

  const logout = () => {
    sessionStorage.removeItem('staffsync_auth')
    setAuth(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user || null,
        token: auth?.token || null,
        isAuthenticated: Boolean(auth?.token && auth?.user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)