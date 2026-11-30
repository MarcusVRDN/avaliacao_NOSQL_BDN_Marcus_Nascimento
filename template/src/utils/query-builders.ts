import { FilterQuery } from 'mongoose';
import { HttpError } from './http-error';

const MAX_TERMO = 50;

// Parâmetros aceitos na listagem. Qualquer outro é ignorado, e valores que não
// sejam string simples (ex.: ?preco[$ne]=0 vira objeto) são recusados.
const ALLOWED_PARAMS = [
  'ativo',
  'precoMin',
  'precoMax',
  'precoAcima',
  'estoqueMax',
  'termo',
  'somenteComDescricao',
  'modo',
] as const;

function readString(query: Record<string, unknown>, key: string): string | undefined {
  const value = query[key];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') throw new HttpError(400, `Parâmetro ${key} inválido.`);
  return value.trim();
}

function parseBool(value: string, key: string): boolean {
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new HttpError(400, `${key} deve ser true ou false.`);
}

function parseNumber(value: string, key: string): number {
  const n = Number(value);
  if (value === '' || !Number.isFinite(n) || n < 0) {
    throw new HttpError(400, `${key} deve ser um número não negativo.`);
  }
  return n;
}

// Escapa metacaracteres para que o termo seja tratado como texto literal.
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Monta o filtro MongoDB somente a partir de parâmetros permitidos.
 * Igualdade (ativo), comparação ($gt precoAcima / $lte estoqueMax),
 * intervalo ($gte/$lte preço), regex escapada (termo), $and/$or (modo) e $exists.
 * NUNCA usa Model.find(req.query) nem aceita operadores enviados pelo cliente.
 */
export function buildProductFilter(query: Record<string, unknown>): FilterQuery<unknown> {
  const q: Record<string, string | undefined> = {};
  for (const key of ALLOWED_PARAMS) q[key] = readString(query, key);

  const conditions: FilterQuery<unknown>[] = [];

  // Igualdade
  if (q.ativo) conditions.push({ ativo: parseBool(q.ativo, 'ativo') });

  // Intervalo / comparação de preço
  const preco: Record<string, number> = {};
  if (q.precoMin) preco.$gte = parseNumber(q.precoMin, 'precoMin');
  if (q.precoMax) preco.$lte = parseNumber(q.precoMax, 'precoMax');
  if (q.precoAcima) preco.$gt = parseNumber(q.precoAcima, 'precoAcima');
  if (preco.$gte !== undefined && preco.$lte !== undefined && preco.$gte > preco.$lte) {
    throw new HttpError(400, 'precoMin não pode ser maior que precoMax.');
  }
  if (Object.keys(preco).length) conditions.push({ preco });

  // Comparação de estoque
  if (q.estoqueMax) conditions.push({ estoque: { $lte: parseNumber(q.estoqueMax, 'estoqueMax') } });

  // Regex segura (tamanho limitado + escape), sem diferenciar maiúsculas/minúsculas
  if (q.termo) {
    if (q.termo.length > MAX_TERMO) throw new HttpError(400, `termo deve ter no máximo ${MAX_TERMO} caracteres.`);
    conditions.push({ nome: { $regex: escapeRegex(q.termo), $options: 'i' } });
  }

  // Existência
  if (q.somenteComDescricao) {
    const comDescricao = parseBool(q.somenteComDescricao, 'somenteComDescricao');
    conditions.push(
      comDescricao
        ? { descricao: { $exists: true, $nin: [null, ''] } }
        : { $or: [{ descricao: { $exists: false } }, { descricao: { $in: [null, ''] } }] },
    );
  }

  // Lógicos: $and por padrão; modo=ou combina com $or
  const modo = q.modo ?? 'e';
  if (modo !== 'e' && modo !== 'ou') throw new HttpError(400, 'modo deve ser "e" ou "ou".');

  if (conditions.length === 0) return {};
  if (conditions.length === 1) return conditions[0];
  return modo === 'ou' ? { $or: conditions } : { $and: conditions };
}
