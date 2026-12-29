import { icon } from './format.js'

const PAUSE_MS = 5000

export const carouselButtons = what => `<span class="arrows"><button type="button" data-turn="-1" aria-label="Назад: ${what}">${icon('left')}</button><button type="button" data-turn="1" aria-label="Далі: ${what}">${icon('right')}</button></span>`

/** Копія картки для кола: видно оку, але не читачам екрана і не клавіші Tab. */
function twin(item) {
  const copy = item.cloneNode(true)
  copy.setAttribute('aria-hidden', 'true')
  copy.querySelectorAll('a,button').forEach(el => { el.tabIndex = -1 })
  return copy
}

/**
 * Стрічка весь час іде вперед по колу. Картки продубльовано: дійшовши до копій,
 * вона непомітно перескакує на такі самі оригінали. Після руху людини чекає ті самі 5 секунд.
 */
export function startCarousel(strip) {
  const track = strip.querySelector('.track')
  const items = [...track.children]
  if (items.length < 2) return strip.querySelector('.arrows').remove()
  track.append(...items.map(twin))
  let timer

  function turn(direction) {
    const step = items[1].offsetLeft - items[0].offsetLeft
    const circle = step * items.length
    let x = track.scrollLeft
    if (direction > 0 && x >= circle - 2) x -= circle
    if (direction < 0 && x < step / 2) x += circle
    track.scrollTo({ left: x, behavior: 'instant' })
    track.scrollTo({ left: (Math.round(x / step) + direction) * step })
  }
  function onScreen() {
    const { top, bottom } = track.getBoundingClientRect()
    return !document.hidden && bottom > 0 && top < innerHeight
  }
  function wait() {
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (!strip.isConnected) return
      if (onScreen() && !track.querySelector(':focus-visible')) turn(1)
      wait()
    }, PAUSE_MS)
  }

  strip.querySelectorAll('[data-turn]').forEach(b => b.addEventListener('click', () => turn(+b.dataset.turn)))
  for (const type of ['scroll', 'pointerdown']) track.addEventListener(type, wait, { passive: true })
  wait()
}
