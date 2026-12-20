import { useState, useMemo } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Icon from '../ui/Icon'
import { formatCurrency } from '../../helpers'

type SplitBillModalProps = {
  isOpen: boolean
  onClose: () => void
  total: number
}

const MIN_PEOPLE = 2
const MAX_PEOPLE = 20

export default function SplitBillModal({ isOpen, onClose, total }: SplitBillModalProps) {
  const [people, setPeople] = useState(MIN_PEOPLE)

  // Se reparte en céntimos enteros: lo que sobra de la división lo paga la última persona,
  // así la suma de las partes coincide exactamente con el total (100 € / 3 = 33,33 + 33,33 + 33,34)
  const { perPerson, lastPerson } = useMemo(() => {
    const cents = Math.round(total * 100)
    const base = Math.floor(cents / people)
    const remainder = cents - base * people
    return { perPerson: base / 100, lastPerson: (base + remainder) / 100 }
  }, [total, people])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Dividir cuenta"
      subtitle={`Total: ${formatCurrency(total)}`}
      footer={
        <Button variant="primary" fullWidth onClick={onClose}>
          Hecho
        </Button>
      }
    >
      <div className="space-y-5">
        <div>
          <p id="split-people-label" className="eyebrow mb-3 text-center">
            Entre cuántas personas
          </p>
          <div className="flex items-center justify-center gap-5" role="group" aria-labelledby="split-people-label">
            <Button
              variant="secondary"
              size="lg"
              className="w-[3.25rem] rounded-full px-0"
              aria-label="Quitar una persona"
              disabled={people <= MIN_PEOPLE}
              onClick={() => setPeople(p => Math.max(MIN_PEOPLE, p - 1))}
            >
              <Icon name="remove" className="text-[22px]" />
            </Button>
            <span className="min-w-[3ch] text-center text-5xl font-extrabold tabular-nums text-ink" aria-live="polite">
              <span className="sr-only">Personas: </span>
              {people}
            </span>
            <Button
              variant="secondary"
              size="lg"
              className="w-[3.25rem] rounded-full px-0"
              aria-label="Añadir una persona"
              disabled={people >= MAX_PEOPLE}
              onClick={() => setPeople(p => Math.min(MAX_PEOPLE, p + 1))}
            >
              <Icon name="add" className="text-[22px]" />
            </Button>
          </div>
        </div>

        <div className="rounded-2xl bg-brand-soft p-5 text-center" aria-live="polite">
          <p className="text-sm font-medium text-ink-muted">Cada persona paga</p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight tabular-nums text-brand">
            {formatCurrency(perPerson)}
          </p>
          {lastPerson !== perPerson && (
            <p className="mt-2 text-xs text-ink-muted">
              La última persona paga {formatCurrency(lastPerson)} para cuadrar los céntimos
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
