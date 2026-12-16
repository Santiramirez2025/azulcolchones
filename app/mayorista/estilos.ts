/** Estilos del catálogo. Van inline para no depender de Tailwind ni de tu config. */
export const estilos = `
.cat{--navy:#12263f;--blue:#1f4e79;--acc:#2e75b6;--ink:#1a1a1a;--mut:#5b6673;
--line:#dde3ea;--soft:#f4f7fa;--gold:#8a6d1f;--goldbg:#fdf6e3;--wa:#128c7e;
font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
color:var(--ink);line-height:1.55;background:#fff;font-size:16px}
.cat *{box-sizing:border-box}
.cat h1,.cat h2,.cat h3{margin:0}

.cab{background:var(--navy);color:#fff;padding:18px 0}
.cab-in{max-width:1080px;margin:0 auto;padding:0 20px;display:flex;
justify-content:space-between;align-items:flex-start;gap:20px;flex-wrap:wrap}
.marca{font-size:26px;font-weight:800;letter-spacing:-.5px;line-height:1}
.marca span{color:#7fb3e0}
.marca-sub{font-size:12px;opacity:.8;margin-top:4px;letter-spacing:.3px}
.cab-datos{font-size:12.5px;opacity:.9;text-align:right;line-height:1.7}

.hero{max-width:1080px;margin:0 auto;padding:34px 20px 26px}
.etiqueta{font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;
color:var(--acc);margin-bottom:8px}
.hero h1{font-size:34px;color:var(--navy);line-height:1.15;letter-spacing:-.5px;margin-bottom:10px}
.bajada{font-size:17px;color:var(--mut);max-width:760px;margin:0 0 18px}
.puntos{list-style:none;padding:0;margin:0 0 22px;display:grid;
grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:9px}
.puntos li{position:relative;padding-left:26px;font-size:15px}
.puntos li::before{content:"";position:absolute;left:0;top:7px;width:14px;height:8px;
border-left:2.5px solid var(--acc);border-bottom:2.5px solid var(--acc);transform:rotate(-45deg)}

.fechas{display:flex;flex-wrap:wrap;gap:11px;margin-bottom:20px}
.fechas>div{background:var(--soft);border:1px solid var(--line);border-radius:7px;
padding:10px 15px;min-width:170px}
.fechas .lbl{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.7px;
color:var(--mut);margin-bottom:2px}
.fechas b{font-size:15px;color:var(--navy)}

.cta{display:inline-block;background:var(--wa);color:#fff;text-decoration:none;
padding:13px 26px;border-radius:8px;font-weight:700;font-size:16px}

.bloque{max-width:1080px;margin:0 auto;padding:26px 20px}
.bloque h2{font-size:24px;color:var(--navy);border-bottom:2px solid var(--navy);
padding-bottom:7px;margin-bottom:8px}
.ayuda{font-size:14.5px;color:var(--mut);margin:0 0 18px;max-width:820px}

.grilla{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:18px}
.prod{border:1px solid var(--line);border-radius:9px;overflow:hidden;background:#fff;
display:flex;flex-direction:column}
.foto{position:relative;background:var(--soft);aspect-ratio:4/3;display:flex;
align-items:center;justify-content:center;overflow:hidden}
.foto img{width:100%;height:100%;object-fit:contain}
.sin-foto{font-size:13px;color:var(--mut)}
.badge{position:absolute;top:9px;left:9px;background:var(--navy);color:#fff;font-size:11px;
font-weight:700;padding:3px 9px;border-radius:20px;letter-spacing:.4px}

.info{padding:14px 16px 16px;display:flex;flex-direction:column;flex:1}
.info h3{font-size:18px;color:var(--navy);line-height:1.25}
.subt{font-size:13px;color:var(--acc);font-weight:600;margin:3px 0 0}
.desc{font-size:13.5px;color:var(--mut);margin:8px 0 0}

.ficha{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:var(--line);
border:1px solid var(--line);border-radius:6px;overflow:hidden;margin:12px 0 0}
.ficha>div{background:#fff;padding:7px 10px}
.ficha dt{font-size:10.5px;text-transform:uppercase;letter-spacing:.6px;color:var(--mut)}
.ficha dd{margin:1px 0 0;font-size:14px;font-weight:700;color:var(--navy)}
.ficha>div:last-child:nth-child(odd){grid-column:1/-1}

.precios{width:100%;border-collapse:collapse;margin:13px 0 0;font-size:13.5px}
.precios th{background:var(--navy);color:#fff;text-align:left;padding:6px 9px;
font-size:11.5px;font-weight:600;letter-spacing:.3px}
.precios td{padding:6px 9px;border-bottom:1px solid var(--line)}
.precios tr:last-child td{border-bottom:none}
.precios .num{text-align:right;font-weight:700;color:var(--navy);white-space:nowrap}

.pedido{font-size:12.5px;color:var(--gold);background:var(--goldbg);border-radius:5px;
padding:7px 10px;margin:10px 0 0}
.link-wa{margin-top:auto;padding-top:13px;font-size:14px;color:var(--wa);
text-decoration:none;font-weight:700}
.link-wa::after{content:" →"}

.niveles{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}
.nivel{border:1px solid var(--line);border-radius:8px;padding:14px 16px}
.nivel-cab{display:flex;justify-content:space-between;align-items:center;gap:9px;
margin-bottom:6px;flex-wrap:wrap}
.nivel-cab b{font-size:15px;color:var(--navy)}
.pct{background:#e2efda;color:#1f7a3f;font-size:12px;font-weight:700;padding:2px 9px;
border-radius:20px;white-space:nowrap}
.nivel p{margin:0;font-size:13.5px;color:var(--mut)}

.cierre{max-width:1080px;margin:0 auto;padding:26px 20px 60px}
.cierre h2{font-size:24px;color:var(--navy);border-bottom:2px solid var(--navy);
padding-bottom:7px;margin-bottom:12px}
.cierre p{font-size:16px;max-width:820px}
.legal{font-size:12.5px;color:var(--mut);margin-top:22px;border-top:1px solid var(--line);
padding-top:12px;max-width:100%}

@media (max-width:640px){
  .hero h1{font-size:26px}
  .cab-datos{text-align:left}
  .grilla{grid-template-columns:1fr}
}

/* ── Impresión: desde el navegador, Imprimir → Guardar como PDF ── */
@media print{
  .cat{font-size:10pt}
  .no-print{display:none !important}
  /* /mayorista hereda el chrome global del layout raíz (PromoBar, Header con
     botones de WhatsApp, Footer). Estas reglas solo existen en el <style> de
     esta página, así que ocultan ese chrome ÚNICAMENTE al imprimir /mayorista
     y no afectan ninguna otra ruta. Se apunta a los hijos directos de <body>
     para no tocar el <header class="cab"> propio del catálogo, que va anidado. */
  body>header,body>footer,body>div,body>a[href="#main-content"]{display:none !important}
  /* globals.css oculta 'header' en print (para el Header global); pero el header
     del catálogo (.cab) SÍ debe ir en el PDF: el autor lo estiló para impresión. */
  .cat header.cab{display:block !important}
  .cab{background:#12263f !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .prod,.nivel,.fechas>div{break-inside:avoid;page-break-inside:avoid}
  .bloque h2,.cierre h2{break-after:avoid;page-break-after:avoid}
  .grilla{grid-template-columns:1fr 1fr;gap:10px}
  .hero{padding:18px 0 14px}
  .hero h1{font-size:22pt}
  .bloque,.cierre,.hero,.cab-in{max-width:100%;padding-left:0;padding-right:0}
  .precios th{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  a{text-decoration:none;color:inherit}
}
@page{size:A4;margin:14mm 12mm}
`
