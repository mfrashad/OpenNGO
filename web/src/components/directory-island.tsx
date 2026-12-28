'use client'
import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { englishFor } from '@/lib/malay-search'
import type { Listing } from '@/lib/types'
import { listCompanies, listJobs } from '@/lib/api'
import { NgoCard, NgoCardSkeleton } from '@/components/ngo-card'

type Kind = 'company' | 'job'

interface Props {
  initialData: Listing[]
}

export function DirectoryIsland({ initialData }: Props) {
  const searchParams = useSearchParams()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<Kind>(() => {
    if (typeof window === 'undefined') return 'company'
    const tab = new URLSearchParams(window.location.search).get('tab')
    return tab === 'jobs' ? 'job' : 'company'
  })

  const [includeEnglish, setIncludeEnglish] = useState(false)
  const english = kind === 'company' ? englishFor(query) : undefined
  const location = searchParams.get('location') ?? ''
  const type = searchParams.get('type') ?? ''
  const category = searchParams.get('category') ?? ''
  const [results, setResults] = useState<Listing[]>(initialData)
  const [currentOffset, setCurrentOffset] = useState(initialData.length)
  const [hasMore, setHasMore] = useState(initialData.length === 24)
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  const searchKey = `${query}|${kind}|${location}|${type}|${category}|${includeEnglish}`
  const searchVersion = useRef(0)

  useEffect(() => {
    searchVersion.current++
    setIsLoadingMore(false)
    const isDefault = query === '' && kind === 'company' && location === '' && type === '' && category === ''
    if (isDefault) {
      setIsLoading(false)
      setResults(initialData)
      setCurrentOffset(initialData.length)
      setHasMore(initialData.length === 24)
      return
    }

    setHasMore(false)
    let cancelled = false
    const timer = setTimeout(async () => {
      setIsLoading(true)
      try {
        const fetcher = kind === 'company' ? listCompanies : listJobs
        const data = await fetcher({
          q: query || undefined,
          includeEnglish,
          location: location || undefined,
          type: type || undefined,
          category: category || undefined,
          limit: 24,
          offset: 0,
        })
        if (!cancelled) {
          setResults(data)
          setCurrentOffset(data.length)
          setHasMore(data.length === 24)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }, 250)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [searchKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = async () => {
    const version = searchVersion.current
    setIsLoadingMore(true)
    try {
      const fetcher = kind === 'company' ? listCompanies : listJobs
      const more = await fetcher({
        q: query || undefined,
        includeEnglish,
        location: location || undefined,
        type: type || undefined,
        category: category || undefined,
        limit: 24,
        offset: currentOffset,
      })
      if (version !== searchVersion.current) return
      setResults(prev => [...prev, ...more])
      setCurrentOffset(prev => prev + more.length)
      setHasMore(more.length === 24)
    } finally {
      if (version === searchVersion.current) setIsLoadingMore(false)
    }
  }

  const changeQuery = (next: string) => {
    setQuery(next)
    setIncludeEnglish(false)
  }

  return (
    <div id="directory">
      {/* Kind toggle */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(['company', 'job'] as Kind[]).map(k => (
          <button
            key={k}
            onClick={() => {
              if (kind !== k) setIncludeEnglish(false)
              setKind(k)
            }}
            className="px-4 py-1.5 text-sm font-medium rounded-full transition-colors"
            style={
              kind === k
                ? { background: 'var(--color-accent)', color: 'var(--color-surface)' }
                : { background: 'var(--color-surface)', color: 'var(--color-fg)', border: '1px solid var(--color-border)' }
            }
          >
            {k === 'company' ? 'NGOs' : 'Volunteer roles'}
          </button>
        ))}
        <button
          disabled
          className="px-4 py-1.5 text-sm rounded-full cursor-not-allowed"
          style={{ background: 'var(--color-surface)', color: 'var(--color-fg-muted)', border: '1px solid var(--color-border)', opacity: 0.5 }}
        >
          Changemakers
          <span className="ml-1.5 text-[10px] font-medium px-1.5 py-0.5 rounded" style={{ background: 'var(--color-tan)', color: 'var(--color-fg)', opacity: 0.8 }}>
            soon
          </span>
        </button>
      </div>

      {/* Search bar */}
      <div className="flex gap-2 items-center mb-4">
        <div
          className="flex-1 flex items-center rounded-lg border"
          style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
        >
          <svg className="ml-3 shrink-0 text-[var(--color-fg-muted)]" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M10 10L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input
            type="text"
            placeholder="Search NGOs, causes, locations…"
            value={query}
            onChange={e => changeQuery(e.target.value)}
            className="flex-1 px-3 py-2.5 text-sm font-medium outline-none bg-transparent text-[var(--color-fg)] placeholder:text-[var(--color-fg-muted)]"
          />
          {query && (
            <button
              onClick={() => changeQuery('')}
              className="px-3 text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] text-lg leading-none transition-colors"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
        <button
          className="px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
          style={{ background: 'var(--color-accent)', color: 'var(--color-surface)' }}
          onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = 'var(--color-accent-hover)')}
          onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = 'var(--color-accent)')}
        >
          Search
        </button>
      </div>

      {english && (
        <label className="mb-4 flex w-fit cursor-pointer items-center gap-2 text-sm text-[var(--color-fg)]">
          <input
            type="checkbox"
            checked={includeEnglish}
            onChange={e => setIncludeEnglish(e.target.checked)}
            className="accent-[var(--color-accent)]"
          />
          Include results for “{english}”
        </label>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <NgoCardSkeleton key={i} />)}
        </div>
      ) : results.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-bold text-3xl mb-3 text-[var(--color-fg)]" style={{ letterSpacing: '-0.02em' }}>
            No matches.
          </p>
          <p className="text-sm text-[var(--color-fg-muted)] mb-5">
            Try a different keyword or clear your filters.
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {['education', 'environment', 'Kuala Lumpur', 'health'].map(s => (
              <button
                key={s}
                onClick={() => changeQuery(s)}
                className="px-3 py-1 text-sm rounded-full transition-colors"
                style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
              >
                Try: {s}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map(listing => (
              <NgoCard key={listing.slug} listing={listing} />
            ))}
            {isLoadingMore && Array.from({ length: 3 }).map((_, i) => <NgoCardSkeleton key={`more-${i}`} />)}
          </div>

          {hasMore && !isLoadingMore && (
            <div className="mt-8 text-center">
              <button
                onClick={loadMore}
                className="px-6 py-2 text-sm font-medium rounded-lg border transition-colors"
                style={{
                  background: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-fg)',
                }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border-strong)')}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)')}
              >
                Load more
              </button>
            </div>
          )}

          <p className="mt-4 text-xs text-[var(--color-fg-muted)] text-center">
            Showing {results.length} {kind === 'company' ? 'NGOs' : 'roles'}
          </p>
        </>
      )}
    </div>
  )
}
