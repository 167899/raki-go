import { icon } from './format.js'

const PAUSE_MS = 6000

export const carouselButtons = what => `<span class="arrows"><button type="button" data-play></button><button type="button" data-turn="-1" aria-label="Назад: ${what}">${icon('left')}</button><button type="button" data-turn="1" aria-label="Далі: ${what}">${icon('right')}</button></span>`

/** Сама гортає стрічку, поки її видно; зупиняється, щойно людина взяла прокручування на себе. */
export function startCarousel(strip) {
  const track = strip.querySelector('.track')
  const play = strip.querySelector('[data-play]')
  let timer = null

  function turn(direction) {
    const step = track.children[1] ? track.children[1].offsetLeft - track.children[0].offsetLeft : track.clientWidth
    const end = track.scrollWidth - track.clientWidth
    const atEdge = direction > 0 ? track.scrollLeft >= end - 4 : track.scrollLeft <= 4
    track.scrollTo({ left: atEdge ? (direction > 0 ? 0 : end) : track.scrollLeft + direction * step })
  }
  function onScreen() {
    const { top, bottom } = track.getBoundingClientRect()
    return !document.hidden && bottom > 0 && top < innerHeight
  }
  function label(name, text) {
    play.innerHTML = icon(name)
    play.setAttribute('aria-label', text)
  }
  function stop() {
    clearInterval(timer)
    timer = null
    label('play', 'Увімкнути прокручування')
  }
  function start() {
    timer = setInterval(() => {
      if (!strip.isConnected) return clearInterval(timer)
      if (onScreen() && !strip.matches(':hover')) turn(1)
    }, PAUSE_MS)
    label('pause', 'Зупинити прокручування')
  }

  play.addEventListener('click', () => timer ? stop() : start())
  strip.querySelectorAll('[data-turn]').forEach(b => b.addEventListener('click', () => { stop(); turn(+b.dataset.turn) }))
  track.addEventListener('pointerdown', stop, { passive: true })
  track.addEventListener('focusin', stop)
  track.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop() }, { passive: true })
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) stop()
  else start()
}
