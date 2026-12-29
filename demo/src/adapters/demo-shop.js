import { checkForm, discountOf, orderTotal } from '../domain/checkout.js'
import { Order } from '../domain/order.js'

/**
 * Демо-магазин у браузері. Реальний адаптер (сервер магазину) матиме ті самі методи:
 * placeOrder, myOrders, applyPromo, confirmLogin, logout, toggleFavorite. Інтерфейс і домен при заміні не змінюються.
 */
export class DemoShop {
  #storage
  #now

  constructor(storage, now = () => new Date()) {
    this.#storage = storage
    this.#now = now
  }

  #read(key, fallback) { try { return JSON.parse(this.#storage.getItem('rakigo.' + key)) ?? fallback } catch { return fallback } }
  #write(key, value) { this.#storage.setItem('rakigo.' + key, JSON.stringify(value)) }

  async placeOrder({ key, cart, form, expectedKop }) {
    const orders = this.#read('orders', [])
    const repeat = orders.find(o => o.key === key)
    if (repeat) return new Order(repeat)
    const [error] = checkForm(form)
    if (error) throw new Error(error.message)
    if (cart.isEmpty) throw new Error('Кошик порожній.')
    const totalKop = orderTotal(cart.totalKop, form.method, this.promo.percent)
    if (totalKop !== expectedKop) throw new Error('Ціни змінилися. Перевірте кошик.')
    const order = new Order({
      id: 1001 + orders.length, createdAt: this.#now().toISOString(), totalKop, method: form.method,
      discountKop: discountOf(cart.totalKop, this.promo.percent), when: form.speed === 'later' ? { day: form.day, slot: form.slot } : null,
      lines: cart.lines.map(l => ({ variantId: l.variant.id, title: l.variant.title, option: l.variant.option, grams: l.grams, totalKop: l.totalKop }))
    })
    this.#write('orders', [{ key, ...order.toJSON() }, ...orders])
    this.clearPromo()
    return order
  }

  async myOrders() { return this.#read('orders', []).map(o => new Order(o)) }

  /** Лише в демо: крок, який насправді робить менеджер у Telegram. */
  async managerStep(id) {
    this.#write('orders', this.#read('orders', []).map(o => {
      if (o.id !== id) return o
      const order = new Order(o)
      order.advanceByManager()
      return { key: o.key, ...order.toJSON() }
    }))
  }

  get customer() { return this.#read('customer', null) }
  async confirmLogin(customer) { this.#write('customer', customer); return customer }
  async logout() { this.#storage.removeItem('rakigo.customer') }

  /** У демо сервер «знає» будь-який реферальний код виду RN…; справжній перевіряє код і дає ті самі 7 %. */
  async applyPromo(text) {
    const code = text.trim().toUpperCase()
    if (!/^RN[A-Z0-9]{4,}$/.test(code)) throw new Error('Такого промокоду немає. Перевірте літери й цифри.')
    this.#write('promo', { code, percent: 7 })
  }
  clearPromo() { this.#storage.removeItem('rakigo.promo') }
  get promo() { return this.#read('promo', { code: '', percent: 0 }) }

  get favorites() { return this.#read('favorites', []) }
  toggleFavorite(product) {
    const now = this.favorites
    this.#write('favorites', now.includes(product) ? now.filter(p => p !== product) : [...now, product])
  }

  loadCart() { return this.#read('cart', []) }
  saveCart(cart) { this.#write('cart', cart) }
}
