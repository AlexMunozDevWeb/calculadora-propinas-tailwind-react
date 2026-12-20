import { categories } from '../../data/db'
import type { Category } from '../../types'

/**
 * Color de acento por categoría: ayuda a reconocer los platos de un vistazo.
 * Las clases van completas (no construidas) para que Tailwind las detecte.
 */
const tints: Record<Category['id'], string> = {
  1: 'bg-orange-400/10 text-orange-300', // Pizzas
  2: 'bg-rose-400/10 text-rose-300', // Carnes
  3: 'bg-pink-400/10 text-pink-300', // Postres
  4: 'bg-sky-400/10 text-sky-300', // Bebidas
  5: 'bg-amber-400/10 text-amber-300', // Cafés
}

const fallback = 'bg-surface-hover text-ink-muted'

export function categoryTint(categoryId: Category['id']) {
  return tints[categoryId] ?? fallback
}

export function categoryIcon(categoryId: Category['id']) {
  return categories.find(c => c.id === categoryId)?.icon ?? 'restaurant'
}
