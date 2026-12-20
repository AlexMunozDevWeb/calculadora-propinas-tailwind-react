import { createContext, useContext } from 'react'
import type { OrderContextValue } from '../hooks/useOrder'

export const OrderContext = createContext<OrderContextValue | null>(null)

/** Acceso al pedido desde cualquier componente dentro de <OrderProvider>. */
export function useOrderContext() {
  const context = useContext(OrderContext)
  if (!context) {
    throw new Error('useOrderContext debe usarse dentro de <OrderProvider>')
  }
  return context
}
