# Modelagem mínima

## Category
- `_id`: ObjectId gerado pelo MongoDB.
- `nome`: string obrigatória e única.
- `descricao`: string opcional.
- `ativa`: boolean.
- `createdAt` / `updatedAt`: timestamps.

## Product
- `_id`: ObjectId.
- `nome`, `descricao`: strings.
- `preco`: number, não negativo.
- `estoque`: number, inteiro não negativo.
- `ativo`: boolean.
- `categoriaId`: ObjectId com referência a Category.
- `tags`: array de strings.
- `createdAt` / `updatedAt`: timestamps.

## Embedding x referencing
O template utiliza referencing entre Product e Category porque uma categoria pode ser compartilhada por muitos produtos e suas informações podem mudar independentemente. Embedding é adequado para dados pequenos, pertencentes ao documento-pai e normalmente lidos junto com ele.
