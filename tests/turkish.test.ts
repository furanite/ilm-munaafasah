import { describe, expect, it } from 'vitest'
import { publicGame } from '../src/lib/views'
import { aOf, dirOf, itemIn, nameOf, namePair, qOf } from '../src/lib/lang'
import { STRINGS } from '../src/lib/i18n'
import { TERMS, PRIVACY, CONSENT_TEXT } from '../src/lib/legal'
import type { Game } from '../src/lib/types'

const VALUES = [100, 200, 300, 400, 500]
const game = (): Game => ({
  cats: [{ id: 'a', name: 'A', nameTr: 'Kategori' }],
  clues: [VALUES.map((value, l) => ({ id: `0-${l}`, q: `Q${l}`, a: `ANS${l}`, qTr: `Soru${l}`, aTr: `Cevap${l}`, value, golden: false }))],
  teams: [{ name: 'Red', score: 0 }],
  used: [],
  settings: { timer: 30, deduct: false },
  startedAt: 1,
})

const flat = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? flat(v, `${p}${k}.`) : [`${p}${k}`]))
const pick = (o: unknown, path: string) => path.split('.').reduce((x: unknown, k) => (x as Record<string, unknown>)?.[k], o)

describe('Turkish (Munaafasatul Ilm)', () => {
  it('picks the Turkish clue, answer and name, falls back to English, and reads left to right', () => {
    const x = { q: 'Q', a: 'A', qTr: 'S', aTr: 'C' }
    expect([qOf(x, 'tr'), aOf(x, 'tr'), qOf(x, 'ur'), aOf(x, 'en')]).toEqual(['S', 'C', 'Q', 'A'])
    expect(nameOf({ name: 'N', nameAr: 'ع' }, 'tr')).toBe('N')
    expect(namePair({ name: 'N', nameAr: 'ع', nameTr: 'T' }, 'tr')).toEqual(['T', 'N'])
    expect(namePair({ name: 'N', nameAr: 'ع' }, 'tr')).toEqual(['N', 'ع'])
    expect(itemIn({ q: 'Q', a: 'A', qTr: 'S', aTr: 'C', cat: 'K', catTr: 'KT' }, 'tr')).toMatchObject({ q: 'S', a: 'C', cat: 'KT' })
    expect(dirOf('tr')).toBe('ltr')
  })
  it('never shows a Turkish answer to other devices before the reveal', () => {
    const hidden = JSON.stringify(publicGame(game(), 'game', null))
    expect(hidden).not.toMatch(/Cevap|Soru/)
    const open = JSON.stringify(publicGame(game(), 'game', { c: 0, l: 2, revealed: false }))
    expect(open).toContain('Soru2')
    expect(open).not.toMatch(/Cevap/)
    expect(JSON.stringify(publicGame(game(), 'game', { c: 0, l: 2, revealed: true }))).toContain('Cevap2')
  })
  it('has every interface string in Turkish', () => {
    expect(STRINGS.tr.newGame).toBe('Yeni oyun')
    expect(STRINGS.tr.language).toBe('Türkçe')
    // Every string is translated, apart from a few that read the same in both languages.
    const same = flat(STRINGS.en).filter((k) => typeof pick(STRINGS.en, k) === 'string' && pick(STRINGS.en, k) === pick(STRINGS.tr, k) && /[a-z]{3}/i.test(String(pick(STRINGS.en, k))))
    expect(same.filter((k) => !['bracket.final', 'live.landing'].includes(k) && !/^(Pi|PIN|OK|QR|Wi-Fi|Raspberry Pi)/.test(String(pick(STRINGS.en, k))))).toEqual([])
  })
  it('has the Terms, Privacy Notice and consent in Turkish, with the Arabic version prevailing', () => {
    expect(TERMS.tr.clauses.length).toBe(TERMS.en.clauses.length)
    expect(PRIVACY.tr.clauses.length).toBe(PRIVACY.en.clauses.length)
    expect(CONSENT_TEXT.tr.arabicPrevails).toMatch(/Arapça metin geçerlidir/)
  })
})
