import type { OrderTotals, TableOrder } from '../../types'
import { formatCurrency, formatDateTime, formatPercent } from '../../helpers'
import { VAT_RATE } from '../../config'

type OrderTicketProps = TableOrder & {
  tableName: string
  totals: OrderTotals
  placedAt?: string
}

/** Desglose del pedido con aspecto de ticket: se usa al confirmar y en el historial. */
export default function OrderTicket({
  tableName,
  order,
  tip,
  discount,
  orderNotes,
  totals,
  placedAt,
}: OrderTicketProps) {
  return (
    <div className="rounded-xl bg-surface-sunken p-4 text-sm text-ink">
      <div className="mb-3 flex justify-between text-xs font-medium text-ink-subtle">
        <span>{tableName}</span>
        {placedAt && <time dateTime={placedAt}>{formatDateTime(placedAt)}</time>}
      </div>

      <table className="w-full">
        <caption className="sr-only">Artículos del pedido</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Cantidad</th>
            <th scope="col">Artículo</th>
            <th scope="col">Importe</th>
          </tr>
        </thead>
        <tbody>
          {order.map(item => (
            <tr key={item.id} className="align-top">
              <td className="whitespace-nowrap py-1 pr-3 tabular-nums text-ink-subtle">{item.quantity}×</td>
              <td className="w-full py-1 pr-3">{item.name}</td>
              <td className="whitespace-nowrap py-1 text-right tabular-nums">
                {formatCurrency(item.price * item.quantity)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-3 space-y-1 border-t border-dashed border-line-strong pt-3">
        <div className="flex justify-between text-ink-muted">
          <dt>Subtotal ({totals.totalItems} art.)</dt>
          <dd className="tabular-nums">{formatCurrency(totals.subtotal)}</dd>
        </div>
        {discount && (
          <div className="flex justify-between text-brand">
            <dt>Descuento</dt>
            <dd className="tabular-nums">−{formatCurrency(totals.discountAmount)}</dd>
          </div>
        )}
        {tip > 0 && (
          <div className="flex justify-between text-ink-muted">
            <dt>Propina ({formatPercent(tip)})</dt>
            <dd className="tabular-nums">{formatCurrency(totals.tipAmount)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-dashed border-line-strong pt-2 mt-2">
          <dt className="font-semibold">Total</dt>
          <dd className="text-xl font-extrabold tabular-nums">{formatCurrency(totals.total)}</dd>
        </div>
        <div className="flex justify-between text-xs text-ink-subtle">
          <dt>IVA incluido ({formatPercent(VAT_RATE)})</dt>
          <dd className="tabular-nums">{formatCurrency(totals.vatIncluded)}</dd>
        </div>
      </dl>

      {orderNotes && (
        <p className="mt-3 rounded-lg bg-surface-raised px-3 py-2 text-xs text-ink-muted">
          <span className="font-semibold text-ink">Notas: </span>
          {orderNotes}
        </p>
      )}
    </div>
  )
}
