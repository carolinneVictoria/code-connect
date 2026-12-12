type SocialLoginButtonProps = {
  label: string
  iconSrc: string
  onClick?: () => void
}

export function SocialLoginButton({ label, iconSrc, onClick }: SocialLoginButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex cursor-pointer flex-col items-center gap-1 text-sm text-text"
    >
      <img src={iconSrc} alt="" className="size-8" />
      {label}
    </button>
  )
}
