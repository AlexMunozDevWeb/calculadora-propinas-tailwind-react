import type { OrderTotals, TableOrder } from '../../types'
import { formatCurrency, formatDateTime, formatPercent } from '../../helpers'
import { VAT_RATE } from '../../config'

type OrderTicketProps = TableOrder & {
  tableName: string
  totals: OrderTotals
  placedAt?: string
}

/** Desglose del pedido tipo ticket: se usa al confirmar y en el historial. */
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
    <div className="bg-surface-card rounded-xl p-4 border border-white/5 font-label-md text-label-md text-text-primary">
      <div className="flex justify-between text-text-secondary font-label-sm text-label-sm mb-3">
        <span>{tableName}</span>
        {placedAt && <time dateTime={placedAt}>{formatDateTime(placedAt)}</time>}
      </div>

      <table className="w-full mb-3">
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
              <td className="pr-2 text-text-secondary whitespace-nowrap">{item.quantity}×</td>
              <td className="pr-2 w-full">{item.name}</td>
              <td className="text-right whitespace-nowrap">{formatCurrency(item.price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="border-t border-white/5 pt-2 space-y-1 font-label-sm text-label-sm">
        <div className="flex justify-between text-text-secondary">
          <dt>Subtotal ({totals.totalItems} art.)</dt>
          <dd>{formatCurrency(totals.subtotal)}</dd>
        </div>
        {discount && (
          <div className="flex justify-between text-green-400">
            <dt>Descuento</dt>
            <dd>-{formatCurrency(totals.discountAmount)}</dd>
          </div>
        )}
        {tip > 0 && (
          <div className="flex justify-between text-text-secondary">
            <dt>Propina ({formatPercent(tip)})</dt>
            <dd>{formatCurrency(totals.tipAmount)}</dd>
          </div>
        )}
        <div className="flex justify-between items-end pt-1 font-label-md text-label-md">
          <dt>Total</dt>
          <dd className="font-headline-lg-mobile text-title-lg text-primary">{formatCurrency(totals.total)}</dd>
        </div>
        <div className="flex justify-between text-text-secondary">
          <dt>IVA incluido ({formatPercent(VAT_RATE)})</dt>
          <dd>{formatCurrency(totals.vatIncluded)}</dd>
        </div>
      </dl>

      {orderNotes && (
        <p className="mt-3 pt-2 border-t border-white/5 font-label-sm text-label-sm text-text-secondary">
          <span className="text-text-primary">Notas:</span> {orderNotes}
        </p>
      )}
    </div>
  )
}
