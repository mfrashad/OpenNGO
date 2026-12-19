import type { Metadata } from 'next'
import type { ReactNode } from 'react'

const URL = 'https://www.openngo.my/submit'

export const metadata: Metadata = {
  title: 'Submit an NGO',
  description:
    'Add a Malaysian NGO, nonprofit or volunteer opportunity to the Open NGO Directory. Approved listings usually go live within a few days.',
  alternates: { canonical: URL },
  openGraph: {
    title: 'Submit an NGO | Open NGO Directory Malaysia',
    description: 'Add a Malaysian NGO, nonprofit or volunteer opportunity to the Open NGO Directory.',
    url: URL,
  },
}

export default function SubmitLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
