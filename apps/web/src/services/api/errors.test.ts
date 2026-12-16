import { AxiosError } from 'axios'
import { getApiErrorMessage } from './errors'

function httpError(status: number) {
  return new AxiosError('fail', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    statusText: '',
    data: {},
    headers: {},
    config: {} as never,
  })
}

describe('getApiErrorMessage', () => {
  it.each([
    [400, 'Dados inválidos. Verifique os campos e tente novamente.'],
    [401, 'Email ou senha inválidos.'],
    [409, 'Este email já está cadastrado.'],
    [500, 'Algo deu errado. Tente novamente mais tarde.'],
  ])('maps status %i', (status, message) => {
    expect(getApiErrorMessage(httpError(status))).toBe(message)
  })

  it('handles network errors', () => {
    expect(getApiErrorMessage(new AxiosError('Network Error'))).toMatch(/conectar ao servidor/)
  })

  it('handles unknown errors', () => {
    expect(getApiErrorMessage(new Error('x'))).toBe('Algo deu errado. Tente novamente mais tarde.')
  })
})

describe('getApiErrorMessage overrides', () => {
  it('prefers the override for the status', () => {
    expect(getApiErrorMessage(httpError(401), { 401: 'Sua sessão expirou.' })).toBe('Sua sessão expirou.')
    expect(getApiErrorMessage(httpError(409), { 401: 'x' })).toBe('Este email já está cadastrado.')
  })
})
