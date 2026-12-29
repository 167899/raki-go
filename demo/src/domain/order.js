/** Шлях замовлення. Рухає його лише менеджер. */
const LABELS = {
  confirm: 'Менеджер перевіряє замовлення',
  pay: 'Підтверджено, очікуємо оплату',
  cook: 'Готуємо замовлення',
  deliver: 'Передано в доставку',
  done: 'Замовлення виконано'
}

export class Order {
  #step

  constructor({ id, createdAt, lines, discountKop, totalKop, method, when, step = 'confirm' }) {
    Object.assign(this, { id, createdAt, lines, discountKop, totalKop, method, when })
    this.#step = step
  }

  get path() { return Object.keys(LABELS) }
  get step() { return this.#step }
  get label() { return LABELS[this.#step] }
  get isDone() { return this.#step === 'done' }
  advanceByManager() { if (!this.isDone) this.#step = this.path[this.path.indexOf(this.#step) + 1] }
  toJSON() { return { ...this, step: this.#step } }
}
