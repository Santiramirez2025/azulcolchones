// Skeleton de carga de la ficha de producto (light).
import { Container } from '@/components/ds'

export default function ProductLoading() {
  return (
    <div className="bg-white">
      <Container>
        <div className="py-6 sm:py-10">
          <div className="h-4 w-48 rounded bg-surface-softer animate-pulse mb-8" />
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            <div className="aspect-square rounded-xl2 bg-surface-softer animate-pulse" />
            <div className="space-y-5">
              <div className="h-9 w-3/4 rounded bg-surface-softer animate-pulse" />
              <div className="h-5 w-1/2 rounded bg-surface-softer animate-pulse" />
              <div className="h-28 w-full rounded-xl2 bg-surface-softer animate-pulse" />
              <div className="grid grid-cols-3 gap-2.5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-12 rounded-xl bg-surface-softer animate-pulse" />
                ))}
              </div>
              <div className="h-16 w-full rounded-xl bg-surface-softer animate-pulse" />
            </div>
          </div>
        </div>
      </Container>
    </div>
  )
}
