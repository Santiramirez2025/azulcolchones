// Skeleton de carga del catálogo (light). Se muestra durante la navegación/ISR.
import { Container } from '@/components/ds'

export default function CatalogoLoading() {
  return (
    <div className="bg-white">
      <div className="bg-surface-soft border-b border-line">
        <Container>
          <div className="py-8 sm:py-10">
            <div className="h-9 w-64 rounded-lg bg-surface-softer animate-pulse" />
            <div className="mt-3 h-5 w-80 max-w-full rounded bg-surface-softer animate-pulse" />
          </div>
        </Container>
      </div>
      <Container>
        <div className="py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl2 border border-line overflow-hidden">
              <div className="aspect-[4/3] bg-surface-softer animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-3/4 rounded bg-surface-softer animate-pulse" />
                <div className="h-4 w-full rounded bg-surface-softer animate-pulse" />
                <div className="h-8 w-1/2 rounded bg-surface-softer animate-pulse" />
                <div className="h-11 w-full rounded-xl bg-surface-softer animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  )
}
