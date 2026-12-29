import { SHOP } from '../data/shop.js'
import { METHODS, checkForm, discountOf, leftToFreeDelivery, orderTotal, timeSlots } from '../domain/checkout.js'
import { kyivNow } from './kyiv-time.js'
import { mountPageCue } from './scroll-cue.js'
import { money, weight, esc, icon } from './format.js'

const PHONE = 'type="tel" inputmode="tel" maxlength="22" placeholder="+380 67 123 45 67"'
const field = (name, label, attrs = '') => `<label class="field">${label}<input name="${name}" ${attrs}><small class="err" id="err-${name}"></small></label>`
const heading = (name, text) => `<legend>${icon(name)}${text}</legend>`
const pick = (name, value, label, checked) => `<label class="pick"><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}><span>${label}</span></label>`

function dayOptions() {
  const { today, minutes } = kyivNow()
  const start = timeSlots(SHOP, minutes).length ? 0 : 1
  return Array.from({ length: 91 - start }, (_, i) => {
    const date = new Date(Date.parse(today + 'T12:00:00Z') + (i + start) * 864e5)
    const text = ['Сьогодні', 'Завтра'][i + start] ?? date.toLocaleDateString('uk-UA', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long' })
    return `<option value="${date.toISOString().slice(0, 10)}">${text}</option>`
  }).join('')
}

export function mountCheckout(root, { cart, shop, onPlaced }) {
  if (cart.isEmpty) {
    root.innerHTML = '<section class="page"><h1>Кошик порожній</h1><p>Додайте щось із меню, і тоді оформимо замовлення.</p><a class="btn" href="#boiled">До меню</a></section>'
    return
  }
  const key = crypto.randomUUID()
  const { customer } = shop
  const freeDelivery = leftToFreeDelivery(SHOP, cart.totalKop) === 0
  root.innerHTML = `<section class="page"><h1>Оформлення замовлення</h1><form class="checkout" novalidate><div>
    <fieldset>${heading('person', 'Ваші контакти')}<div class="pair">${field('name', 'Ім’я', `autocomplete="name" maxlength="90" value="${esc(customer?.name)}"`)}${field('phone', 'Телефон', `${PHONE} autocomplete="tel" value="${esc(customer?.phone)}"`)}</div></fieldset>
    <fieldset>${heading('courier', 'Доставка')}<div class="tabs">${Object.entries(METHODS).map(([id, m]) => pick('method', id, m.name, id === 'city')).join('')}</div>
      <div data-for="city">${field('address', 'Адреса в Одесі', 'autocomplete="street-address" maxlength="200" placeholder="Вулиця, будинок, квартира"')}
        <label class="pick check"><input type="checkbox" name="other"><span>Інший отримувач</span></label>
        <div class="pair" data-other>${field('otherName', 'Ім’я отримувача', 'maxlength="90"')}${field('otherPhone', 'Телефон отримувача', PHONE)}</div></div>
      <div data-for="post"><div class="pair">${field('npCity', 'Місто', 'maxlength="80"')}<label class="field">Тип пункту видачі<select name="npPlace"><option value="branch">Відділення</option><option value="locker">Поштомат</option></select></label>
        ${field('npBranch', 'Номер відділення або поштомата', 'inputmode="numeric" maxlength="7" placeholder="Наприклад, 12"')}${field('npLast', 'Прізвище', 'maxlength="48"')}${field('npFirst', 'Ім’я', 'maxlength="48"')}${field('npMiddle', 'По батькові', 'maxlength="48"')}${field('npPhone', 'Телефон отримувача', PHONE)}</div></div></fieldset>
    <fieldset>${heading('clock', 'Готуємо на')}<div class="tabs">${pick('speed', 'now', 'Якнайшвидше', true)}${pick('speed', 'later', 'Обрати дату і час')}</div>
      <div data-later><p>Не раніше ніж через 1 годину 30 хвилин. Час за Києвом.</p><div class="pair"><label class="field">День<select name="day">${dayOptions()}</select></label><label class="field">Час<select name="slot"></select><small class="err" id="err-slot"></small></label></div></div></fieldset>
    <fieldset>${heading('card', 'Оплата')}<p><b data-payname></b>. Реквізити надамо після підтвердження менеджером.</p></fieldset>
    <fieldset>${heading('note', 'Додатково')}<label class="pick check"><input type="checkbox" name="callMe"><span>Зв’язатися зі мною для уточнення деталей</span></label>
      <label class="field">Коментар до замовлення<textarea name="note" rows="3" maxlength="500" placeholder="Побажання до приготування"></textarea></label></fieldset></div>
    <aside><h2>${icon('bag')}Ваше замовлення</h2><ul>${cart.lines.map(l => `<li><span>${esc(l.variant.title)}<small>${esc([l.variant.option, weight(l.grams)].filter(Boolean).join(', '))}</small></span><strong>${money(l.totalKop)}</strong></li>`).join('')}</ul>
      <div data-extra></div><p class="row total"><span>Разом до сплати</span><strong data-total></strong></p><p class="fee" data-fee></p>
      <p class="err" role="alert" data-error></p><button class="btn big">Підтвердити замовлення</button><p class="fee">Підтверджуючи, ви приймаєте <a href="#/oferta">публічну оферту</a> та <a href="#/privacy">політику конфіденційності</a>.</p></aside></form></section>`

  const form = root.querySelector('form')
  const read = () => ({ ...Object.fromEntries(new FormData(form)), other: form.elements.other.checked, callMe: form.elements.callMe.checked })
  const show = (selector, visible) => root.querySelectorAll(selector).forEach(el => { el.hidden = !visible })
  const total = () => orderTotal(cart.totalKop, form.elements.method.value, shop.promo.percent)

  function fillSlots() {
    const { today, minutes } = kyivNow()
    form.elements.slot.innerHTML = timeSlots(SHOP, form.elements.day.value === today ? minutes : null).map(t => `<option>${t}</option>`).join('')
  }

  function sync() {
    const { method, other, speed } = read()
    for (const id of Object.keys(METHODS)) show(`[data-for=${id}]`, id === method)
    show('[data-other]', other)
    show('[data-later]', speed === 'later')
    root.querySelector('[data-payname]').textContent = METHODS[method].payment
    const rows = []
    const { promo } = shop
    if (promo.percent) rows.push([`Промокод ${esc(promo.code)}`, '−' + money(discountOf(cart.totalKop, promo.percent))])
    if (METHODS[method].packagingKop) rows.push(['Термопакування', money(METHODS[method].packagingKop)])
    if (freeDelivery) rows.push(['Доставка', 'безкоштовно'])
    root.querySelector('[data-extra]').innerHTML = rows.map(([a, b]) => `<p class="row"><span>${a}</span><strong>${b}</strong></p>`).join('')
    root.querySelector('[data-total]').textContent = money(total())
    root.querySelector('[data-fee]').textContent = freeDelivery ? '' : { city: 'Доставка не входить у суму: кур’єру платите при отриманні за тарифом оператора.', post: 'Доставка не входить у суму: оплата при отриманні за тарифами Нової пошти.' }[method]
  }

  function showErrors(errors) {
    form.querySelectorAll('.err[id]').forEach(el => { el.textContent = '' })
    form.querySelectorAll('[aria-invalid]').forEach(el => { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby') })
    for (const { field: name, message } of errors) {
      const place = root.querySelector(`#err-${name}`)
      if (!place) continue
      place.textContent = message
      form.elements[name].setAttribute('aria-invalid', 'true')
      form.elements[name].setAttribute('aria-describedby', place.id)
    }
    form.elements[errors[0]?.field]?.focus?.()
  }

  form.addEventListener('change', e => { if (e.target.name === 'day') fillSlots(); sync() })
  form.addEventListener('submit', async e => {
    e.preventDefault()
    const data = read()
    const errors = checkForm(data)
    showErrors(errors)
    const alert = root.querySelector('[data-error]')
    alert.textContent = errors.length ? 'Перевірте позначені поля.' : ''
    if (errors.length) return
    const button = form.querySelector('aside .btn')
    button.disabled = true
    try { onPlaced(await shop.placeOrder({ key, cart, form: data, expectedKop: total() })) }
    catch (error) { alert.textContent = error.message; button.disabled = false; sync() }
  })
  fillSlots()
  sync()
  mountPageCue(root.querySelector('.page'))
}
