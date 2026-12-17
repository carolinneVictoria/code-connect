import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'

const textVariants = cva('', {
  variants: {
    variant: {
      body: 'text-lg text-text',
      muted: 'text-lg text-muted',
      small: 'text-sm text-muted',
    },
  },
  defaultVariants: { variant: 'body' },
})

type TextProps = VariantProps<typeof textVariants> & {
  children: ReactNode
}

export function Text({ variant, children }: TextProps) {
  return <p className={textVariants({ variant })}>{children}</p>
}
