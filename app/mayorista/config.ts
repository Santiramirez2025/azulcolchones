/**
 * ─────────────────────────────────────────────────────────────────────────────
 * LO ÚNICO QUE TOCÁS PARA CAMBIAR LA OFERTA Y LA FECHA
 * ─────────────────────────────────────────────────────────────────────────────
 * Editás este archivo, guardás, y la página cambia. Los PRECIOS no se tocan acá:
 * salen solos de la base de datos, así que cuando corrés `npm run db:seed:catalogo`
 * con la lista nueva de Piero, la página ya queda actualizada.
 */

export const VIGENCIA = {
  /** Mes y año que se muestra como vigencia de la lista. */
  lista: 'Septiembre 2026',
  /** Días que vale un presupuesto desde que lo mandás. */
  validezDias: 15,
}

export const CONTACTO = {
  whatsapp: '5493534096566',
  telefonoVisible: '3534 09-6566',
  direccion: 'Santiago Balerdi 855, Villa María, Córdoba',
  horario: 'Lunes a viernes de 9 a 19 h · Sábados de 9 a 13 h',
  web: 'azulcolchones.com',
  desde: 1991,
}

export interface Oferta {
  etiqueta: string
  titulo: string
  bajada: string
  puntos: string[]
  /** Texto que se precarga en el WhatsApp cuando tocan el botón. */
  mensajeWhatsapp: string
}

/**
 * Una oferta por segmento. El link que mandás define cuál se muestra:
 *   /mayorista?para=hoteles
 *   /mayorista?para=geriatricos
 *   /mayorista?para=inmobiliarias
 *   /mayorista?para=temporarios
 *   /mayorista              → la general
 */
export const OFERTAS: Record<string, Oferta> = {
  general: {
    etiqueta: 'Catálogo y lista de precios',
    titulo: 'Todo el catálogo Piero, con precios de hoy',
    bajada:
      'Somos distribuidores oficiales Piero en Villa María desde 1991. Acá está el catálogo completo con precios reales, para que compares tranquilo antes de decidir.',
    puntos: [
      'Entrega e instalación sin cargo en Villa María y Villa Nueva',
      'Retiramos el colchón viejo el mismo día, sin costo',
      'Podés venir al showroom a probarlos: los tenemos fuera de la bolsa',
      'Garantía oficial de fábrica, gestionada acá en el local',
    ],
    mensajeWhatsapp: 'Hola, estuve viendo el catálogo y quería hacer una consulta.',
  },
  hoteles: {
    etiqueta: 'Propuesta para hotelería',
    titulo: 'Programa de recambio por tandas',
    bajada:
      'Renovar un piso entero de una vez es un desembolso grande y habitaciones fuera de servicio en el peor momento. Por eso lo hacemos de a pocas habitaciones por mes.',
    puntos: [
      'Auditoría del estado de los colchones sin cargo, con informe escrito',
      'Si están bien, se lo decimos y no le vendemos nada',
      'Entrega escalonada: nunca más de unas pocas habitaciones fuera de servicio',
      'Recambio parcial disponible fuera de plan, sin pedido mínimo',
    ],
    mensajeWhatsapp: 'Hola, soy de un hotel de Villa María y me interesa la auditoría de colchones.',
  },
  geriatricos: {
    etiqueta: 'Propuesta para residencias',
    titulo: 'Plan cama protegida',
    bajada:
      'Colchón y protección impermeable en norma para uso institucional, repuesto de a pocas camas por mes para que el gasto no aparezca todo junto.',
    puntos: [
      'Protector impermeable en cada cama, siempre',
      'Relevamiento del parque de camas sin cargo',
      'Prioridad por riesgo, no por antigüedad',
      'Reposición puntual disponible cuando aparece una urgencia',
    ],
    mensajeWhatsapp: 'Hola, soy de una residencia de Villa María y quería consultar por colchones institucionales.',
  },
  inmobiliarias: {
    etiqueta: 'Propuesta para inmobiliarias',
    titulo: 'Renta lista',
    bajada:
      'Para propietarios que ponen la unidad amoblada: colchón elegido según el tipo de inquilino, precio cerrado y entrega coordinada con la fecha en que quieren publicar.',
    puntos: [
      'Tres opciones cerradas: estudiante, pareja o familia',
      'Precio final por unidad, sin tener que cotizar cada vez',
      'Entregamos el día que necesitan publicar',
      'Si la unidad se atrasa, reprogramamos sin costo',
    ],
    mensajeWhatsapp: 'Hola, soy de una inmobiliaria de Villa María y quería consultar por el pack para unidades amobladas.',
  },
  temporarios: {
    etiqueta: 'Propuesta para aparts y temporarios',
    titulo: 'Anfitrión cinco estrellas',
    bajada:
      'En temporario la cama es de lo que más aparece en las reseñas, para bien y para mal. Renovamos unidad por unidad, sin pedido mínimo.',
    puntos: [
      'Revisamos las unidades y te decimos cuál está bajando el promedio',
      'Colchón más protector impermeable, para higienizar entre huéspedes',
      'Entrega coordinada entre check-out y check-in',
      'Sin pedido mínimo: podés renovar de a una',
    ],
    mensajeWhatsapp: 'Hola, tengo unidades de alquiler temporario en Villa María y quería consultar.',
  },
}

/**
 * Escalones por cantidad.
 *
 * IMPORTANTE: las unidades se cuentan por VOLUMEN COMPROMETIDO A 12 MESES, no por
 * pedido. Un hotel que acuerda 32 habitaciones a 4 por mes entra en el escalón de
 * 15 desde la primera entrega. Sin esta regla, el plan de recambio por tandas
 * quedaría siempre en el primer escalón y el cliente no tendría ningún incentivo
 * para comprometerse.
 */
export const NIVELES = [
  { nombre: 'Hasta 4 unidades', desc: 0, incluye: 'Precio de lista · Entrega e instalación sin cargo · Retiro del colchón viejo · Garantía Piero gestionada en el local' },
  { nombre: 'Desde 5 unidades', desc: 0.05, incluye: 'Todo lo anterior + protector impermeable bonificado en cada unidad + presupuesto por escrito' },
  { nombre: 'Desde 15 unidades', desc: 0.08, incluye: 'Todo lo anterior + auditoría del parque de camas con informe escrito + plan de entrega por tandas + revisión semestral' },
  { nombre: 'Desde 40 unidades', desc: 0.12, incluye: 'Todo lo anterior + condiciones acordadas por escrito + reposición prioritaria sin pedido mínimo + contacto directo con el dueño' },
]

/** Aclaración que se muestra debajo de los escalones. */
export const NOTA_NIVELES =
  'Las unidades se cuentan por volumen comprometido a 12 meses, no por pedido. ' +
  'Si acordás renovar 32 habitaciones a razón de 4 por mes, tenés el nivel de 15 en ' +
  'adelante desde la primera entrega.'

/** Poné en false si todavía no querés mostrar los descuentos por volumen. */
export const MOSTRAR_NIVELES = true
