import { repository } from '@/lib/server/db';
import { env } from '@/lib/server/env';
import { respond } from '@/lib/server/http';
import { submitAnswer } from '@/lib/server/service';

export function POST(request: Request) {
  return respond(async () =>
    submitAnswer(repository, env('QUIZ_SESSION_SECRET'), await request.json().catch(() => null)),
  );
}
