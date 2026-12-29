import { CATEGORIES } from '../data/categories.js'
import { LEGAL } from '../data/legal.js'
import { SHOP } from '../data/shop.js'
import { socialLinks } from './brands.js'
import { esc, icon } from './format.js'

const CLIENTS = [['#/promos', 'Акції'], ['#delivery', 'Доставка й оплата'], ['#/account', 'Кабінет'], ['#/checkout', 'Оформити замовлення']]
const ABOUT = [['#about', 'Хто ми'], ['#reviews', 'Відгуки']]

const links = list => `<ul>${list.map(([href, text]) => `<li><a href="${href}">${esc(text)}</a></li>`).join('')}</ul>`
const column = (title, list) => `<nav aria-label="${title}"><h2>${title}</h2>${links(list)}</nav>`

export const phoneLink = () => `${icon('phone')}${SHOP.phoneText}`

export const footerView = year => `<div class="foot">
    <div class="brand"><a href="#home"><img src="assets/img/logo.webp" width="132" height="132" loading="lazy" alt="РакиGo, на головну"></a><p>Раки, морепродукти і риба з доставкою по Одесі та Україні.</p></div>
    ${column('Меню', CATEGORIES.map(c => [`#${c.id}`, c.title]))}
    ${column('Клієнтам', CLIENTS)}
    ${column('Про нас', ABOUT)}
    <div class="contacts"><h2>Контакти</h2><a class="call" href="tel:${SHOP.phone}">${phoneLink()}</a><p>Щодня з 10:00 до 21:00</p>${socialLinks(SHOP.social)}</div>
  </div>
  <div class="legal-row"><span>© ${year} ${SHOP.name}</span>${links(Object.entries(LEGAL).map(([id, d]) => [`#/${id}`, d.title]))}</div>`
