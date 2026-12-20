import Icon from './Icon'

type ToastProps = {
  message: string | null
  /** Cambia en cada aviso para que la animación se repita aunque el texto sea el mismo */
  id?: number
  icon?: string
}

/**
 * Aviso breve en la parte inferior. La región role="status" existe siempre
 * (aunque esté vacía) para que los lectores de pantalla anuncien cada mensaje nuevo.
 */
export default function Toast({ message, id, icon = 'check_circle' }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 md:bottom-6"
    >
      {message && (
        <div
          key={id}
          className="flex max-w-full items-center gap-2.5 rounded-full bg-surface-overlay py-2.5 pl-3 pr-4 text-sm font-medium text-ink shadow-overlay animate-pop-in"
        >
          <Icon name={icon} className="icon-filled text-[20px] text-brand" />
          <span className="truncate">{message}</span>
        </div>
      )}
    </div>
  )
}
