import type { Ref, TextareaHTMLAttributes } from 'react'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  ref?: Ref<HTMLTextAreaElement>
  /** `card`: campo escuro para usar sobre superfícies claras (painel de comentários). */
  tone?: 'input' | 'card'
  mono?: boolean
}

const tones = {
  input: 'bg-input text-on-input placeholder:text-on-input',
  card: 'bg-card text-text placeholder:text-muted',
} as const

export function Textarea({ tone = 'input', mono = false, className = '', rows = 4, ...props }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      className={`w-full resize-y rounded px-4 py-2 text-sm focus:outline-2 focus:outline-primary ${tones[tone]} ${mono ? 'font-mono' : ''} ${className}`}
      {...props}
    />
  )
}
