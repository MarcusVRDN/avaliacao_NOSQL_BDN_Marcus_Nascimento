import { app } from './app';
import { connectDatabase } from './config/database';
import { env } from './config/env';

// A aplicação só começa a escutar depois de conectar ao banco.
async function start(): Promise<void> {
  try {
    await connectDatabase();
    app.listen(env.PORT, () => console.log(`API disponível na porta ${env.PORT}.`));
  } catch {
    console.error('Não foi possível iniciar: verifique a configuração e a disponibilidade do MongoDB.');
    process.exit(1);
  }
}
void start();
