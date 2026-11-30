import { ErrorRequestHandler } from 'express';
import { HttpError } from '../utils/http-error';

// Não envia stack trace, URI, credenciais ou detalhes internos ao consumidor da API.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err instanceof HttpError ? err.statusCode : 500;
  const message = err instanceof HttpError ? err.message : 'Erro interno do servidor.';
  if (status === 500) console.error('Falha interna ao processar requisição.');
  res.status(status).json({ erro: message });
};
