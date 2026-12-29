import { CATEGORIES } from '../data/categories.js'
import { METHODS, normalizePhone } from '../domain/checkout.js'
import { card } from './menu-view.js'
import { money, weight, esc, icon } from './format.js'

const STEP_NAMES = { confirm: 'Перевірка', pay: 'Оплата', cook: 'Готуємо', deliver: 'Доставка', done: 'Виконано' }

export function orderView(order, isNew) {
  const now = order.path.indexOf(order.step)
  return `<section class="page order"><h1>${isNew ? `Дякуємо! Замовлення №\u00a0${order.id} отримано` : `Замовлення №\u00a0${order.id}`}</h1>
    <p class="state" role="status">${order.label}</p>
    <ol class="path">${order.path.map((s, i) => `<li class="${i < now || order.isDone ? 'past' : i === now ? 'now' : ''}" ${i === now ? 'aria-current="step"' : ''}>${i < now || order.isDone ? icon('check') : ''}${STEP_NAMES[s]}</li>`).join('')}</ol>
    ${order.step === 'pay' ? '<p>Тут клієнт побачить реквізити для оплати.</p>' : ''}
    <ul class="bought">${order.lines.map(l => `<li><span>${esc(l.title)}<small>${esc([l.option, weight(l.grams)].filter(Boolean).join(', '))}</small></span><strong>${money(l.totalKop)}</strong></li>`).join('')}</ul>
    <div class="extra">${order.discountKop ? `<p class="row"><span>Промокод</span><strong>−${money(order.discountKop)}</strong></p>` : ''}${METHODS[order.method].packagingKop ? `<p class="row"><span>Термопакування</span><strong>${money(METHODS[order.method].packagingKop)}</strong></p>` : ''}</div>
    <p class="row total"><span>Разом</span><strong>${money(order.totalKop)}</strong></p>
    <p>${METHODS[order.method].name}, ${order.when ? `${order.when.day.split('-').reverse().join('.')} о ${order.when.slot}` : 'якнайшвидше'}. Оплата за реквізитами.</p>
    <div class="actions"><a class="btn" href="#boiled">До меню</a><a class="btn line" href="#/account">Мої замовлення</a></div>
    ${order.isDone ? '' : `<div class="manager"><p>Тільки для демо: у магазині цей крок робить менеджер у Telegram.</p><button class="btn line" type="button" data-manager="${order.id}">Наступний крок менеджера</button></div>`}</section>`
}

export function mountAccount(root, { catalog, shop, orders, onLogin }) {
  const { customer, favorites } = shop
  if (!customer) {
    root.innerHTML = `<section class="page login"><h1>Вхід</h1><p>У магазині відкриється наш бот у Telegram, де досить натиснути «Поділитися номером». Пароль не потрібен, замовити можна й без входу.</p>
      <form novalidate><label class="field">Ім’я<input name="name" autocomplete="name" maxlength="90"></label><label class="field">Телефон<input name="phone" type="tel" autocomplete="tel" maxlength="22" placeholder="+380 67 123 45 67"></label>
      <p class="err" role="alert"></p><button class="btn big">Увійти</button><p class="fee">Демо: замість Telegram введіть будь-який номер. Він лишиться у вашому браузері.</p></form></section>`
    root.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault()
      const { name, phone } = Object.fromEntries(new FormData(e.target))
      const number = normalizePhone(phone)
      if (name.trim().length < 2 || !number) { root.querySelector('.err').textContent = 'Вкажіть ім’я та номер телефону повністю.'; return }
      await shop.confirmLogin({ name: name.trim(), phone: number })
      onLogin()
    })
    return
  }
  const liked = CATEGORIES.flatMap(c => catalog.products(c.id)).filter(v => favorites.includes(v.product))
  root.innerHTML = `<section class="page wide"><div class="hello"><h1>${esc(customer.name)}</h1><button class="link" type="button" data-logout>Вийти</button></div><p>${esc(customer.phone)}</p>
    <h2>Замовлення</h2>${orders.length ? `<ul class="orders">${orders.map(o => `<li><a href="#/order/${o.id}"><b>№ ${o.id}</b><span>${o.label}</span></a><strong>${money(o.totalKop)}</strong><button class="btn line" type="button" data-repeat="${o.id}">Повторити</button></li>`).join('')}</ul>` : '<p>Замовлень ще немає. <a href="#boiled">Обрати раків</a></p>'}
    <h2>Обране</h2>${liked.length ? `<div class="grid">${liked.map(v => card(catalog, v, favorites)).join('')}</div>` : '<p>Натисніть на серце біля страви, щоб зберегти її тут.</p>'}</section>`
}
