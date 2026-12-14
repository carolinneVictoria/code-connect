import { Icon } from '../../atoms/Icon'
import { FooterCta } from '../../molecules/FooterCta'
import { AuthBanner } from '../../organisms/AuthBanner'
import { SignUpForm } from '../../organisms/SignUpForm'
import { SocialLogin } from '../../organisms/SocialLogin'
import { AuthLayout } from '../../templates/AuthLayout'

export function SignUpPage() {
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
      {/* TODO: integrar com a API de cadastro */}
      <SignUpForm onSubmit={() => {}} />
      <SocialLogin onSelect={() => {}} />
    </AuthLayout>
  )
}
