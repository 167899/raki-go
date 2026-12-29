import { icon } from './format.js'

/** Кнопка «Вгору»: з’являється, коли прокручено більше ніж пів екрана. onTop повертає фокус на зміст. */
export function mountToTop(button, onTop) {
  const sync = () => button.classList.toggle('on', scrollY > innerHeight / 2)
  button.innerHTML = icon('top')
  button.addEventListener('click', () => {
    scrollTo({ top: 0 })
    onTop()
  })
  addEventListener('scroll', sync, { passive: true })
  sync()
}
