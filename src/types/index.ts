export type Category = {
  id: number
  name: string
  icon: string
}

export type MenuItem = {
  id: number
  name: string
  price: number
  categoryId: number
}

export type OrderItem = MenuItem & {
  quantity: number
}

export type Discount = {
  type: 'percentage' | 'fixed'
  value: number
}

export type Table = {
  id: number
  name: string
}

/** Lo que se está pidiendo en una mesa */
export type TableOrder = {
  order: OrderItem[]
  tip: number
  discount: Discount | null
  orderNotes: string
}

export type OrderTotals = {
  totalItems: number
  subtotal: number
  discountAmount: number
  tipAmount: number
  total: number
  /** IVA incluido en (subtotal − descuento). Informativo: no se suma al total. */
  vatIncluded: number
}

/** Pedido ya guardado: es el ticket que queda en el historial */
export type PlacedOrder = TableOrder & {
  id: string
  table: Table
  totals: OrderTotals
  placedAt: string
}
