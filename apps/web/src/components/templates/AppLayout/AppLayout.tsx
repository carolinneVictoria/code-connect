import { Link as RouterLink, Outlet } from 'react-router'
import { Link } from '../../atoms/Link'
import { Logo } from '../../atoms/Logo'
import { SideMenu } from '../../organisms/SideMenu'

/**
 * Layout compartilhado por Feed, Detalhes e Publicar: menu lateral (desktop) / barra inferior (tablet e mobile)
 * e a área de conteúdo, onde a rota filha é renderizada.
 */
export function AppLayout() {
  return (
    <div className="min-h-screen bg-surface">
      <header className="flex items-center justify-between px-4 py-4 lg:hidden">
        <RouterLink to="/">
          <Logo className="h-8 w-auto" />
        </RouterLink>
        <Link to="/publicar" variant="outline" className="py-2">
          Publicar
        </Link>
      </header>
      <div className="mx-auto flex w-full max-w-[1200px] gap-6 px-4 pb-24 lg:px-0 lg:py-14">
        <SideMenu />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
