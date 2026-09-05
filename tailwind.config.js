/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── SISTEMA DE DISEÑO (Light premium) ─────────────────────────────
        // Tokens semánticos del rediseño. Usar ESTOS en componentes nuevos.
        // 'brand' = Azul Colchones. Contraste AA sobre blanco garantizado.
        ink: {
          DEFAULT: '#0f172a', // slate-900 — texto principal (casi negro)
          muted: '#475569', // slate-600 — texto secundario (AA en blanco)
          subtle: '#64748b', // slate-500 — captions / metadatos
          inverse: '#ffffff', // texto sobre superficies oscuras/brand
        },
        surface: {
          DEFAULT: '#ffffff', // cards / superficies elevadas
          soft: '#f8fafc', // slate-50 — secciones alternas
          softer: '#f1f5f9', // slate-100 — hover / hundido
          sunken: '#eef2f7',
        },
        line: {
          DEFAULT: '#e2e8f0', // slate-200 — bordes
          strong: '#cbd5e1', // slate-300 — bordes marcados
        },
        brand: {
          DEFAULT: '#2563eb', // blue-600 — acción primaria
          strong: '#1d4ed8', // blue-700 — hover/active
          soft: '#eff6ff', // blue-50 — fondos suaves de marca
          softer: '#dbeafe', // blue-100
          ink: '#1e3a8a', // blue-900 — texto de marca sobre soft
        },
        wa: {
          DEFAULT: '#16a34a', // green-600 — WhatsApp (AA con texto blanco)
          strong: '#15803d', // green-700 — hover
          soft: '#f0fdf4', // green-50
        },
        // ── LEGACY (no usar en componentes nuevos) ────────────────────────
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6', // Azul Colchones principal
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        warm: {
          50: '#faf9f7',
          100: '#f5f3ef',
          200: '#e8e4dc',
          300: '#d6cfc3',
          400: '#c0b5a4',
          500: '#a89a84',
          600: '#8f7e6a',
          700: '#766858',
          800: '#61574b',
          900: '#524a40',
        },
        accent: {
          50: '#fdf4ff',
          100: '#fae8ff',
          200: '#f5d0fe',
          300: '#f0abfc',
          400: '#e879f9',
          500: '#d946ef',
          600: '#c026d3',
          700: '#a21caf',
          800: '#86198f',
          900: '#701a75',
        }
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        // Sombras suaves y consistentes del sistema (light).
        card: '0 1px 2px 0 rgb(15 23 42 / 0.04), 0 4px 16px -6px rgb(15 23 42 / 0.10)',
        pop: '0 6px 16px -6px rgb(15 23 42 / 0.12), 0 16px 40px -12px rgb(15 23 42 / 0.16)',
        focus: '0 0 0 3px rgb(37 99 235 / 0.35)',
      },
      borderRadius: {
        xl2: '1.125rem', // 18px — cards
      },
      maxWidth: {
        content: '1200px', // ancho de contenido estándar del sitio
      },
    },
  },
  plugins: [],
}