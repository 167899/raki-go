import { icon } from './format.js'

/** Фото на весь екран. Закривається хрестиком, клавішею Esc або дотиком повз фото. */
export class PhotoViewer {
  #dialog

  constructor(dialog) {
    this.#dialog = dialog
    dialog.addEventListener('click', e => { if (!e.target.closest('img')) dialog.close() })
  }

  /** @param {HTMLImageElement} photo уже завантажене фото, яке треба показати великим */
  open(photo, title) {
    this.#dialog.innerHTML = `<button class="x" type="button" aria-label="Закрити фото">${icon('close')}</button><div class="frame"></div>`
    const frame = this.#dialog.querySelector('.frame')
    const big = new Image()
    big.src = photo.src
    big.alt = title
    frame.style.setProperty('--ratio', photo.naturalWidth / photo.naturalHeight || 1.5)
    frame.append(big)
    this.#dialog.showModal()
    // На телефоні широке фото вище за екран по ширині: починаємо з середини, далі його можна вести пальцем.
    frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2
  }
}
