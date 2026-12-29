/** Чинні акції: без дати завершення або з останнім днем не раніше сьогодні (РРРР-ММ-ДД). */
export const activePromos = (promos, today) => promos.filter(p => !p.until || p.until >= today)
