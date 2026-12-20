import { ReactNode, useEffect, useId, useRef } from 'react'
import Icon from './Icon'

type ModalProps = {
  isOpen: boolean
  onClose: () => void
  title: string
  /** Texto pequeño bajo el título (p. ej. la mesa) */
  subtitle?: string
  children: ReactNode
  /** Pie fijo (acciones): queda visible aunque el contenido haga scroll */
  footer?: ReactNode
  /** Sin relleno en el cuerpo, para contenidos que gestionan su propio layout */
  flush?: boolean
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

/** ¿Es este el diálogo de más arriba? Con diálogos apilados, solo el superior responde al teclado. */
function isTopmost(dialog: HTMLElement | null) {
  const open = document.querySelectorAll('[role="dialog"][aria-modal="true"]')
  return open[open.length - 1] === dialog
}

/**
 * Diálogo modal. En móvil se presenta como hoja inferior (más fácil de alcanzar con el pulgar);
 * desde 640 px, centrado. Atrapa el foco, Esc lo cierra y al cerrar el foco vuelve a donde estaba.
 */
export default function Modal({ isOpen, onClose, title, subtitle, children, footer, flush }: ModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)

  // Ref para usar siempre el onClose más reciente sin reiniciar el efecto en cada render
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!isOpen) return

    const dialog = dialogRef.current
    const previouslyFocused = document.activeElement as HTMLElement | null
    const getFocusable = () => (dialog ? Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)) : [])

    // Al abrir: foco dentro del diálogo y sin scroll en el fondo
    getFocusable()[0]?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isTopmost(dialog)) return
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab') return

      // Trampa de foco: Tab y Shift+Tab dan la vuelta dentro del diálogo
      const items = getFocusable()
      if (items.length === 0) {
        e.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (!dialog?.contains(active)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      // Al cerrar, el foco vuelve al botón que abrió el diálogo
      previouslyFocused?.focus()
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-surface-overlay shadow-overlay animate-sheet-in sm:max-h-[85vh] sm:max-w-md sm:rounded-2xl sm:animate-pop-in"
      >
        {/* Asa visual de la hoja (solo móvil) */}
        <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-line-strong" />
        </div>

        <header className="flex items-start justify-between gap-4 px-5 pb-3 pt-3 sm:pt-5">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-bold tracking-tight text-ink">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-sm text-ink-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="-mr-2 -mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
          >
            <Icon name="close" className="text-[20px]" />
          </button>
        </header>

        <div
          className={`min-h-0 flex-1 ${flush ? 'flex flex-col overflow-hidden' : 'overflow-y-auto px-5 pb-5 thin-scrollbar'}`}
        >
          {children}
        </div>

        {footer && (
          <footer className="border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {footer}
          </footer>
        )}
      </div>
    </div>
  )
}
