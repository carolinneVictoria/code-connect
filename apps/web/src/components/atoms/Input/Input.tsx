import type { InputHTMLAttributes, Ref } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }

export function Input({ className = '', ...props }: InputProps) {
  return (
    <input
      className={`w-full rounded-md bg-input px-4 py-2 text-sm text-surface placeholder:text-surface/70 focus:outline-2 focus:outline-primary ${className}`}
      {...props}
    />
  )
}
