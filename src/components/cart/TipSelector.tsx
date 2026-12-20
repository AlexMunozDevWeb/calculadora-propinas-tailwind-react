import { useId, useState } from 'react'
import { formatCurrency, parseDecimal, roundMoney, sanitizeDecimalInput } from '../../helpers'

const tipOptions = [
  { value: 0, label: 'Sin', detail: 'propina' },
  { value: 0.1, label: '10%' },
  { value: 0.15, label: '15%' },
  { value: 0.2, label: '20%' },
]

type TipSelectorProps = {
  tip: number
  setTip: (tip: number) => void
  /** Importe sobre el que se calcula la propina (subtotal menos descuento): muestra cuánto supone cada opción */
  base?: number
}

export default function TipSelector({ tip, setTip, base }: TipSelectorProps) {
  const [customValue, setCustomValue] = useState('')
  const [isCustom, setIsCustom] = useState(false)
  const customId = useId()

  const selectOption = (value: number) => {
    setIsCustom(false)
    setCustomValue('')
    setTip(value)
  }

  return (
    <fieldset>
      <legend className="eyebrow mb-2">Propina</legend>

      {/* Control segmentado: una sola opción activa, sin saltos de tamaño al seleccionar */}
      <div className="grid grid-cols-4 gap-1 rounded-xl border border-line bg-surface-sunken p-1">
        {tipOptions.map(opt => {
          const isSelected = opt.value === tip && !isCustom
          // El importe es una ayuda visual: el total anunciado ya lo incluye
          const detail = opt.detail ?? (base !== undefined ? formatCurrency(roundMoney(base * opt.value)) : null)
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => selectOption(opt.value)}
              aria-pressed={isSelected}
              aria-label={opt.detail ? `${opt.label} ${opt.detail}` : opt.label}
              className={`flex min-h-[3.25rem] flex-col items-center justify-center rounded-lg px-1 transition-colors ${
                isSelected ? 'bg-brand text-brand-ink shadow-card' : 'text-ink hover:bg-surface-hover'
              }`}
            >
              <span className="text-sm font-bold">{opt.label}</span>
              {detail && (
                <span
                  aria-hidden="true"
                  className={`text-[11px] tabular-nums ${isSelected ? 'text-brand-ink/80' : 'text-ink-subtle'}`}
                >
                  {detail}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="relative mt-2">
        <label htmlFor={customId} className="sr-only">
          Propina personalizada (%)
        </label>
        <input
          id={customId}
          type="text"
          inputMode="decimal"
          value={isCustom ? customValue : ''}
          onChange={e => {
            const text = sanitizeDecimalInput(e.target.value)
            setCustomValue(text)
            setIsCustom(true)
            if (text === '') {
              setTip(0)
              return
            }
            const num = parseDecimal(text)
            if (!isNaN(num)) setTip(Math.min(num, 100) / 100)
          }}
          onFocus={() => setIsCustom(true)}
          placeholder="Otro porcentaje"
          className={`field pr-9 ${isCustom && customValue ? 'border-brand' : ''}`}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-subtle"
        >
          %
        </span>
      </div>
    </fieldset>
  )
}
