import { icon } from './format.js'

/** Відео без звуку: грає, поки його видно. Кнопка зупиняє; за «зменшення руху» саме не вмикається. */
export function startClip(figure) {
  const video = figure.querySelector('video')
  const button = figure.querySelector('button')
  let wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches

  function sync() {
    button.innerHTML = icon(video.paused ? 'play' : 'pause')
    button.setAttribute('aria-label', video.paused ? 'Увімкнути відео' : 'Зупинити відео')
  }
  const play = () => video.play().catch(() => {})
  button.addEventListener('click', () => { wanted = video.paused; wanted ? play() : video.pause() })
  for (const type of ['play', 'pause']) video.addEventListener(type, sync)
  new IntersectionObserver(([entry]) => entry.isIntersecting && wanted ? play() : video.pause(), { threshold: .25 }).observe(figure)
  sync()
}
