import type { OrderItem } from '../../types'
import { formatCurrency } from '../../helpers'
import IconButton from '../ui/IconButton'

type CartItemProps = {
  item: OrderItem
  onUpdateQuantity: (id: number, delta: number) => void
  onRemove: (id: number) => void
}

/**
 * Línea del pedido. El nombre ocupa todo el ancho (sin recortes) y las cantidades van en un
 * control +/−; con una sola unidad, "−" se convierte en "eliminar" para no duplicar botones.
 */
export default function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  const isLast = item.quantity === 1

  return (
    <li className="flex gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-snug text-ink">{item.name}</p>
        <p className="mt-0.5 text-xs tabular-nums text-ink-subtle">{formatCurrency(item.price)} / ud.</p>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="text-sm font-bold tabular-nums text-ink">{formatCurrency(item.price * item.quantity)}</span>
        <div className="flex items-center rounded-full border border-line bg-surface-sunken">
          {isLast ? (
            <IconButton
              icon="delete"
              variant="danger"
              size="sm"
              className="rounded-full"
              label={`Eliminar ${item.name} del pedido`}
              onClick={() => onRemove(item.id)}
            />
          ) : (
            <IconButton
              icon="remove"
              size="sm"
              className="rounded-full"
              label={`Quitar una unidad de ${item.name}`}
              onClick={() => onUpdateQuantity(item.id, -1)}
            />
          )}
          <span className="w-7 text-center text-sm font-bold tabular-nums text-ink">
            <span className="sr-only">Cantidad: </span>
            {item.quantity}
          </span>
          <IconButton
            icon="add"
            size="sm"
            className="rounded-full"
            label={`Añadir una unidad de ${item.name}`}
            onClick={() => onUpdateQuantity(item.id, 1)}
          />
        </div>
      </div>
    </li>
  )
}
