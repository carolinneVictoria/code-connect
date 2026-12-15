import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'

/** Exige usuário logado; sem sessão redireciona para /login. */
export function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <p role="status" className="p-8 text-text">Carregando...</p>
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}
