import { SHOP } from '../data/shop.js'
import { checkForm, discountOf, leftToFreeDelivery, normalizePhone, orderTotal } from '../domain/checkout.js'
import { Order } from '../domain/order.js'

/**
 * Демо-магазин у браузері. Реальний адаптер (сервер магазину) матиме ті самі методи:
 * placeOrder, myOrders, applyPromo, confirmLogin, logout, toggleFavorite. Інтерфейс і домен при заміні не змінюються.
 */
export class DemoShop {
  #storage
  #codes
  #now

  constructor(storage, codes = [], now = () => new Date()) {
    this.#storage = storage
    this.#codes = codes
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
    const phone = normalizePhone(form.phone)
    if (this.promo.firstOrderOnly && orders.some(o => o.phone === phone)) {
      this.clearPromo()
      throw new Error('Промокод діє лише на перше замовлення, тому ми його прибрали. Перевірте суму й підтвердьте ще раз.')
    }
    const totalKop = orderTotal(cart.totalKop, form.method, this.promo.percent)
    if (totalKop !== expectedKop) throw new Error('Ціни змінилися. Перевірте кошик.')
    const order = new Order({
      id: 1001 + orders.length, createdAt: this.#now().toISOString(), totalKop, method: form.method, freeDelivery: leftToFreeDelivery(SHOP, cart.totalKop) === 0,
      discountKop: discountOf(cart.totalKop, this.promo.percent), when: form.speed === 'later' ? { day: form.day, slot: form.slot } : null,
      lines: cart.lines.map(l => ({ variantId: l.variant.id, title: l.variant.title, option: l.variant.option, grams: l.grams, totalKop: l.totalKop }))
    })
    this.#write('orders', [{ key, phone, ...order.toJSON() }, ...orders])
    this.clearPromo()
    return order
  }

  async myOrders() { return this.#read('orders', []).map(o => new Order(o)) }

  get customer() { return this.#read('customer', null) }
  async confirmLogin(customer) { this.#write('customer', customer); return customer }
  async logout() { this.#storage.removeItem('rakigo.customer') }

  /** У демо сервер «знає» будь-який реферальний код виду RN…; справжній перевіряє код і дає ті самі 7 %. */
  async applyPromo(text) {
    const code = text.trim().toUpperCase()
    const own = this.#codes.find(c => c.code === code)
    if (own) return this.#write('promo', own)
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
