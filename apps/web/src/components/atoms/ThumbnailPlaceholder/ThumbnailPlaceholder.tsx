import { Icon } from '../Icon'

/** Exibido quando o post não tem imagem (ou ela falha ao carregar): um "editor de código" estilizado. */
export function ThumbnailPlaceholder() {
  return (
    <div
      data-testid="thumbnail-placeholder"
      aria-hidden="true"
      className="relative flex size-full flex-col gap-3 overflow-hidden rounded-lg bg-card p-4 shadow-lg"
    >
      <div className="flex gap-1.5">
        <span className="size-2.5 rounded-full bg-subtle/60" />
        <span className="size-2.5 rounded-full bg-subtle/60" />
        <span className="size-2.5 rounded-full bg-subtle/60" />
      </div>
      <div className="flex flex-col gap-2">
        <span className="h-2 w-1/2 rounded bg-primary/40" />
        <span className="h-2 w-3/4 rounded bg-subtle/40" />
        <span className="h-2 w-2/3 rounded bg-subtle/40" />
        <span className="h-2 w-1/3 rounded bg-subtle/40" />
      </div>
      <Icon name="code" className="absolute right-4 bottom-4 text-6xl text-subtle/50" />
    </div>
  )
}
