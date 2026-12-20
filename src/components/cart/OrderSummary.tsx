import { formatCurrency, formatPercent } from '../../helpers'
import { useOrderContext } from '../../context/OrderContext'
import Icon from '../ui/Icon'
import Button from '../ui/Button'
import { VAT_RATE } from '../../config'

type OrderSummaryProps = {
  onPlaceOrder: () => void
  onSplitBill: () => void
}

function Row({ label, value, tone = 'muted' }: { label: string; value: string; tone?: 'muted' | 'brand' }) {
  return (
    <div className={`flex justify-between text-sm ${tone === 'brand' ? 'text-brand' : 'text-ink-muted'}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}

/** Pie del pedido: desglose, total y acciones. Siempre visible, aunque la lista haga scroll. */
export default function OrderSummary({ onPlaceOrder, onSplitBill }: OrderSummaryProps) {
  const { order, tip, discount, totalItems, subtotal, discountAmount, tipAmount, total, vatIncluded } =
    useOrderContext()

  return (
    <div>
      <dl className="space-y-1.5">
        <Row
          label={`Subtotal · ${totalItems} ${totalItems === 1 ? 'artículo' : 'artículos'}`}
          value={formatCurrency(subtotal)}
        />
        {discount && (
          <Row
            tone="brand"
            label={`Descuento${discount.type === 'percentage' ? ` (${formatPercent(discount.value)})` : ''}`}
            value={`−${formatCurrency(discountAmount)}`}
          />
        )}
        {tip > 0 && <Row label={`Propina (${formatPercent(tip)})`} value={formatCurrency(tipAmount)} />}

        <div className="flex items-end justify-between border-t border-line pt-3" aria-live="polite" aria-atomic="true">
          <dt className="text-sm font-semibold text-ink">
            Total
            <span className="block text-xs font-normal text-ink-subtle">
              IVA incluido ({formatPercent(VAT_RATE)}):{' '}
              <span className="tabular-nums">{formatCurrency(vatIncluded)}</span>
            </span>
          </dt>
          <dd className="text-3xl font-extrabold tracking-tight tabular-nums text-ink">{formatCurrency(total)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex gap-2">
        <Button variant="secondary" size="lg" onClick={onSplitBill} aria-label="Dividir cuenta" title="Dividir cuenta">
          <Icon name="group" className="text-[20px]" />
          <span className="hidden lg:inline">Dividir</span>
        </Button>
        <Button variant="primary" size="lg" className="flex-1" disabled={order.length === 0} onClick={onPlaceOrder}>
          <Icon name="check_circle" className="text-[20px]" />
          Guardar pedido
        </Button>
      </div>
    </div>
  )
}
