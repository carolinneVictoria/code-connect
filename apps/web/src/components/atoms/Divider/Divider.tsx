type DividerProps = { label?: string }

export function Divider({ label }: DividerProps) {
  if (!label) return <hr className="border-muted/50" />
  return (
    <div role="separator" className="flex items-center gap-4 text-sm text-muted">
      <span className="h-px flex-1 bg-muted/50" />
      <span>{label}</span>
      <span className="h-px flex-1 bg-muted/50" />
    </div>
  )
}
