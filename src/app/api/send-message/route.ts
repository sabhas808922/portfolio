import { NextRequest } from 'next/server';

// ---------------------------------------------------------------------------
// In-memory IP rate limiter  (resets on server restart — good enough for a
// portfolio site; swap for Upstash Redis for persistent limits in prod)
// ---------------------------------------------------------------------------
const ipMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 3;         // max messages per window
const WINDOW_MS  = 60 * 60 * 1000; // 1 hour

function checkRateLimit(ip: string): { allowed: boolean; retryAfterMs: number } {
  const now  = Date.now();
  const entry = ipMap.get(ip);

  if (!entry || now > entry.resetAt) {
    ipMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterMs: 0 };
  }

  if (entry.count >= RATE_LIMIT) {
    return { allowed: false, retryAfterMs: entry.resetAt - now };
  }

  entry.count += 1;
  return { allowed: true, retryAfterMs: 0 };
}

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------
function sanitize(str: string): string {
  return str.trim().replace(/<[^>]*>/g, ''); // strip HTML tags
}

function isAllCaps(str: string): boolean {
  const letters = str.replace(/[^a-zA-Z]/g, '');
  return letters.length > 4 && letters === letters.toUpperCase();
}

// ---------------------------------------------------------------------------
// POST /api/send-message
// ---------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  // 1. Get IP from request headers
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';

  // 2. Parse body
  let body: { name?: string; message?: string; honeypot?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const { name = '', message = '', honeypot = '' } = body;

  // 3. Honeypot — bots fill hidden fields; humans leave them empty
  if (honeypot.trim() !== '') {
    // Silently accept (so bots think it worked) but don't process
    return Response.json({ success: true });
  }

  // 4. Input validation
  const cleanName    = sanitize(name);
  const cleanMessage = sanitize(message);

  if (cleanName.length < 2 || cleanName.length > 50) {
    return Response.json(
      { error: 'Name must be between 2 and 50 characters.' },
      { status: 422 }
    );
  }

  if (cleanMessage.length < 10 || cleanMessage.length > 500) {
    return Response.json(
      { error: 'Message must be between 10 and 500 characters.' },
      { status: 422 }
    );
  }

  if (isAllCaps(cleanMessage)) {
    return Response.json(
      { error: 'Please don\'t shout — write in normal case.' },
      { status: 422 }
    );
  }

  // 5. IP rate limit check
  const { allowed, retryAfterMs } = checkRateLimit(ip);
  if (!allowed) {
    const minutes = Math.ceil(retryAfterMs / 60_000);
    return Response.json(
      { error: `Too many messages. Please try again in ${minutes} minute(s).` },
      { status: 429 }
    );
  }

  // 6. Deliver the message
  //    In development: log to console
  //    In production: swap this block with your email provider (Resend, etc.)
  const payload = {
    from: cleanName,
    message: cleanMessage,
    timestamp: new Date().toISOString(),
    ip,
  };

  if (process.env.NODE_ENV === 'production' && process.env.RESEND_API_KEY) {
    // -----------------------------------------------------------------------
    // Resend integration (uncomment when you add RESEND_API_KEY to .env)
    // -----------------------------------------------------------------------
    // const { Resend } = await import('resend');
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // await resend.emails.send({
    //   from: 'AbhasOS Chat <noreply@yourdomain.com>',
    //   to:   process.env.CONTACT_EMAIL ?? 'abhas@example.com',
    //   subject: `New message from ${cleanName} via AbhasOS`,
    //   text: `From: ${cleanName}\n\n${cleanMessage}`,
    // });
  } else {
    console.log('[AbhasOS Chat] New message received:', payload);
  }

  return Response.json({ success: true });
}
