import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { AppLayout } from './AppLayout'

describe('AppLayout', () => {
  it('renders the menu and the active child route inside <main>', () => {
    renderWithRouter(
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<p>conteúdo do feed</p>} />
        </Route>
      </Routes>,
    )
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('conteúdo do feed')
  })
})
