import { useState, type FormEvent } from 'react'
import type { NewPostInput } from '../../../services/api'
import { Alert } from '../../atoms/Alert'
import { Button } from '../../atoms/Button'
import { Heading } from '../../atoms/Heading'
import { Icon } from '../../atoms/Icon'
import { Label } from '../../atoms/Label'
import { Textarea } from '../../atoms/Textarea'
import { FormField } from '../../molecules/FormField'
import { ImageUpload } from '../../molecules/ImageUpload'
import { TagInput } from '../../molecules/TagInput'

type PostFormProps = {
  onSubmit: (input: NewPostInput) => void | Promise<void>
  onDiscard: () => void
  error?: string
}

export function PostForm({ onSubmit, onDiscard, error }: PostFormProps) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [code, setCode] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    try {
      await onSubmit({ title: title.trim(), body: body.trim(), code: code.trim() || undefined, tags, thumbnail })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={submitting}
      className="grid gap-8 rounded-lg bg-card p-6 md:grid-cols-2 md:p-8"
    >
      <ImageUpload file={thumbnail} onChange={setThumbnail} />
      <div className="flex flex-col gap-6">
        <Heading size="md">Novo projeto</Heading>
        <FormField
          label="Nome do projeto"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          minLength={3}
          maxLength={120}
          required
        />
        <div className="flex flex-col gap-2">
          <Label htmlFor="post-body">Descrição</Label>
          <Textarea id="post-body" name="body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="post-code">Código (opcional)</Label>
          <Textarea id="post-code" name="code" mono value={code} onChange={(e) => setCode(e.target.value)} maxLength={10000} />
        </div>
        <TagInput value={tags} onChange={setTags} />
        {error && <Alert>{error}</Alert>}
        <div className="flex gap-4">
          <Button variant="outline" onClick={onDiscard} icon={<Icon name="delete" />}>
            Descartar
          </Button>
          <Button type="submit" disabled={submitting} icon={<Icon name="publish" />}>
            Publicar
          </Button>
        </div>
      </div>
    </form>
  )
}
