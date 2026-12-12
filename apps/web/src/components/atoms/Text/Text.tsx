import type { ReactNode } from 'react'

type TextProps = {
  variant?: 'body' | 'muted' | 'small'
  children: ReactNode
}

const styles = {
  body: 'text-base text-text',
  muted: 'text-base text-muted',
  small: 'text-sm text-muted',
} as const

export function Text({ variant = 'body', children }: TextProps) {
  return <p className={styles[variant]}>{children}</p>
}
