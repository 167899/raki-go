import { photoOf } from '../data/photos.js'
import { CATEGORIES } from '../data/categories.js'
import { REVIEWS } from '../data/reviews.js'
import { SHOP } from '../data/shop.js'
import { carouselButtons } from './carousel.js'
import { promoStrip } from './promos-view.js'
import { money, esc, icon } from './format.js'

const HOURS = 'щодня з 10:00 до 21:00'

export function menuView(catalog, favorites, promos) {
  return `
  <section class="hero" id="home">
    <div class="hero-text">
      <h1>Раки з доставкою по Одесі</h1>
      <p>Варимо під замовлення за дев’ятьма рецептами. Доставка по місту та Новою поштою.</p>
      <a class="btn big" href="#boiled">Перейти до меню</a>
    </div>
    <img src="assets/img/hero.webp" width="1012" height="1250" alt="Варені раки з лавровим листом у відерці" fetchpriority="high">
  </section>
  ${promoStrip(promos)}
  ${CATEGORIES.map((c, i) => section(catalog, c, favorites, i === 0)).join('')}
  <section class="how" id="delivery"><img src="assets/img/bucket.webp" width="1012" height="920" loading="lazy" alt="Раки у вершковому соусі у відерці">
    <div><h2>Доставка й оплата</h2>
      <dl><div>${icon('courier')}<dt>Доставка по місту</dt><dd>Кур’єру платите при отриманні за тарифом оператора.</dd></div>
      <div>${icon('parcel')}<dt>Нова пошта</dt><dd>Відділення або поштомат. Термопакування 50 ₴, доставка за тарифами пошти.</dd></div>
      <div>${icon('card')}<dt>Оплата</dt><dd>Менеджер підтверджує замовлення і надсилає реквізити.</dd></div></dl>
      <a class="btn" href="tel:${SHOP.phone}">Подзвонити ${SHOP.phoneText}</a></div>
  </section>
  <section class="about" id="about"><div>
      <h2><b>6</b> років готуємо раків</h2>
      <p>Доставляємо по всій Одесі та Україні: містом кур’єром, в інші міста Новою поштою.</p>
      <p>Кожне замовлення варимо окремо, за тим рецептом, який ви обрали. Не знаєте, який розмір узяти і скільки кілограмів треба на компанію? Подзвоніть, підкажемо.</p></div>
    <figure data-clip><video src="assets/video/cooking.mp4" poster="assets/img/cooking.webp" width="720" height="1280" muted loop playsinline preload="none" aria-label="Раки варяться у великій каструлі"></video><button type="button"></button></figure></section>
  <section class="wrap reviews" id="reviews" data-carousel><header><h2>Відгуки</h2>${REVIEWS.some(r => r.sample) ? '<small class="sample">Приклади відгуків</small>' : ''}${carouselButtons('відгуки')}</header>
    <ul class="track" tabindex="0" aria-label="Відгуки, список прокручується">${REVIEWS.map(review).join('')}</ul></section>`
}

function section(catalog, { id, title, note, layout }, favorites, first) {
  const products = catalog.products(id)
  // Непарна картка в кінці сітки розтягується, щоб не лишати порожнього місця.
  const wide = i => layout === 'main' && i === products.length - 1 && i % 2 === 0
  return `<section class="wrap${first ? ' first' : ''}" id="${id}"><h2>${esc(title)}</h2>${note ? `<p class="sub">${esc(note)}</p>` : ''}
    ${layout === 'sizes' ? sizeList(catalog) : `<div class="grid ${layout ?? ''}">${products.map((v, i) => card(catalog, v, favorites, wide(i))).join('')}</div>`}</section>`
}

const sizeList = catalog => `<div class="live"><img src="${photoOf('live')}" width="1000" height="1000" loading="lazy" alt="Живий рак на дошці поруч із головкою часнику">
  <ul>${catalog.sizes.map(s => `<li><button type="button" data-product="live" data-variant="live:${s.id}"><b>${s.name}</b><span>~${s.perKg} шт/кг</span><strong>${money(s.priceKop)}</strong>${icon('plus')}</button></li>`).join('')}</ul></div>`

const review = r => `<li><span class="stars" role="img" aria-label="Оцінка ${r.rating} з 5">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= r.rating ? 'on' : ''}">${icon('star')}</i>`).join('')}</span><blockquote>${esc(r.text)}</blockquote><p><b>${esc(r.name)}</b><span>${esc(r.order)}</span></p></li>`

export function card(catalog, v, favorites, fill = false) {
  const liked = favorites.includes(v.product)
  const from = catalog.variantsOf(v.product).length > 1 ? 'від ' : ''
  return `<article class="card${fill ? ' fill' : ''}" data-card="${v.product}">
    <button class="open" type="button" data-product="${v.product}" aria-label="${esc(v.title)}, обрати"><img src="${photoOf(v.product)}" width="1000" height="667" loading="lazy" alt=""></button>
    <button class="like" type="button" data-like="${v.product}" aria-pressed="${liked}" aria-label="В обране: ${esc(v.title)}">${icon('heart')}</button>
    <h3>${esc(v.title)}</h3>${v.note && v.category !== 'boiled' ? `<small>${esc(v.note)}</small>` : ''}
    <p>${from}${money(catalog.fromPrice(v.product))} / кг</p>
    <button class="btn line" type="button" data-product="${v.product}">У кошик</button></article>`
}

export const footerView = () => `<img src="assets/img/logo.webp" width="110" height="110" loading="lazy" alt="">
  <p>Приймаємо замовлення<br>${HOURS}</p>
  <p><a href="tel:${SHOP.phone}">${SHOP.phoneText}</a><br><a href="${SHOP.instagram}" rel="noopener" target="_blank">Instagram raki_go</a></p>
  <p class="demo">Це демо магазину. Замовлення зберігаються лише у вашому браузері й нікуди не надсилаються.</p>`
