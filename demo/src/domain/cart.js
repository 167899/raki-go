export const MAX_GRAMS = 50000

/** Кошик сам стежить за мінімальною вагою, кроком і сумою. */
export class Cart {
  #catalog
  #lines

  constructor(catalog, saved = []) {
    this.#catalog = catalog
    this.#lines = new Map()
    for (const { variantId, grams } of saved) if (this.#allows(variantId, grams)) this.#lines.set(variantId, grams)
  }

  add(variantId, grams) {
    const total = (this.#lines.get(variantId) ?? 0) + grams
    if (total > MAX_GRAMS) throw new Error(`Одна позиція може важити до ${MAX_GRAMS / 1000} кг. Для більшого замовлення подзвоніть нам.`)
    if (!this.#allows(variantId, grams)) throw new Error('Перевірте вагу замовлення.')
    this.#lines.set(variantId, total)
  }

  more(variantId) { this.#shift(variantId, 1) }
  less(variantId) { this.#shift(variantId, -1) }
  remove(variantId) { this.#lines.delete(variantId) }
  clear() { this.#lines.clear() }

  #shift(variantId, direction) {
    const next = this.#lines.get(variantId) + direction * this.#catalog.find(variantId).stepG
    if (this.#allows(variantId, next)) this.#lines.set(variantId, next)
  }

  #allows(variantId, grams) {
    const v = this.#catalog.find(variantId)
    return Boolean(v) && Number.isInteger(grams) && grams >= v.minG && grams <= MAX_GRAMS && (grams - v.minG) % v.stepG === 0
  }

  get isEmpty() { return this.#lines.size === 0 }
  get count() { return this.#lines.size }
  get lines() {
    return [...this.#lines].map(([id, grams]) => {
      const variant = this.#catalog.find(id)
      return { variant, grams, totalKop: Math.round(variant.priceKop * grams / 1000), isMinimum: grams <= variant.minG }
    })
  }
  get totalKop() { return this.lines.reduce((sum, line) => sum + line.totalKop, 0) }
  toJSON() { return [...this.#lines].map(([variantId, grams]) => ({ variantId, grams })) }
}
