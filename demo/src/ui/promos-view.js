import { photoOf } from '../data/photos.js'
import { carouselButtons } from './carousel.js'
import { esc } from './format.js'

const promoCard = (p, heading) => `<li class="promo"><img src="${photoOf(p.photo)}" alt="" width="1000" height="667" loading="lazy">
  <div><${heading}>${esc(p.title)}</${heading}><p>${esc(p.text)}</p>${p.code ? `<b class="coupon">${esc(p.code)}</b><button class="btn" type="button" data-code="${esc(p.code)}">${esc(p.action)}</button>` : `<a class="btn" href="${p.link}">${esc(p.action)}</a>`}</div></li>`

export const promoStrip = promos => promos.length ? `<section class="wrap promos" data-carousel aria-labelledby="promos-title">
  <header><h2 id="promos-title">Акції</h2><a href="#/promos">Усі акції</a>
    ${carouselButtons('акції')}</header>
  <ul class="track" tabindex="0" aria-label="Акції, список прокручується">${promos.map(p => promoCard(p, 'h3')).join('')}</ul></section>` : ''

export const promosPage = promos => `<section class="page promo-page"><h1>Акції</h1>${promos.length
  ? `<ul>${promos.map(p => promoCard(p, 'h2')).join('')}</ul>`
  : '<p>Зараз акцій немає. Загляньте пізніше або оберіть щось із меню.</p><a class="btn" href="#boiled">До меню</a>'}</section>`
