import type { MenuItem } from '../../types'
import { formatCurrency } from '../../helpers'
import Icon from '../ui/Icon'
import { categoryIcon, categoryTint } from './categoryTheme'

type MenuItemCardProps = {
  item: MenuItem
  /** Unidades de este plato en el pedido actual */
  quantity: number
  onAdd: (item: MenuItem) => void
}

/** Tarjeta de plato: toda la tarjeta es el botón de añadir (objetivo táctil grande). */
export default function MenuItemCard({ item, quantity, onAdd }: MenuItemCardProps) {
  const price = formatCurrency(item.price)
  const inOrder = quantity > 0

  return (
    <button
      type="button"
      onClick={() => onAdd(item)}
      aria-label={`Añadir ${item.name}, ${price}${inOrder ? `. ${quantity} en el pedido` : ''}`}
      className={`group relative flex h-full min-h-[8.5rem] w-full flex-col rounded-2xl border bg-surface-raised p-4 text-left shadow-card transition-[background-color,border-color,transform] duration-150 hover:bg-surface-hover active:scale-[0.98] ${
        inOrder ? 'border-brand/50' : 'border-line hover:border-line-strong'
      }`}
    >
      <div className="mb-3 flex items-start justify-between">
        <span
          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${categoryTint(item.categoryId)}`}
        >
          <Icon name={categoryIcon(item.categoryId)} className="text-[22px]" />
        </span>
        {inOrder && (
          <span
            key={quantity}
            aria-hidden="true"
            className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-brand px-1.5 text-xs font-bold tabular-nums text-brand-ink animate-bump"
          >
            {quantity}
          </span>
        )}
      </div>

      <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{item.name}</span>

      <div className="mt-auto flex items-center justify-between pt-3">
        <span className="text-base font-bold tabular-nums text-ink">{price}</span>
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-brand-ink"
        >
          <Icon name="add" className="text-[20px]" />
        </span>
      </div>
    </button>
  )
}
