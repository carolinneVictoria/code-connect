import { Divider } from '../../atoms/Divider'
import { SocialLoginButton } from '../../molecules/SocialLoginButton'

export type SocialProvider = 'github' | 'google'

const providers: { id: SocialProvider; label: string; iconSrc: string }[] = [
  { id: 'github', label: 'Github', iconSrc: '/github.svg' },
  { id: 'google', label: 'Gmail', iconSrc: '/google.svg' },
]

type SocialLoginProps = {
  onSelect: (provider: SocialProvider) => void
}

export function SocialLogin({ onSelect }: SocialLoginProps) {
  return (
    <div className="flex flex-col gap-3">
      <Divider label="ou entre com outras contas" />
      <div className="flex justify-center gap-6">
        {providers.map((p) => (
          <SocialLoginButton key={p.id} label={p.label} iconSrc={p.iconSrc} onClick={() => onSelect(p.id)} />
        ))}
      </div>
    </div>
  )
}
