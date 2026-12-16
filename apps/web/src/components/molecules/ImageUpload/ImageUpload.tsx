import { useEffect, useId, useMemo, useState, type ChangeEvent } from 'react'
import { Alert } from '../../atoms/Alert'
import { Icon } from '../../atoms/Icon'
import { PostThumbnail } from '../PostThumbnail'

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024
const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']

type ImageUploadProps = {
  file: File | null
  onChange: (file: File | null) => void
}

/** Prévia (ou placeholder) + botão "Carregar imagem" + nome do arquivo com "×". Valida tipo e tamanho. */
export function ImageUpload({ file, onChange }: ImageUploadProps) {
  const id = useId()
  const [error, setError] = useState<string>()
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    event.target.value = ''
    if (!selected) return
    if (!ACCEPTED.includes(selected.type)) return setError('Use uma imagem PNG, JPEG ou WebP.')
    if (selected.size > MAX_IMAGE_BYTES) return setError('A imagem deve ter no máximo 2 MB.')
    setError(undefined)
    onChange(selected)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-lg">
        <PostThumbnail src={previewUrl} alt="Prévia da imagem do projeto" size="detail" />
      </div>
      <input id={id} type="file" accept={ACCEPTED.join(',')} onChange={handleChange} className="peer sr-only" />
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-subtle px-4 py-3 text-lg font-semibold text-subtle hover:text-text peer-focus-visible:outline-2 peer-focus-visible:outline-primary"
      >
        Carregar imagem
        <Icon name="upload" />
      </label>
      {file && (
        <p className="flex items-center gap-2 text-sm text-muted">
          {file.name}
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`Remover ${file.name}`}
            className="flex cursor-pointer items-center"
          >
            <Icon name="close" />
          </button>
        </p>
      )}
      {error && <Alert>{error}</Alert>}
    </div>
  )
}
