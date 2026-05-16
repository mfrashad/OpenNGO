import { getListing } from '@/lib/data'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Footer } from '@/components/footer'
import Image from 'next/image'
import type { TaxonomyTerm } from '@/lib/types'
import { decodeHtml } from '@/lib/utils'

interface PageProps {
  params: Promise<{ slug: string }>
}

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://openngo.buildforpublic.com'

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const listing = await getListing(slug)
  if (!listing) return {}

  const name = decodeHtml(listing.name)
  const description = listing.description
    ? decodeHtml(listing.description).slice(0, 160)
    : `${name} — Malaysian NGO. Find contact details, volunteer roles, and more.`
  const location = listing.location ? ` · ${listing.location}` : ''
  const image = listing.banner_url ?? listing.logo_url ?? undefined

  return {
    title: `${name}${location} — Malaysian NGO`,
    description,
    alternates: { canonical: `${BASE_URL}/ngo/${slug}` },
    openGraph: {
      title: `${name}${location}`,
      description,
      url: `${BASE_URL}/ngo/${slug}`,
      type: 'profile',
      ...(image ? { images: [{ url: image, alt: name }] } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: `${name}${location}`,
      description,
      ...(image ? { images: [image] } : {}),
    },
  }
}

function SocialLink({ name, url }: { name: string; url: string }) {
  const labels: Record<string, string> = {
    facebook: 'Facebook',
    instagram: 'Instagram',
    twitter: 'Twitter / X',
    linkedin: 'LinkedIn',
    youtube: 'YouTube',
    tiktok: 'TikTok',
    threads: 'Threads',
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-xs font-medium px-3 py-1 rounded-full transition-opacity hover:opacity-70"
      style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
    >
      {labels[name] ?? name}
    </a>
  )
}

function Chip({ label, variant = 'default' }: { label: string; variant?: 'location' | 'category' | 'default' }) {
  const styles = {
    location: { background: 'var(--color-accent-soft)', color: 'var(--color-accent)' },
    category: { background: 'rgba(212,184,150,0.35)', color: 'var(--color-fg-muted)' },
    default: { background: 'var(--color-sidebar)', color: 'var(--color-fg-muted)' },
  }
  return (
    <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={styles[variant]}>
      {label}
    </span>
  )
}

const taxVariant = (tax: string): 'location' | 'category' | 'default' => {
  if (tax === 'location') return 'location'
  if (tax === 'category' || tax === 'company-type' || tax === 'sector') return 'category'
  return 'default'
}

export default async function NgoDetailPage({ params }: PageProps) {
  const { slug } = await params
  const listing = await getListing(slug)
  if (!listing) notFound()

  const taxByKind = listing.taxonomies.reduce<Record<string, TaxonomyTerm[]>>((acc, t) => {
    (acc[t.taxonomy] ??= []).push(t)
    return acc
  }, {})

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': listing.kind === 'job' ? 'Organization' : 'NGO',
    name: decodeHtml(listing.name),
    ...(listing.description ? { description: decodeHtml(listing.description).slice(0, 300) } : {}),
    ...(listing.url ? { sameAs: listing.url } : {}),
    ...(listing.website ? { url: listing.website } : {}),
    ...(listing.logo_url ? { logo: listing.logo_url } : {}),
    ...(listing.email ? { email: listing.email } : {}),
    ...(listing.phone ? { telephone: listing.phone } : {}),
    ...(listing.location ? {
      address: { '@type': 'PostalAddress', addressCountry: 'MY', addressLocality: listing.location },
    } : {}),
    ...(listing.latitude && listing.longitude ? {
      geo: { '@type': 'GeoCoordinates', latitude: listing.latitude, longitude: listing.longitude },
    } : {}),
    areaServed: { '@type': 'Country', name: 'Malaysia' },
  }

  return (
    <div className="flex flex-col flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pt-6 pb-8">
        {/* Back */}
        <div className="mb-6">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] transition-colors hover:text-[var(--color-fg)] hover:border-[var(--color-border-strong)]"
          >
            ← Back to directory
          </a>
        </div>

        {/* Banner + Logo */}
        <div className="relative mb-6">
          <div
            className="w-full h-52 sm:h-64 overflow-hidden rounded-xl border border-[var(--color-border)]"
            style={{ background: 'var(--color-accent-soft)' }}
          >
            {listing.banner_url && (
              <Image
                src={listing.banner_url}
                alt=""
                fill
                className="object-cover"
                priority
                unoptimized
              />
            )}
          </div>
          {listing.logo_url && (
            <div className="absolute -bottom-5 left-4 w-16 h-16 bg-[var(--color-surface)] overflow-hidden rounded-xl border border-[var(--color-border)]">
              <Image
                src={listing.logo_url}
                alt={listing.name}
                fill
                className="object-contain p-1"
                unoptimized
              />
            </div>
          )}
        </div>

        {/* Name + tagline */}
        <div className="mt-8 mb-6">
          <h1
            className="font-bold text-3xl sm:text-4xl leading-tight text-[var(--color-fg)]"
            style={{ letterSpacing: '-0.025em' }}
          >
            {decodeHtml(listing.name)}
          </h1>
          {listing.tagline && (
            <p className="text-base text-[var(--color-fg-muted)] mt-1.5">{decodeHtml(listing.tagline)}</p>
          )}
          {listing.kind === 'job' && listing.job_vacancy_type && (
            <span
              className="inline-block mt-2 text-xs font-medium px-2.5 py-1 rounded-full"
              style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
            >
              {listing.job_vacancy_type}
            </span>
          )}
        </div>

        {/* Quick actions */}
        {(listing.website || listing.socials.instagram) && (
          <div className="flex flex-wrap gap-2 mb-6">
            {listing.website && (
              <a
                href={listing.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-opacity hover:opacity-85"
                style={{ background: 'var(--color-accent)', color: 'var(--color-surface)' }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3"/>
                  <path d="M1.5 7h11M7 1.5c-1.5 1.5-2.5 3.5-2.5 5.5S5.5 11 7 12.5M7 1.5c1.5 1.5 2.5 3.5 2.5 5.5S8.5 11 7 12.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
                Visit website
              </a>
            )}
            {listing.socials.instagram && (
              <a
                href={listing.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-opacity hover:opacity-85"
                style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" strokeWidth="2"/>
                  <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2"/>
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>
                </svg>
                Instagram
              </a>
            )}
          </div>
        )}

        {/* Two-column layout */}
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          {/* Left: description + job fields */}
          <div className="space-y-6">
            {listing.description && (
              <section>
                <h2 className="font-semibold text-base mb-2 text-[var(--color-fg)]">About</h2>
                <p className="text-sm leading-relaxed text-[var(--color-fg-muted)]">{decodeHtml(listing.description)}</p>
              </section>
            )}

            {listing.kind === 'job' && listing.responsibilities && (
              <section>
                <h2 className="font-semibold text-base mb-2 text-[var(--color-fg)]">Responsibilities</h2>
                <p className="text-sm leading-relaxed text-[var(--color-fg-muted)] whitespace-pre-line">{listing.responsibilities}</p>
              </section>
            )}

            {listing.kind === 'job' && listing.requirements && (
              <section>
                <h2 className="font-semibold text-base mb-2 text-[var(--color-fg)]">Requirements</h2>
                <p className="text-sm leading-relaxed text-[var(--color-fg-muted)] whitespace-pre-line">{listing.requirements}</p>
              </section>
            )}

            {listing.kind === 'job' && listing.working_arrangements && (
              <section>
                <h2 className="font-semibold text-base mb-2 text-[var(--color-fg)]">Working Arrangements</h2>
                <p className="text-sm leading-relaxed text-[var(--color-fg-muted)]">{listing.working_arrangements}</p>
              </section>
            )}

            {listing.gallery.length > 0 && (
              <section>
                <h2 className="font-semibold text-base mb-2 text-[var(--color-fg)]">Gallery</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {listing.gallery.map((img, i) => (
                    <div key={i} className="relative h-24 overflow-hidden rounded-lg border border-[var(--color-border)]">
                      <Image src={img} alt="" fill className="object-cover" unoptimized />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right: contact details */}
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--color-border)] p-4" style={{ background: 'var(--color-surface)' }}>
              <h2
                className="text-[10px] font-semibold uppercase tracking-widest mb-4 text-[var(--color-fg-muted)]"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                Contact & Details
              </h2>
              <dl className="space-y-3 text-sm">
                {listing.location && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)] mb-0.5" style={{ fontFamily: 'var(--font-mono)' }}>Location</dt>
                    <dd className="font-medium text-[var(--color-fg)]">{listing.location}</dd>
                  </div>
                )}
                {listing.address && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)] mb-0.5" style={{ fontFamily: 'var(--font-mono)' }}>Address</dt>
                    <dd className="text-xs text-[var(--color-fg-muted)]">{listing.address}</dd>
                  </div>
                )}
                {listing.latitude && listing.longitude && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)] mb-0.5" style={{ fontFamily: 'var(--font-mono)' }}>Coordinates</dt>
                    <dd className="text-xs text-[var(--color-fg-muted)]" style={{ fontFamily: 'var(--font-mono)' }}>
                      {listing.latitude.toFixed(5)}, {listing.longitude.toFixed(5)}
                    </dd>
                  </div>
                )}
                {listing.phone && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)] mb-0.5" style={{ fontFamily: 'var(--font-mono)' }}>Phone</dt>
                    <dd>
                      <a href={`tel:${listing.phone}`} className="font-medium underline underline-offset-2 text-[var(--color-fg)] hover:text-[var(--color-accent)] transition-colors">
                        {listing.phone}
                      </a>
                    </dd>
                  </div>
                )}
                {listing.email && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)] mb-0.5" style={{ fontFamily: 'var(--font-mono)' }}>Email</dt>
                    <dd>
                      <a href={`mailto:${listing.email}`} className="font-medium underline underline-offset-2 break-all text-[var(--color-fg)] hover:text-[var(--color-accent)] transition-colors">
                        {listing.email}
                      </a>
                    </dd>
                  </div>
                )}
                {listing.website && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)] mb-0.5" style={{ fontFamily: 'var(--font-mono)' }}>Website</dt>
                    <dd>
                      <a
                        href={listing.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium underline underline-offset-2 break-all text-[var(--color-fg)] hover:text-[var(--color-accent)] transition-colors"
                      >
                        {listing.website.replace(/^https?:\/\//, '')}
                      </a>
                    </dd>
                  </div>
                )}
                {listing.kind === 'job' && listing.apply_url && (
                  <div className="pt-2">
                    <a
                      href={listing.apply_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block px-4 py-2 text-sm font-semibold rounded-lg transition-opacity hover:opacity-85"
                      style={{ background: 'var(--color-accent)', color: 'var(--color-surface)' }}
                    >
                      Apply / More details →
                    </a>
                  </div>
                )}
              </dl>

              {/* Socials */}
              {Object.keys(listing.socials).length > 0 && (
                <div className="mt-4 pt-4 border-t border-[var(--color-border)]">
                  <p
                    className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-fg-muted)] mb-2.5"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    Socials
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(listing.socials).map(([name, url]) => (
                      <SocialLink key={name} name={name} url={url} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Taxonomy chips */}
        {listing.taxonomies.length > 0 && (
          <div className="mt-8 pt-5 border-t border-[var(--color-border)]">
            <div className="flex flex-wrap gap-2">
              {Object.entries(taxByKind).map(([tax, terms]) =>
                terms.map(t => (
                  <Chip
                    key={`${tax}-${t.term_slug}`}
                    label={t.term_label}
                    variant={taxVariant(tax)}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* Source attribution */}
        <div className="mt-6">
          <a
            href={listing.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm underline underline-offset-2 text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] transition-colors"
          >
            View original on wikiimpact.com →
          </a>
        </div>
      </main>
      <Footer />
    </div>
  )
}
