import { icon } from './format.js'

/** Хвиля-підказка «гортайте вгору». Видна, лише поки внизу є ще щось. */
function createCue() {
  const cue = document.createElement('div')
  cue.className = 'cue'
  cue.setAttribute('aria-hidden', 'true')
  cue.innerHTML = `${icon('up')}<i></i>`
  return cue
}

/**
 * Хвиля над нижнім краєм списку у вікні.
 * @param {Element} box список, що прокручується
 * @param {Element} below блок одразу під ним: хвиля лежить на його верхньому краї
 */
export function mountScrollCue(box, below) {
  const cue = createCue()
  below.prepend(cue)
  const sync = () => cue.classList.toggle('on', box.scrollHeight - box.clientHeight - box.scrollTop > 8)
  box.addEventListener('scroll', sync, { passive: true })
  new ResizeObserver(sync).observe(box)
}

/** Хвиля біля нижнього краю екрана. Зникає, щойно видно кінець розділу, тобто перед футером. */
export function mountPageCue(section) {
  const cue = createCue()
  const end = document.createElement('div')
  cue.classList.add('page-cue')
  section.append(cue, end)
  // Запас угорі: прокручений кінець теж вважається видимим, тож швидкий стрибок сторінки нічого не збиває.
  new IntersectionObserver(entries => cue.classList.toggle('on', !entries.at(-1).isIntersecting), { rootMargin: '99999px 0px 0px' }).observe(end)
}
