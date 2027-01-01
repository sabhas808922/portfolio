import { NextRequest } from 'next/server';

// ---------------------------------------------------------------------------
// In-memory IP rate limiter. Resets on restart and is per-instance; swap for a
// shared store (e.g. Redis) if this ever needs to be strict.
// ---------------------------------------------------------------------------
const ipMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 3;              // max messages per window
const WINDOW_MS  = 60 * 60 * 1000; // 1 hour

function checkRateLimit(ip: string): { allowed: boolean; retryAfterMs: number } {
  const now = Date.now();
  for (const [key, entry] of ipMap) if (now > entry.resetAt) ipMap.delete(key);

  const entry = ipMap.get(ip);
  if (!entry) {
    ipMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterMs: 0 };
  }
  if (entry.count >= RATE_LIMIT) return { allowed: false, retryAfterMs: entry.resetAt - now };

  entry.count += 1;
  return { allowed: true, retryAfterMs: 0 };
}

/** A message that failed to deliver shouldn't use up the visitor's quota */
function refundRateLimit(ip: string) {
  const entry = ipMap.get(ip);
  if (entry) entry.count -= 1;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const asText = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const invalid = (error: string) => Response.json({ error }, { status: 422 });

function isAllCaps(str: string): boolean {
  const letters = str.replace(/[^a-zA-Z]/g, '');
  return letters.length > 4 && letters === letters.toUpperCase();
}

/** Sends the message by email. Throws unless it was actually accepted for delivery. */
async function deliver(name: string, email: string, message: string) {
  const { RESEND_API_KEY, CONTACT_EMAIL, RESEND_FROM } = process.env;

  if (!RESEND_API_KEY || !CONTACT_EMAIL) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('RESEND_API_KEY and CONTACT_EMAIL must be set to receive messages');
    }
    console.log('[AbhasOS Chat] Email not configured, logging instead:', { name, email, message });
    return;
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: RESEND_FROM || 'AbhasOS <onboarding@resend.dev>',
      to: [CONTACT_EMAIL],
      ...(email && { reply_to: email }),
      subject: `New message from ${name} via AbhasOS`,
      text: `From: ${name}\nEmail: ${email || 'not provided'}\n\n${message}`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend responded with ${res.status}: ${await res.text()}`);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  if (typeof body !== 'object' || body === null) {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }
  const fields = body as Record<string, unknown>;

  // Honeypot: only bots fill the hidden field. Pretend it worked.
  if (asText(fields.honeypot)) return Response.json({ success: true });

  const name    = asText(fields.name).replace(/\s+/g, ' ');
  const email   = asText(fields.email);
  const message = asText(fields.message);

  if (name.length < 2 || name.length > 50) return invalid('Name must be between 2 and 50 characters.');
  if (email && (email.length > 254 || !EMAIL_RE.test(email))) return invalid('Please enter a valid email address.');
  if (message.length < 10 || message.length > 500) return invalid('Message must be between 10 and 500 characters.');
  if (isAllCaps(message)) return invalid("Please don't shout — write in normal case.");

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const { allowed, retryAfterMs } = checkRateLimit(ip);
  if (!allowed) {
    return Response.json(
      { error: `Too many messages. Please try again in ${Math.ceil(retryAfterMs / 60_000)} minute(s).` },
      { status: 429 }
    );
  }

  try {
    await deliver(name, email, message);
  } catch (err) {
    refundRateLimit(ip);
    console.error('[AbhasOS Chat] Delivery failed:', err);
    return Response.json({ error: "Your message couldn't be delivered. Please try again later." }, { status: 502 });
  }

  return Response.json({ success: true });
}
