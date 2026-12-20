import { useId, useState } from 'react'
import type { Discount } from '../../types'
import { parseDecimal, sanitizeDecimalInput } from '../../helpers'
import { CURRENCY } from '../../config'
import Button from '../ui/Button'

type DiscountInputProps = {
  discount: Discount | null
  onApply: (discount: Discount | null) => void
}

const typeOptions: { type: Discount['type']; symbol: string; label: string }[] = [
  { type: 'percentage', symbol: '%', label: 'Porcentaje' },
  { type: 'fixed', symbol: CURRENCY.symbol, label: 'Importe fijo' },
]

export default function DiscountInput({ discount, onApply }: DiscountInputProps) {
  const [type, setType] = useState<Discount['type']>(discount?.type ?? 'percentage')
  const [value, setValue] = useState(
    discount?.value ? String(discount.value * (discount.type === 'percentage' ? 100 : 1)) : '',
  )
  const inputId = useId()

  const apply = (discountType = type) => {
    const num = parseDecimal(value)
    if (isNaN(num) || num <= 0) {
      onApply(null)
      return
    }
    // Un porcentaje no puede pasar del 100 %; el importe fijo se limita al subtotal en el reducer
    onApply({ type: discountType, value: discountType === 'percentage' ? Math.min(num, 100) / 100 : num })
  }

  const changeType = (newType: Discount['type']) => {
    setType(newType)
    if (value) apply(newType)
  }

  const clear = () => {
    setValue('')
    onApply(null)
  }

  const selected = typeOptions.find(o => o.type === type)!

  return (
    <div>
      <label htmlFor={inputId} className="sr-only">
        Descuento ({selected.label.toLowerCase()})
      </label>
      <div className="flex gap-2">
        <div
          className="grid shrink-0 grid-cols-2 gap-1 rounded-xl border border-line bg-surface-sunken p-1"
          role="group"
          aria-label="Tipo de descuento"
        >
          {typeOptions.map(opt => (
            <button
              key={opt.type}
              type="button"
              onClick={() => changeType(opt.type)}
              aria-pressed={type === opt.type}
              aria-label={`${opt.symbol} ${opt.label}`}
              title={opt.label}
              className={`h-9 w-9 rounded-lg text-sm font-bold transition-colors ${
                type === opt.type ? 'bg-brand text-brand-ink' : 'text-ink-muted hover:bg-surface-hover hover:text-ink'
              }`}
            >
              {opt.symbol}
            </button>
          ))}
        </div>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={e => setValue(sanitizeDecimalInput(e.target.value))}
          onBlur={() => apply()}
          onKeyDown={e => e.key === 'Enter' && apply()}
          placeholder={type === 'percentage' ? 'Ej. 10' : 'Ej. 5,50'}
          className="field min-w-0 flex-1"
        />
        {discount && (
          <Button variant="ghost" size="md" onClick={clear} aria-label="Quitar descuento" className="px-3">
            Quitar
          </Button>
        )}
      </div>
    </div>
  )
}
