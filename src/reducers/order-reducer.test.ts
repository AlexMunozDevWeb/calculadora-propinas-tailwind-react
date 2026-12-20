import { describe, it, expect } from 'vitest'
import { calculateTotals, initialOrderState, orderReducer, type OrderState } from './order-reducer'
import type { MenuItem } from '../types'

const pizza: MenuItem = { id: 1, name: 'Pizza', price: 30, categoryId: 1 }

describe('orderReducer', () => {
  it('empieza en la Mesa 4 sin artículos', () => {
    expect(initialOrderState.table).toEqual({ id: 4, name: 'Mesa 4' })
    expect(initialOrderState.order).toEqual([])
  })

  it('no muta el estado anterior', () => {
    const before = structuredClone(initialOrderState)
    const after = orderReducer(initialOrderState, { type: 'add-item', item: pizza })
    expect(initialOrderState).toEqual(before)
    expect(after).not.toBe(initialOrderState)
    expect(after.order).toEqual([{ ...pizza, quantity: 1 }])
  })

  it('update-quantity con un id inexistente no cambia nada', () => {
    const state = orderReducer(initialOrderState, { type: 'add-item', item: pizza })
    const next = orderReducer(state, { type: 'update-quantity', id: 999, delta: 1 })
    expect(next.order).toEqual(state.order)
  })

  it('place-order vuelve al estado inicial conservando la mesa', () => {
    const state: OrderState = {
      order: [{ ...pizza, quantity: 2 }],
      tip: 0.2,
      discount: { type: 'fixed', value: 5 },
      table: { id: 7, name: 'Terraza 1' },
      orderNotes: 'Sin cebolla',
    }
    expect(orderReducer(state, { type: 'place-order' })).toEqual({
      ...initialOrderState,
      table: { id: 7, name: 'Terraza 1' },
    })
  })
})

describe('calculateTotals', () => {
  it('devuelve todo a 0 con el pedido vacío, aunque haya descuento y propina', () => {
    expect(calculateTotals({ order: [], discount: { type: 'fixed', value: 10 }, tip: 0.2 })).toEqual({
      totalItems: 0, subtotal: 0, discountAmount: 0, tipAmount: 0, total: 0,
    })
  })

  it('suma artículos, aplica descuento y luego propina', () => {
    const totals = calculateTotals({
      order: [{ ...pizza, quantity: 2 }, { id: 2, name: 'Agua', price: 10, categoryId: 4, quantity: 4 }],
      discount: { type: 'percentage', value: 0.25 },
      tip: 0.1,
    })
    expect(totals).toEqual({ totalItems: 6, subtotal: 100, discountAmount: 25, tipAmount: 7.5, total: 82.5 })
  })
})
