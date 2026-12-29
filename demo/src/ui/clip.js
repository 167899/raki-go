/** Відео без звуку грає саме, щойно його видно. Якщо телефон заборонив автозапуск, пробуємо ще раз після дотику. */
export function startClip(figure) {
  const video = figure.querySelector('video')
  let visible = false
  const play = () => { if (visible && video.isConnected && video.paused) video.play().catch(() => {}) }

  video.muted = true
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    visible ? play() : video.pause()
  }).observe(figure)
  for (const type of ['touchend', 'click', 'visibilitychange']) document.addEventListener(type, play, { passive: true })
}
