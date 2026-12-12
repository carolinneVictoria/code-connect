import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary'
  icon?: ReactNode
}

const variants = {
  primary: 'bg-primary text-surface hover:brightness-95',
} as const

export function Button({
  variant = 'primary',
  icon,
  type = 'button',
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-base font-semibold ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
      {icon}
    </button>
  )
}
