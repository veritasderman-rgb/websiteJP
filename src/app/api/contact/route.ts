import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { z } from 'zod'
import { EMAIL } from '@/lib/hub-content'

export const maxDuration = 30

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX_REQUESTS = 5
const RATE_LIMIT_MAX_KEYS = 5000
const SUBJECT_NAME_MAX_LENGTH = 80
// Limit drží paměť jedné instance serveru: platí jen v rámci ní a po restartu
// nebo studeném startu se vynuluje.
const requestLog = new Map<string, number[]>()

const typeLabels: Record<string, string> = {
  svatba: 'Svatba',
  boudoir: 'Boudoir & Akt',
  portret: 'Portrét',
  jine: 'Jiné',
}

const CONTACT_TO_EMAIL = process.env.CONTACT_TO_EMAIL || EMAIL
const CONTACT_FROM_EMAIL = process.env.CONTACT_FROM_EMAIL || 'web@josefpavlovic.cz'

const requestSchema = z.object({
  jmeno: z.string().min(2).max(120),
  email: z.string().email().max(254),
  telefon: z.string().max(40).optional(),
  typPoptavky: z.enum(['svatba', 'boudoir', 'portret', 'jine']),
  datum: z.string().max(40).optional(),
  zprava: z.string().min(10).max(5000),
  gdpr: z.literal(true),
  // Vyplněný honeypot musí projít validací, aby bot dostal tichý úspěch.
  honeypot: z.string().max(200).optional(),
})

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Jméno jde do předmětu e-mailu: bez zalomení řádků a řídicích znaků, zkrácené.
function sanitizeSubjectName(value: string) {
  const clean = value
    .replace(/[\u0000-\u001F\u007F-\u009F\u2028\u2029]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return Array.from(clean).slice(0, SUBJECT_NAME_MAX_LENGTH).join('')
}

// Na Vercelu nastavuje x-vercel-forwarded-for a x-real-ip platforma. Z obecného
// x-forwarded-for se bere poslední položka, první si může klient podvrhnout.
function getClientIp(headers: Headers) {
  return (
    headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip')?.trim() ||
    headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() ||
    'unknown'
  )
}

// Smaže klíče bez platného záznamu a drží mapu pod stropem (nejdéle nepoužité ven).
function pruneRequestLog(now: number) {
  for (const [key, timestamps] of requestLog) {
    if (timestamps.every((timestamp) => now - timestamp >= RATE_LIMIT_WINDOW_MS)) {
      requestLog.delete(key)
    }
  }

  for (const key of requestLog.keys()) {
    if (requestLog.size < RATE_LIMIT_MAX_KEYS) break
    requestLog.delete(key)
  }
}

function isRateLimited(ip: string) {
  const now = Date.now()
  const current = requestLog.get(ip) || []
  const valid = current.filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS)
  const limited = valid.length >= RATE_LIMIT_MAX_REQUESTS
  if (!limited) valid.push(now)

  // Smazání a nové vložení posune klíč na konec pořadí mapy.
  requestLog.delete(ip)
  pruneRequestLog(now)
  requestLog.set(ip, valid)
  return limited
}

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Neplatná data formuláře' }, { status: 400 })
  }

  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Neplatná data formuláře' }, { status: 400 })
  }

  if (parsed.data.honeypot) {
    return NextResponse.json({ ok: true })
  }

  if (isRateLimited(getClientIp(req.headers))) {
    return NextResponse.json({ error: 'Příliš mnoho požadavků. Zkuste to prosím později.' }, { status: 429 })
  }

  const { jmeno, email, telefon, typPoptavky, datum, zprava } = parsed.data

  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('Contact form submission without RESEND_API_KEY:', { jmeno, email, typPoptavky })
      if (process.env.NODE_ENV === 'production') {
        return NextResponse.json(
          { error: 'Formulář není nakonfigurovaný pro odesílání.' },
          { status: 503 },
        )
      }
      return NextResponse.json({ ok: true, mode: 'logged' })
    }

    const resend = new Resend(process.env.RESEND_API_KEY)
    // Resend při chybě API (neplatný klíč, neověřená doména…) nevyhazuje
    // výjimku, vrací ji v `error`. Bez téhle kontroly by formulář hlásil úspěch,
    // i když se e-mail neodeslal.
    const { error: sendError } = await resend.emails.send({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `Nová poptávka: ${typeLabels[typPoptavky] || typPoptavky} — ${sanitizeSubjectName(jmeno)}`,
      html: `
        <h2>Nová poptávka z webu</h2>
        <p><strong>Jméno:</strong> ${escapeHtml(jmeno)}</p>
        <p><strong>E-mail:</strong> ${escapeHtml(email)}</p>
        ${telefon ? `<p><strong>Telefon:</strong> ${escapeHtml(telefon)}</p>` : ''}
        <p><strong>Typ focení:</strong> ${typeLabels[typPoptavky] || typPoptavky}</p>
        ${datum ? `<p><strong>Datum:</strong> ${escapeHtml(datum)}</p>` : ''}
        <hr />
        <p><strong>Zpráva:</strong></p>
        <p>${escapeHtml(zprava).replace(/\n/g, '<br>')}</p>
      `,
    })

    if (sendError) {
      console.error('Email send error:', sendError)
      return NextResponse.json({ error: 'Chyba při odesílání' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Email send error:', err)
    return NextResponse.json({ error: 'Chyba při odesílání' }, { status: 500 })
  }
}
