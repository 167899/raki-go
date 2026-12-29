import test from 'node:test'
import assert from 'node:assert/strict'
import * as menu from '../demo/src/data/menu.js'
import { CATEGORIES } from '../demo/src/data/categories.js'
import { PROMOS, PROMO_CODES } from '../demo/src/data/promos.js'
import { SHOP } from '../demo/src/data/shop.js'
import { Catalog } from '../demo/src/domain/catalog.js'
import { Cart } from '../demo/src/domain/cart.js'
import { checkForm, leftToFreeDelivery, normalizePhone, orderTotal, timeSlots } from '../demo/src/domain/checkout.js'
import { Order } from '../demo/src/domain/order.js'
import { activePromos } from '../demo/src/domain/promos.js'
import { DemoShop } from '../demo/src/adapters/demo-shop.js'

const catalog = new Catalog({ sizes: menu.SIZES, recipes: menu.RECIPES, seafood: menu.SEAFOOD, fish: menu.FISH })
const uah = id => catalog.find(id).priceKop / 100
const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) } }
const form = { method: 'city', address: 'Вулиця, 1', name: 'Ганна', phone: '0671234567', speed: 'now' }

test('живі раки за прайсом', () => {
  assert.deepEqual(menu.SIZES.map(s => uah('live:' + s.id)), [1300, 2100, 2500, 2900, 3000, 3500])
})
test('рецепт додає надбавку', () => {
  assert.equal(uah('classic:xs'), 1500); assert.equal(uah('cream:s'), 2350); assert.equal(uah('tomyum:xxl'), 3880)
  assert.equal(uah('hot:l'), 3200); assert.equal(uah('cheese:xl'), 3380)
})
test('креветки, риба і перерахований мікс', () => {
  assert.equal(uah('greenland:classic'), 1050); assert.equal(uah('tiger:classic'), 1080)
  assert.equal(uah('mix:classic'), 2293); assert.equal(uah('mix:cream'), 2343); assert.equal(uah('mix:tomyum'), 2473)
  assert.equal(uah('bream'), 1000); assert.equal(uah('taran'), 1800)
  assert.equal(catalog.find('mix:apple'), undefined)
})
test('кошик тримає мінімум і крок', () => {
  const cart = new Cart(catalog)
  cart.add('classic:s', 1500); assert.equal(cart.totalKop, 345000)
  cart.less('classic:s'); cart.less('classic:s'); assert.equal(cart.lines[0].grams, 1000)
  assert.throws(() => cart.add('classic:s', 700)); assert.throws(() => cart.add('нема', 1000))
  assert.equal(new Cart(catalog, [{ variantId: 'старий', grams: 1000 }]).isEmpty, true)
})
test('термопакування лише для Нової пошти, самовивозу немає', () => {
  assert.equal(orderTotal(100000, 'post'), 105000); assert.equal(orderTotal(100000, 'city'), 100000)
  assert.deepEqual(checkForm(form), [])
  assert.deepEqual(checkForm({ ...form, method: 'pickup' }).map(e => e.field), ['method'])
})
test('телефон і час видачі', () => {
  assert.equal(normalizePhone('+38 (067) 123-45-67'), '+380671234567'); assert.equal(normalizePhone('123'), null)
  assert.equal(timeSlots(SHOP, 12 * 60)[0], '13:30'); assert.deepEqual(timeSlots(SHOP, 20 * 60), []); assert.equal(timeSlots(SHOP)[0], '10:00')
})
test('повтор запиту не створює друге замовлення; шлях веде менеджер', async () => {
  const shop = new DemoShop(memory()); const cart = new Cart(catalog); cart.add('classic:xs', 1000)
  const request = { key: 'k1', cart, form, expectedKop: 150000 }
  const first = await shop.placeOrder(request); const again = await shop.placeOrder(request)
  assert.equal(first.id, again.id); assert.equal((await shop.myOrders()).length, 1)
  assert.equal(first.step, 'confirm'); assert.deepEqual(first.path, ['confirm', 'pay', 'cook', 'deliver', 'done'])
  assert.equal(new Order({ ...first.toJSON(), step: 'pay' }).label, 'Підтверджено, очікуємо оплату')
  await assert.rejects(shop.placeOrder({ ...request, key: 'k2', expectedKop: 1 }), /Ціни змінилися/)
})

test('промокод зменшує товари, але не пакування', async () => {
  assert.equal(orderTotal(100000, 'post', 7), 98000)
  const shop = new DemoShop(memory()); await assert.rejects(shop.applyPromo('ЩОСЬ'))
  await shop.applyPromo('rnab12cd'); assert.equal(shop.promo.percent, 7)
})

test('понад 50 кг одну позицію не додати, причина зрозуміла', () => {
  const cart = new Cart(catalog); cart.add('classic:s', 50000)
  assert.throws(() => cart.add('classic:s', 1000), /до 50 кг/); assert.equal(cart.lines[0].grams, 50000)
})

test('акція зникає після останнього дня', () => {
  const list = [{ title: 'а' }, { title: 'б', until: '2026-12-31' }]
  assert.equal(activePromos(list, '2026-12-31').length, 2); assert.equal(activePromos(list, '2027-01-01').length, 1)
})

test('у кожної категорії меню є товари', () => {
  for (const { id } of CATEGORIES) assert.ok(catalog.products(id).length, id)
})

test('промокод −3 % лише на перше замовлення за цим номером', async () => {
  const shop = new DemoShop(memory(), PROMO_CODES); const cart = new Cart(catalog); cart.add('classic:xs', 1000)
  await shop.applyPromo('pershe3')
  const first = await shop.placeOrder({ key: 'a', cart, form, expectedKop: 145500 })
  assert.equal(first.discountKop, 4500); assert.equal(shop.promo.percent, 0)
  await shop.applyPromo('PERSHE3')
  await assert.rejects(shop.placeOrder({ key: 'b', cart, form: { ...form, phone: '+380 67 123 45 67' }, expectedKop: 145500 }), /лише на перше/)
  assert.equal((await shop.placeOrder({ key: 'b', cart, form, expectedKop: 150000 })).totalKop, 150000)
  await shop.applyPromo('PERSHE3')
  assert.equal((await shop.placeOrder({ key: 'c', cart, form: { ...form, phone: '0501112233' }, expectedKop: 145500 })).totalKop, 145500)
})

test('безкоштовна доставка рівно від 6000 ₴ товарів, і знижка її не забирає', async () => {
  assert.equal(leftToFreeDelivery(SHOP, 599900), 100); assert.equal(leftToFreeDelivery(SHOP, 600000), 0)
  const shop = new DemoShop(memory(), PROMO_CODES); const cart = new Cart(catalog); cart.add('classic:xs', 4000)
  await shop.applyPromo('PERSHE3')
  const order = await shop.placeOrder({ key: 'a', cart, form, expectedKop: 582000 }); assert.equal(order.freeDelivery, true)
})

test('картки акцій збігаються з правилами', () => {
  for (const { code } of PROMOS) if (code) assert.ok(PROMO_CODES.some(c => c.code === code), code)
  assert.ok(PROMOS.some(p => p.title.replace(/\s/g, '').includes(`від${SHOP.freeDeliveryKop / 100}₴`)))
})
