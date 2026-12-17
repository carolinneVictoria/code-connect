import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { Link as RouterLink, type LinkProps as RouterLinkProps } from 'react-router'

const linkVariants = cva('inline-flex items-center gap-3', {
  variants: {
    variant: {
      underline: 'text-sm text-text underline',
      primary: 'text-lg text-primary',
      outline: 'justify-center rounded-lg border border-primary px-4 py-3 text-lg text-primary hover:bg-primary/10',
    },
  },
  defaultVariants: { variant: 'underline' },
})

type LinkProps = RouterLinkProps &
  VariantProps<typeof linkVariants> & {
    icon?: ReactNode
  }

export function Link({ variant, icon, children, className, ...props }: LinkProps) {
  return (
    <RouterLink className={linkVariants({ variant, className })} {...props}>
      {children}
      {icon}
    </RouterLink>
  )
}
