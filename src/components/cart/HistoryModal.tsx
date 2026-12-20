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

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Historial de pedidos">
      {history.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-text-secondary">
          <Icon name="receipt_long" className="text-4xl text-text-secondary/30" />
          <p className="font-label-md text-label-md">Todavía no hay pedidos guardados</p>
        </div>
      ) : (
        <>
          <ul className="space-y-2 max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
            {history.map(placed => (
              <li key={placed.id}>
                <details className="group rounded-xl border border-white/5 bg-surface-container-low">
                  <summary className="flex items-center gap-3 px-3 py-2.5 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-label-md text-label-md text-text-primary">
                    <Icon
                      name="expand_more"
                      className="text-base text-text-secondary transition-transform group-open:rotate-180"
                    />
                    <span className="flex-1">
                      {placed.table.name}
                      <span className="block font-label-sm text-label-sm text-text-secondary">
                        {formatDateTime(placed.placedAt)} · {placed.totals.totalItems} art.
                      </span>
                    </span>
                    <span className="text-primary">{formatCurrency(placed.totals.total)}</span>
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
          <p className="mt-3 font-label-sm text-label-sm text-text-secondary">
            Se guardan los últimos {MAX_HISTORY} pedidos en este navegador.
          </p>
        </>
      )}
    </Modal>
  )
}
