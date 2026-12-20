import { useOrderContext } from "../../context/OrderContext"
import CartEmpty from "./CartEmpty"
import CartItem from "./CartItem"
import TipSelector from "./TipSelector"
import DiscountInput from "./DiscountInput"
import OrderNotes from "./OrderNotes"
import OrderSummary from "./OrderSummary"
import Button from "../ui/Button"

type OrderPanelProps = {
  onPlaceOrder: () => void
  onSplitBill: () => void
}

/** Contenido del pedido (artículos, propina, descuento, notas y resumen). Se monta una sola vez: en el aside o en el bottom sheet. */
export default function OrderPanel({ onPlaceOrder, onSplitBill }: OrderPanelProps) {
  const {
    order, tip, setTip, discount, setDiscount,
    orderNotes, setOrderNotes, updateQuantity, removeItem,
  } = useOrderContext()

  return (
    <>
      <div className="space-y-2 max-h-[200px] overflow-y-auto no-scrollbar mb-stack-md">
        {order.length === 0 ? (
          <CartEmpty />
        ) : (
          order.map(item => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))
        )}
      </div>

      {order.length > 0 && (
        <>
          <TipSelector tip={tip} setTip={setTip} />
          <DiscountInput discount={discount} onApply={setDiscount} />
          <OrderNotes notes={orderNotes} onChange={setOrderNotes} />
          <OrderSummary onPlaceOrder={onPlaceOrder} />
          <Button variant="secondary" fullWidth onClick={onSplitBill}>
            <span className="material-symbols-outlined text-base">group</span>
            Dividir Cuenta
          </Button>
        </>
      )}
    </>
  )
}
