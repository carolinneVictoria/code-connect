import { cva } from 'class-variance-authority'
import type { ReactNode } from 'react'

type HeadingProps = {
  level?: 1 | 2
  /** `md`: título de seção (22px semibold), usado nas páginas dentro do menu lateral. */
  size?: 'lg' | 'md'
  children: ReactNode
}

const headingVariants = cva('text-text', {
  variants: {
    look: {
      title: 'text-3xl font-semibold',
      subtitle: 'text-2xl font-normal',
      section: 'text-2xl font-semibold',
    },
  },
})

export function Heading({ level = 1, size = 'lg', children }: HeadingProps) {
  const Tag = level === 1 ? 'h1' : 'h2'
  const look = size === 'md' ? 'section' : level === 1 ? 'title' : 'subtitle'
  return <Tag className={headingVariants({ look })}>{children}</Tag>
}
