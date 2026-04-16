# API de Catálogo de Produtos

API REST para gerenciamento de produtos (CRUD) desenvolvida com Node.js, Express e SQLite.
Inclui validação de dados, paginação/filtros e testes automatizados.

## Funcionalidades
- CRUD de produtos
- Listagem com paginação e filtros (search, faixa de preço, ativo/inativo)
- Validação de payload com Zod
- Persistência com SQLite (better-sqlite3)
- Testes automatizados (node:test)

## Tecnologias
- Node.js
- Express
- SQLite (better-sqlite3)
- Zod
- Nodemon
- Node Test Runner (node --test)

## Como rodar
```bash
npm install
npm run dev
```

## Variáveis de ambiente
Crie um arquivo `.env` na raiz:
```env
PORT=3000
JWT_SECRET=troque_essa_chave
```

## Endpoints
Base URL: `http://localhost:3000`

- `GET /health`
- `GET /products`
  - Query params: `page`, `limit`, `search`, `minPriceCents`, `maxPriceCents`, `isActive`
- `GET /products/:id`
- `POST /products`
- `PUT /products/:id`
- `PATCH /products/:id`
- `DELETE /products/:id`

### Exemplo de criação de produto
`POST /products`
```json
{
  "sku": "SKU-001",
  "name": "Notebook",
  "priceCents": 350000,
  "stock": 10
}
```

## Rodar testes
```bash
npm test
```

