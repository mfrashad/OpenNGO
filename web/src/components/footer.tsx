export function Footer() {
  return (
    <footer className="mt-auto pt-8 pb-6 px-4 sm:px-6" style={{ borderTop: '1px solid var(--color-border)' }}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <span
            className="text-xs font-medium px-2.5 py-1 rounded-full"
            style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
          >
            Open source
          </span>
          <span
            className="text-xs font-medium px-2.5 py-1 rounded-full"
            style={{ background: 'rgba(212,184,150,0.35)', color: 'var(--color-fg-muted)' }}
          >
            Crowdsourced
          </span>
          <span className="text-xs text-[var(--color-fg-muted)]">
            A{' '}
            <a
              href="https://buildforpublic.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors"
            >
              buildforpublic.com
            </a>
            {' '}project
            {' · '}
            <a
              href="/build-for-public"
              className="underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors"
            >
              About Build for Public
            </a>
            {' · '}built by{' '}
            <a
              href="/people/rashad"
              className="underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors"
            >
              Rashad
            </a>
          </span>
        </div>
        <p className="text-xs text-[var(--color-fg-muted)]">
          Source data from{' '}
          <a
            href="https://www.wikiimpact.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-[var(--color-fg)] transition-colors"
          >
            wikiimpact.com
          </a>
          {' '}— attribution preserved on every record.
        </p>
      </div>
    </footer>
  )
}
