import type { Listing } from '@/lib/types'
import { decodeHtml } from '@/lib/utils'
import Image from 'next/image'

interface Props {
  listing: Listing
}

export function NgoCard({ listing }: Props) {
  const displayName = decodeHtml(listing.name)
  const initial = displayName[0]?.toUpperCase() ?? '?'

  const locationTax = listing.taxonomies.find(t => t.taxonomy === 'location')
  const categoryTax = listing.taxonomies.find(
    t => t.taxonomy === 'category' || t.taxonomy === 'company-type' || t.taxonomy === 'sector'
  )

  const displayLocation = listing.location ?? locationTax?.term_label
  const displayCategory = categoryTax?.term_label

  return (
    <a
      href={`/ngo/${listing.slug}`}
      className="relative flex flex-col bg-[var(--color-surface)] rounded-lg border border-[var(--color-border)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[0_4px_16px_-4px_rgba(31,26,23,0.12)]"
    >
      {/* Banner */}
      <div className="relative h-32 overflow-hidden rounded-t-lg">
        {listing.banner_url ? (
          <Image
            src={listing.banner_url}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized
          />
        ) : (
          <div className="w-full h-full" style={{ background: 'var(--color-accent-soft)' }} />
        )}

        {/* Job badge */}
        {listing.kind === 'job' && (
          <div
            className="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-semibold rounded-full"
            style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
          >
            Volunteer
          </div>
        )}
      </div>

      {/* Logo — straddles the banner / body boundary */}
      {listing.logo_url && (
        <div
          className="absolute left-1/2 -translate-x-1/2 w-24 h-24 bg-[var(--color-surface)] overflow-hidden rounded-xl border border-[var(--color-border)] z-10"
          style={{ top: '80px' }}
        >
          <Image
            src={listing.logo_url}
            alt={listing.name}
            fill
            className="object-contain p-1"
            unoptimized
          />
        </div>
      )}

      {/* Body */}
      <div className={`relative z-20 flex flex-col flex-1 text-center ${listing.logo_url ? 'px-3.5 pt-12 pb-3.5' : 'p-3.5'}`}>
        <h3 className="font-semibold text-sm leading-snug mb-1.5 line-clamp-1 text-[var(--color-fg)]">
          {displayName}
        </h3>
        <p className="text-xs text-[var(--color-fg-muted)] line-clamp-3 leading-relaxed flex-1">
          {decodeHtml(listing.description) || 'No description available.'}
        </p>
        <div className="flex gap-1.5 flex-wrap mt-2 justify-center">
          {displayLocation && (
            <span
              className="text-[11px] px-2 py-0.5 rounded-full font-medium leading-none"
              style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
            >
              {displayLocation}
            </span>
          )}
          {displayCategory && (
            <span
              className="text-[11px] px-2 py-0.5 rounded-full font-medium leading-none"
              style={{ background: 'rgba(212,184,150,0.35)', color: 'var(--color-fg-muted)' }}
            >
              {displayCategory}
            </span>
          )}
        </div>
      </div>
    </a>
  )
}

export function NgoCardSkeleton() {
  return (
    <div className="rounded-lg border border-[var(--color-border)]" style={{ background: 'var(--color-surface)' }}>
      <div className="h-36 rounded-t-lg animate-pulse" style={{ background: 'var(--color-accent-soft)', opacity: 0.4 }} />
      <div className="p-3.5 space-y-2">
        <div className="h-4 rounded-md animate-pulse w-3/4" style={{ background: 'var(--color-border)' }} />
        <div className="h-3 rounded-md animate-pulse w-1/3" style={{ background: 'var(--color-border)' }} />
        <div className="h-3 rounded-md animate-pulse" style={{ background: 'var(--color-border)' }} />
        <div className="h-3 rounded-md animate-pulse w-2/3" style={{ background: 'var(--color-border)' }} />
      </div>
    </div>
  )
}
