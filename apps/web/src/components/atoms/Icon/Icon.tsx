// Material Icons (fonte carregada em index.html). `name` = ligadura do ícone, ex.: "arrow_forward".
type IconProps = {
  name: string
  className?: string
}

export function Icon({ name, className = '' }: IconProps) {
  return (
    <span aria-hidden="true" className={`material-icons leading-none ${className}`}>
      {name}
    </span>
  )
}
