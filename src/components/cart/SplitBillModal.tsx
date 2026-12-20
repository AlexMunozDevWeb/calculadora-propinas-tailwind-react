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
    <Modal isOpen={isOpen} onClose={onClose} title="Dividir Cuenta">
      <div className="space-y-4">
        <div>
          <p
            id="split-people-label"
            className="font-label-sm text-label-sm text-text-secondary mb-2 uppercase tracking-wider"
          >
            Entre cuántas personas
          </p>
          <div className="flex items-center gap-3 justify-center" role="group" aria-labelledby="split-people-label">
            <Button
              variant="secondary"
              size="sm"
              aria-label="Quitar una persona"
              disabled={people <= MIN_PEOPLE}
              onClick={() => setPeople(p => Math.max(MIN_PEOPLE, p - 1))}
            >
              <Icon name="remove" className="text-base" />
            </Button>
            <span
              className="font-headline-lg text-headline-lg text-primary min-w-[40px] text-center"
              aria-live="polite"
            >
              <span className="sr-only">Personas: </span>
              {people}
            </span>
            <Button
              variant="secondary"
              size="sm"
              aria-label="Añadir una persona"
              disabled={people >= MAX_PEOPLE}
              onClick={() => setPeople(p => Math.min(MAX_PEOPLE, p + 1))}
            >
              <Icon name="add" className="text-base" />
            </Button>
          </div>
        </div>

        <div className="bg-surface-card rounded-xl p-4 text-center border border-white/5" aria-live="polite">
          <p className="font-label-sm text-label-sm text-text-secondary mb-1">Total original</p>
          <p className="font-body-md text-body-md text-text-primary mb-3">{formatCurrency(total)}</p>
          <div className="border-t border-white/5 pt-3">
            <p className="font-label-sm text-label-sm text-text-secondary mb-1">Cada persona paga</p>
            <p className="font-headline-lg-mobile text-headline-md-mobile text-primary">{formatCurrency(perPerson)}</p>
            {lastPerson !== perPerson && (
              <p className="font-label-sm text-label-sm text-text-secondary mt-1">
                La última persona paga {formatCurrency(lastPerson)}
              </p>
            )}
          </div>
        </div>

        <Button variant="primary" fullWidth onClick={onClose}>
          <Icon name="check" className="text-base" />
          Entendido
        </Button>
      </div>
    </Modal>
  )
}
