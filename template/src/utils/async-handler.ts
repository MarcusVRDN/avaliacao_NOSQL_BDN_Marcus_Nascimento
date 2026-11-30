import { Request, Response, NextFunction, RequestHandler } from 'express';

// Encaminha rejeições de funções async ao middleware central de erros.
export const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => { Promise.resolve(fn(req, res, next)).catch(next); };
