import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { SearchBox } from './SearchBox'

function Controlled({ onChange }: { onChange: (v: string) => void }) {
  const [value, setValue] = useState('')
  return (
    <SearchBox
      value={value}
      onChange={(v) => {
        setValue(v)
        onChange(v)
      }}
    />
  )
}

describe('SearchBox', () => {
  it('is a labelled search landmark that reports typed text', async () => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    expect(screen.getByRole('search')).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar posts' }), 'react')
    expect(onChange).toHaveBeenLastCalledWith('react')
  })
})
