import mongoose, { FilterQuery } from 'mongoose';
import { Product } from '../models/product.model';
import { HttpError } from '../utils/http-error';

// TODO 2 – ALUNO: implementar criação e consulta por ID.
export async function createProduct(data: Record<string, unknown>) {
  throw new Error('TODO 2: implementar createProduct com Product.create().');
}
export async function getProductById(id: string) {
  throw new Error('TODO 2: validar ObjectId, consultar por ID e retornar 404 se ausente.');
}

// TODO 3 – ALUNO: construir filtro somente com parâmetros permitidos.
export function buildProductFilter(query: Record<string, unknown>): FilterQuery<unknown> {
  throw new Error('TODO 3: implementar filtros MongoDB permitidos.');
}

// TODO 4 – ALUNO: implementar update com $set e $inc (quando estoqueDelta for informado).
export async function updateProduct(id: string, data: Record<string, unknown>) {
  throw new Error('TODO 4: usar findByIdAndUpdate com operadores explícitos e runValidators.');
}
export async function deleteProduct(id: string) {
  throw new Error('TODO 4: implementar exclusão ou desativação do produto.');
}

// TODO 5 – ALUNO: implementar paginação, limit máximo 50 e ordenação estável.
export async function listProducts(query: Record<string, unknown>) {
  throw new Error('TODO 5: implementar filtro + skip + limit + metadados.');
}

// TODO 6 – ALUNO: pipeline com $match, $group, $project e $sort.
export async function stockByCategory() {
  throw new Error('TODO 6: implementar aggregation pipeline.');
}
