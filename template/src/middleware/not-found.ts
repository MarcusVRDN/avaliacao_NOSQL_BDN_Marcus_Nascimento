import { Request, Response } from 'express';

// Responde rotas inexistentes com status HTTP adequado.
export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ erro: 'Rota não encontrada.' });
}
