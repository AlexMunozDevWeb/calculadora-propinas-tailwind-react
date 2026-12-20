import Icon from "./Icon"

type ToastProps = {
  message: string | null
  icon?: string
}

/**
 * Aviso breve en la parte inferior. La región role="status" existe siempre
 * (aunque esté vacía) para que los lectores de pantalla anuncien cada mensaje nuevo.
 */
export default function Toast({ message, icon = 'check_circle' }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-6 z-[60] pointer-events-none"
    >
      {message && (
        <div className="flex items-center gap-2 rounded-xl bg-surface-bright text-text-primary px-4 py-2.5 shadow-xl border border-white/10 font-label-md text-label-md whitespace-nowrap">
          <Icon name={icon} className="text-base text-primary" />
          {message}
        </div>
      )}
    </div>
  )
}
