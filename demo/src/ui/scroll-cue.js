import { icon } from './format.js'

/**
 * Хвиля-підказка «гортайте вгору» над нижнім краєм списку. Видна, лише поки внизу є ще щось.
 * @param {Element} box список, що прокручується
 * @param {Element} below блок одразу під ним: хвиля лежить на його верхньому краї
 */
export function mountScrollCue(box, below) {
  const cue = document.createElement('div')
  cue.className = 'cue'
  cue.setAttribute('aria-hidden', 'true')
  cue.innerHTML = `${icon('up')}<i></i><i></i>`
  below.prepend(cue)
  const sync = () => cue.classList.toggle('on', box.scrollHeight - box.clientHeight - box.scrollTop > 8)
  box.addEventListener('scroll', sync, { passive: true })
  new ResizeObserver(sync).observe(box)
}
