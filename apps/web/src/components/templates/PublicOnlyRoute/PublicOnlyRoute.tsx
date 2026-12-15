import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'

/** Rotas de login/cadastro: usuário já logado vai direto para a home. */
export function PublicOnlyRoute() {
  const { user, loading } = useAuth()
  if (loading) return <p role="status" className="p-8 text-text">Carregando...</p>
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
