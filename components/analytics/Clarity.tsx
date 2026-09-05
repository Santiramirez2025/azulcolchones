// Microsoft Clarity — mapas de calor (clics/scroll) + grabaciones de sesión.
// Método canónico: script inline server-rendered (aparece siempre en el HTML).
// ID configurable por NEXT_PUBLIC_CLARITY_ID; fallback al ID real (es público).
// El dominio *.clarity.ms está permitido en el CSP (next.config.js).

const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || 'xro5n43dzd'

export default function Clarity() {
  if (!CLARITY_ID) return null

  return (
    <script
      id="ms-clarity"
      dangerouslySetInnerHTML={{
        __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`,
      }}
    />
  )
}
