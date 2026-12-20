import type { Discount, MenuItem, OrderItem, Table } from "../types"
import { tables } from "../data/db"
import { roundMoney } from "../helpers"

export type OrderState = {
  order: OrderItem[]
  tip: number
  discount: Discount | null
  table: Table
  orderNotes: string
}

export type OrderAction =
  | { type: 'add-item'; item: MenuItem }
  | { type: 'remove-item'; id: MenuItem['id'] }
  | { type: 'update-quantity'; id: MenuItem['id']; delta: number }
  | { type: 'set-tip'; tip: number }
  | { type: 'set-discount'; discount: Discount | null }
  | { type: 'set-table'; table: Table }
  | { type: 'set-notes'; notes: string }
  | { type: 'place-order' }

const DEFAULT_TABLE_ID = 4

export const initialOrderState: OrderState = {
  order: [],
  tip: 0,
  discount: null,
  table: tables.find(t => t.id === DEFAULT_TABLE_ID) ?? tables[0],
  orderNotes: '',
}

export function orderReducer(state: OrderState, action: OrderAction): OrderState {
  switch (action.type) {
    case 'add-item': {
      const exists = state.order.some(i => i.id === action.item.id)
      const order = exists
        ? state.order.map(i => i.id === action.item.id ? { ...i, quantity: i.quantity + 1 } : i)
        : [...state.order, { ...action.item, quantity: 1 }]
      return { ...state, order }
    }

    case 'remove-item':
      return { ...state, order: state.order.filter(i => i.id !== action.id) }

    case 'update-quantity': {
      const order = state.order
        .map(i => i.id === action.id ? { ...i, quantity: i.quantity + action.delta } : i)
        .filter(i => i.quantity > 0)
      return { ...state, order }
    }

    case 'set-tip':
      return { ...state, tip: action.tip }

    case 'set-discount':
      return { ...state, discount: action.discount }

    case 'set-table':
      return { ...state, table: action.table }

    case 'set-notes':
      return { ...state, orderNotes: action.notes }

    case 'place-order':
      // Se vacía el pedido pero se conserva la mesa seleccionada
      return { ...initialOrderState, table: state.table }

    default:
      return state
  }
}

export type OrderTotals = {
  totalItems: number
  subtotal: number
  discountAmount: number
  tipAmount: number
  total: number
}

/** Calcula los importes del pedido. El descuento se limita al subtotal y la propina se aplica tras el descuento. */
export function calculateTotals({ order, discount, tip }: Pick<OrderState, 'order' | 'discount' | 'tip'>): OrderTotals {
  const totalItems = order.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = roundMoney(order.reduce((sum, item) => sum + item.quantity * item.price, 0))

  let discountAmount = 0
  if (discount) {
    const raw = discount.type === 'percentage' ? subtotal * discount.value : discount.value
    discountAmount = roundMoney(Math.min(Math.max(raw, 0), subtotal))
  }

  const tipAmount = roundMoney((subtotal - discountAmount) * tip)
  const total = roundMoney(subtotal - discountAmount + tipAmount)

  return { totalItems, subtotal, discountAmount, tipAmount, total }
}
