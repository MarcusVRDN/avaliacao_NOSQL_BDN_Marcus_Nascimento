import { HttpError } from './http-error';

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
// O guia da avaliação define limite máximo de 50 itens por página.
export const MAX_LIMIT = 50;

// Ordenação estável: createdAt pode empatar, então _id desempata.
export const STABLE_SORT = { createdAt: 1, _id: 1 } as const;

function parsePositiveInt(value: unknown, field: string, fallback: number): number {
  if (value === undefined || value === '') return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw new HttpError(400, `${field} deve ser um número inteiro positivo.`);
  }
  const n = Number(value);
  if (n < 1) throw new HttpError(400, `${field} deve ser maior ou igual a 1.`);
  return n;
}

/**
 * Converte page/limit da query string, aplicando padrão (1/10), mínimo 1 e máximo 50.
 * skip = (page - 1) * limit.
 *
 * Paginação por cursor (ex.: ?after=<_id>) é preferível em coleções grandes ou
 * listas que mudam com frequência, pois skip precisa percorrer os documentos
 * pulados e pode repetir/omitir itens quando há inserções entre as páginas.
 */
export function parsePagination(page?: unknown, limit?: unknown) {
  const p = parsePositiveInt(page, 'page', DEFAULT_PAGE);
  const l = Math.min(parsePositiveInt(limit, 'limit', DEFAULT_LIMIT), MAX_LIMIT);
  return { page: p, limit: l, skip: (p - 1) * l };
}
