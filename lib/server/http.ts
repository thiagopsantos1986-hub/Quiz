import 'server-only';

import { ServiceError } from './service.ts';

// Erros previstos vão para o usuário; os demais só para o log, com mensagem genérica.
export async function respond(work: () => Promise<unknown>): Promise<Response> {
  try {
    return Response.json(await work());
  } catch (error) {
    if (error instanceof ServiceError) return Response.json({ error: error.message }, { status: error.status });
    console.error(error);
    return Response.json({ error: 'Não foi possível completar a ação. Tente de novo.' }, { status: 500 });
  }
}
