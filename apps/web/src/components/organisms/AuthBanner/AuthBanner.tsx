import { Logo } from '../../atoms/Logo'

type AuthBannerProps = {
  src: string
  alt?: string
}

export function AuthBanner({ src, alt = '' }: AuthBannerProps) {
  return (
    <div className="relative h-full overflow-hidden rounded-sm">
      <img src={src} alt={alt} className="h-full w-full object-cover" />
      <Logo className="absolute bottom-8 left-1/2 w-32 -translate-x-1/2" />
    </div>
  )
}
