import { createHmac } from 'node:crypto';

// Na Vercel o x-forwarded-for é sobrescrito pela plataforma. Em outro host, revise:
// sem um proxy confiável na frente, o cliente pode forjar esse cabeçalho.
export function clientIp(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
}

export function hashIp(ip: string, salt: string): string {
  return createHmac('sha256', salt).update(ip).digest('hex');
}
