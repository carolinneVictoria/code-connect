import type { ReactNode } from 'react'

type AlertProps = {
  children: ReactNode
}

export function Alert({ children }: AlertProps) {
  return (
    <p role="alert" className="text-base text-danger">
      {children}
    </p>
  )
}
