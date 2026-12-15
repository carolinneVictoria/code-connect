import axios, { AxiosError } from 'axios'
import { tokenStorage } from './tokenStorage'

/** Disparado quando a API rejeita o token (401) numa rota protegida. */
export const AUTH_LOGOUT_EVENT = 'auth:logout'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/v1',
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (error instanceof AxiosError && error.response?.status === 401) {
      // 401 do login significa credenciais inválidas, não sessão expirada.
      const isSignIn = error.config?.url?.startsWith('/auth/tokens')
      if (!isSignIn && tokenStorage.get()) {
        tokenStorage.clear()
        window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT))
      }
    }
    return Promise.reject(error)
  },
)
