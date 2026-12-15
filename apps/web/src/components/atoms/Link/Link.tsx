import type { ReactNode } from 'react'
import { Link as RouterLink, type LinkProps as RouterLinkProps } from 'react-router'

type LinkProps = RouterLinkProps & {
  variant?: 'underline' | 'primary'
  icon?: ReactNode
}

const variants = {
  underline: 'text-sm text-text underline',
  primary: 'text-lg text-primary',
} as const

export function Link({ variant = 'underline', icon, children, className = '', ...props }: LinkProps) {
  return (
    <RouterLink className={`inline-flex items-center gap-3 ${variants[variant]} ${className}`} {...props}>
      {children}
      {icon}
    </RouterLink>
  )
}
