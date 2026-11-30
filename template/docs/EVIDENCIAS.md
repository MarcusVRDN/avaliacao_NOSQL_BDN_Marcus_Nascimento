# Evidências do estudante

Nome: Marcus Nascimento
Turma: 3º semestre – DSM
Data: 30/11/2026

Ambiente: Node.js 22, MongoDB 8 local (`mongodb://127.0.0.1:27017/avaliacao_nosql_dsm`), dados do `npm run seed` (4 categorias, 16 produtos).
Coleção de testes: [`docs/postman_collection.json`](./postman_collection.json).

## 1. API e CRUD

| Requisição | Resultado |
|---|---|
| `GET /api/health` | 200 `{ "status": "ok", "database": true }` |
| `POST /api/products` (Monitor 27, categoria Periféricos) | 201 – documento com `_id`, `createdAt`, `updatedAt`; `"  Monitor 27 "` foi normalizado para `"Monitor 27"` (trim) |
| `POST` com `preco: -5` | 400 `preco não pode ser negativo.` |
| `POST` com `estoque: 1.5` | 400 `estoque deve ser inteiro.` |
| `POST` com `categoriaId` inexistente | 400 `categoriaId não corresponde a uma categoria existente.` |
| `POST` com JSON malformado | 400 `JSON inválido ou muito grande.` |
| `GET /api/products/:id` | 200 – documento com a categoria populada (`{ _id, nome: "Periféricos" }`) |
| `GET /api/products/abc` | 400 `id inválido.` |
| `GET /api/products/64b7f0000000000000000000` | 404 `Produto não encontrado.` |
| `PATCH` `{ preco: 1399, estoqueDelta: -2, descricao: "..." }` | 200 – preço 1399, estoque 10 → 8, descrição alterada (`$set` + `$inc`) |
| `PATCH` `{ estoqueDelta: -100 }` | 409 `Estoque insuficiente` (estoque nunca fica negativo) |
| `PATCH` `{ preco: { "$gt": 0 } }` | 400 `preco deve ser numérico.` (operador não aceito) |
| `DELETE /api/products/:id` | 200 – exclusão lógica: `ativo: false`, documento preservado |

## 2. Operadores

| Recurso | Requisição | Filtro MongoDB gerado | Resultado |
|---|---|---|---|
| Igualdade | `?ativo=true` | `{ ativo: true }` | 12 produtos |
| Comparação | `?estoqueMax=10` | `{ estoque: { $lte: 10 } }` | 10 produtos |
| Comparação | `?precoAcima=1000` | `{ preco: { $gt: 1000 } }` | 5 produtos |
| Intervalo | `?precoMin=100&precoMax=500` | `{ preco: { $gte: 100, $lte: 500 } }` | 6 produtos |
| Regex | `?termo=usb` | `{ nome: { $regex: "usb", $options: "i" } }` | Headset USB, Microfone USB |
| Regex (escape) | `?termo=.*` | `{ nome: { $regex: "\\.\\*", $options: "i" } }` | 0 (tratado como texto literal) |
| Lógico `$and` | `?ativo=true&precoMin=100` | `{ $and: [{ ativo: true }, { preco: { $gte: 100 } }] }` | 9 produtos |
| Lógico `$or` | `?ativo=true&precoMin=100&modo=ou` | `{ $or: [{ ativo: true }, { preco: { $gte: 100 } }] }` | 16 produtos |
| `$exists` | `?somenteComDescricao=true` | `{ descricao: { $exists: true, $nin: [null, ""] } }` | 17 produtos (todos têm descrição) |
| Injeção | `?preco[$ne]=0` | parâmetro ignorado (não está na lista permitida) | `{}` |

## 3. Paginação e aggregation

Paginação: `page` padrão 1, `limit` padrão 10, máximo 50, `skip = (page - 1) * limit`, ordenação estável `{ createdAt: 1, _id: 1 }`. Retorno: `items, page, limit, total, totalPages`.

- `?page=1&limit=5` → `page 1, limit 5, total 17, totalPages 4`
- `?page=2&limit=5` → os 5 itens seguintes, sem repetição
- `?limit=100` → `limit 50` (teto aplicado)
- `?page=0` → 400 `page deve ser maior ou igual a 1.`

Relatório `GET /api/reports/stock-by-category` (pipeline `$match` → `$group` com `$multiply` → `$lookup` → `$unwind` → `$project` → `$sort`):

| Categoria | Produtos ativos | Unidades em estoque | Valor total em estoque (R$) |
|---|---|---|---|
| Informática | 3 | 16 | 66.500,00 |
| Armazenamento | 3 | 91 | 18.380,00 |
| Periféricos | 3 | 62 | 14.959,00 |
| Áudio | 3 | 46 | 6.947,50 |

Conferência (Informática): 4200×8 + 3100×5 + 5800×3 = 33.600 + 15.500 + 17.400 = 66.500. O Mini PC não entra porque está inativo (`$match`).

Função dos estágios: `$match` filtra só produtos ativos; `$group` agrupa por `categoriaId` e soma quantidade, unidades e preço×estoque; `$project` dá o formato final (nome da categoria, arredondamento); `$sort` ordena do maior para o menor valor.

## 4. Segurança e monitoramento

- **Credenciais:** a URI fica no `.env` (lido em `src/config/env.ts`); `.env` está no `.gitignore` e só o `.env.example` é versionado. A URI não é impressa nos logs (`src/config/database.ts`).
- **Validações:** IDs são validados como ObjectId (400); o corpo aceita só campos permitidos com tipo conferido (`pickValidated` em `src/services/product.service.ts`); estoque só muda via `estoqueDelta`; `runValidators: true` no update.
- **Filtros permitidos:** `src/utils/query-builders.ts` lê apenas `ativo, precoMin, precoMax, precoAcima, estoqueMax, termo, somenteComDescricao, modo`, converte os tipos e recusa valores que não sejam texto simples — nunca usa `find(req.query)`. O termo da regex é limitado a 50 caracteres e escapado.
- **Erros:** `src/middleware/error-handler.ts` responde apenas mensagens genéricas, sem stack trace ou URI.
- **Privilégio mínimo:** em ambiente real, usar um usuário MongoDB com papel `readWrite` apenas no banco `avaliacao_nosql_dsm`.

Explain no mongosh:

```javascript
db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } }).explain("executionStats")
```

| Cenário | Plano | executionTimeMillis | totalKeysExamined | totalDocsExamined | nReturned |
|---|---|---|---|---|---|
| Com índice `{ ativo: 1, preco: 1 }` | `FETCH ← IXSCAN (ativo_1_preco_1)` | 0 | 6 | 6 | 6 |
| Sem índice (`hint({ $natural: 1 })`) | `COLLSCAN` | 0 | 0 | 17 | 6 |

Interpretação: com o índice, o MongoDB percorre só as chaves que atendem `ativo = true` e a faixa de preço, e lê do disco apenas os 6 documentos retornados (examinados = retornados). Sem índice, ele lê a coleção inteira (17 documentos) para devolver os mesmos 6. Com poucos documentos o tempo é ~0 ms, mas em uma coleção grande a varredura completa cresce com o total de documentos, enquanto o índice cresce só com o resultado.

Índices criados no model: `{ categoriaId: 1, ativo: 1 }`, `{ ativo: 1, preco: 1 }` e `{ createdAt: 1, _id: 1 }`.

## 5. Backup e restauração

Executado somente em bancos de teste locais, com MongoDB Database Tools 100.20.1. A pasta `backup/` está no `.gitignore` e não é versionada.

- Comando de backup:

  ```bash
  mongodump --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm" --out="./backup"
  ```

  Saída: `done dumping avaliacao_nosql_dsm.products (17 documents)` e `done dumping avaliacao_nosql_dsm.categories (4 documents)`.

- Comando de restauração (em outro banco de teste):

  ```bash
  mongorestore --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm_restore" ./backup/avaliacao_nosql_dsm
  ```

  Saída: `21 document(s) restored successfully. 0 document(s) failed to restore.`

- Como confirmou a restauração: conectei no banco de destino pelo mongosh e comparei com a origem:

  ```javascript
  use avaliacao_nosql_dsm_restore
  db.getCollectionNames()          // [ 'products', 'categories' ]
  db.categories.countDocuments()   // 4  (origem: 4)
  db.products.countDocuments()     // 17 (origem: 17)
  db.products.getIndexes()         // _id_, categoriaId_1_ativo_1, ativo_1_preco_1, createdAt_1__id_1
  ```

  As contagens são iguais às do banco original e os índices também foram restaurados.
