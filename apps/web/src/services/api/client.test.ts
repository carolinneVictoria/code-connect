import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import { api, AUTH_LOGOUT_EVENT } from './client'
import { tokenStorage } from './tokenStorage'

const original = api.defaults.adapter

function respondWith(status: number, onRequest?: (c: InternalAxiosRequestConfig) => void): AxiosAdapter {
  return async (config) => {
    onRequest?.(config)
    const response = { data: {}, status, statusText: '', headers: {}, config }
    if (status >= 400) throw new AxiosError('fail', 'ERR', config, undefined, response)
    return response
  }
}

describe('api client', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })
  afterEach(() => {
    api.defaults.adapter = original
  })

  it('sends the Bearer token when logged in', async () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, false)
    let header: unknown
    api.defaults.adapter = respondWith(200, (c) => (header = c.headers.get('Authorization')))
    await api.get('/users/me')
    expect(header).toBe('Bearer token-mock')
  })

  it('does not send Authorization without a token', async () => {
    let header: unknown = 'unset'
    api.defaults.adapter = respondWith(200, (c) => (header = c.headers.get('Authorization')))
    await api.get('/users/me')
    expect(header).toBeFalsy()
  })

  it('clears the token and emits logout on 401 from a protected route', async () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, false)
    const onLogout = vi.fn()
    window.addEventListener(AUTH_LOGOUT_EVENT, onLogout)
    api.defaults.adapter = respondWith(401)
    await expect(api.get('/users/me')).rejects.toBeInstanceOf(AxiosError)
    window.removeEventListener(AUTH_LOGOUT_EVENT, onLogout)
    expect(tokenStorage.get()).toBeNull()
    expect(onLogout).toHaveBeenCalledOnce()
  })

  it('does not emit logout on 401 from sign in', async () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, false)
    const onLogout = vi.fn()
    window.addEventListener(AUTH_LOGOUT_EVENT, onLogout)
    api.defaults.adapter = respondWith(401)
    await expect(api.post('/auth/tokens', {})).rejects.toBeInstanceOf(AxiosError)
    window.removeEventListener(AUTH_LOGOUT_EVENT, onLogout)
    expect(onLogout).not.toHaveBeenCalled()
  })
})
