/**
 * Catálogo mayorista / lista de precios pública.
 *
 *   azulcolchones.com/mayorista                  → oferta general
 *   azulcolchones.com/mayorista?para=hoteles     → propuesta para hotelería
 *   azulcolchones.com/mayorista?para=geriatricos
 *   azulcolchones.com/mayorista?para=inmobiliarias
 *   azulcolchones.com/mayorista?para=temporarios
 *
 * Los precios salen de la base de datos: cuando corrés el seed con la lista
 * nueva de Piero, esta página queda actualizada sola. No hay nada que resubir.
 *
 * La hoja de estilos incluye reglas de impresión: desde el navegador,
 * Imprimir → Guardar como PDF da un catálogo limpio para mandar por mail.
 */
import type { Product } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { OFERTAS, NIVELES, NOTA_NIVELES, MOSTRAR_NIVELES, VIGENCIA, CONTACTO } from './config'
import { estilos } from './estilos'

// La página lee searchParams (?para=hoteles), así que Next la renderiza dinámica.
// Por eso no usamos revalidate: cada visita ve el precio que hay en la base en ese momento.
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Catálogo y lista de precios — Azul Colchones · Piero Oficial Villa María',
  description:
    'Catálogo completo Piero con precios actualizados. Colchones, sommiers, almohadas y protectores. Envío sin cargo en Villa María y Villa Nueva.',
}

const ORDEN_CATEGORIAS = ['combos', 'colchones', 'sommiers', 'almohadas', 'protectores'] as const

const TITULOS: Record<string, string> = {
  combos: 'Combos 5 en 1',
  colchones: 'Colchones',
  sommiers: 'Sommiers y bases',
  almohadas: 'Almohadas',
  protectores: 'Protectores y cubrecolchones',
}

const AYUDA: Record<string, string> = {
  combos: 'Colchón, sommier, almohada, respaldo y protector en un solo pack.',
  colchones: 'La densidad indica cuánto peso soporta la espuma sin hundirse. Los resortes pocket son los que menos transmiten el movimiento del otro lado de la cama.',
  sommiers: 'La base sostiene el colchón y define cuánto le dura. Un colchón bueno sobre una base vencida se hunde igual.',
  almohadas: 'La altura correcta depende de cómo dormís: de costado necesitás más altura que boca arriba.',
  protectores: 'Es lo que permite higienizar el colchón y lo que hace que llegue entero al final de su vida útil.',
}

const pesos = (centavos: number) =>
  '$' + Math.round(centavos / 100).toLocaleString('es-AR')

function fechaHoy() {
  return new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Ficha técnica legible a partir de los campos que ya tenés en la base. */
function specs(p: Product): { k: string; v: string }[] {
  const s: { k: string; v: string }[] = []
  if (p.densityKgM3) s.push({ k: 'Densidad', v: `${p.densityKgM3} kg/m³` })
  if (p.springType) {
    const m: Record<string, string> = {
      espuma: 'Espuma',
      'resorte-continuo': 'Resortes continuos',
      pocket: 'Resortes pocket',
    }
    s.push({ k: 'Tecnología', v: m[p.springType] ?? p.springType })
  }
  if (p.supportKg) s.push({ k: 'Soporta hasta', v: `${p.supportKg} kg por plaza` })
  if (p.height) s.push({ k: 'Altura', v: `${p.height} cm` })
  if (p.pillowTop) s.push({ k: 'Pillow top', v: 'Sí' })
  if (p.warranty) s.push({ k: 'Garantía', v: `${p.warranty} ${p.warranty === 1 ? 'año' : 'años'}` })
  return s
}

export default async function MayoristaPage({
  searchParams,
}: {
  searchParams: Promise<{ para?: string }>
}) {
  const { para } = await searchParams
  const oferta = OFERTAS[para ?? 'general'] ?? OFERTAS.general

  const productos = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      variants: { where: { isActive: true }, orderBy: [{ width: 'asc' }, { length: 'asc' }] },
    },
    orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
  })

  const porCategoria = ORDEN_CATEGORIAS.map((cat) => ({
    cat,
    items: productos.filter((p) => p.category === cat && p.variants.length > 0),
  })).filter((g) => g.items.length > 0)

  const wa = (texto: string) =>
    `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(texto)}`

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: estilos }} />
      <div className="cat">
        {/* ───────────────────────── ENCABEZADO ───────────────────────── */}
        <header className="cab">
          <div className="cab-in">
            <div>
              <div className="marca">
                AZUL <span>COLCHONES</span>
              </div>
              <div className="marca-sub">
                Distribuidor oficial Piero · Villa María desde {CONTACTO.desde}
              </div>
            </div>
            <div className="cab-datos">
              <b>{CONTACTO.telefonoVisible}</b>
              <br />
              {CONTACTO.direccion}
              <br />
              {CONTACTO.horario}
            </div>
          </div>
        </header>

        {/* ───────────────────────── OFERTA ───────────────────────── */}
        <section className="hero">
          <div className="etiqueta">{oferta.etiqueta}</div>
          <h1>{oferta.titulo}</h1>
          <p className="bajada">{oferta.bajada}</p>

          <ul className="puntos">
            {oferta.puntos.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          <div className="fechas">
            <div>
              <span className="lbl">Precios actualizados al</span>
              <b>{fechaHoy()}</b>
            </div>
            <div>
              <span className="lbl">Lista vigente</span>
              <b>{VIGENCIA.lista}</b>
            </div>
            <div>
              <span className="lbl">Validez del presupuesto</span>
              <b>{VIGENCIA.validezDias} días</b>
            </div>
          </div>

          <a className="cta no-print" href={wa(oferta.mensajeWhatsapp)}>
            Consultar por WhatsApp
          </a>
        </section>

        {/* ───────────────────────── PRODUCTOS ───────────────────────── */}
        {porCategoria.map(({ cat, items }) => (
          <section key={cat} className="bloque">
            <h2>{TITULOS[cat] ?? cat}</h2>
            {AYUDA[cat] && <p className="ayuda">{AYUDA[cat]}</p>}

            <div className="grilla">
              {items.map((p) => {
                const ficha = specs(p)
                const desde = Math.min(...p.variants.map((v) => v.price))
                return (
                  <article key={p.id} className="prod">
                    <div className="foto">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt={p.name} loading="lazy" />
                      ) : (
                        <div className="sin-foto">Foto en preparación</div>
                      )}
                      {p.badge && <span className="badge">{p.badge}</span>}
                    </div>

                    <div className="info">
                      <h3>{p.name}</h3>
                      {p.subtitle && <p className="subt">{p.subtitle}</p>}
                      <p className="desc">{p.description}</p>

                      {ficha.length > 0 && (
                        <dl className="ficha">
                          {ficha.map((f) => (
                            <div key={f.k}>
                              <dt>{f.k}</dt>
                              <dd>{f.v}</dd>
                            </div>
                          ))}
                        </dl>
                      )}

                      <table className="precios">
                        <thead>
                          <tr>
                            <th>Medida</th>
                            <th>Plaza</th>
                            <th className="num">Precio</th>
                          </tr>
                        </thead>
                        <tbody>
                          {p.variants.map((v) => (
                            <tr key={v.id}>
                              <td>{(v.measure ?? v.dimensions).replace('×', ' × ')} cm</td>
                              <td>{v.plaza}</td>
                              <td className="num">{pesos(v.price)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {p.bajoPedido && (
                        <p className="pedido">
                          Bajo pedido: consultanos el plazo de entrega antes de comprar.
                        </p>
                      )}

                      <a
                        className="link-wa no-print"
                        href={wa(
                          `Hola, quería consultar por el ${p.name} (desde ${pesos(desde)}).`,
                        )}
                      >
                        Consultar este producto
                      </a>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        ))}

        {/* ───────────────────────── NIVELES ───────────────────────── */}
        {MOSTRAR_NIVELES && (
          <section className="bloque">
            <h2>Condiciones por cantidad</h2>
            <p className="ayuda">{NOTA_NIVELES}</p>
            <div className="niveles">
              {NIVELES.map((n) => (
                <div key={n.nombre} className="nivel">
                  <div className="nivel-cab">
                    <b>{n.nombre}</b>
                    {n.desc > 0 && <span className="pct">{Math.round(n.desc * 100)}% de descuento</span>}
                  </div>
                  <p>{n.incluye}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ───────────────────────── CIERRE ───────────────────────── */}
        <section className="cierre">
          <h2>Cómo seguimos</h2>
          <p>
            Escribinos por WhatsApp al <b>{CONTACTO.telefonoVisible}</b> y te armamos el presupuesto
            con las cantidades que necesites. Si preferís, pasá por el showroom de{' '}
            {CONTACTO.direccion}: tenemos los colchones fuera de la bolsa para que los pruebes y
            compares antes de decidir.
          </p>
          <a className="cta no-print" href={wa(oferta.mensajeWhatsapp)}>
            Escribinos por WhatsApp
          </a>
          <p className="legal">
            Precios finales con IVA incluido, en pesos, sobre la lista Piero vigente{' '}
            {VIGENCIA.lista}. Los valores pueden modificarse sin previo aviso por actualización de
            fábrica. Envío sin cargo en Villa María y Villa Nueva; consultanos por otras localidades.
          </p>
        </section>
      </div>
    </>
  )
}
