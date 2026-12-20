import Icon from '../ui/Icon'

type CartEmptyProps = {
  tableName: string
}

/** Estado vacío: explica qué hacer a continuación, no solo que no hay nada. */
export default function CartEmpty({ tableName }: CartEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-raised text-ink-subtle">
        <Icon name="room_service" className="text-[32px]" />
      </span>
      <p className="text-base font-semibold text-ink">Pedido vacío</p>
      <p className="mt-1 max-w-[16rem] text-sm text-ink-muted">
        Toca un plato del menú para añadirlo al pedido de {tableName}.
      </p>
    </div>
  )
}
