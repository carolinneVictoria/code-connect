import { useId } from 'react'
import { Icon } from '../../atoms/Icon'

type SearchBoxProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchBox({ value, onChange, placeholder = 'Digite o que você procura' }: SearchBoxProps) {
  const id = useId()
  return (
    <form
      role="search"
      onSubmit={(e) => e.preventDefault()}
      className="flex items-center gap-4 rounded bg-card px-4 py-2 text-muted focus-within:outline-2 focus-within:outline-primary"
    >
      <Icon name="search" className="text-3xl" />
      <label htmlFor={id} className="sr-only">
        Buscar posts
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent text-lg text-muted outline-none placeholder:text-muted sm:text-2xl"
      />
    </form>
  )
}
