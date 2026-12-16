type CodeBlockProps = { code: string; label?: string }

export function CodeBlock({ code, label = 'Código' }: CodeBlockProps) {
  return (
    // tabIndex: permite rolar com o teclado quando o código é mais largo que a tela.
    <pre
      tabIndex={0}
      aria-label={label}
      className="overflow-x-auto rounded-lg bg-card p-4 font-mono text-sm text-muted shadow-lg focus-visible:outline-2 focus-visible:outline-primary"
    >
      <code>{code}</code>
    </pre>
  )
}
