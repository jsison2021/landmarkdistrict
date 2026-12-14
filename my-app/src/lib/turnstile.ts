import 'server-only';

// Cloudflare Turnstile is optional. It turns on when TURNSTILE_SECRET_KEY (server) and
// NEXT_PUBLIC_TURNSTILE_SITE_KEY (browser) are both set; with neither set the forms work as before.
export type TurnstileResult = 'off' | 'passed' | 'failed';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function checkTurnstile(token: string | undefined, ip: string | undefined): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return 'off';
  if (!token) return 'failed';

  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const res = await fetch(VERIFY_URL, { method: 'POST', body, signal: AbortSignal.timeout(5000) });
    const data = (await res.json()) as { success?: boolean };
    return data.success ? 'passed' : 'failed';
  } catch (err) {
    console.error('Turnstile check could not run', err);
    return 'failed';
  }
}
