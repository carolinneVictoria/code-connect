import { useState } from 'react'
import { ThumbnailPlaceholder } from '../../atoms/ThumbnailPlaceholder'

type PostThumbnailProps = {
  src?: string | null
  alt?: string
  /** feed: 240px (card), detail: 320px (página do post). */
  size?: 'feed' | 'detail'
}

const sizes = { feed: 'h-48 px-6 py-6', detail: 'h-64 px-4 py-6 md:h-80' } as const

/** Moldura cinza com a imagem do post; sem URL ou com erro de carregamento mostra o placeholder. */
export function PostThumbnail({ src, alt = '', size = 'feed' }: PostThumbnailProps) {
  // key={src}: trocar de imagem reinicia o estado de erro.
  return (
    <div className={`rounded-t-lg bg-panel ${sizes[size]}`}>
      <Image key={src ?? 'none'} src={src} alt={alt} />
    </div>
  )
}

function Image({ src, alt }: { src?: string | null; alt: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <ThumbnailPlaceholder />
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="size-full rounded-lg object-cover shadow-lg"
    />
  )
}
