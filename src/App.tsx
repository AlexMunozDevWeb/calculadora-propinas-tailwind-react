import { useState, useMemo, useEffect } from 'react'
import { useOrderContext } from './context/OrderContext'
import useMediaQuery from './hooks/useMediaQuery'
import { categories, menuItems } from './data/db'
import { formatCurrency, normalizeText } from './helpers'
import type { MenuItem } from './types'

import MenuItemCard from './components/menu/MenuItemCard'
import CategoryFilter from './components/menu/CategoryFilter'
import SearchBar from './components/menu/SearchBar'
import { categoryIcon, categoryTint } from './components/menu/categoryTheme'

import TableSelector from './components/cart/TableSelector'
import OrderPanel from './components/cart/OrderPanel'
import SplitBillModal from './components/cart/SplitBillModal'
import ConfirmOrderModal from './components/cart/ConfirmOrderModal'
import HistoryModal from './components/cart/HistoryModal'
import Icon from './components/ui/Icon'
import Modal from './components/ui/Modal'
import Toast from './components/ui/Toast'

const ORDER_SHEET_ID = 'order-sheet'
const TOAST_MS = 2500

type ToastState = { id: number; message: string } | null

function App() {
  const { table, setTable, addItem, placeOrder, order, totalItems, total, history, itemCountsByTable } =
    useOrderContext()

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

  // Sin filtros, el menú se agrupa por categoría (más fácil de recorrer); con filtros, lista plana
  const isBrowsing = selectedCategory === null && searchQuery.trim() === ''
  const sections = isBrowsing
    ? categories.map(cat => ({ category: cat, items: filteredItems.filter(i => i.categoryId === cat.id) }))
    : [{ category: null, items: filteredItems }]

  const quantities = useMemo(() => new Map(order.map(i => [i.id, i.quantity])), [order])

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
  const itemsLabel = `${totalItems} ${totalItems === 1 ? 'artículo' : 'artículos'}`

  return (
    <div className="min-h-screen">
      <a
        href="#menu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-brand-ink"
      >
        Saltar al menú
      </a>

      <header className="sticky top-0 z-40 h-header border-b border-line bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-app items-center justify-between gap-3 px-4 md:px-6">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-brand-ink"
              aria-hidden="true"
            >
              <Icon name="restaurant" className="icon-filled text-[20px]" />
            </span>
            <span className="whitespace-nowrap text-lg font-extrabold tracking-tight text-ink">
              LuxeDine <span className="hidden font-medium text-ink-subtle min-[400px]:inline">POS</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              aria-label={`Historial de pedidos (${history.length})`}
              title="Historial de pedidos"
              className="relative inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
            >
              <Icon name="receipt_long" className="text-[20px]" />
              <span className="hidden sm:inline">Historial</span>
              {history.length > 0 && (
                <span aria-hidden="true" className="rounded-full bg-surface-hover px-1.5 text-xs tabular-nums text-ink">
                  {history.length}
                </span>
              )}
            </button>
            <TableSelector selected={table} onSelect={setTable} itemCounts={itemCountsByTable} />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-app md:grid md:grid-cols-[minmax(0,1fr)_360px] lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* Menú */}
        <main id="menu" tabIndex={-1} className="min-w-0 px-4 pb-32 pt-5 md:px-6 md:pb-10 md:pt-6 focus:outline-none">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">Menú</h1>
            <p className="text-sm text-ink-subtle" aria-live="polite">
              {filteredItems.length} {filteredItems.length === 1 ? 'plato' : 'platos'}
            </p>
          </div>

          <div className="sticky top-header z-20 -mx-4 space-y-3 bg-canvas/95 px-4 pb-3 pt-1 backdrop-blur md:-mx-6 md:px-6">
            <SearchBar onSearch={setSearchQuery} />
            <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />
          </div>

          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-raised text-ink-subtle">
                <Icon name="search_off" className="text-[32px]" />
              </span>
              <p className="text-base font-semibold text-ink">No se encontraron artículos</p>
              <p className="mt-1 text-sm text-ink-muted">Prueba con otra palabra o quita el filtro de categoría.</p>
            </div>
          ) : (
            <div className="mt-3 space-y-8">
              {sections.map(({ category, items }) =>
                items.length === 0 ? null : (
                  <section
                    key={category?.id ?? 'results'}
                    aria-labelledby={category ? `cat-${category.id}` : undefined}
                  >
                    {category && (
                      <h2
                        id={`cat-${category.id}`}
                        className="mb-3 flex items-center gap-2 text-base font-bold text-ink"
                      >
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${categoryTint(category.id)}`}
                        >
                          <Icon name={categoryIcon(category.id)} className="text-[18px]" />
                        </span>
                        {category.name}
                        <span className="text-sm font-medium text-ink-subtle" aria-hidden="true">
                          {items.length}
                        </span>
                      </h2>
                    )}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                      {items.map(item => (
                        <MenuItemCard
                          key={item.id}
                          item={item}
                          quantity={quantities.get(item.id) ?? 0}
                          onAdd={handleAddItem}
                        />
                      ))}
                    </div>
                  </section>
                ),
              )}
            </div>
          )}
        </main>

        {/* Escritorio: pedido en una columna fija a la derecha */}
        {isDesktop && (
          <aside
            aria-labelledby="order-title"
            className="sticky top-header flex h-[calc(100vh-theme(spacing.header))] flex-col border-l border-line bg-surface"
          >
            <div className="flex items-center justify-between px-5 pb-3 pt-5">
              <div>
                <h2 id="order-title" className="text-lg font-bold tracking-tight text-ink">
                  Pedido
                </h2>
                <p className="text-sm text-ink-muted">
                  {table.name}
                  {totalItems > 0 && ` · ${itemsLabel}`}
                </p>
              </div>
            </div>
            {orderPanel}
          </aside>
        )}
      </div>

      {!isDesktop && (
        <>
          {/* Móvil: barra fija con el resumen; abre el pedido en una hoja inferior */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-bar backdrop-blur-xl">
            <button
              type="button"
              aria-expanded={showOrderSheet}
              aria-controls={ORDER_SHEET_ID}
              aria-label={
                totalItems > 0
                  ? `Ver pedido de ${table.name}: ${itemsLabel}, ${formatCurrency(total)}`
                  : `Ver pedido de ${table.name}: vacío`
              }
              onClick={() => setShowOrderSheet(true)}
              className={`flex h-14 w-full items-center gap-3 rounded-2xl px-4 text-left transition-colors active:scale-[0.99] ${
                totalItems > 0 ? 'bg-brand text-brand-ink' : 'bg-surface-raised text-ink'
              }`}
            >
              <span className="relative inline-flex">
                <Icon name="receipt" className="text-[24px]" />
                {totalItems > 0 && (
                  <span
                    key={totalItems}
                    className="absolute -right-2 -top-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-ink px-1 text-[11px] font-bold tabular-nums text-brand animate-bump"
                  >
                    {totalItems}
                    <span className="sr-only"> artículos</span>
                  </span>
                )}
              </span>
              <span className="flex-1">
                <span className="block text-base font-bold leading-tight">Ver pedido</span>
                <span className={`block text-xs ${totalItems > 0 ? 'text-brand-ink/75' : 'text-ink-subtle'}`}>
                  {table.name}
                  {totalItems === 0 && ' · vacío'}
                </span>
              </span>
              {totalItems > 0 && <span className="text-lg font-extrabold tabular-nums">{formatCurrency(total)}</span>}
            </button>
          </div>

          <Modal
            isOpen={showOrderSheet}
            onClose={() => setShowOrderSheet(false)}
            title="Pedido"
            subtitle={totalItems > 0 ? `${table.name} · ${itemsLabel}` : table.name}
            flush
          >
            <div id={ORDER_SHEET_ID} className="flex min-h-0 flex-1 flex-col">
              {orderPanel}
            </div>
          </Modal>
        </>
      )}

      <SplitBillModal isOpen={showSplitBill} onClose={() => setShowSplitBill(false)} total={total} />
      <ConfirmOrderModal isOpen={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={handleConfirmOrder} />
      <HistoryModal isOpen={showHistory} onClose={() => setShowHistory(false)} />
      <Toast message={toast?.message ?? null} id={toast?.id} />
    </div>
  )
}

export default App
