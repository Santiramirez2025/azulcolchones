// public/admin-sw.js — Service worker mínimo para el panel admin (PWA instalable).
// NO cachea nada (el admin necesita datos frescos de la DB); solo existe para
// habilitar la instalación como app de escritorio. Pasa todas las requests a la red.
self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', () => {
  // Sin intervención: el navegador maneja la request normalmente (siempre red).
})
