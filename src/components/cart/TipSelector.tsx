import { useId, useState } from "react"
import { formatPercent, parseDecimal, sanitizeDecimalInput } from "../../helpers"

const tipOptions = [
  { id: 'tip-0', value: 0, label: 'Sin propina' },
  { id: 'tip-10', value: 0.10, label: '10%' },
  { id: 'tip-15', value: 0.15, label: '15%' },
  { id: 'tip-20', value: 0.20, label: '20%' },
]

type TipSelectorProps = {
  tip: number
  setTip: (tip: number) => void
}

export default function TipSelector({ tip, setTip }: TipSelectorProps) {
  const [customValue, setCustomValue] = useState('')
  const [isCustom, setIsCustom] = useState(false)
  const customId = useId()

  const selectOption = (value: number) => {
    setIsCustom(false)
    setCustomValue('')
    setTip(value)
  }

  return (
    <fieldset className="mb-stack-md">
      <legend className="font-label-sm text-label-sm text-text-secondary mb-2 uppercase tracking-wider">Propina</legend>
      <div className="grid grid-cols-4 gap-2">
        {tipOptions.map(opt => {
          const isSelected = opt.value === tip && !isCustom
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => selectOption(opt.value)}
              aria-pressed={isSelected}
              className={`py-2 px-1 rounded-lg font-label-md text-label-sm leading-tight transition-all cursor-pointer ${
                isSelected
                  ? 'bg-primary-container text-on-primary-container scale-105 shadow-md'
                  : 'border border-slate-700 text-text-primary hover:border-primary/50'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      <div className="mt-2 flex gap-2">
        <label htmlFor={customId} className="sr-only">Propina personalizada (%)</label>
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
          placeholder="Otra %"
          className={`flex-1 bg-surface-card border rounded-lg px-3 py-2 font-label-md text-label-md text-text-primary placeholder:text-text-secondary/50 focus:outline-none transition-all ${
            isCustom ? 'border-primary/50 ring-1 ring-primary/30' : 'border-white/5'
          }`}
        />
        {isCustom && customValue && (
          <span className="flex items-center font-label-md text-label-md text-primary">
            {formatPercent(tip)}
          </span>
        )}
      </div>
    </fieldset>
  )
}
