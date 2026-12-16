// Token de sessão assinado (HMAC-SHA256): `payload.assinatura`, ambos em base64url.

import { createHmac, timingSafeEqual } from 'node:crypto';
import { TOKEN_TTL_MS } from '../config.ts';

const sign = (payload: string, secret: string) => createHmac('sha256', secret).update(payload).digest('base64url');

export function createToken(sessionId: string, secret: string, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ sid: sessionId, exp: now + TOKEN_TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

/** Devolve o id da sessão, ou null se o token for inválido ou estiver vencido. */
export function verifyToken(token: string, secret: string, now = Date.now()): string | null {
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return null;
  const expected = Buffer.from(sign(payload, secret));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  try {
    const { sid, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof sid === 'string' && typeof exp === 'number' && exp > now ? sid : null;
  } catch {
    return null;
  }
}
