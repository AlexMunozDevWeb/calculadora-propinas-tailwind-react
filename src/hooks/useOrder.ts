import { useReducer, useCallback, useMemo } from "react"
import type { MenuItem, Discount, Table } from "../types"
import { orderReducer, initialOrderState, calculateTotals } from "../reducers/order-reducer"

/** Estado y acciones del pedido. Se usa a través de OrderProvider / useOrderContext. */
export default function useOrder() {
  const [state, dispatch] = useReducer(orderReducer, initialOrderState)

  const addItem = useCallback((item: MenuItem) => dispatch({ type: 'add-item', item }), [])
  const removeItem = useCallback((id: MenuItem['id']) => dispatch({ type: 'remove-item', id }), [])
  const updateQuantity = useCallback((id: MenuItem['id'], delta: number) => dispatch({ type: 'update-quantity', id, delta }), [])
  const setTip = useCallback((tip: number) => dispatch({ type: 'set-tip', tip }), [])
  const setDiscount = useCallback((discount: Discount | null) => dispatch({ type: 'set-discount', discount }), [])
  const setTable = useCallback((table: Table) => dispatch({ type: 'set-table', table }), [])
  const setOrderNotes = useCallback((notes: string) => dispatch({ type: 'set-notes', notes }), [])
  const placeOrder = useCallback(() => dispatch({ type: 'place-order' }), [])

  const { order, discount, tip } = state
  const totals = useMemo(() => calculateTotals({ order, discount, tip }), [order, discount, tip])

  return {
    ...state,
    ...totals,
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
