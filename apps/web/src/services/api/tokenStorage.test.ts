import { tokenStorage } from './tokenStorage'

describe('tokenStorage', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    vi.useRealTimers()
  })

  it('stores in localStorage when remember is true', () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, true)
    expect(localStorage.length).toBe(1)
    expect(sessionStorage.length).toBe(0)
    expect(tokenStorage.get()).toBe('token-mock')
  })

  it('stores in sessionStorage when remember is false', () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, false)
    expect(sessionStorage.length).toBe(1)
    expect(localStorage.length).toBe(0)
    expect(tokenStorage.get()).toBe('token-mock')
  })

  it('discards an expired token', () => {
    vi.useFakeTimers()
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 10 }, true)
    vi.advanceTimersByTime(11_000)
    expect(tokenStorage.get()).toBeNull()
    expect(localStorage.length).toBe(0)
  })

  it('ignores corrupted data', () => {
    localStorage.setItem('code-connect.auth', '{nao-e-json')
    expect(tokenStorage.get()).toBeNull()
  })

  it('clear removes from both storages', () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, true)
    tokenStorage.clear()
    expect(tokenStorage.get()).toBeNull()
  })
})
