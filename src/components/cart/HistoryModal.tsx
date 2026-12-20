import Modal from '../ui/Modal'
import Icon from '../ui/Icon'
import OrderTicket from './OrderTicket'
import { useOrderContext } from '../../context/OrderContext'
import { formatCurrency, formatDateTime } from '../../helpers'
import { MAX_HISTORY } from '../../config'

type HistoryModalProps = {
  isOpen: boolean
  onClose: () => void
}

/** Pedidos guardados, el más reciente primero. Cada uno se despliega para ver su ticket. */
export default function HistoryModal({ isOpen, onClose }: HistoryModalProps) {
  const { history } = useOrderContext()
  const dayTotal = history.reduce((sum, placed) => sum + placed.totals.total, 0)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Historial de pedidos"
      subtitle={
        history.length > 0
          ? `${history.length} ${history.length === 1 ? 'pedido' : 'pedidos'} · ${formatCurrency(dayTotal)}`
          : undefined
      }
    >
      {history.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-10 text-center">
          <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-raised text-ink-subtle">
            <Icon name="receipt_long" className="text-[32px]" />
          </span>
          <p className="text-base font-semibold text-ink">Todavía no hay pedidos guardados</p>
          <p className="mt-1 text-sm text-ink-muted">Los pedidos que guardes aparecerán aquí con su ticket.</p>
        </div>
      ) : (
        <>
          <ul className="space-y-2">
            {history.map(placed => (
              <li key={placed.id}>
                <details className="group rounded-xl border border-line bg-surface-raised open:border-line-strong">
                  <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-3 py-3 hover:bg-surface-hover [&::-webkit-details-marker]:hidden">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Icon name="table_restaurant" className="text-[20px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">{placed.table.name}</span>
                      <span className="block text-xs text-ink-subtle">
                        {formatDateTime(placed.placedAt)} · {placed.totals.totalItems} art.
                      </span>
                    </span>
                    <span className="text-sm font-bold tabular-nums text-ink">
                      {formatCurrency(placed.totals.total)}
                    </span>
                    <Icon
                      name="expand_more"
                      className="text-[20px] text-ink-subtle transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <div className="px-3 pb-3">
                    <OrderTicket
                      tableName={placed.table.name}
                      order={placed.order}
                      tip={placed.tip}
                      discount={placed.discount}
                      orderNotes={placed.orderNotes}
                      totals={placed.totals}
                      placedAt={placed.placedAt}
                    />
                  </div>
                </details>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-center text-xs text-ink-subtle">
            Se guardan los últimos {MAX_HISTORY} pedidos en este navegador.
          </p>
        </>
      )}
    </Modal>
  )
}
