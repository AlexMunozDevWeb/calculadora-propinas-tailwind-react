/**
 * Sistema de diseño de LuxeDine POS (ver docs/DISENO.md).
 *
 * Tokens semánticos, no de valor: los componentes dicen "superficie elevada" o "texto secundario",
 * no "slate-800". Cambiar el tema es cambiar este archivo.
 *
 * Contraste (WCAG 2.2, mínimo AA 4,5:1) sobre surface-raised #172238 / surface-hover #22304B:
 *   ink 14,5 / 12,0 · ink-muted 7,3 / 6,1 · ink-subtle 5,6 / 4,7 · brand 8,3 / 6,9
 *   brand-ink sobre brand 8,2:1
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Fondo de la página
        canvas: '#0B1220',
        // Capas de superficie, de más baja a más alta
        surface: {
          sunken: '#0E1626', // campos de formulario
          DEFAULT: '#111A2E', // paneles (columna del pedido)
          raised: '#172238', // tarjetas
          overlay: '#1C2840', // diálogos, menús desplegables, avisos
          hover: '#22304B',
        },
        // Bordes y separadores
        line: {
          DEFAULT: 'rgba(148, 163, 184, 0.12)',
          strong: 'rgba(148, 163, 184, 0.24)',
        },
        // Texto
        ink: {
          DEFAULT: '#F1F5F9',
          muted: '#A3B1C6', // texto secundario
          subtle: '#8D9BB1', // ayudas y placeholders (≥ 4,5:1 incluso sobre surface-hover)
        },
        // Color de marca: acciones principales, selección e importes
        brand: {
          DEFAULT: '#34D399',
          strong: '#10B981',
          soft: 'rgba(52, 211, 153, 0.12)',
          ink: '#04291B', // texto sobre fondo brand
        },
        danger: {
          DEFAULT: '#F87171',
          soft: 'rgba(248, 113, 113, 0.12)',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      spacing: {
        header: '4rem',
        safe: 'env(safe-area-inset-bottom)',
      },
      maxWidth: {
        app: '1440px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0, 0, 0, 0.25)',
        overlay: '0 24px 48px -12px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(148, 163, 184, 0.12)',
        bar: '0 -8px 24px rgba(0, 0, 0, 0.35)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'pop-in': {
          from: { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
          to: { opacity: '1', transform: 'none' },
        },
        'sheet-in': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        bump: { '0%, 100%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.25)' } },
      },
      animation: {
        'fade-in': 'fade-in 150ms ease-out',
        'pop-in': 'pop-in 180ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'sheet-in': 'sheet-in 260ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        bump: 'bump 300ms ease-out',
      },
    },
  },
  plugins: [],
}
