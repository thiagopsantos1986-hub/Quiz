import { repository } from '@/lib/server/db';
import { env } from '@/lib/server/env';
import { respond } from '@/lib/server/http';
import { clientIp, hashIp } from '@/lib/server/ip';
import { startSession } from '@/lib/server/service';

export function POST(request: Request) {
  return respond(() =>
    startSession(repository, hashIp(clientIp(request.headers), env('IP_HASH_SALT')), env('QUIZ_SESSION_SECRET')),
  );
}
