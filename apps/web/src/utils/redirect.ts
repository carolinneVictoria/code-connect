/** Lê o destino pós-login guardado em `location.state.from` (sempre um caminho interno). */
export function getRedirectTarget(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/'
}

export const loginState = (from: string) => ({ from })
