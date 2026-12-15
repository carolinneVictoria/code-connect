import type { ReactNode } from 'react'

type HeadingProps = {
  level?: 1 | 2
  children: ReactNode
}

const styles = {
  1: 'text-3xl font-semibold text-text',
  2: 'text-2xl font-normal text-text',
} as const

export function Heading({ level = 1, children }: HeadingProps) {
  const Tag = level === 1 ? 'h1' : 'h2'
  return <Tag className={styles[level]}>{children}</Tag>
}
