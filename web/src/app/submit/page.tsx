'use client'

import { useState } from 'react'
import { Footer } from '@/components/footer'
import type { Metadata } from 'next'

type Status = 'idle' | 'loading' | 'success' | 'error'

const LOCATIONS = [
  'Kuala Lumpur', 'Selangor', 'Penang', 'Johor', 'Sabah', 'Sarawak',
  'Perak', 'Melaka', 'Negeri Sembilan', 'Kedah', 'Kelantan', 'Terengganu',
  'Pahang', 'Perlis', 'Putrajaya', 'Labuan', 'National',
]

const ORG_TYPES = [
  'NGO', 'Charity', 'Social Enterprise', 'Foundation', 'Association',
  'Cooperative', 'Religious Organisation', 'Community Group', 'Other',
]

function Label({ htmlFor, children, required }: { htmlFor: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
      style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-fg-muted)' }}
    >
      {children}
      {required && <span className="ml-1" style={{ color: 'var(--color-accent)' }}>*</span>}
    </label>
  )
}

const inputClass =
  'w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg)] placeholder:text-[var(--color-fg-muted)] focus:outline-none focus:border-[var(--color-accent)] transition-colors'

export default function SubmitPage() {
  const [status, setStatus] = useState<Status>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [form, setForm] = useState({
    org_name: '',
    org_type: '',
    website: '',
    org_email: '',
    location: '',
    description: '',
    registration_no: '',
    submitter_name: '',
    submitter_email: '',
    notes: '',
  })

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')

    try {
      const res = await fetch('/api/v1/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const json = await res.json()
      if (!res.ok) {
        setErrorMsg(json.error?.message ?? 'Something went wrong. Please try again.')
        setStatus('error')
      } else {
        setStatus('success')
      }
    } catch {
      setErrorMsg('Network error. Please check your connection and try again.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="flex flex-col flex-1">
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 pt-16 pb-8 text-center">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-6 text-2xl"
            style={{ background: 'var(--color-accent-soft)' }}
          >
            ✓
          </div>
          <h1 className="font-bold text-3xl mb-3 text-[var(--color-fg)]" style={{ letterSpacing: '-0.025em' }}>
            Submission received
          </h1>
          <p className="text-[var(--color-fg-muted)] mb-8 leading-relaxed">
            Thanks for contributing! Our team will review <strong className="text-[var(--color-fg)]">{form.org_name}</strong> and
            get in touch if we need more details. Approved listings usually go live within a few days.
          </p>
          <a
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-opacity hover:opacity-85"
            style={{ background: 'var(--color-accent)', color: 'var(--color-surface)' }}
          >
            ← Back to directory
          </a>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1">
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 pt-8 pb-12">
        {/* Header */}
        <div className="mb-8">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] transition-colors hover:text-[var(--color-fg)] mb-6"
          >
            ← Back to directory
          </a>
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-2"
            style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-mono)' }}
          >
            Open NGO Directory
          </p>
          <h1 className="font-bold text-4xl mb-2 text-[var(--color-fg)]" style={{ letterSpacing: '-0.025em' }}>
            Submit an NGO
          </h1>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            Know an NGO that should be listed? Fill in what you know and our team will review it.
            Fields marked <span style={{ color: 'var(--color-accent)' }}>*</span> are required.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Organisation details */}
          <section
            className="rounded-xl border border-[var(--color-border)] p-5 space-y-4"
            style={{ background: 'var(--color-surface)' }}
          >
            <h2 className="font-semibold text-base text-[var(--color-fg)]">Organisation details</h2>

            <div>
              <Label htmlFor="org_name" required>Organisation name</Label>
              <input
                id="org_name"
                className={inputClass}
                placeholder="e.g. Teach For Malaysia"
                value={form.org_name}
                onChange={set('org_name')}
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="org_type">Type</Label>
                <select
                  id="org_type"
                  className={inputClass}
                  value={form.org_type}
                  onChange={set('org_type')}
                >
                  <option value="">Select type…</option>
                  {ORG_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <select
                  id="location"
                  className={inputClass}
                  value={form.location}
                  onChange={set('location')}
                >
                  <option value="">Select state…</option>
                  {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="website">Website</Label>
                <input
                  id="website"
                  type="url"
                  className={inputClass}
                  placeholder="https://example.org"
                  value={form.website}
                  onChange={set('website')}
                />
              </div>
              <div>
                <Label htmlFor="org_email">Organisation email</Label>
                <input
                  id="org_email"
                  type="email"
                  className={inputClass}
                  placeholder="info@example.org"
                  value={form.org_email}
                  onChange={set('org_email')}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="registration_no">Registration number</Label>
              <input
                id="registration_no"
                className={inputClass}
                placeholder="e.g. PPM-003-10-01012020"
                value={form.registration_no}
                onChange={set('registration_no')}
              />
            </div>

            <div>
              <Label htmlFor="description" required>Description</Label>
              <textarea
                id="description"
                className={`${inputClass} min-h-[100px] resize-y`}
                placeholder="What does this organisation do? Who does it serve?"
                value={form.description}
                onChange={set('description')}
                required
              />
            </div>
          </section>

          {/* Submitter details */}
          <section
            className="rounded-xl border border-[var(--color-border)] p-5 space-y-4"
            style={{ background: 'var(--color-surface)' }}
          >
            <h2 className="font-semibold text-base text-[var(--color-fg)]">Your details</h2>
            <p className="text-xs text-[var(--color-fg-muted)]">
              So we can follow up if we need more information. Not published.
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="submitter_name" required>Your name</Label>
                <input
                  id="submitter_name"
                  className={inputClass}
                  placeholder="Full name"
                  value={form.submitter_name}
                  onChange={set('submitter_name')}
                  required
                />
              </div>
              <div>
                <Label htmlFor="submitter_email" required>Your email</Label>
                <input
                  id="submitter_email"
                  type="email"
                  className={inputClass}
                  placeholder="you@example.com"
                  value={form.submitter_email}
                  onChange={set('submitter_email')}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Additional notes</Label>
              <textarea
                id="notes"
                className={`${inputClass} min-h-[72px] resize-y`}
                placeholder="Anything else we should know?"
                value={form.notes}
                onChange={set('notes')}
              />
            </div>
          </section>

          {status === 'error' && (
            <p className="text-sm px-3 py-2 rounded-lg border" style={{ borderColor: 'var(--color-accent)', color: 'var(--color-accent)', background: 'var(--color-accent-soft)' }}>
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full py-3 text-sm font-semibold rounded-lg transition-opacity disabled:opacity-60"
            style={{ background: 'var(--color-accent)', color: 'var(--color-surface)' }}
          >
            {status === 'loading' ? 'Submitting…' : 'Submit for review →'}
          </button>

          <p className="text-xs text-center text-[var(--color-fg-muted)]">
            By submitting, you confirm the information is accurate to the best of your knowledge.
            Submissions are reviewed before being added to the directory.
          </p>
        </form>
      </main>
      <Footer />
    </div>
  )
}
