export function Nav() {
  return (
    <nav className="border-b-2 border-black bg-white sticky top-0 z-50">
      <div className="max-w-[1340px] mx-auto px-4 h-12 flex items-center justify-between">
        <a href="/" className="font-[800] text-sm tracking-tight hover:opacity-70 transition-opacity">
          Open NGO Directory
        </a>
        <div className="flex items-center gap-2 sm:gap-4 text-sm font-[600]">
          <a
            href="/submit"
            className="px-3 py-1 border-2 border-black rounded-full hover:bg-[#ffe066] transition-colors"
          >
            Submit NGO
          </a>
          <a
            href="#api"
            className="hidden sm:inline-flex px-3 py-1 border-2 border-black rounded-full hover:bg-[#94e8ff] transition-colors"
          >
            API
          </a>
          <a
            href="#mcp"
            className="hidden sm:inline-flex px-3 py-1 border-2 border-black rounded-full hover:bg-[#fff200] transition-colors"
          >
            MCP
          </a>
          <a
            href="https://github.com/openngo-my/openngo"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 border-2 border-black rounded-full hover:bg-[#6ff5b6] transition-colors"
          >
            GitHub
          </a>
        </div>
      </div>
    </nav>
  )
}
