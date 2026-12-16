import { Icon } from '../Icon'

type TagProps = {
  children: string
  /** Chip selecionado (filtro ativo). */
  active?: boolean
  /** Torna o chip um botão alternável (filtro). */
  onClick?: () => void
  /** Mostra o "×" que remove o chip. */
  onRemove?: () => void
}

const base = 'inline-flex items-center gap-2 rounded px-2 py-1 text-lg text-on-chip'

export function Tag({ children, active = false, onClick, onRemove }: TagProps) {
  const color = active ? 'bg-subtle' : 'bg-chip'
  if (onRemove) {
    return (
      <span className={`${base} ${color}`}>
        {children}
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remover ${children}`}
          className="flex cursor-pointer items-center text-sm"
        >
          <Icon name="close" />
        </button>
      </span>
    )
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={`${base} ${color} cursor-pointer`}>
        {children}
      </button>
    )
  }
  return <span className={`${base} ${color}`}>{children}</span>
}
