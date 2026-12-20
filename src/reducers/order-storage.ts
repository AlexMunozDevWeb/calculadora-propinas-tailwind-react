import { STORAGE_KEY } from "../config"
import { tables } from "../data/db"
import { initialOrderState, type OrderState } from "./order-reducer"

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Comprobación mínima de forma: si los datos guardados no encajan, se empieza de cero en vez de romper la app. */
function isValidState(v: unknown): v is OrderState {
  if (!isObject(v)) return false
  if (typeof v.tableId !== 'number' || !tables.some(t => t.id === v.tableId)) return false
  if (!isObject(v.orders) || !Array.isArray(v.history)) return false
  return Object.values(v.orders).every(t => isObject(t) && Array.isArray(t.order) && typeof t.tip === 'number')
}

/** Estado guardado en el navegador, o el inicial si no hay nada válido. */
export function loadOrderState(): OrderState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialOrderState
    const parsed: unknown = JSON.parse(raw)
    return isValidState(parsed) ? parsed : initialOrderState
  } catch {
    return initialOrderState
  }
}

export function saveOrderState(state: OrderState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Sin espacio o modo privado: la app sigue funcionando, solo no se conserva al recargar
  }
}
