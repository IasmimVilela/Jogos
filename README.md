# Jogaí

Uma coleção de jogos clássicos para jogar no navegador, criada com Angular 22.3.0. O catálogo já inclui o jogo da velha jogável; xadrez e damas estão listados como próximos jogos.

## Requisitos

- Node.js 20.19+ (ou 22.12+)
- npm

## Desenvolvimento

Instale as dependências e inicie o servidor local:

```bash
npm install
npm start
```

Abra `http://localhost:4200/`. O servidor recarrega a aplicação quando os arquivos são alterados.

## Estrutura

- `src/app/features/home/`: catálogo e cartões dos jogos.
- `src/app/features/tic-tac-toe/`: tela e lógica do jogo da velha.
- `src/app/app.routes.ts`: rotas carregadas sob demanda.

Para adicionar outro jogo, crie uma feature em `src/app/features/` e registre sua rota em `app.routes.ts`.

## Build e testes

```bash
npm run build
npm test -- --watch=false
```
