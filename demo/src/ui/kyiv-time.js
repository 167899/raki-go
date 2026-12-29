const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

export function kyivNow() {
  const parts = Object.fromEntries(format.formatToParts(new Date()).map(p => [p.type, p.value]))
  return { today: `${parts.year}-${parts.month}-${parts.day}`, minutes: parts.hour * 60 + +parts.minute }
}
