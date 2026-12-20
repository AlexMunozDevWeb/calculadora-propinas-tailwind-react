import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'
import OrderProvider from './context/OrderProvider'

/** jsdom no implementa matchMedia: se simula una pantalla de escritorio o de móvil. */
function mockViewport(desktop: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: desktop,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

function renderApp() {
  return render(
    <OrderProvider>
      <App />
    </OrderProvider>,
  )
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('App (escritorio)', () => {
  beforeEach(() => mockViewport(true))

  it('guardar pide confirmación, vacía la mesa y deja el ticket en el historial', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))
    fireEvent.click(screen.getByRole('button', { name: /Guardar Pedido/ }))

    const confirm = screen.getByRole('dialog', { name: /Guardar pedido · Mesa 4/ })
    expect(within(confirm).getByText('Tiramisú')).toBeTruthy()
    fireEvent.click(within(confirm).getByRole('button', { name: /Confirmar/ }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('status').textContent).toMatch(/Pedido de Mesa 4 guardado · 70,00/)
    expect(screen.getByText('Agrega artículos del menú')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Historial de pedidos \(1\)/ }))
    const history = screen.getByRole('dialog', { name: 'Historial de pedidos' })
    // "Mesa 4" sale en la fila del historial y en el ticket desplegable
    expect(within(history).getAllByText('Mesa 4').length).toBeGreaterThan(0)
    expect(within(history).getAllByRole('listitem')).toHaveLength(1)
    expect(within(history).getAllByText(/70,00/).length).toBeGreaterThan(0)
  })

  it('"Seguir editando" cierra la confirmación sin guardar', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))
    fireEvent.click(screen.getByRole('button', { name: /Guardar Pedido/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('list', { name: 'Artículos del pedido' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Historial de pedidos \(0\)/ })).toBeTruthy()
  })

  it('el selector de mesa marca las mesas con pedido abierto', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))
    fireEvent.click(screen.getByRole('button', { name: /Cambiar mesa/ }))
    expect(screen.getByRole('button', { name: /Mesa 4 1 artículos en pedido/ })).toBeTruthy()
  })
})

describe('App (móvil)', () => {
  beforeEach(() => mockViewport(false))

  it('añadir un plato no abre el pedido: avisa y actualiza el contador del botón', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))

    expect(screen.getByRole('status').textContent).toMatch(/Añadido: Tiramisú/)
    const openOrder = screen.getByRole('button', { name: /Pedido 1 artículos/ })
    expect(openOrder.getAttribute('aria-expanded')).toBe('false')
  })
})
