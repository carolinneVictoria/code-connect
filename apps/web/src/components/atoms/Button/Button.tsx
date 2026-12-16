import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'dark'
  icon?: ReactNode
  fullWidth?: boolean
}

const variants = {
  primary: 'bg-primary text-on-primary hover:brightness-95',
  outline: 'border border-primary text-primary hover:bg-primary/10',
  dark: 'bg-card text-text hover:brightness-125',
} as const

export function Button({
  variant = 'primary',
  icon,
  type = 'button',
  fullWidth = true,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-lg font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${fullWidth ? 'w-full' : ''} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
      {icon}
    </button>
  )
}
