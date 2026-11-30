import mongoose, { FilterQuery } from 'mongoose';
import { Product } from '../models/product.model';
import { Category } from '../models/category.model';
import { HttpError } from '../utils/http-error';
import { buildProductFilter as buildFilter } from '../utils/query-builders';
import { parsePagination, STABLE_SORT } from '../utils/pagination';

type Payload = Record<string, unknown>;

// Campos que o cliente pode enviar. _id, createdAt etc. nunca são aceitos.
const CREATE_FIELDS = ['nome', 'descricao', 'preco', 'estoque', 'ativo', 'categoriaId', 'tags'] as const;
const UPDATE_FIELDS = ['nome', 'descricao', 'preco', 'ativo', 'categoriaId', 'tags'] as const;

function assertObjectId(id: unknown, field = 'id'): asserts id is string {
  if (typeof id !== 'string' || !mongoose.isValidObjectId(id) || !/^[a-f\d]{24}$/i.test(id)) {
    throw new HttpError(400, `${field} inválido.`);
  }
}

function assertBody(data: unknown): asserts data is Payload {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new HttpError(400, 'Corpo da requisição deve ser um objeto JSON.');
  }
}

// Valida tipo de cada campo aceito e descarta o restante (inclusive chaves com $).
function pickValidated(data: Payload, fields: readonly string[]): Payload {
  const out: Payload = {};
  for (const key of fields) {
    if (!(key in data)) continue;
    const v = data[key];
    switch (key) {
      case 'nome':
      case 'descricao':
        if (typeof v !== 'string') throw new HttpError(400, `${key} deve ser texto.`);
        break;
      case 'preco':
      case 'estoque':
        if (typeof v !== 'number' || !Number.isFinite(v)) throw new HttpError(400, `${key} deve ser numérico.`);
        if (v < 0) throw new HttpError(400, `${key} não pode ser negativo.`);
        if (key === 'estoque' && !Number.isInteger(v)) throw new HttpError(400, 'estoque deve ser inteiro.');
        break;
      case 'ativo':
        if (typeof v !== 'boolean') throw new HttpError(400, 'ativo deve ser booleano.');
        break;
      case 'categoriaId':
        assertObjectId(v, 'categoriaId');
        break;
      case 'tags':
        if (!Array.isArray(v) || v.some((t) => typeof t !== 'string')) {
          throw new HttpError(400, 'tags deve ser um array de textos.');
        }
        break;
    }
    out[key] = v;
  }
  return out;
}

async function assertCategoryExists(categoriaId: string) {
  const exists = await Category.exists({ _id: categoriaId });
  if (!exists) throw new HttpError(400, 'categoriaId não corresponde a uma categoria existente.');
}

// Converte erros de validação do Mongoose em 400 sem expor detalhes internos.
function translateValidation(err: unknown): never {
  if (err instanceof mongoose.Error.ValidationError) {
    throw new HttpError(400, Object.values(err.errors).map((e) => e.message).join(' '));
  }
  if (err instanceof mongoose.Error.CastError) throw new HttpError(400, `Valor inválido para ${err.path}.`);
  throw err;
}

// TODO 2 – criação e consulta por ID.
export async function createProduct(data: Payload) {
  assertBody(data);
  const doc = pickValidated(data, CREATE_FIELDS);
  for (const field of ['nome', 'preco', 'estoque', 'categoriaId']) {
    if (doc[field] === undefined) throw new HttpError(400, `${field} é obrigatório.`);
  }
  await assertCategoryExists(doc.categoriaId as string);
  try {
    return await Product.create(doc);
  } catch (err) {
    translateValidation(err);
  }
}

export async function getProductById(id: string) {
  assertObjectId(id);
  const product = await Product.findById(id).populate('categoriaId', 'nome');
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return product;
}

// TODO 3 – filtro com parâmetros permitidos (implementado em utils/query-builders).
export function buildProductFilter(query: Record<string, unknown>): FilterQuery<unknown> {
  return buildFilter(query);
}

// TODO 4 – update com $set e $inc.
export async function updateProduct(id: string, data: Payload) {
  assertObjectId(id);
  assertBody(data);

  const $set = pickValidated(data, UPDATE_FIELDS);
  let delta: number | undefined;
  if ('estoqueDelta' in data) {
    if (typeof data.estoqueDelta !== 'number' || !Number.isInteger(data.estoqueDelta)) {
      throw new HttpError(400, 'estoqueDelta deve ser um número inteiro.');
    }
    delta = data.estoqueDelta;
  }
  if ('estoque' in data) throw new HttpError(400, 'Use estoqueDelta para ajustar o estoque.');
  if (Object.keys($set).length === 0 && delta === undefined) {
    throw new HttpError(400, 'Nenhum campo válido para atualizar.');
  }
  if ($set.categoriaId) await assertCategoryExists($set.categoriaId as string);

  const update: Record<string, unknown> = {};
  if (Object.keys($set).length) update.$set = $set;
  if (delta) update.$inc = { estoque: delta };

  // Quando o estoque diminui, a condição estoque >= |delta| garante de forma
  // atômica que o resultado nunca fique negativo.
  const filter: FilterQuery<unknown> = { _id: id };
  if (delta && delta < 0) filter.estoque = { $gte: -delta };

  try {
    const updated = await Product.findOneAndUpdate(filter, update, { new: true, runValidators: true });
    if (updated) return updated;
  } catch (err) {
    translateValidation(err);
  }
  const exists = await Product.exists({ _id: id });
  if (!exists) throw new HttpError(404, 'Produto não encontrado.');
  throw new HttpError(409, 'Estoque insuficiente: o estoque não pode ficar negativo.');
}

// Exclusão lógica: preserva o documento para histórico.
export async function deleteProduct(id: string) {
  assertObjectId(id);
  const product = await Product.findByIdAndUpdate(id, { $set: { ativo: false } }, { new: true });
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return { mensagem: 'Produto desativado.', produto: product };
}

// TODO 5 – paginação com limit máximo 50 e ordenação estável.
export async function listProducts(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query.page, query.limit);
  const filter = buildFilter(query);
  const [items, total] = await Promise.all([
    Product.find(filter).sort(STABLE_SORT).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

// TODO 6 – estoque por categoria com Aggregation Framework.
export async function stockByCategory() {
  return Product.aggregate([
    // $match: considera apenas produtos ativos (usa o índice categoriaId+ativo).
    { $match: { ativo: true } },
    // $group: agrupa por categoria; $multiply calcula preço × estoque de cada produto.
    {
      $group: {
        _id: '$categoriaId',
        quantidadeProdutos: { $sum: 1 },
        unidadesEmEstoque: { $sum: '$estoque' },
        valorTotalEstoque: { $sum: { $multiply: ['$preco', '$estoque'] } },
      },
    },
    // $lookup + $unwind: traz o nome da categoria referenciada.
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'categoria' } },
    { $unwind: '$categoria' },
    // $project: define o formato final do relatório.
    {
      $project: {
        _id: 0,
        categoriaId: '$_id',
        categoria: '$categoria.nome',
        quantidadeProdutos: 1,
        unidadesEmEstoque: 1,
        valorTotalEstoque: { $round: ['$valorTotalEstoque', 2] },
      },
    },
    // $sort: categorias de maior valor em estoque primeiro.
    { $sort: { valorTotalEstoque: -1, categoria: 1 } },
  ]);
}
