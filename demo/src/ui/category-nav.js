import { esc, icon } from './format.js'

/**
 * Меню в шапці. Категорії, що не вміщаються, переходять у список «Ще»; «Акції» завжди видно в кінці.
 * На телефоні рядок просто гортається пальцем, тому там нічого не ховаємо.
 * Розділ, який зараз на екрані, підсвічено; на телефоні його пункт стоїть посередині рядка.
 */
export function mountCategoryNav(nav, categories) {
  nav.innerHTML = `<div class="cats">${categories.map(c => `<a href="#${c.id}">${esc(c.nav)}</a>`).join('')}</div>
    <div class="more" hidden><button type="button" aria-expanded="false" aria-controls="more-list">Ще ${icon('down')}</button><div id="more-list" hidden></div></div>
    <a href="#/promos">Акції</a>`
  const cats = nav.querySelector('.cats')
  const more = nav.querySelector('.more')
  const list = more.querySelector('div')
  const button = more.querySelector('button')
  const links = [...nav.querySelectorAll('a')]
  let current = null
  let moving = null
  const phone = matchMedia('(max-width: 860px)')

  function toggle(open) {
    list.hidden = !open
    button.setAttribute('aria-expanded', open)
  }
  function fit() {
    toggle(false)
    cats.append(...list.children)
    more.hidden = true
    if (phone.matches || nav.scrollWidth <= nav.clientWidth) return
    more.hidden = false
    while (nav.scrollWidth > nav.clientWidth && cats.children.length > 1) list.prepend(cats.lastElementChild)
  }

  /** На телефоні натиснутий пункт стає посередині рядка, щоб відкрилися сусідні. */
  function center(link) {
    const [row, item] = [nav, link].map(el => el.getBoundingClientRect())
    nav.scrollTo({ left: nav.scrollLeft + item.left - row.left - (row.width - item.width) / 2 })
  }

  function mark(link) {
    if (link === current) return
    current?.removeAttribute('aria-current')
    link?.setAttribute('aria-current', 'true')
    current = link
    button.classList.toggle('now', list.contains(link))
    if (link && phone.matches) center(link)
  }
  /** Пункт розділу, що зараз під шапкою; на сторінці акцій це «Акції», на інших сторінках нічого. */
  function sync() {
    if (moving) return
    if (location.hash.startsWith('#/')) return mark(links.find(a => a.hash === location.hash) ?? null)
    const line = nav.closest('header').offsetHeight + innerHeight / 4
    mark(links.find(a => {
      const box = document.getElementById(a.hash.slice(1))?.getBoundingClientRect()
      return box && box.top <= line && box.bottom > line
    }) ?? null)
  }
  /** Після натискання сторінка їде повз інші розділи: чекаємо, доки зупиниться, щоб меню не смикалося. */
  function settle() {
    clearTimeout(moving)
    moving = setTimeout(() => { moving = null; sync() }, 200)
  }

  nav.addEventListener('click', e => {
    const link = e.target.closest('a')
    if (!link) return
    mark(link)
    if (phone.matches) center(link)
    settle()
  })
  addEventListener('scroll', () => moving ? settle() : sync(), { passive: true })
  button.addEventListener('click', () => toggle(list.hidden))
  list.addEventListener('click', () => toggle(false))
  document.addEventListener('click', e => { if (!more.contains(e.target)) toggle(false) })
  more.addEventListener('keydown', e => { if (e.key === 'Escape') { toggle(false); button.focus() } })
  new ResizeObserver(fit).observe(nav)
  document.fonts.ready.then(fit)
  return { sync }
}
