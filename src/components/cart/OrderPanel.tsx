import { useOrderContext } from '../../context/OrderContext'
import { formatCurrency, formatPercent } from '../../helpers'
import CartEmpty from './CartEmpty'
import CartItem from './CartItem'
import TipSelector from './TipSelector'
import DiscountInput from './DiscountInput'
import OrderNotes from './OrderNotes'
import OrderSummary from './OrderSummary'
import Disclosure from '../ui/Disclosure'

type OrderPanelProps = {
  onPlaceOrder: () => void
  onSplitBill: () => void
}

/**
 * Contenido del pedido: lista y ajustes con scroll, y el total con las acciones fijo abajo.
 * Se monta una sola vez: en la columna lateral (escritorio) o en la hoja inferior (móvil).
 */
export default function OrderPanel({ onPlaceOrder, onSplitBill }: OrderPanelProps) {
  const {
    table,
    order,
    tip,
    setTip,
    discount,
    setDiscount,
    orderNotes,
    setOrderNotes,
    updateQuantity,
    removeItem,
    subtotal,
    discountAmount,
  } = useOrderContext()

  if (order.length === 0) return <CartEmpty tableName={table.name} />

  const discountSummary = discount
    ? discount.type === 'percentage'
      ? `−${formatPercent(discount.value)}`
      : `−${formatCurrency(discount.value)}`
    : undefined

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 thin-scrollbar">
        <ul className="divide-y divide-line" aria-label="Artículos del pedido">
          {order.map(item => (
            <CartItem key={item.id} item={item} onUpdateQuantity={updateQuantity} onRemove={removeItem} />
          ))}
        </ul>

        {/* key: al cambiar de mesa, los campos se reinician con los valores de esa mesa */}
        <div key={table.id} className="mt-2 space-y-4 border-t border-line pt-4">
          <TipSelector tip={tip} setTip={setTip} base={subtotal - discountAmount} />

          <div>
            <Disclosure icon="sell" title="Descuento" summary={discountSummary} defaultOpen={Boolean(discount)}>
              <DiscountInput discount={discount} onApply={setDiscount} />
            </Disclosure>
            <Disclosure
              icon="edit_note"
              title="Notas para cocina"
              summary={orderNotes ? 'Con notas' : undefined}
              defaultOpen={Boolean(orderNotes)}
            >
              <OrderNotes notes={orderNotes} onChange={setOrderNotes} />
            </Disclosure>
          </div>
        </div>
      </div>

      <div className="border-t border-line bg-surface px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
        <OrderSummary onPlaceOrder={onPlaceOrder} onSplitBill={onSplitBill} />
      </div>
    </div>
  )
}
