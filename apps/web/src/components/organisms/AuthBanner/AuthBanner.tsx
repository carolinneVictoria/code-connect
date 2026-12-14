import { Logo } from '../../atoms/Logo'

type AuthBannerProps = {
  src: string
  alt?: string
  /** Classes extras da imagem, ex.: ajuste de recorte com object-[x_y]. */
  imageClassName?: string
}

export function AuthBanner({ src, alt = '', imageClassName = '' }: AuthBannerProps) {
  return (
    <div className="relative h-full overflow-hidden rounded-sm">
      <img src={src} alt={alt} className={`h-full w-full object-cover ${imageClassName}`} />
      <Logo className="absolute bottom-[35px] left-1/2 w-32 -translate-x-1/2" />
    </div>
  )
}
