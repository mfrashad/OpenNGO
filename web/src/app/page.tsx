import { listCompanies } from '@/lib/data'
import { DirectoryIsland } from '@/components/directory-island'
import { CollapsibleApiBanner, ApiPanelLink } from '@/components/api-banner'
import { Footer } from '@/components/footer'
import { Suspense } from 'react'
import { NgoCardSkeleton } from '@/components/ngo-card'
import type { Metadata } from 'next'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://openngo.buildforpublic.com'

export const metadata: Metadata = {
  title: 'Malaysian NGO Directory — Find NGOs & Volunteer Roles in Malaysia',
  description:
    'Senarai NGO Malaysia. Search and filter 190+ Malaysian NGOs and 730+ volunteer roles by location, sector, and cause area. Open data with a free public REST API.',
  alternates: { canonical: BASE_URL },
  openGraph: {
    url: BASE_URL,
    title: 'Malaysian NGO Directory — Find NGOs & Volunteer Roles in Malaysia',
    description:
      'Senarai NGO Malaysia. Open directory of 190+ Malaysian nonprofits, civil society organisations, and volunteer opportunities. Free to search, free to build on.',
  },
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Open NGO Directory',
  url: BASE_URL,
  description:
    'Open directory of Malaysian NGOs and volunteer opportunities. Free public REST API.',
  inLanguage: 'en-MY',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${BASE_URL}/?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
}

const datasetJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Dataset',
  name: 'Malaysian NGO Directory',
  description:
    'Open dataset of 190+ Malaysian NGOs and 730+ volunteer roles, including contact details, sector, location, and taxonomy data.',
  url: BASE_URL,
  creator: { '@type': 'Organization', name: 'buildforpublic.com', url: 'https://buildforpublic.com' },
  license: 'https://creativecommons.org/licenses/by-nc/4.0/',
  keywords: [
    'Malaysian NGO',
    'Malaysia NGO list',
    'senarai NGO Malaysia',
    'Malaysian nonprofits',
    'volunteer Malaysia',
    'civil society Malaysia',
    'NGO Malaysia directory',
  ],
  spatialCoverage: { '@type': 'Place', name: 'Malaysia' },
}

export default async function Home() {
  const { items: initialData } = listCompanies({ limit: 24 })

  return (
    <div className="flex flex-col flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 pt-8 pb-6">
        {/* Hero */}
        <div className="mb-8 relative">
          {/* Watermark glyph */}
          <div className="absolute right-0 top-0 pointer-events-none select-none opacity-[0.07]" aria-hidden>
            <svg width="200" height="200" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <polygon points="24,3 2,45 46,45" stroke="#c96442" strokeWidth="1.5" strokeLinejoin="round"/>
              <polygon points="24,13 9,45 39,45" stroke="#c96442" strokeWidth="1" strokeLinejoin="round"/>
              <polygon points="24,23 16,45 32,45" stroke="#c96442" strokeWidth="0.75" strokeLinejoin="round"/>
              <polygon points="24,33 21,45 27,45" stroke="#c96442" strokeWidth="0.5" strokeLinejoin="round"/>
            </svg>
          </div>

          <p
            className="text-xs font-semibold uppercase tracking-widest mb-3"
            style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-mono)' }}
          >
            Malaysian NGO Directory
          </p>
          <h1
            className="font-bold text-4xl sm:text-5xl leading-tight mb-3 text-[var(--color-fg)]"
            style={{ letterSpacing: '-0.025em' }}
          >
            Find a Malaysian NGO.
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-fg-muted)] max-w-lg leading-relaxed">
            An open, crowdsourced directory of{' '}
            <strong className="font-semibold text-[var(--color-fg)]">190 NGOs</strong> and{' '}
            <strong className="font-semibold text-[var(--color-fg)]">730 volunteer roles</strong>.
            Free to search, free to build on.{' '}
            <ApiPanelLink className="underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors" style={{ color: 'var(--color-accent)' }}>
              API + MCP →
            </ApiPanelLink>
          </p>
        </div>

        <CollapsibleApiBanner />

        <Suspense fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {Array.from({ length: 6 }).map((_, i) => <NgoCardSkeleton key={i} />)}
          </div>
        }>
          <DirectoryIsland initialData={initialData} />
        </Suspense>
      </main>

      <Footer />
    </div>
  )
}
