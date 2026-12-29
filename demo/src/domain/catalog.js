/** Каталог знає, які варіанти існують і скільки коштують. */
export class Catalog {
  #variants = new Map()

  constructor({ sizes, recipes, seafood, fish }) {
    this.sizes = sizes
    this.recipes = recipes
    const base = new Map()
    const costOf = item => item.baseKop ?? Math.round(item.parts.reduce((sum, p) =>
      sum + (p.size ? sizes.find(s => s.id === p.size).priceKop : costOf(seafood.find(s => s.id === p.seafood))) * p.grams, 0) / 1000)
    for (const item of seafood) base.set(item.id, costOf(item))

    for (const recipe of recipes) for (const size of sizes) {
      this.#add({ id: `${recipe.id}:${size.id}`, product: recipe.id, category: recipe.method, title: `Раки ${lower(recipe.name)}`, option: size.name, note: recipe.note, priceKop: size.priceKop + recipe.extraKop, minG: 1000, stepG: 500 })
    }
    for (const size of sizes) {
      this.#add({ id: `live:${size.id}`, product: 'live', category: 'live', title: 'Живі раки', option: size.name, priceKop: size.priceKop, minG: 1000, stepG: 500 })
    }
    for (const item of seafood) for (const recipe of recipes.filter(r => !r.crayfishOnly)) {
      this.#add({ id: `${item.id}:${recipe.id}`, product: item.id, category: 'sea', title: item.name, option: recipe.name, note: item.note, priceKop: base.get(item.id) + recipe.extraKop, minG: item.minG, stepG: 500 })
    }
    for (const item of fish) {
      this.#add({ id: item.id, product: item.id, category: 'fish', title: item.name, option: '', note: item.note, priceKop: item.priceKop, minG: item.minG, stepG: item.stepG })
    }
  }

  #add(variant) { this.#variants.set(variant.id, Object.freeze(variant)) }

  find(id) { return this.#variants.get(id) }
  variantsOf(product) { return [...this.#variants.values()].filter(v => v.product === product) }
  products(category) {
    const seen = new Set()
    return [...this.#variants.values()].filter(v => v.category === category && !seen.has(v.product) && seen.add(v.product))
  }
  fromPrice(product) { return Math.min(...this.variantsOf(product).map(v => v.priceKop)) }
}

const lower = s => s[0].toLowerCase() + s.slice(1)
