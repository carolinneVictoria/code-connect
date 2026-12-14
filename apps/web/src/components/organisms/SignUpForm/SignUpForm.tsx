import { useState, type FormEvent } from 'react'
import { Alert } from '../../atoms/Alert'
import { Button } from '../../atoms/Button'
import { Checkbox } from '../../atoms/Checkbox'
import { Icon } from '../../atoms/Icon'
import { FormField } from '../../molecules/FormField'

export type SignUpPayload = {
  name: string
  email: string
  password: string
  remember: boolean
}

type SignUpFormProps = {
  onSubmit: (payload: SignUpPayload) => void | Promise<void>
  error?: string
}

export function SignUpForm({ onSubmit, error }: SignUpFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    try {
      await onSubmit({ name, email, password, remember })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={submitting} className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <FormField
          label="Nome"
          name="name"
          placeholder="Nome completo"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          placeholder="Digite seu email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <div className="flex flex-col gap-2">
          <FormField
            label="Senha"
            name="password"
            type="password"
            placeholder="******"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Checkbox label="Lembrar-me" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        </div>
        {error && <Alert>{error}</Alert>}
      </div>
      <Button type="submit" disabled={submitting} icon={<Icon name="arrow_forward" className="text-lg!" />}>
        Cadastrar
      </Button>
    </form>
  )
}
