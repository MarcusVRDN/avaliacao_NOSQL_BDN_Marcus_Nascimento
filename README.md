# Avaliação Prática — Banco de Dados Não Relacional (MongoDB)

Repositório destinado aos estudantes do 3º semestre de Desenvolvimento de Software Multiplataforma.

## Template do projeto
O projeto-base da avaliação está organizado em Node.js, TypeScript, Express, Mongoose e MongoDB, com arquitetura MVC e seis pontos de implementação identificados por `TODO`.

## Preparação
1. Instale Node.js 20 ou superior e MongoDB local ou Atlas.
2. Clone este repositório.
3. Entre na pasta do projeto e copie `.env.example` para `.env`.
4. Configure `MONGODB_URI` com a conexão de um banco de testes.
5. Execute `npm install`, depois `npm run seed` e `npm run dev`.
6. Consulte `docs/ENDPOINTS-E-TESTES.md` e `docs/ROTEIRO-ADMINISTRACAO.md`.

**Atenção:** `npm run seed` apaga as coleções `products` e `categories` do banco configurado. Use somente banco de teste. Nunca versione `.env`, credenciais ou dados reais.

## Conteúdos avaliados
Modelagem documental; embedding e referencing; CRUD; filtros e operadores MongoDB; `$set` e `$inc`; paginação; Aggregation Framework; segurança; `explain("executionStats")`; backup e restauração.

## Entrega
Faça commits frequentes e envie o link do repositório conforme as orientações do docente. Não publique gabaritos ou materiais reservados ao professor.

## Projeto-base dos estudantes

Acesse a pasta [`template/`](./template/) para obter o projeto Node.js + TypeScript + Express + Mongoose, documentação, seed e arquivos com os TODOs da avaliação.

Instruções de execução: [`template/README.md`](./template/README.md).
