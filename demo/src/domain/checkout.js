/** Правила оформлення: доставка, оплата за реквізитами, пакування, час. */
export const METHODS = {
  city: { name: 'Доставка по місту', packagingKop: 0, payment: 'Повна оплата за реквізитами до доставки' },
  post: { name: 'Нова пошта', packagingKop: 5000, payment: 'Повна передоплата за реквізитами до відправлення' }
}

const LEAD_MIN = 90
const SLOT_MIN = 15

export function normalizePhone(text) {
  let digits = String(text).replace(/\D/g, '')
  if (digits.length === 10) digits = '38' + digits
  return /^380\d{9}$/.test(digits) ? '+' + digits : null
}

export const discountOf = (goodsKop, percent) => Math.round(goodsKop * percent / 100)
export const orderTotal = (goodsKop, method, percent = 0) => goodsKop - discountOf(goodsKop, percent) + METHODS[method].packagingKop

/** Скільки товарів ще додати до безкоштовної доставки; 0 — вже безкоштовна. Рахуємо за сумою товарів до знижки. */
export const leftToFreeDelivery = ({ freeDeliveryKop }, goodsKop) => Math.max(0, freeDeliveryKop - goodsKop)

/** Вільний час на день: не раніше ніж за 1 год 30 хв. nowMin — null для майбутніх днів. */
export function timeSlots({ opensMin, closesMin }, nowMin = null) {
  const slots = []
  for (let t = opensMin; t <= closesMin; t += SLOT_MIN) {
    if (nowMin === null || t >= nowMin + LEAD_MIN) slots.push(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`)
  }
  return slots
}

/** @returns {{field: string, message: string}[]} */
export function checkForm(form) {
  const errors = []
  const need = (ok, field, message) => { if (!ok) errors.push({ field, message }) }
  const filled = (value, min = 2) => String(value ?? '').trim().length >= min
  need(METHODS[form.method], 'method', 'Оберіть спосіб доставки.')
  need(filled(form.name), 'name', 'Вкажіть ім’я.')
  need(normalizePhone(form.phone), 'phone', 'Перевірте номер телефону.')
  if (form.method === 'city') {
    need(filled(form.address, 5), 'address', 'Вкажіть вулицю та будинок.')
    if (form.other) {
      need(filled(form.otherName), 'otherName', 'Вкажіть ім’я отримувача.')
      need(normalizePhone(form.otherPhone), 'otherPhone', 'Перевірте телефон отримувача.')
    }
  }
  if (form.method === 'post') {
    need(filled(form.npCity), 'npCity', 'Вкажіть місто.')
    need(/^[1-9]\d{0,6}$/.test(form.npBranch ?? ''), 'npBranch', 'Вкажіть номер відділення або поштомата.')
    need(filled(form.npLast), 'npLast', 'Вкажіть прізвище.')
    need(filled(form.npFirst), 'npFirst', 'Вкажіть ім’я отримувача.')
    need(filled(form.npMiddle), 'npMiddle', 'Вкажіть по батькові.')
    need(normalizePhone(form.npPhone), 'npPhone', 'Перевірте телефон отримувача.')
  }
  if (form.speed === 'later') need(form.day && form.slot, 'slot', 'Оберіть день і час.')
  return errors
}
