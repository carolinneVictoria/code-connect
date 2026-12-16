import { Link as RouterLink, useLocation } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'
import { Link } from '../../atoms/Link'
import { Logo } from '../../atoms/Logo'
import { NavItem } from '../../molecules/NavItem'

/**
 * Menu do app. Desktop (lg+): coluna lateral com logo e "Publicar". Tablet/mobile: barra fixa no rodapé
 * (o logo e "Publicar" ficam no cabeçalho do AppLayout). O último item alterna Login/Sair conforme a sessão.
 */
export function SideMenu() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const onFeed = pathname === '/' || pathname.startsWith('/posts')

  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-20 bg-card px-2 py-1 lg:static lg:flex lg:w-[177px] lg:shrink-0 lg:flex-col lg:items-center lg:gap-20 lg:self-stretch lg:rounded-lg lg:px-4 lg:py-10"
    >
      <RouterLink to="/" className="hidden lg:block">
        <Logo className="h-10 w-auto" />
      </RouterLink>
      <div className="flex w-full justify-around lg:flex-col lg:items-center lg:gap-10">
        <Link to="/publicar" variant="outline" className="hidden w-full text-2xl lg:flex">
          Publicar
        </Link>
        <NavItem icon="feed" label="Feed" to="/" active={onFeed} />
        <NavItem icon="account_circle" label="Perfil" to="/perfil" active={pathname === '/perfil'} />
        <NavItem icon="info" label="Sobre nós" to="/sobre" active={pathname === '/sobre'} />
        {user ? (
          <NavItem icon="logout" label="Sair" onClick={logout} />
        ) : (
          <NavItem icon="login" label="Login" to="/login" />
        )}
      </div>
    </nav>
  )
}
