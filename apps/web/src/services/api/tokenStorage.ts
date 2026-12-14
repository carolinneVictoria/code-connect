const KEY = 'code-connect.auth'

type StoredToken = { accessToken: string; expiresAt: number }

function read(storage: Storage): StoredToken | null {
  const raw = storage.getItem(KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<StoredToken>
    if (typeof parsed.accessToken !== 'string' || typeof parsed.expiresAt !== 'number') return null
    return { accessToken: parsed.accessToken, expiresAt: parsed.expiresAt }
  } catch {
    return null
  }
}

export const tokenStorage = {
  /** Retorna o access token válido ou null (descarta token expirado). */
  get(): string | null {
    for (const storage of [localStorage, sessionStorage]) {
      const stored = read(storage)
      if (!stored) continue
      if (stored.expiresAt <= Date.now()) {
        storage.removeItem(KEY)
        continue
      }
      return stored.accessToken
    }
    return null
  },

  /** `remember` persiste em localStorage; caso contrário vale só para a sessão da aba. */
  set(token: { accessToken: string; expiresIn: number }, remember: boolean): void {
    this.clear()
    const target = remember ? localStorage : sessionStorage
    const value: StoredToken = {
      accessToken: token.accessToken,
      expiresAt: Date.now() + token.expiresIn * 1000,
    }
    target.setItem(KEY, JSON.stringify(value))
  },

  clear(): void {
    localStorage.removeItem(KEY)
    sessionStorage.removeItem(KEY)
  },
}
