import type { Metadata } from 'next'
import { Footer } from '@/components/footer'

const URL = 'https://www.openngo.my/people/rashad'

export const metadata: Metadata = {
  title: 'Muhammad Fathy Rashad (Rashad)',
  description:
    'Muhammad Fathy Rashad (Rashad) is an AI engineer and the co-founder & CTO of Cleve. He built Open NGO Directory as a Build for Public project.',
  alternates: { canonical: URL },
  robots: { index: true, follow: true },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: URL,
  mainEntity: {
    '@type': 'Person',
    '@id': 'https://www.mfrashad.com/#person',
    name: 'Muhammad Fathy Rashad',
    alternateName: ['Rashad', 'Fathy Rashad', 'mfrashad'],
    url: 'https://www.mfrashad.com',
    image: 'https://www.mfrashad.com/opengraph.png',
    jobTitle: 'AI Engineer, Co-founder & CTO at Cleve',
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
        <h1
          className="font-bold text-3xl sm:text-4xl leading-tight mb-2 text-[var(--color-fg)]"
          style={{ letterSpacing: '-0.025em' }}
        >
          Muhammad Fathy Rashad
        </h1>
        <p className="text-sm text-[var(--color-fg-muted)] mb-6">
          Rashad · AI engineer · Co-founder &amp; CTO at Cleve
        </p>
        <p className="text-[var(--color-fg-muted)] leading-relaxed mb-5">
          Rashad built Open NGO Directory as a Build for Public project, to make Malaysian
          NGOs and volunteer roles easy to find.
        </p>
        <p className="text-[var(--color-fg-muted)] leading-relaxed mb-6">
          <a href="https://www.mfrashad.com" className={linkCls}>
            Muhammad Fathy Rashad
          </a>
          , who goes by Rashad, is an AI engineer and the co-founder &amp; CTO of Cleve
          (cleve.ai), used by over 40,000 people. He published research with MIT on
          CreativeGAN at 19, has given 30+ talks on AI and technology, judges hackathons,
          and shares his work with 40K+ followers across TikTok, Instagram, LinkedIn and X.
          He founded Build for Public (buildforpublic.com), a volunteer community that
          builds open-source tech for NGOs and the public good.
        </p>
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
      </main>
      <Footer />
    </div>
  )
}
