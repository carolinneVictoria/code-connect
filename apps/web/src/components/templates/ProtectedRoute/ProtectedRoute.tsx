import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'
import { loginState } from '../../../utils/redirect'

/** Exige usuário logado; sem sessão redireciona para /login (guardando o destino para voltar depois). */
export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <p role="status" className="p-8 text-text">Carregando...</p>
  if (!user) return <Navigate to="/login" replace state={loginState(`${location.pathname}${location.search}`)} />
  return <Outlet />
}
