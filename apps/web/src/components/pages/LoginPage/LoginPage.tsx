import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'
import { getApiErrorMessage } from '../../../services/api'
import { getRedirectTarget } from '../../../utils/redirect'
import { Icon } from '../../atoms/Icon'
import { FooterCta } from '../../molecules/FooterCta'
import { AuthBanner } from '../../organisms/AuthBanner'
import { LoginForm, type LoginPayload } from '../../organisms/LoginForm'
import { SocialLogin } from '../../organisms/SocialLogin'
import { AuthLayout } from '../../templates/AuthLayout'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string>()

  async function handleSubmit(payload: LoginPayload) {
    setError(undefined)
    try {
      await login(payload)
      navigate(getRedirectTarget(location.state), { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <AuthLayout
      banner={<AuthBanner src="/loginPageBanner.png" alt="Pessoa programando em um ambiente tecnológico" />}
      title="Login"
      subtitle="Boas-vindas! Faça seu login."
      footer={
        <FooterCta text="Ainda não tem conta?" linkLabel="Crie seu cadastro!" to="/cadastro" icon={<Icon name="assignment" />} />
      }
    >
      <LoginForm onSubmit={handleSubmit} error={error} />
      <SocialLogin onSelect={() => {}} />
    </AuthLayout>
  )
}
