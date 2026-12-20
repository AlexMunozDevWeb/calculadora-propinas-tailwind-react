import { ReactNode, useId, useState } from 'react'
import Icon from './Icon'

type DisclosureProps = {
  icon: string
  title: string
  /** Resumen del valor actual, visible con la sección plegada (p. ej. "−10 %") */
  summary?: string
  defaultOpen?: boolean
  children: ReactNode
}

/**
 * Sección plegable. Los ajustes opcionales (descuento, notas) quedan recogidos
 * para que el pedido y el total sean lo primero que se ve.
 */
export default function Disclosure({ icon, title, summary, defaultOpen = false, children }: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen)
  const contentId = useId()

  return (
    <div className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls={contentId}
        className="flex min-h-[3rem] w-full items-center gap-3 rounded-lg py-2 text-left text-sm font-semibold text-ink transition-colors hover:text-brand"
      >
        <Icon name={icon} className="text-[20px] text-ink-muted" />
        <span className="flex-1">{title}</span>
        {summary && <span className="truncate text-sm font-medium text-brand">{summary}</span>}
        <Icon
          name="expand_more"
          className={`text-[20px] text-ink-subtle transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {/* Siempre montado (conserva lo escrito y aria-controls apunta a algo); "hidden" lo oculta a todos */}
      <div id={contentId} hidden={!open} className="pb-4 animate-fade-in">
        {children}
      </div>
    </div>
  )
}
