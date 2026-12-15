import { Button } from '../../components/atoms/Button'
import { Checkbox } from '../../components/atoms/Checkbox'
import { Divider } from '../../components/atoms/Divider'
import { Link } from '../../components/atoms/Link'
import { Logo } from '../../components/atoms/Logo'
import { FooterCta } from '../../components/molecules/FooterCta'
import { FormField } from '../../components/molecules/FormField'
import { RememberMeRow } from '../../components/molecules/RememberMeRow'
import { SocialLoginButton } from '../../components/molecules/SocialLoginButton'
import { AuthBanner } from '../../components/organisms/AuthBanner'
import { LoginForm } from '../../components/organisms/LoginForm'
import { SignUpForm } from '../../components/organisms/SignUpForm'
import { SocialLogin } from '../../components/organisms/SocialLogin'
import { AuthLayout } from '../../components/templates/AuthLayout'
import { renderWithRouter } from '../renderWithRouter'
import { axe } from '../axe'

const noop = () => {}

const cases: [string, () => React.ReactElement][] = [
  ['Button', () => <Button>Entrar</Button>],
  ['Checkbox', () => <Checkbox label="Lembrar-me" />],
  ['Divider', () => <Divider label="ou entre com outras contas" />],
  ['Link', () => <Link to="/login">Faça seu login!</Link>],
  ['Logo', () => <Logo />],
  ['FormField', () => <FormField label="Nome" placeholder="Nome completo" />],
  ['RememberMeRow', () => <RememberMeRow />],
  ['SocialLoginButton', () => <SocialLoginButton label="Github" iconSrc="/github.svg" onClick={noop} />],
  ['FooterCta', () => <FooterCta text="Já tem conta?" linkLabel="Faça seu login!" to="/login" />],
  ['AuthBanner', () => <AuthBanner src="/signUpPageBanner.png" alt="Pessoa programando" />],
  ['LoginForm', () => <LoginForm onSubmit={noop} />],
  ['SignUpForm', () => <SignUpForm onSubmit={noop} />],
  ['SocialLogin', () => <SocialLogin onSelect={noop} />],
  [
    'AuthLayout',
    () => (
      <AuthLayout banner={<AuthBanner src="/signUpPageBanner.png" alt="Pessoa programando" />} title="Título" subtitle="Subtítulo">
        <p>conteúdo</p>
      </AuthLayout>
    ),
  ],
]

describe('a11y (WCAG 2.x AA) — componentes', () => {
  it.each(cases)('%s não tem violações', async (_name, ui) => {
    const { container } = renderWithRouter(ui())
    expect(await axe(container)).toHaveNoViolations()
  })
})
