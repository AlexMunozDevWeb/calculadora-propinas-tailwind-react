import { useId, useState } from 'react'
import type { Discount } from '../../types'
import { parseDecimal, sanitizeDecimalInput } from '../../helpers'
import Icon from '../ui/Icon'
import { CURRENCY } from '../../config'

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
    // Un porcentaje no puede pasar del 100 %; el importe fijo se limita al subtotal en useOrder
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
    <div className="mb-stack-md">
      <label
        htmlFor={inputId}
        className="block font-label-sm text-label-sm text-text-secondary mb-2 uppercase tracking-wider"
      >
        Descuento <span className="sr-only">({selected.label.toLowerCase()})</span>
      </label>
      <div className="flex gap-2">
        <div
          className="flex rounded-lg border border-white/5 overflow-hidden"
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
              className={`px-2 py-1 font-label-sm text-label-sm transition-colors cursor-pointer ${
                type === opt.type
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-text-secondary hover:bg-surface-hover/50'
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
          placeholder={type === 'percentage' ? 'Ej: 10' : 'Ej: 50'}
          className="flex-1 min-w-0 bg-surface-card border border-white/5 rounded-lg px-3 py-1.5 font-label-md text-label-md text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-primary/50 transition-all"
        />
        {discount && (
          <button
            type="button"
            onClick={clear}
            aria-label="Quitar descuento"
            title="Quitar descuento"
            className="text-text-secondary hover:text-destructive transition-colors cursor-pointer"
          >
            <Icon name="close" className="text-lg" />
          </button>
        )}
      </div>
    </div>
  )
}
