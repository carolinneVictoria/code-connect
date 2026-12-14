import type { AxiosAdapter } from 'axios'
import { getMe, signIn, signUp } from './auth'
import { api } from './client'

const original = api.defaults.adapter

describe('auth service', () => {
  afterEach(() => {
    api.defaults.adapter = original
  })

  it('calls the documented endpoints', async () => {
    const calls: string[] = []
    const adapter: AxiosAdapter = async (config) => {
      calls.push(`${config.method?.toUpperCase()} ${config.url} ${config.data ?? ''}`.trim())
      return { data: {}, status: 200, statusText: '', headers: {}, config }
    }
    api.defaults.adapter = adapter
    await signIn({ email: 'maria@example.com', password: 'SUA_SENHA_AQUI' })
    await signUp({ name: 'Maria Silva', email: 'maria@example.com', password: 'SUA_SENHA_AQUI' })
    await getMe()
    expect(calls).toEqual([
      'POST /auth/tokens {"email":"maria@example.com","password":"SUA_SENHA_AQUI"}',
      'POST /users {"name":"Maria Silva","email":"maria@example.com","password":"SUA_SENHA_AQUI"}',
      'GET /users/me',
    ])
  })
})
