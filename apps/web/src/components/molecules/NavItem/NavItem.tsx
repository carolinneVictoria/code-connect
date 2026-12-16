import { Link as RouterLink } from 'react-router'
import { Icon } from '../../atoms/Icon'

type NavItemProps = {
  icon: string
  label: string
  to?: string
  onClick?: () => void
  active?: boolean
}

/** Item do menu: link (`to`) ou botão (`onClick`, ex.: Sair). Ícone sobre o rótulo, como no Figma. */
export function NavItem({ icon, label, to, onClick, active = false }: NavItemProps) {
  const className = `flex cursor-pointer flex-col items-center gap-1 whitespace-nowrap px-2 py-2 text-sm lg:gap-2 lg:px-2 lg:text-2xl ${
    active ? 'text-text' : 'text-subtle hover:text-text'
  }`
  const content = (
    <>
      <Icon name={icon} className="text-2xl lg:text-3xl" />
      <span>{label}</span>
    </>
  )
  if (to) {
    return (
      <RouterLink to={to} aria-current={active ? 'page' : undefined} className={className}>
        {content}
      </RouterLink>
    )
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  )
}
