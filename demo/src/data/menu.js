// Єдине місце з цінами РакиGo. Гроші — цілі копійки, вага — грами.
// Ціна раків = ціна живих + надбавка за рецепт.
const uah = n => n * 100

export const SIZES = [
  { id: 'xs', name: 'Дрібні', perKg: 40, priceKop: uah(1300) },
  { id: 's', name: 'Середні', perKg: 29, priceKop: uah(2100) },
  { id: 'm', name: 'Середньо-великі', perKg: 23, priceKop: uah(2500) },
  { id: 'l', name: 'Великі', perKg: 17, priceKop: uah(2900) },
  { id: 'xl', name: 'Добірні', perKg: 13, priceKop: uah(3000) },
  { id: 'xxl', name: 'Гіганти', perKg: 10, priceKop: uah(3500) }
]

export const RECIPES = [
  { id: 'classic', method: 'boiled', name: 'Класичні', note: 'Кріп, лавровий лист, духмяний перець', extraKop: uah(200) },
  { id: 'cream', method: 'boiled', name: 'Вершкові', note: 'Вершкове масло, часник, зелень', extraKop: uah(250) },
  { id: 'tomato', method: 'boiled', name: 'Томатні', extraKop: uah(250) },
  { id: 'apple', method: 'boiled', name: 'З яблуками та кукурудзою', extraKop: uah(250), crayfishOnly: true },
  { id: 'mexican', method: 'boiled', name: '«Гострі по-мексиканськи»', extraKop: uah(250) },
  { id: 'beer', method: 'boiled', name: 'У темному пиві', extraKop: uah(250) },
  { id: 'tomyum', method: 'boiled', name: 'Том-ям', note: 'Лемонграс, лайм, гострий перець', extraKop: uah(380) },
  { id: 'hot', method: 'fried', name: 'Смажені гострі', extraKop: uah(300) },
  { id: 'cheese', method: 'fried', name: 'Смажені сирно-вершкові', extraKop: uah(380) }
]

export const SEAFOOD = [
  { id: 'greenland', name: 'Гренландські креветки', baseKop: uah(850), minG: 500 },
  { id: 'tiger', name: 'Тигрові креветки', baseKop: uah(880), minG: 500 },
  // Склад на 1 кг: ціна рахується з прайсу складників, тож міняється разом із ним.
  { id: 'mix', name: 'Мікс морепродуктів', note: '350 г середніх раків, 350 г тигрових креветок, 300 г клешень краба на кілограм', minG: 1000,
    parts: [{ size: 's', grams: 350 }, { seafood: 'tiger', grams: 350 }, { seafood: 'crab', grams: 300 }] },
  { id: 'crab', name: 'Клешні краба', baseKop: uah(3500), minG: 500 },
  { id: 'lobster', name: 'Лобстер', baseKop: uah(3500), minG: 500 }
]

export const FISH = [
  { id: 'bream', name: 'Лящ з ікрою', priceKop: uah(1000), minG: 300, stepG: 50 },
  { id: 'taran', name: 'Тарань з ікрою', note: 'В’ялена', priceKop: uah(1800), minG: 50, stepG: 50 }
]
