import { createContext } from 'react'
import type { User } from '../services/api'

export type Credentials = { email: string; password: string; remember: boolean }
export type Registration = Credentials & { name: string }

export type AuthContextValue = {
  user: User | null
  /** true enquanto restaura a sessão a partir de um token salvo. */
  loading: boolean
  login: (credentials: Credentials) => Promise<void>
  register: (registration: Registration) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
