import { isAxiosError } from 'axios'

const MESSAGES: Record<number, string> = {
  400: 'Dados inválidos. Verifique os campos e tente novamente.',
  401: 'Email ou senha inválidos.',
  409: 'Este email já está cadastrado.',
}

export function getApiErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) return 'Não foi possível conectar ao servidor. Tente novamente.'
    const message = MESSAGES[error.response.status]
    if (message) return message
  }
  return 'Algo deu errado. Tente novamente mais tarde.'
}
