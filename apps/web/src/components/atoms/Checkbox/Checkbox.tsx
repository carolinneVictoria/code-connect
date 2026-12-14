import { useId, type InputHTMLAttributes } from 'react'

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string
}

export function Checkbox({ label, id, ...props }: CheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  return (
    <label htmlFor={inputId} className="inline-flex cursor-pointer items-center gap-2">
      <input id={inputId} type="checkbox" className="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        className="flex size-6 items-center justify-center rounded border-2 border-input peer-focus-visible:outline-2 peer-focus-visible:outline-primary [&>img]:invisible peer-checked:[&>img]:visible"
      >
        <img src="/check.svg" alt="" width={16} height={16} />
      </span>
      <span className="text-sm text-input">{label}</span>
    </label>
  )
}
