'use client'
import { useState } from 'react'
import { LangProvider } from '@/lib/lang'
import { LangToggle } from '@/components/lang-toggle'

interface AppShellProps {
  sidebar: React.ReactNode
  children: React.ReactNode
}

export function AppShell({ sidebar, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <LangProvider>
      <div className="flex h-screen overflow-hidden">
        {/* Desktop sidebar */}
        <div
          className="hidden md:block shrink-0 border-r overflow-hidden transition-[width] duration-200 ease-in-out"
          style={{
            width: collapsed ? 0 : 240,
            borderColor: 'var(--color-border)',
            background: 'var(--color-sidebar)',
          }}
        >
          <div className="w-60 h-full overflow-y-auto flex flex-col">
            {sidebar}
          </div>
        </div>

        {/* Content column */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto relative">
          {/* Collapse toggle tab */}
          <button
            onClick={() => setCollapsed(c => !c)}
            className="hidden md:flex absolute top-1/2 -translate-y-1/2 left-0 z-30 items-center justify-center w-4 h-10 rounded-r border border-l-0 transition-colors hover:bg-[var(--color-accent-soft)]"
            style={{
              borderColor: 'var(--color-border)',
              background: 'var(--color-sidebar)',
              color: 'var(--color-fg-muted)',
            }}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg width="6" height="10" viewBox="0 0 6 10" fill="none">
              <path
                d={collapsed ? 'M1 1l4 4-4 4' : 'M5 1L1 5l4 4'}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Desktop lang toggle — top-right corner */}
          <div className="hidden md:flex absolute top-3 right-4 z-20">
            <LangToggle />
          </div>

          {children}
        </div>
      </div>
    </LangProvider>
  )
}
