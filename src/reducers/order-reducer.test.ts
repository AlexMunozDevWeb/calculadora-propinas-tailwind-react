import { describe, it, expect } from 'vitest'
import {
  calculateTotals,
  getItemCountsByTable,
  getTableOrder,
  initialOrderState,
  orderReducer,
  type OrderAction,
  type OrderState,
} from './order-reducer'
import type { MenuItem } from '../types'
import { MAX_HISTORY } from '../config'

const pizza: MenuItem = { id: 1, name: 'Pizza', price: 30, categoryId: 1 }
const place = (n = 1): OrderAction => ({
  type: 'place-order',
  id: `p${n}`,
  placedAt: `2026-12-20T12:0${n % 10}:00.000Z`,
})
const run = (state: OrderState, ...actions: OrderAction[]) => actions.reduce(orderReducer, state)

describe('orderReducer', () => {
  it('empieza en la Mesa 4 sin pedidos ni historial', () => {
    expect(initialOrderState.tableId).toBe(4)
    expect(initialOrderState.orders).toEqual({})
    expect(initialOrderState.history).toEqual([])
  })

  it('no muta el estado anterior', () => {
    const before = structuredClone(initialOrderState)
    const after = orderReducer(initialOrderState, { type: 'add-item', item: pizza })
    expect(initialOrderState).toEqual(before)
    expect(getTableOrder(after).order).toEqual([{ ...pizza, quantity: 1 }])
  })

  it('cada mesa tiene su propio pedido', () => {
    const state = run(
      initialOrderState,
      { type: 'add-item', item: pizza },
      { type: 'set-tip', tip: 0.1 },
      { type: 'set-table', tableId: 7 },
    )
    expect(getTableOrder(state).order).toEqual([])
    expect(getTableOrder(state).tip).toBe(0)
    expect(getTableOrder(state, 4).order).toHaveLength(1)
    expect(getTableOrder(state, 4).tip).toBe(0.1)

    const back = orderReducer(state, { type: 'set-table', tableId: 4 })
    expect(getTableOrder(back).order[0].quantity).toBe(1)
  })

  it('una mesa que se queda vacía desaparece del mapa de pedidos', () => {
    const state = run(initialOrderState, { type: 'add-item', item: pizza }, { type: 'remove-item', id: pizza.id })
    expect(state.orders).toEqual({})
  })

  it('update-quantity con un id inexistente no cambia nada', () => {
    const state = orderReducer(initialOrderState, { type: 'add-item', item: pizza })
    const next = orderReducer(state, { type: 'update-quantity', id: 999, delta: 1 })
    expect(getTableOrder(next).order).toEqual(getTableOrder(state).order)
  })

  it('place-order guarda el ticket en el historial y vacía solo la mesa actual', () => {
    const state = run(
      initialOrderState,
      { type: 'set-table', tableId: 7 },
      { type: 'add-item', item: pizza },
      { type: 'set-table', tableId: 4 },
      { type: 'add-item', item: pizza },
      { type: 'add-item', item: pizza },
      { type: 'set-tip', tip: 0.1 },
      { type: 'set-notes', notes: 'Sin cebolla' },
      place(),
    )
    expect(getTableOrder(state, 4).order).toEqual([])
    expect(getTableOrder(state, 7).order).toHaveLength(1)
    expect(state.tableId).toBe(4)
    expect(state.history).toHaveLength(1)
    expect(state.history[0]).toMatchObject({
      id: 'p1',
      table: { id: 4, name: 'Mesa 4' },
      orderNotes: 'Sin cebolla',
      tip: 0.1,
      totals: { totalItems: 2, subtotal: 60, tipAmount: 6, total: 66 },
    })
  })

  it('place-order sin artículos no hace nada', () => {
    const state = orderReducer(initialOrderState, { type: 'set-tip', tip: 0.1 })
    expect(orderReducer(state, place())).toBe(state)
  })

  it('el historial va del más reciente al más antiguo y se limita a MAX_HISTORY', () => {
    let state = initialOrderState
    for (let n = 1; n <= MAX_HISTORY + 5; n++) {
      state = run(state, { type: 'add-item', item: pizza }, place(n))
    }
    expect(state.history).toHaveLength(MAX_HISTORY)
    expect(state.history[0].id).toBe(`p${MAX_HISTORY + 5}`)
  })

  it('getItemCountsByTable cuenta unidades por mesa con pedido', () => {
    const state = run(
      initialOrderState,
      { type: 'add-item', item: pizza },
      { type: 'add-item', item: pizza },
      { type: 'set-table', tableId: 2 },
      { type: 'set-tip', tip: 0.1 },
    )
    expect(getItemCountsByTable(state)).toEqual({ 4: 2 })
  })
})

describe('calculateTotals', () => {
  it('devuelve todo a 0 con el pedido vacío, aunque haya descuento y propina', () => {
    expect(calculateTotals({ order: [], discount: { type: 'fixed', value: 10 }, tip: 0.2 })).toEqual({
      totalItems: 0,
      subtotal: 0,
      discountAmount: 0,
      tipAmount: 0,
      total: 0,
      vatIncluded: 0,
    })
  })

  it('suma artículos, aplica descuento y luego propina; el IVA incluido sale de la base sin propina', () => {
    const totals = calculateTotals({
      order: [
        { ...pizza, quantity: 2 },
        { id: 2, name: 'Agua', price: 10, categoryId: 4, quantity: 4 },
      ],
      discount: { type: 'percentage', value: 0.25 },
      tip: 0.1,
    })
    // Base 75 € con IVA del 10 % incluido → 75 − 75 / 1,1 = 6,82 €
    expect(totals).toEqual({
      totalItems: 6,
      subtotal: 100,
      discountAmount: 25,
      tipAmount: 7.5,
      total: 82.5,
      vatIncluded: 6.82,
    })
  })
})
