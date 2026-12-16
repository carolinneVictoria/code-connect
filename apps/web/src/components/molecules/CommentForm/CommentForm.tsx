import { useId, useState, type FormEvent } from 'react'
import { Alert } from '../../atoms/Alert'
import { Button } from '../../atoms/Button'
import { Textarea } from '../../atoms/Textarea'

type CommentFormProps = {
  onSubmit: (body: string) => Promise<void>
  label?: string
  submitLabel?: string
  initialValue?: string
  autoFocus?: boolean
  onCancel?: () => void
  error?: string
}

export function CommentForm({
  onSubmit,
  label = 'Escreva um comentário',
  submitLabel = 'Comentar',
  initialValue = '',
  autoFocus = false,
  onCancel,
  error,
}: CommentFormProps) {
  const id = useId()
  const [body, setBody] = useState(initialValue)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!body.trim()) return
    setSubmitting(true)
    try {
      await onSubmit(body.trim())
      setBody('')
    } catch {
      // a mensagem de erro vem do pai (prop `error`); o texto digitado é mantido.
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={submitting} className="flex flex-col gap-2">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Textarea
        id={id}
        tone="card"
        rows={2}
        maxLength={1000}
        autoFocus={autoFocus}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={label}
      />
      {error && <Alert>{error}</Alert>}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="dark" fullWidth={false} onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" variant="dark" fullWidth={false} disabled={submitting || !body.trim()}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
