import { SIZES, RECIPES, SEAFOOD, FISH } from './data/menu.js'
import { CATEGORIES } from './data/categories.js'
import { PROMOS, PROMO_CODES } from './data/promos.js'
import { SHOP } from './data/shop.js'
import { Catalog } from './domain/catalog.js'
import { Cart } from './domain/cart.js'
import { activePromos } from './domain/promos.js'
import { DemoShop } from './adapters/demo-shop.js'
import { LEGAL } from './data/legal.js'
import { menuView } from './ui/menu-view.js'
import { footerView, phoneLink } from './ui/footer-view.js'
import { legalView } from './ui/legal-view.js'
import { ProductDialog } from './ui/product-dialog.js'
import { PhotoViewer } from './ui/photo-viewer.js'
import { CartDrawer } from './ui/cart-drawer.js'
import { mountCheckout } from './ui/checkout-view.js'
import { mountAccount, orderView } from './ui/account-view.js'
import { promosPage } from './ui/promos-view.js'
import { startCarousel } from './ui/carousel.js'
import { startClip } from './ui/clip.js'
import { mountCategoryNav } from './ui/category-nav.js'
import { mountToTop } from './ui/to-top.js'
import { kyivNow } from './ui/kyiv-time.js'
import { weight } from './ui/format.js'

const $ = id => document.getElementById(id)
const view = $('view')
const shop = new DemoShop(localStorage, PROMO_CODES)
const catalog = new Catalog({ sizes: SIZES, recipes: RECIPES, seafood: SEAFOOD, fish: FISH })
const cart = new Cart(catalog, shop.loadCart())
const drawer = new CartDrawer($('cart'), cart, shop, cartChanged)
const product = new ProductDialog($('product'), catalog, new PhotoViewer($('photo')), (variant, grams) => {
  if (addToCart(variant.id, grams)) toast(`${variant.title}, ${weight(grams)}: у кошику`)
})
let justPlaced = null

function cartChanged() {
  shop.saveCart(cart)
  $('cart-count').textContent = cart.count
}

function addToCart(variantId, grams) {
  try { cart.add(variantId, grams) } catch (error) { toast(error.message); return false }
  cartChanged()
  return true
}

function toast(text) {
  $('toast').textContent = text
  $('toast').classList.add('on')
  clearTimeout(toast.timer)
  toast.timer = setTimeout(() => $('toast').classList.remove('on'), 2600)
}

/** Фото з картки переростає у фото панелі; без підтримки браузера панель просто відкривається. */
function openProduct(button) {
  const { product: id, variant } = button.dataset
  const photo = button.closest('.card')?.querySelector('img')
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!photo || !document.startViewTransition || calm) return product.open(id, variant)
  photo.style.viewTransitionName = 'dish'
  document.startViewTransition(() => {
    photo.style.viewTransitionName = ''
    product.open(id, variant)
  })
}

async function route() {
  $('cart').close()
  $('photo').close()
  $('product').close()
  $('toast').classList.remove('on')
  const [, page, id] = location.hash.match(/^#\/(\w+)\/?(\d*)/) ?? []
  document.body.classList.toggle('inner', Boolean(page))
  const promos = activePromos(PROMOS, kyivNow().today)
  if (!page) {
    if (!view.querySelector('.hero')) {
      view.innerHTML = menuView(catalog, shop.favorites, promos)
      view.querySelectorAll('[data-carousel]').forEach(startCarousel)
      view.querySelectorAll('[data-clip]').forEach(startClip)
    }
    const target = location.hash.length > 1 && $(location.hash.slice(1))
    if (target) target.scrollIntoView()
    else scrollTo({ top: 0, behavior: 'instant' })
    return
  }
  const orders = await shop.myOrders()
  if (page === 'promos') view.innerHTML = promosPage(promos)
  else if (Object.hasOwn(LEGAL, page)) view.innerHTML = legalView(LEGAL[page])
  else if (page === 'checkout') mountCheckout(view, { cart, shop, onPlaced: placed })
  else if (page === 'order' && orders.some(o => o.id === +id)) view.innerHTML = orderView(orders.find(o => o.id === +id), justPlaced === +id)
  else mountAccount(view, { catalog, shop, orders, onLogin: route })
  scrollTo({ top: 0, behavior: 'instant' })
  view.focus({ preventScroll: true })
}

function placed(order) {
  cart.clear()
  cartChanged()
  justPlaced = order.id
  location.hash = `#/order/${order.id}`
}

async function repeat(id) {
  const order = (await shop.myOrders()).find(o => o.id === id)
  const available = order.lines.filter(l => catalog.find(l.variantId))
  if (available.map(line => addToCart(line.variantId, line.grams)).every(Boolean)) drawer.open()
}

document.addEventListener('click', async e => {
  const button = e.target.closest('button')
  if (!button) return
  const { product: productId, like, code, repeat: orderId } = button.dataset
  if (productId) openProduct(button)
  else if (code) { await shop.applyPromo(code); toast(`Промокод ${code} застосовано: знижка вже в кошику`) }
  else if (like) {
    shop.toggleFavorite(like)
    document.querySelectorAll(`[data-like="${like}"]`).forEach(b => b.setAttribute('aria-pressed', shop.favorites.includes(like)))
  } else if (orderId) repeat(+orderId)
  else if ('logout' in button.dataset) { await shop.logout(); route() }
  else if (button.id === 'open-cart') drawer.open()
})
addEventListener('hashchange', async () => { await route(); categoryNav.sync() })
addEventListener('pointerdown', () => { document.documentElement.dataset.touch = '' }, { capture: true, passive: true })
addEventListener('keydown', () => { delete document.documentElement.dataset.touch }, true)
document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); view.focus() })

const categoryNav = mountCategoryNav($('nav'), CATEGORIES)
mountToTop($('to-top'), () => view.focus({ preventScroll: true }))
$('tel').href = `tel:${SHOP.phone}`
$('tel').innerHTML = phoneLink()
$('footer').innerHTML = footerView(kyivNow().today.slice(0, 4))
cartChanged()
route().then(categoryNav.sync)
