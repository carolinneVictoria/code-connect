import { render, screen } from '@testing-library/react'
import { Text } from './Text'

describe('Text', () => {
  it('renders children in a paragraph', () => {
    render(<Text>Ainda não tem conta?</Text>)
    expect(screen.getByText('Ainda não tem conta?').tagName).toBe('P')
  })
})
