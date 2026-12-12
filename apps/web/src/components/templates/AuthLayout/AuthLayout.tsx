import type { ReactNode } from 'react'
import { Heading } from '../../atoms/Heading'

type AuthLayoutProps = {
  banner: ReactNode
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ banner, title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="grid w-full max-w-5xl gap-12 rounded-[40px] bg-card p-8 md:grid-cols-2 md:p-14">
        <aside className="hidden md:block">{banner}</aside>
        <section className="flex flex-col justify-center gap-6">
          <Heading>{title}</Heading>
          <Heading level={2}>{subtitle}</Heading>
          {children}
          {footer}
        </section>
      </div>
    </main>
  )
}
