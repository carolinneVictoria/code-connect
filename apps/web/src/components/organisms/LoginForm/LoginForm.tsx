import { useState, type FormEvent } from 'react'
import { Alert } from '../../atoms/Alert'
import { Button } from '../../atoms/Button'
import { Icon } from '../../atoms/Icon'
import { FormField } from '../../molecules/FormField'
import { RememberMeRow } from '../../molecules/RememberMeRow'

export type LoginPayload = {
  email: string
  password: string
  remember: boolean
}

type LoginFormProps = {
  onSubmit: (payload: LoginPayload) => void | Promise<void>
  error?: string
}

export function LoginForm({ onSubmit, error }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    try {
      await onSubmit({ email, password, remember })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={submitting} className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <FormField
          label="Senha"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <RememberMeRow checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        {error && <Alert>{error}</Alert>}
      </div>
      <Button
        type="submit"
        disabled={submitting}
        icon={<Icon name="arrow_forward" className="text-lg!" />}
      >
        Login
      </Button>
    </form>
  )
}
