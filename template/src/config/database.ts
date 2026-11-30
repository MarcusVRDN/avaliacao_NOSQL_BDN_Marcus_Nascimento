import mongoose from 'mongoose';
import { env } from './env';

// Conecta ao MongoDB. A URI nunca deve ser exibida nos logs.
export async function connectDatabase(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  console.log('Conexão com MongoDB estabelecida.');
}

// Permite verificar o estado da conexão sem expor detalhes internos.
export function databaseIsConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
