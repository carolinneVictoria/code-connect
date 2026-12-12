import { useId, type InputHTMLAttributes } from 'react'

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string
}

export function Checkbox({ label, id, ...props }: CheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  return (
    <span className="inline-flex items-center gap-2">
      <input
        id={inputId}
        type="checkbox"
        className="size-5 cursor-pointer accent-primary"
        {...props}
      />
      <label htmlFor={inputId} className="cursor-pointer text-sm text-muted">
        {label}
      </label>
    </span>
  )
}
