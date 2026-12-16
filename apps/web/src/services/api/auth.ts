import { api } from './client'

export type User = {
  id: string
  name: string
  username: string
  email: string
  createdAt: string
}

export type TokenResponse = {
  accessToken: string
  /** Validade em segundos. */
  expiresIn: number
}

export type SignInInput = { email: string; password: string }
export type SignUpInput = { name: string; email: string; password: string }

export async function signIn(input: SignInInput): Promise<TokenResponse> {
  const { data } = await api.post<TokenResponse>('/auth/tokens', input)
  return data
}

export async function signUp(input: SignUpInput): Promise<User> {
  const { data } = await api.post<User>('/users', input)
  return data
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>('/users/me')
  return data
}
