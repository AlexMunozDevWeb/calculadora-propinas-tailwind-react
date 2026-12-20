import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Icon from '../ui/Icon'
import OrderTicket from './OrderTicket'
import { useOrderContext } from '../../context/OrderContext'

type ConfirmOrderModalProps = {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

/** Revisión del ticket antes de guardar el pedido. */
export default function ConfirmOrderModal({ isOpen, onClose, onConfirm }: ConfirmOrderModalProps) {
  const ctx = useOrderContext()

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Guardar pedido · ${ctx.table.name}`}
      subtitle="Revisa el ticket antes de confirmar"
      footer={
        <>
          <p className="mb-3 flex items-start gap-2 text-xs text-ink-muted">
            <Icon name="info" className="text-[16px]" />
            Se vaciará el pedido de la mesa y el ticket quedará en el historial.
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" fullWidth onClick={onClose}>
              Seguir editando
            </Button>
            <Button variant="primary" fullWidth onClick={onConfirm}>
              <Icon name="check_circle" className="text-[20px]" />
              Confirmar
            </Button>
          </div>
        </>
      }
    >
      <OrderTicket
        tableName={ctx.table.name}
        order={ctx.order}
        tip={ctx.tip}
        discount={ctx.discount}
        orderNotes={ctx.orderNotes}
        totals={ctx}
      />
    </Modal>
  )
}
