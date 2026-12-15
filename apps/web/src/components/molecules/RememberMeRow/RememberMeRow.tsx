import type { InputHTMLAttributes } from 'react'
import { Checkbox } from '../../atoms/Checkbox'
import { Link } from '../../atoms/Link'

type RememberMeRowProps = Pick<InputHTMLAttributes<HTMLInputElement>, 'checked' | 'onChange'> & {
  forgotPasswordTo?: string
}

export function RememberMeRow({ forgotPasswordTo = '/esqueci-a-senha', ...checkboxProps }: RememberMeRowProps) {
  return (
    <div className="flex items-center justify-between">
      <Checkbox label="Lembrar-me" {...checkboxProps} />
      <Link to={forgotPasswordTo}>Esqueci a senha</Link>
    </div>
  )
}
