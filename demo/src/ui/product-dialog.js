import { MAX_GRAMS } from '../domain/cart.js'
import { photoOf } from '../data/photos.js'
import { money, weight, esc, icon } from './format.js'

/** Панель товару: варіант, вага, сума. */
export class ProductDialog {
  #dialog; #catalog; #onAdd; #variant; #grams

  constructor(dialog, catalog, onAdd) {
    this.#dialog = dialog
    this.#catalog = catalog
    this.#onAdd = onAdd
    dialog.addEventListener('click', e => this.#click(e))
    dialog.addEventListener('change', e => { if (e.target.name === 'variant') this.#choose(e.target.value) })
  }

  open(product, variantId) {
    const variants = this.#catalog.variantsOf(product)
    this.#variant = variants.find(v => v.id === variantId) ?? variants[0]
    this.#grams = this.#variant.minG
    const { title, note } = this.#variant
    const bySize = id => this.#catalog.sizes.find(s => id.endsWith(':' + s.id))
    this.#dialog.innerHTML = `<button class="x" type="button" data-close aria-label="Закрити">${icon('close')}</button>
      <img src="${photoOf(product)}" alt="" width="1000" height="667">
      <div class="body"><h2 id="product-title">${esc(title)}</h2>${note ? `<p class="sub">${esc(note)}</p>` : ''}
      ${variants.length > 1 ? `<fieldset class="options"><legend>${bySize(variants[0].id) ? 'Розмір' : 'Рецепт'}</legend>${variants.map(v => `<label><input type="radio" name="variant" value="${v.id}" ${v === this.#variant ? 'checked' : ''}><span><b>${esc(v.option)}</b><small>${bySize(v.id) ? `~${bySize(v.id).perKg} шт/кг` : ''}</small><em>${money(v.priceKop)}</em></span></label>`).join('')}</fieldset>` : ''}
      </div><div class="buy"><div class="stepper"><button type="button" data-step="-1" aria-label="Менше">${icon('minus')}</button><output aria-live="polite"></output><button type="button" data-step="1" aria-label="Більше">${icon('plus')}</button></div>
      <button class="btn" type="button" data-add>Додати · <span></span></button></div>`
    this.#refresh()
    this.#dialog.showModal()
  }

  #choose(id) { this.#variant = this.#catalog.find(id); this.#refresh() }

  #click(e) {
    if (e.target === this.#dialog || e.target.closest('[data-close]')) return this.#dialog.close()
    const step = e.target.closest('[data-step]')
    if (step) { this.#grams += step.dataset.step * this.#variant.stepG; this.#refresh() }
    if (e.target.closest('[data-add]')) { this.#dialog.close(); this.#onAdd(this.#variant, this.#grams) }
  }

  #refresh() {
    this.#dialog.querySelector('output').textContent = weight(this.#grams)
    this.#dialog.querySelector('[data-step="-1"]').disabled = this.#grams <= this.#variant.minG
    this.#dialog.querySelector('[data-step="1"]').disabled = this.#grams + this.#variant.stepG > MAX_GRAMS
    this.#dialog.querySelector('[data-add] span').textContent = money(Math.round(this.#variant.priceKop * this.#grams / 1000))
  }
}
