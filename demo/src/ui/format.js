const number = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 })
const cents = new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 2 })
export const money = kop => `${(kop % 100 ? cents : number).format(kop / 100)}\u00a0₴`
export const weight = grams => grams < 1000 ? `${grams}\u00a0г` : `${number.format(grams / 1000)}\u00a0кг`
export const esc = text => String(text ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
export const icon = name => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`
const PATHS = {
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  heart: 'M12 20C5 15 3.5 11.5 3.5 8.7A4.5 4.5 0 0 1 12 6.5a4.5 4.5 0 0 1 8.5 2.2C20.5 11.5 19 15 12 20z',
  left: 'M14.5 5.5L8 12l6.5 6.5',
  right: 'M9.5 5.5L16 12l-6.5 6.5',
  down: 'M6 9.5l6 6 6-6',
  top: 'M6 12.5l6-6 6 6M6 18.5l6-6 6 6',
  phone: 'M21 16.4v2.7a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 2.9 5.2a2 2 0 0 1 2-2.2h2.7a2 2 0 0 1 2 1.6l.6 2.5a2 2 0 0 1-.5 1.9l-1.2 1.2a14 14 0 0 0 5.3 5.3l1.2-1.2a2 2 0 0 1 1.9-.5l2.5.6a2 2 0 0 1 1.6 2z',
  expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
  up: 'M6 14.5l6-6 6 6',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',
  courier: 'M5.6 17.5h-3.1v-11h11v11H9.6M13.5 10.5h4l4 3.5v3.5h-1.9M15.6 17.5h-2.1M5.6 17.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15.6 17.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  parcel: 'M4 8l8-4 8 4v8.5l-8 4-8-4zM4 8l8 4 8-4M12 12v8.5M8 6l8 4',
  card: 'M3.5 6h17v12h-17zM3.5 10h17M7 14.5h4',
  person: 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6',
  clock: 'M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M12 7v5l3.5 2',
  note: 'M4 4.5h16v11.5h-9l-4.5 4v-4H4zM8 8.7h8M8 12h5',
  bag: 'M5 8h14l1 12.5H4zM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5',
  check: 'M5 12.5l4.5 4.5L19 7.5'
}
