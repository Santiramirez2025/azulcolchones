// components/checkout/MercadoPagoTrust.tsx — Bloque de confianza real de Mercado
// Pago. Card CLARA estilo MP (contrasta con el checkout oscuro = "zona de pago").
// Honesto: el cobro se procesa de verdad con Mercado Pago (Checkout Pro).
// Para el logo oficial, dejá el PNG en /public/mercadopago.png y reemplazá el wordmark.

const MP_BLUE = '#009EE3'
const MP_GREEN = '#00A650'

function Check() {
  return (
    <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 20 20" fill={MP_GREEN} aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.3 3.3 6.8-6.8a1 1 0 011.4 0z"
        clipRule="evenodd"
      />
    </svg>
  )
}

export default function MercadoPagoTrust({ className = '' }: { className?: string }) {
  const items = [
    'Pago 100% seguro y encriptado',
    'Tarjeta, débito, efectivo y hasta 12 cuotas',
    'Tus datos quedan protegidos por Mercado Pago',
    'Compra protegida: si algo sale mal, te devuelven tu dinero',
  ]
  return (
    <div className={`rounded-2xl bg-white p-5 text-[#333333] shadow-lg ${className}`}>
      <div className="flex items-center gap-3">
        {/* Escudo MP */}
        <span
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${MP_BLUE}1A` }}
        >
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke={MP_BLUE} strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v5c0 4.4-3 8.3-7 9.5C8 19.3 5 15.4 5 11V6l7-3z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 12l1.8 1.8L15 10.3" />
          </svg>
        </span>
        <div className="min-w-0">
          <p className="text-[15px] font-extrabold leading-tight">Compra Protegida</p>
          <p className="text-xs text-[#737373]">
            Pagás de forma segura con{' '}
            <span className="font-bold" style={{ color: MP_BLUE }}>
              Mercado Pago
            </span>
          </p>
        </div>
        <span
          className="ml-auto hidden flex-shrink-0 rounded-md px-2.5 py-1 text-[11px] font-bold text-white sm:inline-block"
          style={{ backgroundColor: MP_BLUE }}
        >
          Mercado Pago
        </span>
      </div>

      <ul className="mt-4 space-y-2">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-2 text-[13px] leading-snug text-[#333333]">
            <Check />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
