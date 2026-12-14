type DividerProps = { label?: string }

export function Divider({ label }: DividerProps) {
  if (!label) return <hr className="border-text" />
  return (
    <div role="separator" className="flex items-center gap-4 text-sm text-text">
      <span className="h-px flex-1 bg-text" />
      <span>{label}</span>
      <span className="h-px flex-1 bg-text" />
    </div>
  )
}
