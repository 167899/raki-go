import { SHOP } from '../data/shop.js'
import { esc } from './format.js'

export const legalView = ({ title, intro, parts }) => `<section class="page legal"><h1>${esc(title)}</h1><p>${esc(intro)}</p>
  ${parts.map(([name, text]) => `<h2>${esc(name)}</h2><p>${esc(text)}</p>`).join('')}
  <h2>Контакти</h2><p>Магазин ${SHOP.name}, телефон <a href="tel:${SHOP.phone}">${SHOP.phoneText}</a>.</p></section>`
