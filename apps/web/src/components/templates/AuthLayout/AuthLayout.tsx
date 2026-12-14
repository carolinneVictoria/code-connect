import type { ReactNode } from 'react'
import { ChainDecoration } from '../../atoms/ChainDecoration'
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface p-4">
      <ChainDecoration variant="b" className="absolute top-0 left-[7.4%] hidden lg:block" />
      <ChainDecoration variant="a" className="absolute right-[7.4%] bottom-0 hidden lg:block" />
      <div className="relative flex w-full max-w-[996px] justify-between gap-6 rounded-4xl border border-black bg-card px-4 py-8 md:px-[78px] md:py-14">
        <aside className="hidden w-[407px] shrink-0 md:block">{banner}</aside>
        <section className="flex w-full flex-col gap-6 md:w-[410px] md:shrink-0 md:px-8">
          <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-6">
              <Heading>{title}</Heading>
              <Heading level={2}>{subtitle}</Heading>
            </header>
            {children}
          </div>
          {footer}
        </section>
      </div>
    </main>
  )
}
