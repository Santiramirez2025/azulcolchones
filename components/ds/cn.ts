// components/ds/cn.ts — Utilidad mínima para unir clases (sin dependencias).
// No hace merge de Tailwind (evitamos tailwind-merge para no sumar deps): los
// primitives están diseñados para NO emitir clases en conflicto. Si pasás una
// className desde afuera, se agrega al final y gana por orden en el CSS.
export type ClassValue = string | number | null | false | undefined | ClassValue[]

export function cn(...inputs: ClassValue[]): string {
  const out: string[] = []
  for (const i of inputs) {
    if (!i) continue
    if (Array.isArray(i)) {
      const s = cn(...i)
      if (s) out.push(s)
    } else {
      out.push(String(i))
    }
  }
  return out.join(' ')
}
