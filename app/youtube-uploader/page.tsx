// app/youtube-uploader/page.tsx — Página pública que describe la app OAuth
// "Azul Colchones YouTube Uploader" (propósito, propietario, uso de la API de
// YouTube). Requerida para la verificación OAuth de Google. Contenido SSR visible.
import type { Metadata } from 'next'
import Link from 'next/link'

const SITE = 'https://www.azulcolchones.com'

export const metadata: Metadata = {
  title: 'Azul Colchones YouTube Uploader',
  description:
    'Azul Colchones YouTube Uploader: herramienta de Azul Colchones (azulcolchones.com) para subir y administrar videos en la cuenta de YouTube autorizada por el usuario mediante la API de YouTube.',
  alternates: { canonical: `${SITE}/youtube-uploader` },
}

export default function YouTubeUploaderPage() {
  return (
    <main className="bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-sm font-semibold uppercase tracking-wider text-red-500">
          Azul Colchones
        </p>
        <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">
          Azul Colchones YouTube Uploader
        </h1>

        <p className="mt-6 text-base leading-relaxed text-zinc-300">
          Herramienta de <strong>Azul Colchones</strong> para subir y administrar videos de
          YouTube mediante la cuenta de YouTube autorizada por el usuario. La aplicación utiliza la
          API de YouTube para permitir la carga y gestión de contenido de video.
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-white">¿A quién pertenece esta aplicación?</h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-300">
            Esta aplicación pertenece y es operada por <strong>Azul Colchones</strong>, distribuidor
            oficial Piero en Villa María, Córdoba (Argentina). El sitio web oficial de la marca es{' '}
            <a href={SITE} className="text-red-400 underline underline-offset-2 hover:text-red-300">
              www.azulcolchones.com
            </a>
            . La aplicación OAuth registrada ante Google se denomina <strong>«Azul Colchones»</strong>{' '}
            y corresponde a esta misma marca y dominio.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-white">Propósito de la aplicación</h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-300">
            «Azul Colchones YouTube Uploader» permite al equipo de Azul Colchones publicar y
            organizar el material audiovisual de la marca (por ejemplo, videos de productos,
            catálogos y contenido promocional) directamente en su canal de YouTube. Su único
            objetivo es facilitar la carga y administración de estos videos.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-white">¿Cómo usa la API de YouTube?</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-zinc-300">
            <li>
              El usuario autoriza el acceso a su propia cuenta de YouTube mediante el inicio de
              sesión seguro de Google (OAuth). La aplicación nunca solicita ni almacena la
              contraseña del usuario.
            </li>
            <li>
              Con esa autorización, la aplicación sube videos y gestiona su información (título,
              descripción, estado de publicación) a través de la API de datos de YouTube.
            </li>
            <li>
              El acceso se limita a las acciones necesarias para subir y administrar videos. La
              aplicación no accede a datos ajenos a esa finalidad y el usuario puede revocar el
              permiso en cualquier momento desde la configuración de su cuenta de Google.
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-white">Privacidad</h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-300">
            El uso y la transferencia de la información recibida de las API de Google se ajustan a
            la{' '}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              className="text-red-400 underline underline-offset-2 hover:text-red-300"
              rel="noopener noreferrer"
              target="_blank"
            >
              Política de datos de usuario de los servicios de API de Google
            </a>
            , incluidos los requisitos de uso limitado. Podés consultar nuestra{' '}
            <Link
              href="/privacidad"
              className="text-red-400 underline underline-offset-2 hover:text-red-300"
            >
              política de privacidad
            </Link>{' '}
            para más detalles.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-white">Contacto</h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-300">
            Azul Colchones — Balerdi 855, Villa María, Córdoba (5900), Argentina.
            <br />
            WhatsApp:{' '}
            <a
              href="https://wa.me/5493534096566"
              className="text-red-400 underline underline-offset-2 hover:text-red-300"
              rel="noopener noreferrer"
              target="_blank"
            >
              +54 9 3534 09-6566
            </a>
          </p>
        </section>

        <div className="mt-12 border-t border-zinc-800 pt-6">
          <Link
            href="/"
            className="text-sm text-zinc-400 underline underline-offset-2 hover:text-white"
          >
            ← Volver a azulcolchones.com
          </Link>
        </div>
      </div>
    </main>
  )
}
