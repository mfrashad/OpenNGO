'use client'
import { useLang } from '@/lib/lang'

export function LangToggle() {
  const { lang, setLang } = useLang()
  return (
    <div
      className="flex items-center gap-0.5 rounded-lg border p-0.5"
      style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}
    >
      {(['en', 'ms'] as const).map(l => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className="px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all"
          style={
            lang === l
              ? { background: 'var(--color-accent)', color: 'var(--color-surface)' }
              : { color: 'var(--color-fg-muted)' }
          }
        >
          {l === 'en' ? 'EN' : 'BM'}
        </button>
      ))}
    </div>
  )
}
