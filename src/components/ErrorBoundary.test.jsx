import { render, screen } from '@testing-library/react'
import ErrorBoundary from './ErrorBoundary.jsx'
import { reportarError } from '../utils/monitoreo.js'

jest.mock('../utils/monitoreo.js', () => ({ reportarError: jest.fn() }))

function Rota() { throw new Error('se rompió') }

test('muestra un mensaje amable y avisa al monitoreo cuando un componente falla', () => {
  jest.spyOn(console, 'error').mockImplementation(() => {})
  render(<ErrorBoundary><Rota /></ErrorBoundary>)
  expect(screen.getByText(/algo salió mal/i)).toBeInTheDocument()
  expect(reportarError).toHaveBeenCalledWith(expect.objectContaining({ message: 'se rompió' }), 'ErrorBoundary')
})