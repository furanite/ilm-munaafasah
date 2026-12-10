// Checks translation files without building anything: node scripts/check-translation.mjs <ar|ur|tr> [file.txt ...]
// With no file names it checks every file in questions/<lang>/. Prints each problem and exits non-zero if any.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parsePack, mergeArabic } from './build-packs.mjs'

const KEYS = { ar: ['qAr', 'aAr', 'Arabic'], ur: ['qUr', 'aUr', 'Urdu'], tr: ['qTr', 'aTr', 'Turkish'] }
const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'questions')
const [lang, ...names] = process.argv.slice(2)
if (!KEYS[lang]) {
  console.error('usage: node scripts/check-translation.mjs <ar|ur|tr> [file.txt ...]')
  process.exit(2)
}
const [qk, ak, label] = KEYS[lang]
const files = names.length ? names.map((n) => n.replace(/^.*\//, '')) : readdirSync(join(src, lang)).filter((f) => f.endsWith('.txt'))
let bad = 0
for (const f of files) {
  const p = join(src, lang, f)
  if (!existsSync(p)) { console.error(`${lang}/${f}: missing`); bad++; continue }
  const en = parsePack(readFileSync(join(src, f), 'utf8'), f)
  const m = mergeArabic(en.levels, readFileSync(p, 'utf8'), `${lang}/${f}`, [qk, ak], label, en.modes)
  const errs = [...m.errors]
  if (lang === 'tr' && !m.name) errs.push(`${lang}/${f}: needs a "name:" line with the category's Turkish name`)
  const same = []
  const all = [...m.levels.flat(), ...Object.values(m.modes ?? {}).flat()]
  all.forEach((q, i) => {
    const t = q[qk]
    if (!t) return
    if (t === q.q && !/^[\d\s\p{P}\p{S}]+$/u.test(t)) same.push(`${lang}/${f}: item ${i + 1} is the same as the English: ${t.slice(0, 60)}`)
    if (lang !== 'tr' && !/[؀-ۿ]/.test(t)) errs.push(`${lang}/${f}: item ${i + 1} has no Arabic-script letters: ${t.slice(0, 60)}`)
    if (t.length > 360 || q[ak].length > 200) errs.push(`${lang}/${f}: item ${i + 1} is too long`)
  })
  const missingModes = Object.keys(en.modes ?? {}).filter((k) => (m.modes?.[k] ?? []).some((x) => !x[qk]))
  if (missingModes.length) errs.push(`${lang}/${f}: special-round sections not translated: ${missingModes.join(', ')}`)
  // A few clues may be pure Arabic text or a name, the same in every language; many means English was left behind.
  if (same.length > Math.max(3, all.length * 0.02)) errs.push(...same)
  else if (same.length) console.warn(same.join('\n'))
  if (errs.length) { bad += errs.length; console.error(errs.slice(0, 40).join('\n')) }
  else console.log(`${lang}/${f}: OK (${all.length} items${m.name ? `, name "${m.name}"` : ''})`)
}
process.exit(bad ? 1 : 0)
