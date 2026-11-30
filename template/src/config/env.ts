import dotenv from 'dotenv';
dotenv.config();

// Centraliza as configurações e evita espalhar acessos a process.env pelo projeto.
export const env = {
  PORT: Number(process.env.PORT ?? 3000),
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  MONGODB_URI: process.env.MONGODB_URI ?? '',
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
};

// Valida configurações essenciais antes de iniciar o servidor.
if (!Number.isInteger(env.PORT) || env.PORT < 1 || env.PORT > 65535) {
  throw new Error('PORT deve ser um número inteiro entre 1 e 65535.');
}
if (env.NODE_ENV !== 'test' && !env.MONGODB_URI) {
  throw new Error('Configure MONGODB_URI no arquivo .env.');
}
