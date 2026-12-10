import type { Lang } from '../lib/types'
import { TURKISH, URDU } from '../lib/edition'

const LABEL: Record<Lang, string> = { en: 'English', ar: 'العربية', ur: 'اردو', tr: 'Türkçe' }

/** Buttons for the other languages: English and Arabic, plus Urdu and Turkish on Munaafasatul Ilm. */
export function LangSwitch({ lang, setLang, testid }: { lang: Lang; setLang: (l: Lang) => void; testid?: string }) {
  const all: Lang[] = ['en', 'ar', ...(URDU ? (['ur'] as const) : []), ...(TURKISH ? (['tr'] as const) : [])]
  const others = all.filter((l) => l !== lang)
  return (
    <>
      {others.map((l, i) => (
        <button key={l} className="ghost lang-btn" onClick={() => setLang(l)} lang={l} data-lang={l} data-testid={i === 0 ? testid : undefined}>
          {LABEL[l]}
        </button>
      ))}
    </>
  )
}
