import { useState, useMemo, useEffect } from 'react'
import { useOrderContext } from './context/OrderContext'
import useMediaQuery from './hooks/useMediaQuery'
import { menuItems } from './data/db'
import { formatCurrency, normalizeText } from './helpers'
import type { MenuItem } from './types'

import MenuItemCard from './components/menu/MenuItemCard'
import CategoryFilter from './components/menu/CategoryFilter'
import SearchBar from './components/menu/SearchBar'

import CartHeader from './components/cart/CartHeader'
import TableSelector from './components/cart/TableSelector'
import OrderPanel from './components/cart/OrderPanel'
import SplitBillModal from './components/cart/SplitBillModal'
import ConfirmOrderModal from './components/cart/ConfirmOrderModal'
import HistoryModal from './components/cart/HistoryModal'
import Icon from './components/ui/Icon'
import Toast from './components/ui/Toast'

const ORDER_SHEET_ID = 'order-sheet'
const TOAST_MS = 2500

type ToastState = { id: number; message: string } | null

function App() {
  const { table, setTable, addItem, placeOrder, totalItems, total, history, itemCountsByTable } = useOrderContext()

  // Mismo punto de corte que el prefijo md: de Tailwind (768px)
  const isDesktop = useMediaQuery('(min-width: 768px)')

  const [showOrderSheet, setShowOrderSheet] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSplitBill, setShowSplitBill] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [toast, setToast] = useState<ToastState>(null)

  const notify = (message: string) => setToast({ id: Date.now(), message })

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])

  const filteredItems = useMemo(() => {
    const query = normalizeText(searchQuery)
    return menuItems.filter(item => {
      const matchesCategory = selectedCategory === null || item.categoryId === selectedCategory
      const matchesSearch = normalizeText(item.name).includes(query)
      return matchesCategory && matchesSearch
    })
  }, [selectedCategory, searchQuery])

  const handleAddItem = (item: MenuItem) => {
    addItem(item)
    // En móvil no se abre el pedido: se avisa y se puede seguir añadiendo platos
    if (!isDesktop) notify(`Añadido: ${item.name}`)
  }

  const handleConfirmOrder = () => {
    const message = `Pedido de ${table.name} guardado · ${formatCurrency(total)}`
    placeOrder()
    setShowConfirm(false)
    setShowOrderSheet(false)
    notify(message)
  }

  const orderPanel = <OrderPanel onPlaceOrder={() => setShowConfirm(true)} onSplitBill={() => setShowSplitBill(true)} />

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 h-header border-b border-white/5 bg-surface/80 backdrop-blur-xl shadow-sm">
        <div className="flex justify-between items-center gap-3 w-full h-full px-4 md:px-margin-desktop mx-auto max-w-container-max">
          <span className="font-headline-lg-mobile text-title-lg sm:text-headline-lg-mobile font-extrabold text-primary tracking-tight whitespace-nowrap">
            LuxeDine POS
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              aria-label={`Historial de pedidos (${history.length})`}
              title="Historial de pedidos"
              className="flex items-center gap-2 rounded-xl border border-white/5 bg-surface-card px-3 py-2 font-label-md text-label-md text-text-primary hover:border-primary/30 transition-all cursor-pointer"
            >
              <Icon name="receipt_long" className="text-base text-primary" />
              <span className="hidden sm:inline">Historial</span>
            </button>
            <TableSelector selected={table} onSelect={setTable} itemCounts={itemCountsByTable} />
          </div>
        </div>
      </header>

      <div className="flex flex-col md:flex-row-reverse max-w-container-max mx-auto">
        {/* Desktop: resumen del pedido a la derecha */}
        {isDesktop && (
          <aside className="w-1/3 border-l border-white/5 bg-surface-container-low p-6 sticky top-header h-[calc(100vh-theme(spacing.header))] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center mb-stack-md">
              <h2 className="font-title-lg text-title-lg text-text-primary">Resumen de Orden</h2>
              <span className="font-label-sm text-label-sm text-text-secondary bg-surface-hover px-2 py-1 rounded-full">
                {table.name}
              </span>
            </div>
            {orderPanel}
          </aside>
        )}

        {/* Menú */}
        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6">
          <h2 className="font-title-lg text-title-lg text-text-primary mb-stack-md">Menú Principal</h2>
          <div className="mb-stack-md">
            <SearchBar onSearch={setSearchQuery} />
          </div>
          <div className="mb-stack-md">
            <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredItems.map(item => (
              <MenuItemCard key={item.id} item={item} onAdd={handleAddItem} />
            ))}
          </div>
          {filteredItems.length === 0 && (
            <div className="text-center py-12">
              <Icon name="search_off" className="text-5xl text-text-secondary/20 block mb-2" />
              <p className="text-text-secondary">No se encontraron artículos</p>
            </div>
          )}
        </main>
      </div>

      {!isDesktop && (
        <>
          {/* Mobile: bottom sheet del pedido */}
          <section
            aria-label="Pedido"
            className={`bg-surface-container-high fixed bottom-0 left-0 w-full z-40 transition-transform duration-300 ${showOrderSheet ? 'translate-y-0' : 'translate-y-[calc(100%-100px)]'}`}
          >
            <div className="border-t border-white/5 rounded-t-xl shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
              <CartHeader
                title="Pedido vacío"
                tableLabel={table.name}
                itemCount={totalItems}
                expanded={showOrderSheet}
                controlsId={ORDER_SHEET_ID}
                onClick={() => setShowOrderSheet(!showOrderSheet)}
              />
            </div>
            {/* Plegado, el contenido queda fuera de pantalla: "invisible" lo saca del orden de tabulación y del lector de pantalla */}
            <div
              id={ORDER_SHEET_ID}
              className={`px-4 pb-4 max-h-[60vh] overflow-y-auto no-scrollbar transition-[visibility] duration-0 ${showOrderSheet ? 'visible delay-0' : 'invisible delay-300'}`}
            >
              {orderPanel}
            </div>
          </section>

          {/* Mobile: botón fijo para abrir el pedido */}
          {!showOrderSheet && (
            <div className="fixed bottom-0 left-0 w-full z-50 bg-surface-container/90 backdrop-blur-md border-t border-white/5 shadow-[0_-10px_20px_rgba(0,0,0,0.3)]">
              <div className="flex justify-around items-center px-4 py-3">
                <button
                  type="button"
                  aria-expanded={false}
                  aria-controls={ORDER_SHEET_ID}
                  className="relative flex flex-col items-center justify-center bg-primary-container text-on-primary-container rounded-xl px-6 py-2 transition-all cursor-pointer"
                  onClick={() => setShowOrderSheet(true)}
                >
                  <Icon name="receipt" />
                  <span className="font-label-sm text-label-sm">Pedido</span>
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 min-w-[1.5rem] h-6 px-1.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center justify-center">
                      {totalItems}
                      <span className="sr-only"> artículos</span>
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <SplitBillModal isOpen={showSplitBill} onClose={() => setShowSplitBill(false)} total={total} />
      <ConfirmOrderModal isOpen={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={handleConfirmOrder} />
      <HistoryModal isOpen={showHistory} onClose={() => setShowHistory(false)} />
      <Toast message={toast?.message ?? null} />
    </div>
  )
}

export default App
