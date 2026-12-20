import { beforeEach, describe, it, expect } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import useOrder from './useOrder'
import type { MenuItem } from '../types'
import { STORAGE_KEY } from '../config'

// El hook guarda en localStorage: cada test empieza sin datos guardados
beforeEach(() => localStorage.clear())

const pizza: MenuItem = { id: 1, name: 'Pizza', price: 30, categoryId: 1 }
const steak: MenuItem = { id: 2, name: 'Rib Eye', price: 70, categoryId: 2 }

/** Monta el hook con una pizza (30 €) y un rib eye (70 €): subtotal 100 €. */
function setupWith100() {
  const hook = renderHook(() => useOrder())
  act(() => {
    hook.result.current.addItem(pizza)
    hook.result.current.addItem(steak)
  })
  return hook
}

describe('useOrder: estado inicial', () => {
  it('empieza vacío, con todos los importes a 0 y la Mesa 4', () => {
    const { result } = renderHook(() => useOrder())
    expect(result.current.order).toEqual([])
    expect(result.current.subtotal).toBe(0)
    expect(result.current.discountAmount).toBe(0)
    expect(result.current.tipAmount).toBe(0)
    expect(result.current.total).toBe(0)
    expect(result.current.totalItems).toBe(0)
    expect(result.current.table.name).toBe('Mesa 4')
  })
})

describe('useOrder: artículos', () => {
  it('añadir el mismo plato dos veces suma cantidad en vez de duplicarlo', () => {
    const { result } = renderHook(() => useOrder())
    act(() => {
      result.current.addItem(pizza)
      result.current.addItem(pizza)
    })
    expect(result.current.order).toHaveLength(1)
    expect(result.current.order[0].quantity).toBe(2)
    expect(result.current.subtotal).toBe(60)
    expect(result.current.totalItems).toBe(2)
  })

  it('updateQuantity sube y baja la cantidad', () => {
    const { result } = renderHook(() => useOrder())
    act(() => result.current.addItem(pizza))
    act(() => result.current.updateQuantity(pizza.id, 2))
    expect(result.current.order[0].quantity).toBe(3)
    act(() => result.current.updateQuantity(pizza.id, -1))
    expect(result.current.order[0].quantity).toBe(2)
  })

  it('updateQuantity elimina el plato al llegar a 0', () => {
    const { result } = setupWith100()
    act(() => result.current.updateQuantity(pizza.id, -1))
    expect(result.current.order.map(i => i.id)).toEqual([steak.id])
    expect(result.current.subtotal).toBe(70)
  })

  it('removeItem quita el plato aunque tenga varias unidades', () => {
    const { result } = setupWith100()
    act(() => result.current.updateQuantity(steak.id, 4))
    act(() => result.current.removeItem(steak.id))
    expect(result.current.order.map(i => i.id)).toEqual([pizza.id])
    expect(result.current.subtotal).toBe(30)
  })
})

describe('useOrder: descuentos', () => {
  it('aplica un descuento porcentual sobre el subtotal', () => {
    const { result } = setupWith100()
    act(() => result.current.setDiscount({ type: 'percentage', value: 0.1 }))
    expect(result.current.discountAmount).toBe(10)
    expect(result.current.total).toBe(90)
  })

  it('aplica un descuento fijo', () => {
    const { result } = setupWith100()
    act(() => result.current.setDiscount({ type: 'fixed', value: 25 }))
    expect(result.current.discountAmount).toBe(25)
    expect(result.current.total).toBe(75)
  })

  it('un descuento fijo mayor que el subtotal deja el total en 0, nunca negativo', () => {
    const { result } = setupWith100()
    act(() => result.current.setDiscount({ type: 'fixed', value: 200 }))
    expect(result.current.discountAmount).toBe(100)
    expect(result.current.total).toBe(0)
  })

  it('un porcentaje de más del 100 % no supera el subtotal', () => {
    const { result } = setupWith100()
    act(() => result.current.setDiscount({ type: 'percentage', value: 1.5 }))
    expect(result.current.discountAmount).toBe(100)
    expect(result.current.total).toBe(0)
  })

  it('un descuento negativo se ignora', () => {
    const { result } = setupWith100()
    act(() => result.current.setDiscount({ type: 'fixed', value: -20 }))
    expect(result.current.discountAmount).toBe(0)
    expect(result.current.total).toBe(100)
  })

  it('el descuento se recalcula al quitar platos', () => {
    const { result } = setupWith100()
    act(() => result.current.setDiscount({ type: 'fixed', value: 50 }))
    act(() => result.current.removeItem(steak.id))
    expect(result.current.discountAmount).toBe(30)
    expect(result.current.total).toBe(0)
  })
})

describe('useOrder: propina y total', () => {
  it('calcula la propina sobre el subtotal', () => {
    const { result } = setupWith100()
    act(() => result.current.setTip(0.15))
    expect(result.current.tipAmount).toBe(15)
    expect(result.current.total).toBe(115)
  })

  it('calcula la propina después de aplicar el descuento', () => {
    const { result } = setupWith100()
    act(() => {
      result.current.setDiscount({ type: 'percentage', value: 0.1 })
      result.current.setTip(0.15)
    })
    expect(result.current.tipAmount).toBe(13.5)
    expect(result.current.total).toBe(103.5)
  })

  it('redondea propina y total a céntimos', () => {
    const { result } = renderHook(() => useOrder())
    act(() => {
      result.current.addItem({ id: 9, name: 'Café', price: 10.05, categoryId: 5 })
      result.current.setTip(0.15) // 10.05 × 0.15 = 1.5075
    })
    expect(result.current.tipAmount).toBe(1.51)
    expect(result.current.total).toBe(11.56)
  })

  it('no arrastra errores de coma flotante en el total', () => {
    const { result } = renderHook(() => useOrder())
    const cheap: MenuItem = { id: 8, name: 'Pan', price: 0.1, categoryId: 1 }
    act(() => {
      result.current.addItem(cheap)
      result.current.addItem(cheap)
      result.current.addItem(cheap)
    })
    expect(result.current.total).toBe(0.3)
  })
})

describe('useOrder: placeOrder', () => {
  it('vacía el pedido, la propina, el descuento y las notas, pero conserva la mesa', () => {
    const { result } = renderHook(() => useOrder())
    act(() => result.current.setTable({ id: 7, name: 'Terraza 1' }))
    act(() => {
      result.current.addItem(pizza)
      result.current.setTip(0.2)
      result.current.setDiscount({ type: 'fixed', value: 10 })
      result.current.setOrderNotes('Sin cebolla')
    })
    act(() => result.current.placeOrder())

    expect(result.current.order).toEqual([])
    expect(result.current.tip).toBe(0)
    expect(result.current.discount).toBeNull()
    expect(result.current.orderNotes).toBe('')
    expect(result.current.total).toBe(0)
    expect(result.current.table.name).toBe('Terraza 1')
  })

  it('guarda el ticket en el historial con id, fecha, mesa e importes', () => {
    const { result } = setupWith100()
    act(() => result.current.setTip(0.1))
    act(() => result.current.placeOrder())

    expect(result.current.history).toHaveLength(1)
    const [ticket] = result.current.history
    expect(ticket.id).toBeTruthy()
    expect(new Date(ticket.placedAt).toString()).not.toBe('Invalid Date')
    expect(ticket.table.name).toBe('Mesa 4')
    expect(ticket.order.map(i => i.name)).toEqual(['Pizza', 'Rib Eye'])
    expect(ticket.totals.total).toBe(110)
  })
})

describe('useOrder: pedido por mesa', () => {
  it('al cambiar de mesa se ve el pedido de esa mesa y al volver sigue el anterior', () => {
    const { result } = setupWith100()
    act(() => result.current.setTable({ id: 2, name: 'Mesa 2' }))
    expect(result.current.order).toEqual([])
    expect(result.current.itemCountsByTable).toEqual({ 4: 2 })

    act(() => result.current.addItem(steak))
    expect(result.current.itemCountsByTable).toEqual({ 4: 2, 2: 1 })

    act(() => result.current.setTable({ id: 4, name: 'Mesa 4' }))
    expect(result.current.subtotal).toBe(100)
  })
})

describe('useOrder: persistencia en localStorage', () => {
  it('al recargar se recuperan pedidos abiertos, mesa seleccionada e historial', () => {
    const first = setupWith100()
    act(() => first.result.current.placeOrder())
    act(() => first.result.current.setTable({ id: 7, name: 'Terraza 1' }))
    act(() => first.result.current.addItem(pizza))
    first.unmount()

    const { result } = renderHook(() => useOrder())
    expect(result.current.table.name).toBe('Terraza 1')
    expect(result.current.order.map(i => i.name)).toEqual(['Pizza'])
    expect(result.current.history).toHaveLength(1)
  })

  it('si lo guardado está corrupto o no encaja, empieza de cero sin romperse', () => {
    for (const raw of [
      '{no es json',
      JSON.stringify({ tableId: 999, orders: {}, history: [] }),
      JSON.stringify([1, 2]),
    ]) {
      localStorage.setItem(STORAGE_KEY, raw)
      const { result, unmount } = renderHook(() => useOrder())
      expect(result.current.table.name).toBe('Mesa 4')
      expect(result.current.order).toEqual([])
      unmount()
    }
  })
})
