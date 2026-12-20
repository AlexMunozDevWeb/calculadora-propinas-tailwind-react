import type { Discount, MenuItem, OrderTotals, PlacedOrder, Table, TableOrder } from '../types'
import { tables } from '../data/db'
import { roundMoney } from '../helpers'
import { DEFAULT_TABLE_ID, MAX_HISTORY, VAT_RATE } from '../config'

/** Cada mesa tiene su propio pedido; se guarda solo el de las mesas que tienen algo. */
export type OrderState = {
  tableId: Table['id']
  orders: Partial<Record<Table['id'], TableOrder>>
  history: PlacedOrder[]
}

export type OrderAction =
  | { type: 'add-item'; item: MenuItem }
  | { type: 'remove-item'; id: MenuItem['id'] }
  | { type: 'update-quantity'; id: MenuItem['id']; delta: number }
  | { type: 'set-tip'; tip: number }
  | { type: 'set-discount'; discount: Discount | null }
  | { type: 'set-notes'; notes: string }
  | { type: 'set-table'; tableId: Table['id'] }
  /** id y fecha llegan en la acción para que el reducer siga siendo puro */
  | { type: 'place-order'; id: string; placedAt: string }

export const emptyTableOrder: TableOrder = { order: [], tip: 0, discount: null, orderNotes: '' }

export const initialOrderState: OrderState = {
  tableId: DEFAULT_TABLE_ID,
  orders: {},
  history: [],
}

export function findTable(tableId: Table['id']): Table {
  return tables.find(t => t.id === tableId) ?? tables[0]
}

/** Pedido de una mesa (por defecto, la seleccionada) */
export function getTableOrder(state: OrderState, tableId = state.tableId): TableOrder {
  return state.orders[tableId] ?? emptyTableOrder
}

function isEmptyTableOrder(t: TableOrder) {
  return t.order.length === 0 && t.tip === 0 && t.discount === null && t.orderNotes === ''
}

/** Aplica un cambio al pedido de la mesa seleccionada; si queda vacío, se quita del mapa. */
function updateCurrentTable(state: OrderState, update: (t: TableOrder) => TableOrder): OrderState {
  const next = update(getTableOrder(state))
  const orders = { ...state.orders }
  if (isEmptyTableOrder(next)) {
    delete orders[state.tableId]
  } else {
    orders[state.tableId] = next
  }
  return { ...state, orders }
}

export function orderReducer(state: OrderState, action: OrderAction): OrderState {
  switch (action.type) {
    case 'add-item':
      return updateCurrentTable(state, t => {
        const exists = t.order.some(i => i.id === action.item.id)
        const order = exists
          ? t.order.map(i => (i.id === action.item.id ? { ...i, quantity: i.quantity + 1 } : i))
          : [...t.order, { ...action.item, quantity: 1 }]
        return { ...t, order }
      })

    case 'remove-item':
      return updateCurrentTable(state, t => ({ ...t, order: t.order.filter(i => i.id !== action.id) }))

    case 'update-quantity':
      return updateCurrentTable(state, t => ({
        ...t,
        order: t.order
          .map(i => (i.id === action.id ? { ...i, quantity: i.quantity + action.delta } : i))
          .filter(i => i.quantity > 0),
      }))

    case 'set-tip':
      return updateCurrentTable(state, t => ({ ...t, tip: action.tip }))

    case 'set-discount':
      return updateCurrentTable(state, t => ({ ...t, discount: action.discount }))

    case 'set-notes':
      return updateCurrentTable(state, t => ({ ...t, orderNotes: action.notes }))

    case 'set-table':
      return { ...state, tableId: action.tableId }

    case 'place-order': {
      const current = getTableOrder(state)
      if (current.order.length === 0) return state

      const placed: PlacedOrder = {
        ...current,
        id: action.id,
        placedAt: action.placedAt,
        table: findTable(state.tableId),
        totals: calculateTotals(current),
      }
      const orders = { ...state.orders }
      delete orders[state.tableId]
      // El más reciente primero; se conservan como mucho MAX_HISTORY
      return { ...state, orders, history: [placed, ...state.history].slice(0, MAX_HISTORY) }
    }

    default:
      return state
  }
}

/** Calcula los importes del pedido. El descuento se limita al subtotal y la propina se aplica tras el descuento. */
export function calculateTotals({ order, discount, tip }: Pick<TableOrder, 'order' | 'discount' | 'tip'>): OrderTotals {
  const totalItems = order.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = roundMoney(order.reduce((sum, item) => sum + item.quantity * item.price, 0))

  let discountAmount = 0
  if (discount) {
    const raw = discount.type === 'percentage' ? subtotal * discount.value : discount.value
    discountAmount = roundMoney(Math.min(Math.max(raw, 0), subtotal))
  }

  const taxableBase = subtotal - discountAmount
  const vatIncluded = roundMoney(taxableBase - taxableBase / (1 + VAT_RATE))
  const tipAmount = roundMoney(taxableBase * tip)
  const total = roundMoney(taxableBase + tipAmount)

  return { totalItems, subtotal, discountAmount, tipAmount, total, vatIncluded }
}

/** Unidades pedidas por mesa, para marcar en el selector las mesas con pedido abierto */
export function getItemCountsByTable(state: OrderState): Partial<Record<Table['id'], number>> {
  const counts: Partial<Record<Table['id'], number>> = {}
  for (const [id, t] of Object.entries(state.orders)) {
    if (!t) continue
    const count = t.order.reduce((sum, i) => sum + i.quantity, 0)
    if (count > 0) counts[Number(id)] = count
  }
  return counts
}
