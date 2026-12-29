/** Шлях замовлення. Крок приходить від магазину: рухає його лише менеджер. */
const LABELS = {
  confirm: 'Менеджер перевіряє замовлення',
  pay: 'Підтверджено, очікуємо оплату',
  cook: 'Готуємо замовлення',
  deliver: 'Передано в доставку',
  done: 'Замовлення виконано'
}

export class Order {
  #step

  constructor({ id, createdAt, lines, discountKop, totalKop, method, when, freeDelivery = false, step = 'confirm' }) {
    Object.assign(this, { id, createdAt, lines, discountKop, totalKop, method, when, freeDelivery })
    this.#step = step
  }

  get path() { return Object.keys(LABELS) }
  get step() { return this.#step }
  get label() { return LABELS[this.#step] }
  get isDone() { return this.#step === 'done' }
  toJSON() { return { ...this, step: this.#step } }
}
