import { listCompanies } from '@/lib/data'
import { DirectoryIsland } from '@/components/directory-island'
import { CollapsibleApiBanner, ApiPanelLink } from '@/components/api-banner'
import { Footer } from '@/components/footer'
import { Suspense } from 'react'
import { NgoCardSkeleton } from '@/components/ngo-card'
import type { Metadata } from 'next'
import { decodeHtml } from '@/lib/utils'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://www.openngo.my'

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
  creator: { '@type': 'Organization', '@id': 'https://www.buildforpublic.com/#organization', name: 'Build for Public', url: 'https://www.buildforpublic.com', sameAs: ['https://github.com/mfrashad/OpenNGO'] },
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
  const { items: allCompanies } = listCompanies({ limit: 10000 })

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
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <a
              href="https://github.com/mfrashad/OpenNGO"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-fg)] transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
              Star on GitHub
            </a>
            <span className="text-[var(--color-border-strong)]">·</span>
            <a
              href="https://buildforpublic.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] transition-colors"
            >
              A buildforpublic.com project
            </a>
          </div>
          <p className="text-sm sm:text-base text-[var(--color-fg-muted)] max-w-lg leading-relaxed">
            An open, crowdsourced directory of{' '}
            <strong className="font-semibold text-[var(--color-fg)]">190 NGOs</strong> and{' '}
            <strong className="font-semibold text-[var(--color-fg)]">730 volunteer roles</strong>.
            Data sourced from{' '}
            <a href="https://www.wikiimpact.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors">wikiimpact.com</a>.{' '}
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

        {/* Server-rendered intro + full NGO index so crawlers see the directory without JS */}
        <section className="mt-10 text-sm text-[var(--color-fg-muted)] leading-relaxed max-w-3xl">
          <h2 className="font-semibold text-[var(--color-fg)] mb-2">About this directory</h2>
          <p className="mb-3">
            Open NGO Directory (Senarai NGO Malaysia) is a free, searchable list of Malaysian NGOs,
            nonprofits and volunteer roles, filterable by location, sector and cause. The data is open:
            use the <a href="/api/openapi.json" className="underline underline-offset-2">public REST API</a>,
            the MCP server, or the <a href="https://github.com/mfrashad/OpenNGO" className="underline underline-offset-2">source code on GitHub</a>.
            Know an organisation that is missing? <a href="/submit" className="underline underline-offset-2">Submit it here</a>.
            Built by <a href="/build-for-public" className="underline underline-offset-2">Build for Public</a>.
          </p>
          <details>
            <summary className="cursor-pointer font-medium text-[var(--color-fg)]">
              Browse all {allCompanies.length} Malaysian NGOs
            </summary>
            <ul className="mt-3 columns-1 sm:columns-2 gap-6">
              {allCompanies.map(c => (
                <li key={c.slug} className="mb-1 break-inside-avoid">
                  <a href={`/ngo/${c.slug}`} className="hover:text-[var(--color-fg)] underline underline-offset-2">
                    {decodeHtml(c.name)}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </section>
      </main>

      <Footer />
    </div>
  )
}
