import type { ReactNode } from 'react'
import { Link } from '../../atoms/Link'
import { Text } from '../../atoms/Text'

type FooterCtaProps = {
  text: string
  linkLabel: string
  to: string
  icon?: ReactNode
}

export function FooterCta({ text, linkLabel, to, icon }: FooterCtaProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <Text variant="muted">{text}</Text>
      <Link to={to} variant="primary" icon={icon}>
        {linkLabel}
      </Link>
    </div>
  )
}
