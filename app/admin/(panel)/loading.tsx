// app/admin/(panel)/loading.tsx — Skeleton mientras carga cualquier pantalla del panel.
export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse">
      <div className="h-10 w-72 rounded-xl bg-zinc-800" />
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-36 rounded-2xl border border-zinc-800 bg-zinc-900/60" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-64 rounded-2xl border border-zinc-800 bg-zinc-900/40" />
        <div className="h-64 rounded-2xl border border-zinc-800 bg-zinc-900/40" />
      </div>
    </div>
  )
}
