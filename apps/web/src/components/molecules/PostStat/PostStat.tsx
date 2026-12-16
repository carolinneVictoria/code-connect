import { Link as RouterLink } from 'react-router'
import type { LinkProps } from 'react-router'
import { Icon } from '../../atoms/Icon'

type CommonProps = {
  icon: string
  /** Ação em texto, ex.: "Curtir". Compõe o nome acessível junto da contagem. */
  label: string
  count?: number
  active?: boolean
}

type PostStatProps =
  | (CommonProps & { onClick: () => void; to?: never; pressed?: boolean; disabled?: boolean; state?: never })
  | (CommonProps & { to: LinkProps['to']; state?: unknown; onClick?: never; pressed?: never; disabled?: never })

const style = 'flex cursor-pointer flex-col items-center text-subtle hover:text-text'

/** Ícone + contagem. Vira botão (`onClick`) ou link (`to`). */
export function PostStat(props: PostStatProps) {
  const { icon, label, count, active } = props
  const name = count === undefined ? label : `${label}: ${count}`
  const content = (
    <>
      <Icon name={icon} className="text-2xl" />
      {count !== undefined && <span className="text-sm">{count}</span>}
    </>
  )
  const color = active ? 'text-primary' : ''

  if (props.to !== undefined) {
    return (
      <RouterLink to={props.to} state={props.state} aria-label={name} className={`${style} ${color}`}>
        {content}
      </RouterLink>
    )
  }
  return (
    <button
      type="button"
      onClick={props.onClick}
      aria-label={name}
      aria-pressed={props.pressed}
      disabled={props.disabled}
      className={`${style} ${color}`}
    >
      {content}
    </button>
  )
}
