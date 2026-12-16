import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'
import { getRedirectTarget } from '../../../utils/redirect'

/** Rotas de login/cadastro: usuário já logado volta para onde estava (ou para o feed). */
export function PublicOnlyRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <p role="status" className="p-8 text-text">Carregando...</p>
  if (user) return <Navigate to={getRedirectTarget(location.state)} replace />
  return <Outlet />
}
