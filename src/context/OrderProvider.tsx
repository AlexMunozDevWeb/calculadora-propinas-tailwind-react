import type { ReactNode } from "react"
import useOrder from "../hooks/useOrder"
import { OrderContext } from "./OrderContext"

export default function OrderProvider({ children }: { children: ReactNode }) {
  const order = useOrder()
  return <OrderContext.Provider value={order}>{children}</OrderContext.Provider>
}
