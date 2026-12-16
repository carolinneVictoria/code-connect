import type { ReactNode } from 'react'

type HeadingProps = {
  level?: 1 | 2
  /** `md`: título de seção (22px semibold), usado nas páginas dentro do menu lateral. */
  size?: 'lg' | 'md'
  children: ReactNode
}

const styles = {
  1: 'text-3xl font-semibold text-text',
  2: 'text-2xl font-normal text-text',
} as const

export function Heading({ level = 1, size = 'lg', children }: HeadingProps) {
  const Tag = level === 1 ? 'h1' : 'h2'
  const className = size === 'md' ? 'text-2xl font-semibold text-text' : styles[level]
  return <Tag className={className}>{children}</Tag>
}
