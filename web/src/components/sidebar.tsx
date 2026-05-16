'use client'
import { useState, Suspense, useMemo } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams, useRouter } from 'next/navigation'
import type { TaxonomyTerm } from '@/lib/types'
import { useLang } from '@/lib/lang'
import { LangToggle } from '@/components/lang-toggle'
import { ApiPanelLink } from '@/components/api-banner'

function PucukGlyph({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <polygon points="24,3 2,45 46,45" stroke="var(--color-accent)" strokeWidth="1.8" strokeLinejoin="round"/>
      <polygon points="24,13 9,45 39,45" stroke="var(--color-accent)" strokeWidth="1.2" strokeLinejoin="round"/>
      <polygon points="24,23 16,45 32,45" stroke="var(--color-accent)" strokeWidth="0.9" strokeLinejoin="round"/>
      <polygon points="24,33 21,45 27,45" stroke="var(--color-accent)" strokeWidth="0.6" strokeLinejoin="round"/>
    </svg>
  )
}

interface FilterProps {
  locations: TaxonomyTerm[]
  sectors: TaxonomyTerm[]
  causes: TaxonomyTerm[]
  types: TaxonomyTerm[]
  onNav?: () => void
}

function FilterSection({ locations, sectors, causes, types, onNav }: FilterProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { t } = useLang()
  const [causeSearch, setCauseSearch] = useState('')

  const current = {
    location: searchParams.get('location') ?? '',
    sector: searchParams.get('sector') ?? '',
    category: searchParams.get('category') ?? '',
  }

  const hasActive = current.location || current.sector || current.category

  const filteredCauses = useMemo(
    () => causes.filter(c => c.term_label.toLowerCase().includes(causeSearch.toLowerCase())),
    [causes, causeSearch]
  )

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`/?${params.toString()}`, { scroll: false })
    onNav?.()
  }

  function clearAll() {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('location')
    params.delete('sector')
    params.delete('category')
    router.push(`/?${params.toString()}`, { scroll: false })
    onNav?.()
  }

  const selectStyle = (active: boolean) => ({
    backgroundColor: 'var(--color-bg)',
    borderColor: active ? 'var(--color-accent)' : 'var(--color-border)',
    color: active ? 'var(--color-accent)' : 'var(--color-fg)',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 12 12' fill='none'%3E%3Cpath d='M2 4l4 4 4-4' stroke='%236b5e54' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat' as const,
    backgroundPosition: 'right 8px center',
  })

  return (
    <div className="space-y-3">
      {/* Location + Sector dropdowns */}
      {[
        { key: 'location', label: t.location, options: locations, value: current.location },
        { key: 'sector', label: t.sector, options: sectors, value: current.sector },
      ].map(f => (
        <select
          key={f.key}
          value={f.value}
          onChange={e => setParam(f.key, e.target.value)}
          className="w-full px-2.5 py-1.5 text-xs rounded-md border appearance-none pr-6 cursor-pointer outline-none"
          style={selectStyle(!!f.value)}
        >
          <option value="">{f.label}</option>
          {f.options.map(o => (
            <option key={o.term_slug} value={o.term_slug}>{o.term_label}</option>
          ))}
        </select>
      ))}

      {/* Cause list */}
      {causes.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-fg-muted)] mb-2" style={{ fontFamily: 'var(--font-mono)' }}>
            {t.cause}
          </p>
          {/* Search input */}
          <div
            className="flex items-center gap-1.5 rounded-md border px-2 py-1 mb-1.5"
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg)' }}
          >
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" className="shrink-0" style={{ color: 'var(--color-fg-muted)' }}>
              <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M10 10L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              placeholder={t.searchCauses}
              value={causeSearch}
              onChange={e => setCauseSearch(e.target.value)}
              className="flex-1 text-xs outline-none bg-transparent placeholder:text-[var(--color-fg-muted)]"
              style={{ color: 'var(--color-fg)' }}
            />
            {causeSearch && (
              <button onClick={() => setCauseSearch('')} className="text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] text-sm leading-none">×</button>
            )}
          </div>
          {/* Scrollable list */}
          <div className="max-h-48 overflow-y-auto space-y-0.5">
            {filteredCauses.map(c => {
              const active = current.category === c.term_slug
              return (
                <label
                  key={c.term_slug}
                  className="flex items-center gap-2 px-1.5 py-1 rounded cursor-pointer transition-colors hover:bg-[var(--color-accent-soft)]/50"
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => setParam('category', active ? '' : c.term_slug)}
                    className="shrink-0 w-3.5 h-3.5 rounded accent-[var(--color-accent)] cursor-pointer"
                  />
                  <span
                    className="text-xs leading-snug"
                    style={{ color: active ? 'var(--color-accent)' : 'var(--color-fg)' }}
                  >
                    {c.term_label}
                  </span>
                </label>
              )
            })}
            {filteredCauses.length === 0 && (
              <p className="text-xs text-[var(--color-fg-muted)] px-1.5 py-1">{t.noMatches}</p>
            )}
          </div>
        </div>
      )}

      {hasActive && (
        <button
          onClick={clearAll}
          className="w-full text-xs py-1 rounded-md transition-colors"
          style={{ color: 'var(--color-accent)', background: 'var(--color-accent-soft)' }}
        >
          {t.clearFilters}
        </button>
      )}
    </div>
  )
}

interface SidebarContentProps {
  locations: TaxonomyTerm[]
  sectors: TaxonomyTerm[]
  causes: TaxonomyTerm[]
  types: TaxonomyTerm[]
  onNav?: () => void
}

export function SidebarContent({ locations, sectors, causes, types, onNav }: SidebarContentProps) {
  const pathname = usePathname()
  const { t } = useLang()

  const navLink = (href: string, label: string, disabled?: boolean) => {
    const active = !disabled && pathname === '/' && href === '/'
    return disabled ? (
      <span className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md text-[var(--color-fg-muted)] opacity-40 cursor-not-allowed select-none">
        {label}
        <span className="text-xs bg-[var(--color-tan)] text-[var(--color-fg)] px-1.5 py-0.5 rounded text-[10px] font-medium opacity-70">{t.soon}</span>
      </span>
    ) : (
      <Link
        href={href}
        onClick={onNav}
        className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-md transition-colors ${
          active ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-semibold' : 'text-[var(--color-fg)] hover:bg-[var(--color-accent-soft)]/60 hover:text-[var(--color-fg)]'
        }`}
      >
        {label}
      </Link>
    )
  }

  return (
    <div className="flex flex-col h-full py-6 px-4 gap-5">
      {/* Wordmark */}
      <div className="flex items-center gap-2.5 px-3">
        <PucukGlyph size={22} className="shrink-0" />
        <div>
          <div className="font-bold text-[15px] leading-tight text-[var(--color-fg)] tracking-tight">
            Open NGO Directory
          </div>
          <div className="text-[11px] text-[var(--color-fg-muted)] mt-0.5">
            Malaysian NGOs · open data
          </div>
        </div>
      </div>

      <div className="h-px bg-[var(--color-border)]" />

      {/* Browse */}
      <nav>
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-fg-muted)]" style={{ fontFamily: 'var(--font-mono)' }}>
          {t.browse}
        </p>
        <div className="space-y-0.5">
          {navLink('/', t.allOrgs)}
          {navLink('/?tab=jobs', t.volunteerRoles)}
          {navLink('#', t.changemakers, true)}
        </div>
      </nav>

      <div className="h-px bg-[var(--color-border)]" />

      {/* Filters */}
      <div>
        <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-fg-muted)]" style={{ fontFamily: 'var(--font-mono)' }}>
          {t.filter}
        </p>
        <Suspense fallback={<div className="px-3 text-xs text-[var(--color-fg-muted)]">{t.loading}</div>}>
          <FilterSection
            locations={locations}
            sectors={sectors}
            causes={causes}
            types={types}
            onNav={onNav}
          />
        </Suspense>
      </div>

      <div className="h-px bg-[var(--color-border)]" />

      {/* Build */}
      <nav>
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-fg-muted)]" style={{ fontFamily: 'var(--font-mono)' }}>
          {t.build}
        </p>
        <div className="space-y-0.5">
          <ApiPanelLink
            tab="api"
            className="flex items-center gap-2.5 px-3 py-1.5 text-sm rounded-md text-[var(--color-fg)] hover:bg-[var(--color-accent-soft)]/60 transition-colors"
            style={{ cursor: 'pointer' }}
          >
            <span className="text-base w-4 text-center">⚡</span>
            REST API
          </ApiPanelLink>
          <ApiPanelLink
            tab="mcp"
            className="flex items-center gap-2.5 px-3 py-1.5 text-sm rounded-md text-[var(--color-fg)] hover:bg-[var(--color-accent-soft)]/60 transition-colors"
            style={{ cursor: 'pointer' }}
          >
            <span className="text-base w-4 text-center">🤖</span>
            MCP Setup
          </ApiPanelLink>
          <a
            href="https://github.com/mfrashad/OpenNGO"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onNav}
            className="flex items-center gap-2.5 px-3 py-1.5 text-sm rounded-md text-[var(--color-fg)] hover:bg-[var(--color-accent-soft)]/60 transition-colors"
          >
            <span className="text-base w-4 text-center">★</span>
            GitHub
          </a>
        </div>
      </nav>

      <div className="flex-1" />

      {/* Attribution */}
      <p className="px-3 text-[11px] text-[var(--color-fg-muted)] leading-relaxed">
        {t.dataFrom}{' '}
        <a href="https://www.wikiimpact.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors">
          wikiimpact.com
        </a>
        {' '}{t.attribution}
      </p>
    </div>
  )
}

interface SidebarProps {
  locations: TaxonomyTerm[]
  sectors: TaxonomyTerm[]
  causes: TaxonomyTerm[]
  types: TaxonomyTerm[]
}

export function MobileSidebarDrawer({ locations, sectors, causes, types }: SidebarProps) {
  const [open, setOpen] = useState(false)
  const { t } = useLang()

  return (
    <>
      <div
        className="md:hidden flex items-center justify-between px-4 py-3 border-b sticky top-0 z-20"
        style={{ background: 'var(--color-sidebar)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex items-center gap-2">
          <PucukGlyph size={18} />
          <span className="font-bold text-sm text-[var(--color-fg)]">Open NGO Directory</span>
        </div>
        <div className="flex items-center gap-2">
          <LangToggle />
          <button
            onClick={() => setOpen(true)}
            className="p-1.5 rounded-md hover:bg-[var(--color-accent-soft)] transition-colors text-[var(--color-fg)]"
            aria-label={t.openMenu}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-72 h-full overflow-y-auto flex flex-col shadow-xl" style={{ background: 'var(--color-sidebar)' }}>
            <div className="flex justify-end px-4 pt-4">
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-md hover:bg-[var(--color-accent-soft)] transition-colors text-[var(--color-fg-muted)]"
                aria-label={t.closeMenu}
              >✕</button>
            </div>
            <SidebarContent locations={locations} sectors={sectors} causes={causes} types={types} onNav={() => setOpen(false)} />
          </div>
          <div className="flex-1 bg-black/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
        </div>
      )}
    </>
  )
}
