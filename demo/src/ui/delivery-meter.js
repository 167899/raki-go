import { leftToFreeDelivery } from '../domain/checkout.js'
import { icon, money } from './format.js'

/** Шкала до безкоштовної доставки. Пам’ятає, де зупинилась, тому рухається від старої суми до нової. */
export class DeliveryMeter {
  #shop
  #shown = 0

  constructor(shop) { this.#shop = shop }

  /** Кошик відкрили знову: шкала наповнюється з нуля. */
  reset() { this.#shown = 0 }

  view(goodsKop) {
    const left = leftToFreeDelivery(this.#shop, goodsKop)
    const from = this.#shown
    const to = this.#shown = Math.min(100, goodsKop / this.#shop.freeDeliveryKop * 100)
    const state = left ? '' : from < 100 ? ' done just' : ' done'
    return `<div class="meter${state}" style="--from:${from.toFixed(2)}%;--to:${to.toFixed(2)}%">
      <p aria-live="polite">${left ? `Ще <b>${money(left)}</b> до безкоштовної доставки` : `${icon('check')}<b>Доставка безкоштовна</b>`}</p>
      <div class="rail"><i class="fill"></i></div><div class="ride"><span>${icon('courier')}</span></div></div>`
  }
}
