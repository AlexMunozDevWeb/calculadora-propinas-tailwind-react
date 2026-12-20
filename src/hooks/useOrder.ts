import { useReducer, useCallback, useEffect, useMemo } from 'react'
import type { MenuItem, Discount, Table } from '../types'
import {
  orderReducer,
  calculateTotals,
  getTableOrder,
  getItemCountsByTable,
  findTable,
} from '../reducers/order-reducer'
import { loadOrderState, saveOrderState } from '../reducers/order-storage'

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

/**
 * Estado y acciones del pedido. Cada mesa tiene su propio pedido y todo
 * (pedidos abiertos, mesa seleccionada e historial) se guarda en localStorage.
 * Se usa a través de OrderProvider / useOrderContext.
 */
export default function useOrder() {
  const [state, dispatch] = useReducer(orderReducer, undefined, loadOrderState)

  useEffect(() => {
    saveOrderState(state)
  }, [state])

  const addItem = useCallback((item: MenuItem) => dispatch({ type: 'add-item', item }), [])
  const removeItem = useCallback((id: MenuItem['id']) => dispatch({ type: 'remove-item', id }), [])
  const updateQuantity = useCallback(
    (id: MenuItem['id'], delta: number) => dispatch({ type: 'update-quantity', id, delta }),
    [],
  )
  const setTip = useCallback((tip: number) => dispatch({ type: 'set-tip', tip }), [])
  const setDiscount = useCallback((discount: Discount | null) => dispatch({ type: 'set-discount', discount }), [])
  const setTable = useCallback((table: Table) => dispatch({ type: 'set-table', tableId: table.id }), [])
  const setOrderNotes = useCallback((notes: string) => dispatch({ type: 'set-notes', notes }), [])
  const placeOrder = useCallback(
    () => dispatch({ type: 'place-order', id: createId(), placedAt: new Date().toISOString() }),
    [],
  )

  const current = getTableOrder(state)
  const table = useMemo(() => findTable(state.tableId), [state.tableId])
  const totals = useMemo(() => calculateTotals(current), [current])
  const itemCountsByTable = useMemo(() => getItemCountsByTable(state), [state])

  return {
    table,
    ...current,
    ...totals,
    history: state.history,
    itemCountsByTable,
    addItem,
    removeItem,
    updateQuantity,
    setTip,
    setDiscount,
    setTable,
    setOrderNotes,
    placeOrder,
  }
}

export type OrderContextValue = ReturnType<typeof useOrder>
