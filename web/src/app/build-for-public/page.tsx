import type { Metadata } from 'next'
import { Footer } from '@/components/footer'

const URL = 'https://www.openngo.my/build-for-public'

export const metadata: Metadata = {
  title: 'Build for Public — open-source tech for NGOs',
  description:
    'Build for Public is a volunteer community that builds free, open-source tech for NGOs. Open NGO Directory is part of that work: open infrastructure for Malaysian civil society.',
  alternates: { canonical: URL },
  openGraph: {
    title: 'Build for Public — open-source tech for NGOs | Open NGO Directory Malaysia',
    description:
      'Open infrastructure for Malaysian civil society: free, open-source tech for NGOs, built by volunteers.',
    url: URL,
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  url: URL,
  name: 'Build for Public',
  about: {
    '@type': 'Organization',
    '@id': 'https://www.buildforpublic.com/#organization',
    name: 'Build for Public',
    url: 'https://www.buildforpublic.com',
    logo: 'https://www.openngo.my/people/buildforpublic-logo.png',
    slogan: 'Build in public for the public.',
    description: 'A volunteer community that builds free, open-source tech for NGOs, using AI to make it a few hours of work.',
    founder: { '@id': 'https://www.mfrashad.com/#person' },
    sameAs: [
      'https://x.com/build4public',
      'https://instagram.com/build4public',
      'https://github.com/buildforpublic',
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
const pCls = 'text-[var(--color-fg-muted)] leading-relaxed mb-5'
const h2Cls = 'font-semibold text-lg mt-8 mb-3 text-[var(--color-fg)]'

const CASE_STUDIES: Record<string, string> = {
  "Pocket of Pink": "https://www.mfrashad.com/projects/pocketofpink",
  "Jom Jelas": "https://www.mfrashad.com/projects/jomjelas",
  "VOICE English Initiative": "https://www.mfrashad.com/projects/voicenglish",
  "HumAIne": "https://www.mfrashad.com/projects/humaine",
  "TitikLab": "https://www.mfrashad.com/projects/titiklab",
  "Open NGO Directory": "https://www.mfrashad.com/projects/openngo",
  "Clublist": "https://www.mfrashad.com/projects/clublist",
  "Bookshelf": "https://www.mfrashad.com/projects/bookshelf",
}

const PROJECTS: [string, string, string][] = [
  ['Pocket of Pink', 'https://www.pocketofpink.com', 'a youth-led feminist non-profit in Malaysia'],
  ['Jom Jelas', 'https://www.jomjelas.com', 'a campaign site for the GE16 youth manifesto'],
  ['VOICE English Initiative', 'https://www.voice-nglish.com', 'an English-learning nonprofit community in Indonesia'],
  ['HumAIne', 'https://www.humaine-movement.com', 'a global movement, started in Kuala Lumpur, for using AI while staying human'],
  ['TitikLab', 'https://www.titiklab.org', "preserving Bajau Tagunggu' kulintangan music, with Sulimbag Jawtee"],
  ['Open NGO Directory', 'https://www.openngo.my', 'the open directory and API of Malaysian NGOs and volunteer roles (this site)'],
  ['Clublist', 'https://www.clublist.my', 'a directory of Malaysian communities and clubs'],
  ['Bookshelf', 'https://bookshelf.buildforpublic.com', 'turns your reading library into a shareable poster'],
]

export default function BuildForPublicPage() {
  return (
    <div className="flex flex-col flex-1">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 pt-8 pb-12">
        <a
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] transition-colors hover:text-[var(--color-fg)] mb-6"
        >
          ← Back to directory
        </a>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/people/buildforpublic-logo.png" alt="Build for Public" className="h-10 w-auto mb-5" />
        <h1
          className="font-bold text-3xl sm:text-4xl leading-tight mb-2 text-[var(--color-fg)]"
          style={{ letterSpacing: '-0.025em' }}
        >
          Build for Public
        </h1>
        <p className="text-sm text-[var(--color-fg-muted)] mb-6">
          The volunteer builders behind open infrastructure for Malaysian civil society.
        </p>

        <p className={pCls}>
          Open NGO Directory exists because civil society runs better when its basic tools are open:
          a list anyone can search, an API anyone can build on, code anyone can read. That is the idea
          behind Build for Public, a volunteer community that builds open-source tech for NGOs,
          nonprofits and community groups, for free and in public.
        </p>
        <p className={pCls}>
          <a href="https://buildforpublic.com" className="inline-flex items-center px-4 py-2 text-sm font-semibold rounded-lg transition-opacity hover:opacity-85" style={{ background: 'var(--color-accent)', color: 'var(--color-surface)' }}>
            Visit buildforpublic.com →
          </a>
        </p>

        <h2 className={h2Cls}>Why this directory exists</h2>
        <p className={pCls}>
          Two groups keep missing each other. NGOs lack tech help and can&apos;t pay developers, and plenty
          of people who build software have no idea where their skills would be useful. A directory puts
          the organisations in one open place, and Build for Public gives the builders a way in.
        </p>
        <p className={pCls}>
          AI is what makes the offer small enough to say yes to. A professional can now build what an NGO
          needs in 1–3 hours of volunteered time, so one contribution fits around a day job.
        </p>
        <p className={pCls}>
          When the tool is delivered, the volunteer teaches the NGO&apos;s staff to use AI. They can then
          maintain and update the site themselves. Build for Public is non-commercial by design: the result
          is public infrastructure for the people who use it, with no business model attached.
        </p>

        <CaseStudyCard title={"Building a volunteer team that ships free websites for NGOs"} tagline={"A digital-volunteering movement where builders make free, open-source websites for NGOs in a day, then hand them over so the staff can keep them running with AI."} url={"https://www.mfrashad.com/projects/buildforpublic"} image={"https://www.mfrashad.com/case-studies/buildforpublic/thumb.webp"} />

        <h2 className={h2Cls}>How to take part</h2>
        <ul className={`${pCls} list-disc pl-5 space-y-2`}>
          <li>Volunteers form teams around real NGO problems.</li>
          <li>NGOs bring a problem and a contact person for a few short calls.</li>
          <li>A public projects board lists the open requests anyone can pick up.</li>
        </ul>

        <h2 className={h2Cls}>Projects built so far</h2>
        <ul className={`${pCls} list-disc pl-5 space-y-2`}>
          {PROJECTS.map(([name, url, desc]) => (
            <li key={url}>
              <a href={url} className={linkCls}>{name}</a> — {desc}{' · '}
              <a href={CASE_STUDIES[name]} className="text-xs underline underline-offset-2 hover:text-[var(--color-fg)]">case study</a>
            </li>
          ))}
        </ul>

        <h2 className={h2Cls}>Founder</h2>
        <p className={pCls}>
          Founded by <a href="/people/rashad" className={linkCls}>Rashad (Muhammad Fathy Rashad)</a>
          {' · '}
          <a href="https://www.mfrashad.com" className={linkCls}>mfrashad.com</a>
        </p>

        <h2 className={h2Cls}>Get involved</h2>
        <ul className={`${pCls} list-disc pl-5 space-y-2`}>
          <li><a href="https://buildforpublic.com/volunteer" className={linkCls}>Volunteer</a></li>
          <li>NGOs: <a href="https://buildforpublic.com/request" className={linkCls}>request a project</a></li>
          <li>
            Follow @build4public on <a href="https://x.com/build4public" className={linkCls}>X</a> and{' '}
            <a href="https://instagram.com/build4public" className={linkCls}>Instagram</a>
          </li>
          <li>Main site: <a href="https://buildforpublic.com" className={linkCls}>buildforpublic.com</a></li>
        </ul>
      </main>
      <Footer />
    </div>
  )
}
