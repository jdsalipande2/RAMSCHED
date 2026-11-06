import { createContext, useContext, useState, type ReactNode } from 'react'

// Describes the roles available in RAMSCHED
type UserRole = 'REGISTRAR' | 'EXECUTIVE_DIRECTOR' | 'SHARED_FACULTY'

// Describes the authenticated user's information
interface User {
  id: number
  username: string
  email: string
  role: UserRole
  school: {
    name: string
    abbreviation: string
  } | null
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = sessionStorage.getItem('user')

    return storedUser ? JSON.parse(storedUser) : null
  })

  const login = (user: User) => {
    setUser(user)
    sessionStorage.setItem('user', JSON.stringify(user))
}   

  const logout = () => {
    setUser(null)
    sessionStorage.removeItem('user')
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('refreshToken')
  }

  const isAuthenticated = user !== null

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}