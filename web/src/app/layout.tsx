import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { SidebarContent, MobileSidebarDrawer } from '@/components/sidebar'
import { AppShell } from '@/components/app-shell'
import { PHProvider } from '@/components/posthog-provider'
import { listTaxonomy } from '@/lib/data'

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})

const jetbrains = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://www.openngo.my'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Open NGO Directory — Malaysian NGO List & Volunteer Roles',
    template: '%s | Open NGO Directory Malaysia',
  },
  description:
    'The open Malaysian NGO directory. Search 190+ NGOs and 730+ volunteer roles by location, sector, and cause. Senarai NGO Malaysia — free to search, free to build on. Public REST API + MCP support.',
  keywords: [
    'Malaysian NGO',
    'Malaysia NGO list',
    'senarai NGO Malaysia',
    'NGO Malaysia directory',
    'volunteer Malaysia',
    'Malaysian nonprofits',
    'civil society Malaysia',
    'Malaysian charities',
    'social enterprise Malaysia',
    'NGO jobs Malaysia',
  ],
  authors: [{ name: 'buildforpublic.com', url: 'https://buildforpublic.com' }],
  creator: 'buildforpublic.com',
  openGraph: {
    type: 'website',
    url: BASE_URL,
    siteName: 'Open NGO Directory',
    title: 'Open NGO Directory — Malaysian NGO List & Volunteer Roles',
    description:
      'Search 190+ Malaysian NGOs and 730+ volunteer roles by location, sector, and cause. Open data, public REST API, MCP support. Free to search, free to build on.',
    locale: 'en_MY',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Open NGO Directory — Malaysian NGO List',
    description: 'Search 190+ Malaysian NGOs and 730+ volunteer roles. Open data, public REST API. Senarai NGO Malaysia.',
    creator: '@buildforpublic',
  },
  alternates: {
    canonical: BASE_URL,
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#faf4ed',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locations, causes, types] = await Promise.all([
    listTaxonomy('location'),
    listTaxonomy('category'),
    listTaxonomy('company-type'),
  ])
  const sectors: typeof locations = []

  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable} h-full`}>
      <body className="h-full" style={{ fontFamily: 'var(--font-display)' }}>
        <PHProvider>
        <AppShell
          sidebar={
            <SidebarContent locations={locations} sectors={sectors} causes={causes} types={types} />
          }
        >
          <MobileSidebarDrawer locations={locations} sectors={sectors} causes={causes} types={types} />
          {children}
        </AppShell>
        </PHProvider>
      </body>
    </html>
  )
}
