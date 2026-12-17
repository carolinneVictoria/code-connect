import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-lg font-semibold disabled:cursor-not-allowed disabled:opacity-60',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-on-primary hover:brightness-95',
        outline: 'border border-primary text-primary hover:bg-primary/10',
        dark: 'bg-card text-text hover:brightness-125',
      },
      fullWidth: { true: 'w-full', false: '' },
    },
    defaultVariants: { variant: 'primary', fullWidth: true },
  },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    icon?: ReactNode
  }

export function Button({ variant, fullWidth, icon, type = 'button', children, className, ...props }: ButtonProps) {
  return (
    <button type={type} className={buttonVariants({ variant, fullWidth, className })} {...props}>
      {children}
      {icon}
    </button>
  )
}
