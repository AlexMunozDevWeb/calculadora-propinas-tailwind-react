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
    fireEvent.click(screen.getByRole('button', { name: /Guardar pedido/ }))

    const confirm = screen.getByRole('dialog', { name: /Guardar pedido · Mesa 4/ })
    expect(within(confirm).getByText('Tiramisú')).toBeTruthy()
    fireEvent.click(within(confirm).getByRole('button', { name: /Confirmar/ }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('status').textContent).toMatch(/Pedido de Mesa 4 guardado · 70,00/)
    expect(screen.getByText('Pedido vacío')).toBeTruthy()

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
    fireEvent.click(screen.getByRole('button', { name: /Guardar pedido/ }))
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
    expect(screen.getByRole('button', { name: /Mesa 1 Libre/ })).toBeTruthy()
  })

  it('la tarjeta del plato indica cuántas unidades hay en el pedido', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))
    expect(screen.getByRole('button', { name: /^Añadir Tiramisú, 35,00\s€\. 2 en el pedido$/ })).toBeTruthy()
  })

  it('sin filtros el menú se agrupa por categoría; al buscar, lista plana con el número de resultados', () => {
    renderApp()
    expect(screen.getByRole('heading', { name: /Postres/ })).toBeTruthy()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar en el menú' }), { target: { value: 'cafe' } })
    expect(screen.queryByRole('heading', { name: /Postres/ })).toBeNull()
    expect(screen.getByText('3 platos')).toBeTruthy()
  })

  it('la propina muestra cuánto supone cada porcentaje', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))
    const tip = screen.getByRole('button', { name: '10%' })
    expect(tip.textContent).toContain('3,50')
  })
})

describe('App (móvil)', () => {
  beforeEach(() => mockViewport(false))

  it('añadir un plato no abre el pedido: avisa y la barra inferior muestra artículos y total', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))

    expect(screen.getByRole('status').textContent).toMatch(/Añadido: Tiramisú/)
    const openOrder = screen.getByRole('button', { name: /Ver pedido/ })
    expect(openOrder.getAttribute('aria-expanded')).toBe('false')
    expect(openOrder.textContent).toMatch(/1 artículos/)
    expect(openOrder.textContent).toMatch(/35,00/)
  })

  it('la barra abre el pedido en una hoja modal que se cierra con Esc', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))
    fireEvent.click(screen.getByRole('button', { name: /Ver pedido/ }))

    const sheet = screen.getByRole('dialog', { name: 'Pedido' })
    expect(within(sheet).getByRole('list', { name: 'Artículos del pedido' })).toBeTruthy()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('con la confirmación abierta sobre la hoja, Esc solo cierra la confirmación', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: /Añadir Tiramisú/ }))
    fireEvent.click(screen.getByRole('button', { name: /Ver pedido/ }))
    fireEvent.click(screen.getByRole('button', { name: /Guardar pedido/ }))
    expect(screen.getAllByRole('dialog')).toHaveLength(2)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(screen.getByRole('dialog', { name: 'Pedido' })).toBeTruthy()
  })
})
