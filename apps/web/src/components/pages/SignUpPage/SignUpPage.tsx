import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'
import { getApiErrorMessage } from '../../../services/api'
import { Icon } from '../../atoms/Icon'
import { FooterCta } from '../../molecules/FooterCta'
import { AuthBanner } from '../../organisms/AuthBanner'
import { SignUpForm, type SignUpPayload } from '../../organisms/SignUpForm'
import { SocialLogin } from '../../organisms/SocialLogin'
import { AuthLayout } from '../../templates/AuthLayout'

export function SignUpPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string>()

  async function handleSubmit(payload: SignUpPayload) {
    setError(undefined)
    try {
      await register(payload)
      navigate('/', { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <AuthLayout
      banner={
        <AuthBanner
          src="/signUpPageBanner.png"
          alt="Pessoa programando cercada por telas holográficas"
          imageClassName="object-[60%_50%]"
        />
      }
      title="Cadastro"
      subtitle="Olá! Preencha seus dados."
      footer={
        <FooterCta layout="inline" text="Já tem conta?" linkLabel="Faça seu login!" to="/login" icon={<Icon name="login" />} />
      }
    >
      <SignUpForm onSubmit={handleSubmit} error={error} />
      <SocialLogin onSelect={() => {}} />
    </AuthLayout>
  )
}
