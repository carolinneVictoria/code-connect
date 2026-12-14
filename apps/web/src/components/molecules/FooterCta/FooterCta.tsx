import type { ReactNode } from 'react'
import { Link } from '../../atoms/Link'
import { Text } from '../../atoms/Text'

type FooterCtaProps = {
  text: string
  linkLabel: string
  to: string
  icon?: ReactNode
  /** stacked: texto acima do link, centralizado (login). inline: lado a lado (cadastro). */
  layout?: 'stacked' | 'inline'
}

const layouts = {
  stacked: 'flex flex-col items-center gap-2',
  inline: 'flex items-center gap-2',
} as const

export function FooterCta({ text, linkLabel, to, icon, layout = 'stacked' }: FooterCtaProps) {
  return (
    <div className={layouts[layout]}>
      <Text>{text}</Text>
      <Link to={to} variant="primary" icon={icon}>
        {linkLabel}
      </Link>
    </div>
  )
}
