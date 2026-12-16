import { isAxiosError } from 'axios'

const MESSAGES: Record<number, string> = {
  400: 'Dados inválidos. Verifique os campos e tente novamente.',
  401: 'Email ou senha inválidos.',
  409: 'Este email já está cadastrado.',
}

/** `overrides` troca mensagens por status (ex.: 401 em telas que não são de login). */
export function getApiErrorMessage(error: unknown, overrides: Record<number, string> = {}): string {
  if (isAxiosError(error)) {
    if (!error.response) return 'Não foi possível conectar ao servidor. Tente novamente.'
    const message = overrides[error.response.status] ?? MESSAGES[error.response.status]
    if (message) return message
  }
  return 'Algo deu errado. Tente novamente mais tarde.'
}
