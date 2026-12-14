import { Icon } from '../../atoms/Icon'
import { FooterCta } from '../../molecules/FooterCta'
import { AuthBanner } from '../../organisms/AuthBanner'
import { LoginForm } from '../../organisms/LoginForm'
import { SocialLogin } from '../../organisms/SocialLogin'
import { AuthLayout } from '../../templates/AuthLayout'

export function LoginPage() {
  return (
    <AuthLayout
      banner={<AuthBanner src="/loginPageBanner.png" alt="Pessoa programando em um ambiente tecnológico" />}
      title="Login"
      subtitle="Boas-vindas! Faça seu login."
      footer={
        <FooterCta text="Ainda não tem conta?" linkLabel="Crie seu cadastro!" to="/cadastro" icon={<Icon name="assignment" />} />
      }
    >
      {/* TODO: integrar com a API de autenticação */}
      <LoginForm onSubmit={() => {}} />
      <SocialLogin onSelect={() => {}} />
    </AuthLayout>
  )
}
