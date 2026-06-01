import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Open NGO Directory — Malaysian NGO List & Volunteer Roles'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#faf4ed',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '72px 80px',
          position: 'relative',
        }}
      >
        {/* Top accent bar */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 8, background: '#c96442', display: 'flex' }} />

        {/* Triangle watermark — top right */}
        <div style={{ position: 'absolute', top: 40, right: 72, display: 'flex', opacity: 0.07 }}>
          <svg width="260" height="260" viewBox="0 0 48 48" fill="none">
            <polygon points="24,3 2,45 46,45" stroke="#c96442" strokeWidth="1.5" strokeLinejoin="round" fill="#c96442"/>
            <polygon points="24,13 9,45 39,45" stroke="#c96442" strokeWidth="1" strokeLinejoin="round" fill="#faf4ed"/>
            <polygon points="24,23 16,45 32,45" stroke="#c96442" strokeWidth="0.75" strokeLinejoin="round" fill="#c96442"/>
          </svg>
        </div>

        {/* Eyebrow label */}
        <div style={{ display: 'flex', marginBottom: 18 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#c96442', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            Malaysian NGO Directory
          </span>
        </div>

        {/* Headline */}
        <div style={{ fontSize: 88, fontWeight: 800, color: '#1f1a17', lineHeight: 1, letterSpacing: '-0.03em', marginBottom: 36, display: 'flex', flexWrap: 'wrap' }}>
          Find a Malaysian NGO.
        </div>

        {/* Stat chips */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 52 }}>
          <div style={{ background: '#edd5c5', padding: '10px 24px', borderRadius: 100, fontSize: 22, fontWeight: 600, color: '#1f1a17', display: 'flex' }}>
            190+ NGOs
          </div>
          <div style={{ background: '#edd5c5', padding: '10px 24px', borderRadius: 100, fontSize: 22, fontWeight: 600, color: '#1f1a17', display: 'flex' }}>
            730+ volunteer roles
          </div>
          <div style={{ background: '#edd5c5', padding: '10px 24px', borderRadius: 100, fontSize: 22, fontWeight: 600, color: '#1f1a17', display: 'flex' }}>
            Free public API
          </div>
        </div>

        {/* Footer row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 28, fontWeight: 700, color: '#6b5e54' }}>openngo.my</span>
          <span style={{ fontSize: 19, fontWeight: 600, color: '#c96442' }}>A buildforpublic.com project</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
