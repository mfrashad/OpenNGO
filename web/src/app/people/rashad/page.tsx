import type { Metadata } from 'next'
import { Footer } from '@/components/footer'

const URL = 'https://www.openngo.my/people/rashad'

export const metadata: Metadata = {
  title: 'Muhammad Fathy Rashad (Rashad) — AI Engineer & Tech-for-Good Builder',
  description:
    'Rashad, full name Muhammad Fathy Rashad, is a Malaysia-based AI engineer and technical builder working on civic and tech-for-good projects.',
  alternates: { canonical: URL },
  robots: { index: true, follow: true },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: URL,
  dateModified: '2026-12-20',
  datePublished: '2026-12-20',
  publisher: { '@type': 'Organization', name: 'Open NGO Directory', url: 'https://www.openngo.my' },
  relatedLink: ['https://www.mfrashad.com/projects/openngo', 'https://www.mfrashad.com/projects'],
  mainEntity: {
    '@type': 'Person',
    '@id': 'https://www.mfrashad.com/#person',
    name: 'Muhammad Fathy Rashad',
    alternateName: ['Rashad', 'Fathy Rashad', 'mfrashad'],
    url: 'https://www.mfrashad.com',
    image: 'https://www.openngo.my/people/rashad.jpg',
    jobTitle: 'AI engineer · Tech-for-good builder · Co-founder & CTO at Cleve',
    knowsAbout: ['Artificial intelligence', 'AI safety', 'Startups', 'Public speaking', 'Open-source software', 'Tech for good'],
    worksFor: { '@type': 'Organization', name: 'Cleve', url: 'https://cleve.ai' },
    sameAs: [
      'https://www.mfrashad.com',
      'https://linkedin.com/in/mfathyrashad',
      'https://github.com/mfrashad',
      'https://instagram.com/rashadventure',
      'https://tiktok.com/@rashadventure',
      'https://x.com/rashadventure',
      'https://scholar.google.com/citations?user=XW8ymIgAAAAJ',
    ],
  },
}

function CaseStudyCard({ title, tagline, url, image }: { title: string; tagline: string; url: string; image: string }) {
  return (
    <a
      href={url}
      className="block rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] mb-6 transition-colors hover:border-[var(--color-border-strong)]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt={title} width={1200} height={750} loading="lazy" className="w-full h-auto" />
      <div className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-mono)' }}>Case study</p>
        <p className="font-semibold text-[var(--color-fg)] leading-snug mb-1">{title}</p>
        <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed mb-2">{tagline}</p>
        <p className="text-sm font-medium" style={{ color: 'var(--color-accent)' }}>Read the case study on mfrashad.com →</p>
      </div>
    </a>
  )
}

const linkCls = 'underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors'

export default function RashadPage() {
  return (
    <div className="flex flex-col flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 pt-8 pb-12">
        <a
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] transition-colors hover:text-[var(--color-fg)] mb-6"
        >
          ← Back to directory
        </a>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/people/rashad.jpg"
          alt="Muhammad Fathy Rashad"
          width={96}
          height={96}
          className="w-24 h-24 rounded-full object-cover mb-5"
        />
        <h1
          className="font-bold text-3xl sm:text-4xl leading-tight mb-2 text-[var(--color-fg)]"
          style={{ letterSpacing: '-0.025em' }}
        >
          Muhammad Fathy Rashad
        </h1>
        <p className="text-sm text-[var(--color-fg-muted)] mb-6">
          AI engineer · Tech-for-good builder · Co-founder &amp; CTO at Cleve
        </p>
        <p className="text-xs text-[var(--color-fg-muted)] opacity-70 -mt-4 mb-6">
          Profile published by Open NGO Directory · Updated December 2026
        </p>
        <p className="text-[var(--color-fg-muted)] leading-relaxed mb-5">
          Rashad built Open NGO Directory as a Build for Public project, to make Malaysian
          NGOs and volunteer roles easy to find.
        </p>
        <p className="text-[var(--color-fg-muted)] leading-relaxed mb-6">
          <a href="https://www.mfrashad.com" className={linkCls}>
            Rashad
          </a>
          , full name Muhammad Fathy Rashad, is a Malaysia-based AI engineer and technical builder
          working on civic and tech-for-good projects. He founded{' '}
          <a href="/build-for-public" className={linkCls}>Build for Public</a>, a volunteer community that
          ships open-source tech for NGOs, and is an entrepreneur in his own right as co-founder &amp; CTO of
          Cleve (<a href="https://cleve.ai" className={linkCls}>cleve.ai</a>), a <a href="https://www.antler.co/blog/antler-backs-7-startups-with-7700-000-pre-seed-funding-in-malaysia" className={linkCls}>venture-backed</a> startup that
          raised US$110K and is used by over 40,000 people. He published research with MIT on CreativeGAN at
          19, is a speaker with 30+ talks on AI and technology, judges hackathons, and makes advocacy content
          on AI safety that has reached 10M+ views and 40K+ followers (as of December 2026) across TikTok, Instagram, LinkedIn and X.
        </p>
        <div className="flex items-center gap-3 mb-6 text-sm text-[var(--color-fg-muted)]">
          <span>Founder of</span>
          <a href="https://buildforpublic.com">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/people/buildforpublic-logo.png" alt="Build for Public" className="h-7 w-auto" />
          </a>
        </div>
        <ul className="text-[var(--color-fg-muted)] leading-relaxed space-y-2">
          <li>
            Website:{' '}
            <a href="https://www.mfrashad.com" className={linkCls}>
              mfrashad.com
            </a>
          </li>
          <li>
            <a href="https://linkedin.com/in/mfathyrashad" className={linkCls}>LinkedIn</a>
            {' · '}
            <a href="https://github.com/mfrashad" className={linkCls}>GitHub</a>
            {' · '}
            <a href="https://instagram.com/rashadventure" className={linkCls}>Instagram</a>
          </li>
        </ul>
        <p className="text-[var(--color-fg-muted)] leading-relaxed mt-6 mb-3">Read more about how this site was built in this case study.</p>
        <CaseStudyCard title={"An open directory of Malaysian NGOs that AI assistants can search too"} tagline={"A free directory of 190 Malaysian NGOs and 730 volunteer roles, with a public REST API and an MCP endpoint. Data from wikiimpact.com."} url={"https://www.mfrashad.com/projects/openngo"} image={"https://www.mfrashad.com/case-studies/openngo/thumb.webp"} />
      </main>
      <Footer />
    </div>
  )
}
