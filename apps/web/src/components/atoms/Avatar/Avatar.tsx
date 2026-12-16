// Decorativo: o nome do usuário sempre aparece ao lado. Sem foto usa o círculo de public/avatar-placeholder.svg.
type AvatarProps = { src?: string | null; className?: string }

export function Avatar({ src, className = '' }: AvatarProps) {
  return <img src={src || '/avatar-placeholder.svg'} alt="" width={32} height={32} className={`size-8 shrink-0 rounded-full ${className}`} />
}
