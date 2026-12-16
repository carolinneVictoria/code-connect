import { useId, useState, type KeyboardEvent } from 'react'
import { Input } from '../../atoms/Input'
import { Label } from '../../atoms/Label'
import { Tag } from '../../atoms/Tag'

type TagInputProps = {
  value: string[]
  onChange: (tags: string[]) => void
  label?: string
  max?: number
}

/** Digite e pressione Enter (ou vírgula) para adicionar; cada tag tem um "×" para remover. */
export function TagInput({ value, onChange, label = 'Tags', max = 8 }: TagInputProps) {
  const id = useId()
  const [draft, setDraft] = useState('')

  function commit() {
    const tag = draft.trim().toLowerCase().replace(/,/g, '')
    setDraft('')
    if (!tag || value.includes(tag) || value.length >= max) return
    onChange([...value, tag])
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      commit()
    } else if (event.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={draft}
        maxLength={30}
        placeholder="Digite e pressione Enter"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={commit}
      />
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Tags adicionadas">
          {value.map((tag) => (
            <li key={tag}>
              <Tag onRemove={() => onChange(value.filter((t) => t !== tag))}>{tag}</Tag>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
