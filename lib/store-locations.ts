export const storeLocations = [
  { id: 'balerdi', name: 'Azul Colchones Showroom', address: 'Santiago Balerdi 855', hours: [['10:00', '13:00'], ['16:00', '19:00']] },
  { id: '25-de-mayo', name: 'Azul Colchones', address: '25 de Mayo 16', landmark: 'Frente a EPEC', hours: [['08:30', '12:00'], ['17:00', '20:00']] },
] as const

export function storeHours(location: (typeof storeLocations)[number]) {
  return location.hours.map(([opens, closes]) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens,
    closes,
  }))
}

export function storeMap(location: (typeof storeLocations)[number]) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location.address + ', Villa María, Córdoba')
}
