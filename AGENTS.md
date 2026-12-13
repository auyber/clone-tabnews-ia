# clone-tabnews-ia

## Objetivo

Clone do [TabNews](https://tabnews.com.br) para o [curso.dev](https://curso.dev), construído com agentes de IA. O TabNews é um site de conteúdo e discussões sobre programação e tecnologia, com publicações, comentários e votos.

## Stack

- Next.js com App Router, em JavaScript (sem TypeScript)
- React

As versões exatas estão no `package.json`.

## Comandos

```
npm run dev      # servidor de desenvolvimento
npm run build    # build de produção
npm run start    # servir o build
npm run services:up    # subir o Postgres local (Docker)
npm run services:stop  # parar o Postgres local
npm run services:down  # remover o contêiner do Postgres local
npm run lint     # verificar o código com ESLint
npm run format   # formatar o código com Prettier
npm test         # build + testes com Vitest contra o servidor de produção
```

## Convenções

- Manter o código mínimo e seguir as convenções modernas do Next.js.
- Textos da interface em português do Brasil.

## Testes

- Toda rota (página ou API) precisa de um teste E2E em `tests/`, que faz requisições ao servidor de verdade (`next start`) e usa o banco de dados de verdade (Postgres local no Docker), sem mocks.
- Antes de `npm test`, o banco precisa estar no ar: `npm run services:up`.
