# Roteiro orientado: segurança, monitoramento, backup e restauração

## Segurança
- Verificar que .env está no .gitignore.
- Confirmar que a URI não aparece no código nem nos logs.
- Mostrar que a API aceita apenas campos e filtros previstos.
- Explicar usuário MongoDB com privilégio mínimo.
- Não usar credenciais reais no repositório ou em capturas.

## Monitoramento com explain
No mongosh:
```javascript
db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } })
  .explain("executionStats")
```
Registre executionTimeMillis, totalDocsExamined, totalKeysExamined e o estágio/plano observado.

## Backup
```bash
mongodump --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm" --out="./backup"
```

## Restauração em outro banco de teste
```bash
mongorestore --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm_restore" ./backup/avaliacao_nosql_dsm
```
Nunca restaure sobre banco de produção durante a avaliação. Registre os comandos, o banco de destino e a confirmação da restauração.
