import { photoOf } from '../data/photos.js'
import { SHOP } from '../data/shop.js'
import { discountOf } from '../domain/checkout.js'
import { DeliveryMeter } from './delivery-meter.js'
import { mountScrollCue } from './scroll-cue.js'
import { money, weight, esc, icon } from './format.js'

export class CartDrawer {
  #dialog; #cart; #shop; #onChange
  #meter = new DeliveryMeter(SHOP)

  constructor(dialog, cart, shop, onChange) {
    this.#dialog = dialog; this.#cart = cart; this.#shop = shop; this.#onChange = onChange
    dialog.addEventListener('click', e => this.#click(e))
    dialog.addEventListener('submit', e => { e.preventDefault(); this.#promo(e.target.elements.code.value) })
  }

  open() {
    if (this.#dialog.open) return this.#render()
    this.#meter.reset()
    this.#render()
    this.#dialog.showModal()
  }

  #click(e) {
    if (e.target === this.#dialog || e.target.closest('[data-close]')) return this.#dialog.close()
    const act = e.target.closest('[data-act]')
    if (!act) return
    const { act: action, id } = act.dataset
    if (action === 'nopromo') this.#shop.clearPromo()
    else this.#cart[action](id)
    this.#onChange()
    this.#render()
    const same = [...this.#dialog.querySelectorAll('[data-act]')].find(b => b.dataset.act === action && b.dataset.id === id && !b.disabled)
    ;(same ?? this.#dialog.querySelector('[data-close]')).focus({ preventScroll: true })
  }

  async #promo(code) {
    try { await this.#shop.applyPromo(code); this.#render() }
    catch (error) { this.#dialog.querySelector('.code [role=alert]').textContent = error.message }
  }

  #render() {
    const { lines, isEmpty, totalKop } = this.#cart
    const { code, percent } = this.#shop.promo
    const scrolled = this.#dialog.querySelector('.lines')?.scrollTop ?? 0
    this.#dialog.innerHTML = `<header><h2 id="cart-title">Кошик</h2><button class="x" type="button" data-close aria-label="Закрити">${icon('close')}</button></header>` + (isEmpty
      ? '<div class="empty"><p>Тут поки порожньо. Оберіть раків, і вони з’являться в кошику.</p><button class="btn" type="button" data-close>До меню</button></div>'
      : `<ul class="lines">${lines.map(({ variant: v, grams, totalKop: sum, isMinimum }) => `<li><img src="${photoOf(v.product)}" alt="" width="72" height="72"><div><b>${esc(v.title)}</b><small>${esc(v.option)}</small>
          <div class="stepper small"><button type="button" data-act="less" data-id="${v.id}" ${isMinimum ? 'disabled' : ''} aria-label="Менше: ${esc(v.title)}">${icon('minus')}</button><output>${weight(grams)}</output><button type="button" data-act="more" data-id="${v.id}" aria-label="Більше: ${esc(v.title)}">${icon('plus')}</button></div></div>
          <div class="sum"><strong>${money(sum)}</strong><button class="link" type="button" data-act="remove" data-id="${v.id}" aria-label="Прибрати: ${esc(v.title)}">Прибрати</button></div></li>`).join('')}</ul>
        <div class="bill">${this.#meter.view(totalKop)}${percent ? `<p class="row"><span>Промокод ${esc(code)}, −${percent}\u00a0% <button class="link" type="button" data-act="nopromo">Прибрати</button></span><strong>−${money(discountOf(totalKop, percent))}</strong></p>`
        : '<form class="code"><label for="code">Промокод</label><div><input id="code" name="code" autocomplete="off" maxlength="20" required><button class="btn line">Застосувати</button></div><p role="alert"></p></form>'}
        <p class="row total"><span>Разом</span><strong>${money(totalKop - discountOf(totalKop, percent))}</strong></p>
        <a class="btn big" href="#/checkout">Оформити замовлення</a></div>`)
    if (isEmpty) return
    const list = this.#dialog.querySelector('.lines')
    list.scrollTop = scrolled
    mountScrollCue(list, this.#dialog.querySelector('.bill'))
  }
}
