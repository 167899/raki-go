/**
 * Додає номер версії до адрес скриптів і стилів, щоб браузер після оновлення сторінки не брав старі файли з пам’яті.
 * Запускається лише під час публікації: node tools/version.js <тека сайту> <версія>
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [dir, version] = process.argv.slice(2)
if (!dir || !/^\w+$/.test(version ?? '')) throw new Error('Потрібні тека сайту і версія')

const rewrite = (file, pattern) => {
  const text = readFileSync(file, 'utf8')
  writeFileSync(file, text.replace(pattern, `$1?v=${version}$2`))
}

rewrite(join(dir, 'index.html'), /((?:href|src)="(?:styles|src)\/[^"?]+)(")/g)
for (const name of readdirSync(join(dir, 'src'), { recursive: true })) {
  if (name.endsWith('.js')) rewrite(join(dir, 'src', name), /(from '\.[^'?]+\.js)(')/g)
}
