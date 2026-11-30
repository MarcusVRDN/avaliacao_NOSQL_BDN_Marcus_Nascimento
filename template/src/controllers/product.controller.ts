import { Request, Response } from 'express';
import * as service from '../services/product.service';

export async function create(req: Request, res: Response) {
  const item = await service.createProduct(req.body);
  res.status(201).json(item);
}
export async function getById(req: Request, res: Response) {
  res.json(await service.getProductById(req.params.id));
}
export async function list(req: Request, res: Response) {
  res.json(await service.listProducts(req.query as Record<string, unknown>));
}
export async function update(req: Request, res: Response) {
  res.json(await service.updateProduct(req.params.id, req.body));
}
export async function remove(req: Request, res: Response) {
  res.json(await service.deleteProduct(req.params.id));
}
export async function report(_req: Request, res: Response) {
  res.json(await service.stockByCategory());
}
