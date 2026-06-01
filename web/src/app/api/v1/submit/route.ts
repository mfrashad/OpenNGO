import { NextRequest, NextResponse } from 'next/server'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'm.fathyrashad@gmail.com'
const RESEND_API_KEY = process.env.RESEND_API_KEY

interface SubmissionBody {
  org_name: string
  org_type?: string
  website?: string
  org_email?: string
  location?: string
  description: string
  registration_no?: string
  submitter_name: string
  submitter_email: string
  notes?: string
}

function buildEmailHtml(data: SubmissionBody): string {
  const row = (label: string, value?: string) =>
    value
      ? `<tr><td style="padding:6px 12px 6px 0;font-weight:600;white-space:nowrap;color:#555;vertical-align:top">${label}</td><td style="padding:6px 0">${value}</td></tr>`
      : ''

  return `
<div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a">
  <h2 style="margin-bottom:4px">New NGO Submission</h2>
  <p style="color:#666;margin-top:0">A new organisation has been submitted to Open NGO Directory.</p>
  <hr style="border:none;border-top:1px solid #e5e5e5;margin:20px 0"/>
  <table style="width:100%;border-collapse:collapse">
    ${row('Organisation', data.org_name)}
    ${row('Type', data.org_type)}
    ${row('Website', data.website ? `<a href="${data.website}">${data.website}</a>` : undefined)}
    ${row('Email', data.org_email)}
    ${row('Location', data.location)}
    ${row('Reg. No.', data.registration_no)}
    ${row('Description', data.description)}
    ${row('Notes', data.notes)}
  </table>
  <hr style="border:none;border-top:1px solid #e5e5e5;margin:20px 0"/>
  <h3 style="margin-bottom:4px">Submitted by</h3>
  <table style="width:100%;border-collapse:collapse">
    ${row('Name', data.submitter_name)}
    ${row('Email', `<a href="mailto:${data.submitter_email}">${data.submitter_email}</a>`)}
  </table>
  <hr style="border:none;border-top:1px solid #e5e5e5;margin:20px 0"/>
  <p style="font-size:12px;color:#999">
    Reply to this email to contact the submitter directly. To add this NGO, update
    <code>web/src/data/</code> after running the export pipeline, or add it manually.
  </p>
</div>`
}

export async function POST(req: NextRequest) {
  let body: SubmissionBody
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: { code: 'bad_request', message: 'Invalid JSON' } }, { status: 400 })
  }

  if (!body.org_name?.trim()) {
    return NextResponse.json({ error: { code: 'validation_error', message: 'org_name is required' } }, { status: 422 })
  }
  if (!body.description?.trim()) {
    return NextResponse.json({ error: { code: 'validation_error', message: 'description is required' } }, { status: 422 })
  }
  if (!body.submitter_name?.trim() || !body.submitter_email?.trim()) {
    return NextResponse.json({ error: { code: 'validation_error', message: 'submitter_name and submitter_email are required' } }, { status: 422 })
  }

  if (!RESEND_API_KEY) {
    console.error('[submit] RESEND_API_KEY not set — skipping email')
    return NextResponse.json({ data: { ok: true, note: 'Email notifications are not configured on this deployment.' } })
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Open NGO Directory <submissions@openngo.my>',
      reply_to: body.submitter_email,
      to: ADMIN_EMAIL,
      subject: `New NGO Submission: ${body.org_name}`,
      html: buildEmailHtml(body),
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    console.error('[submit] Resend error:', err)
    return NextResponse.json(
      { error: { code: 'email_error', message: 'Failed to send notification email. Please try again.' } },
      { status: 502 },
    )
  }

  return NextResponse.json({ data: { ok: true } })
}
