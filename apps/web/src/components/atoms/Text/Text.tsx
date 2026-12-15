import type { ReactNode } from 'react'

type TextProps = {
  variant?: 'body' | 'muted' | 'small'
  children: ReactNode
}

const styles = {
  body: 'text-lg text-text',
  muted: 'text-lg text-muted',
  small: 'text-sm text-muted',
} as const

export function Text({ variant = 'body', children }: TextProps) {
  return <p className={styles[variant]}>{children}</p>
}
