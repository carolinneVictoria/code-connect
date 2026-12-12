// Asset em public/logo.png.
export function Logo({ className = '' }: { className?: string }) {
  return <img src="/logo.png" alt="Code Connect" className={className} />
}
