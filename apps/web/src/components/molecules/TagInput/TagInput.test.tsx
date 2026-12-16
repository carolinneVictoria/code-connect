import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { TagInput } from './TagInput'

function Controlled({ initial = [] as string[] }) {
  const [tags, setTags] = useState(initial)
  return <TagInput value={tags} onChange={setTags} />
}

describe('TagInput', () => {
  it('adds normalized tags with Enter and ignores duplicates', async () => {
    render(<Controlled />)
    const input = screen.getByRole('textbox', { name: 'Tags' })
    await userEvent.type(input, 'React{Enter}react{Enter}css,')
    const items = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(items).toEqual(['reactclose', 'cssclose'])
  })

  it('removes a tag with its × button', async () => {
    render(<Controlled initial={['react', 'css']} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remover react' }))
    expect(screen.queryByRole('button', { name: 'Remover react' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remover css' })).toBeInTheDocument()
  })
})
