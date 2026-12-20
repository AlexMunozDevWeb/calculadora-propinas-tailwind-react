import { useId } from 'react'

type OrderNotesProps = {
  notes: string
  onChange: (notes: string) => void
}

const MAX_LENGTH = 200

export default function OrderNotes({ notes, onChange }: OrderNotesProps) {
  const id = useId()
  const hintId = useId()

  return (
    <div>
      <label htmlFor={id} className="sr-only">
        Notas del pedido
      </label>
      <textarea
        id={id}
        value={notes}
        onChange={e => onChange(e.target.value)}
        aria-describedby={hintId}
        maxLength={MAX_LENGTH}
        placeholder="Ej. sin cebolla, carne al punto…"
        rows={3}
        className="field resize-none"
      />
      <p id={hintId} className="mt-1 text-right text-xs tabular-nums text-ink-subtle">
        {notes.length}/{MAX_LENGTH}
      </p>
    </div>
  )
}
