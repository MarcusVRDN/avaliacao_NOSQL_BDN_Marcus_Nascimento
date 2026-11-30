# Template reduzido — Avaliação prática MongoDB DSM

Projeto-base Node.js + TypeScript + Express + Mongoose + MongoDB, organizado em MVC. A infraestrutura, conexão, rotas e seed estão preparados; os pontos avaliativos estão marcados com TODO.

## Preparação
1. Requer Node.js 20+ e MongoDB local ou Atlas.
2. Copie `.env.example` para `.env` e configure `MONGODB_URI`.
3. Execute `npm install`.
4. Execute `npm run seed` somente em banco de teste (apaga as coleções products e categories).
5. Execute `npm run dev`.
6. Teste `GET http://localhost:3000/api/health`.

## TODOs do estudante
1. `src/models/product.model.ts`: validações e índice.
2. `src/services/product.service.ts`: criação e consulta por ID.
3. Filtros permitidos: igualdade, comparação, intervalo, regex, operadores lógicos e $exists.
4. Atualização com $set/$inc e exclusão/desativação.
5. Paginação com page/limit e ordenação estável.
6. Aggregation de estoque por categoria.

Consulte `docs/` para modelagem, endpoints, evidências e roteiro de segurança/backup. Nunca versione o arquivo .env nem use o seed em banco com dados reais.
