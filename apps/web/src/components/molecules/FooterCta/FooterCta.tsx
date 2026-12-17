import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { Link } from '../../atoms/Link'
import { Text } from '../../atoms/Text'

/** stacked: texto acima do link, centralizado (login). inline: lado a lado (cadastro). */
const ctaVariants = cva('flex items-center gap-2', {
  variants: {
    layout: { stacked: 'flex-col', inline: '' },
  },
  defaultVariants: { layout: 'stacked' },
})

type FooterCtaProps = VariantProps<typeof ctaVariants> & {
  text: string
  linkLabel: string
  to: string
  icon?: ReactNode
}

export function FooterCta({ text, linkLabel, to, icon, layout }: FooterCtaProps) {
  return (
    <div className={ctaVariants({ layout })}>
      <Text>{text}</Text>
      <Link to={to} variant="primary" icon={icon}>
        {linkLabel}
      </Link>
    </div>
  )
}
