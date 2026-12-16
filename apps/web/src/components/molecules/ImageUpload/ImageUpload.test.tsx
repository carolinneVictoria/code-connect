import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { ImageUpload } from './ImageUpload'

beforeAll(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview')
  URL.revokeObjectURL = vi.fn()
})

function Controlled() {
  const [file, setFile] = useState<File | null>(null)
  return <ImageUpload file={file} onChange={setFile} />
}

describe('ImageUpload', () => {
  it('accepts an image, shows its name and preview, and can remove it', async () => {
    render(<Controlled />)
    expect(screen.getByTestId('thumbnail-placeholder')).toBeInTheDocument()
    const png = new File(['x'], 'projeto.png', { type: 'image/png' })
    await userEvent.upload(screen.getByLabelText(/carregar imagem/i), png)
    expect(screen.getByText('projeto.png')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Prévia da imagem do projeto' })).toHaveAttribute('src', 'blob:preview')
    await userEvent.click(screen.getByRole('button', { name: 'Remover projeto.png' }))
    expect(screen.queryByText('projeto.png')).not.toBeInTheDocument()
  })

  it('rejects unsupported types and oversized files', async () => {
    render(<Controlled />)
    const input = screen.getByLabelText(/carregar imagem/i)
    await userEvent.upload(input, new File(['x'], 'a.gif', { type: 'image/gif' }), { applyAccept: false })
    expect(screen.getByRole('alert')).toHaveTextContent('PNG, JPEG ou WebP')
    const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'grande.png', { type: 'image/png' })
    await userEvent.upload(input, big)
    expect(screen.getByRole('alert')).toHaveTextContent('no máximo 2 MB')
    expect(screen.queryByText('grande.png')).not.toBeInTheDocument()
  })
})
