"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react"
import type { User, Rol } from "./types"
import {
  getCurrentUser,
  setCurrentUser,
  loginUser as dataLogin,
  logoutUser as dataLogout,
  seedData,
} from "./data"

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (documento: string, password: string) => User | null
  logout: () => void
  isRole: (rol: Rol) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    seedData()
    const storedUser = getCurrentUser()
    setUser(storedUser)
    setLoading(false)
  }, [])

  const login = (documento: string, password: string): User | null => {
    const loggedUser = dataLogin(documento, password)
    if (loggedUser) {
      setUser(loggedUser)
    }
    return loggedUser
  }

  const logout = () => {
    dataLogout()
    setUser(null)
  }

  const isRole = (rol: Rol) => user?.rol === rol

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider")
  }
  return context
}
