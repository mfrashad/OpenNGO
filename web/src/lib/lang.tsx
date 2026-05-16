'use client'
import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

type Lang = 'en' | 'ms'

const en = {
  browse: 'Browse',
  allOrgs: 'All organisations',
  volunteerRoles: 'Volunteer roles',
  changemakers: 'Changemakers',
  filter: 'Filter',
  location: 'Location',
  orgType: 'Org type',
  cause: 'Cause',
  searchCauses: 'Search causes…',
  clearFilters: 'Clear filters ×',
  noMatches: 'No matches',
  build: 'Build',
  loading: 'Loading…',
  soon: 'soon',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  dataFrom: 'Data from',
  attribution: '· attribution preserved on every record.',
}

const ms: typeof en = {
  browse: 'Layari',
  allOrgs: 'Semua organisasi',
  volunteerRoles: 'Peluang sukarela',
  changemakers: 'Agen Perubahan',
  filter: 'Tapis',
  location: 'Lokasi',
  orgType: 'Jenis org',
  cause: 'Isu',
  searchCauses: 'Cari isu…',
  clearFilters: 'Padam penapis ×',
  noMatches: 'Tiada padanan',
  build: 'Bina',
  loading: 'Memuatkan…',
  soon: 'akan datang',
  openMenu: 'Buka menu',
  closeMenu: 'Tutup menu',
  dataFrom: 'Data dari',
  attribution: '· atribusi dipelihara dalam setiap rekod.',
}

type T = typeof en

interface LangCtx { lang: Lang; setLang: (l: Lang) => void; t: T }

const LangContext = createContext<LangCtx>({ lang: 'en', setLang: () => {}, t: en })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en')
  return (
    <LangContext.Provider value={{ lang, setLang, t: lang === 'en' ? en : ms }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
