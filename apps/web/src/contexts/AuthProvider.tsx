import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AUTH_LOGOUT_EVENT, getMe, signIn, signUp, tokenStorage, type User } from '../services/api'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => tokenStorage.get() !== null)

  useEffect(() => {
    if (!tokenStorage.get()) return
    let cancelled = false
    getMe()
      .then((me) => {
        if (!cancelled) setUser(me)
      })
      .catch(() => {
        // 401 já limpa o token no interceptor; em erro de rede mantém deslogado.
        if (!cancelled) setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const onLogout = () => setUser(null)
    window.addEventListener(AUTH_LOGOUT_EVENT, onLogout)
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, onLogout)
  }, [])

  const login = useCallback<AuthContextValue['login']>(async ({ email, password, remember }) => {
    const token = await signIn({ email, password })
    tokenStorage.set(token, remember)
    try {
      setUser(await getMe())
    } catch (error) {
      tokenStorage.clear()
      throw error
    }
  }, [])

  const register = useCallback<AuthContextValue['register']>(
    async ({ name, email, password, remember }) => {
      await signUp({ name, email, password })
      await login({ email, password, remember })
    },
    [login],
  )

  const logout = useCallback(() => {
    tokenStorage.clear()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
