import { useState, type FormEvent } from 'react'
import { Button } from '../../atoms/Button'
import { FormField } from '../../molecules/FormField'
import { RememberMeRow } from '../../molecules/RememberMeRow'

export type LoginPayload = {
  identifier: string
  password: string
  remember: boolean
}

type LoginFormProps = {
  onSubmit: (payload: LoginPayload) => void
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit({ identifier, password, remember })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormField
        label="Email ou usuário"
        name="identifier"
        autoComplete="username"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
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
      <Button type="submit" icon={<span aria-hidden="true">→</span>}>
        Login
      </Button>
    </form>
  )
}
