# RoamMoto

> Plan the ride, know the road, own the journey.

Aluguel, compartilhamento e planejamento de rotas para motos e scooters. É uma SPA só de frontend: os dados são fictícios e tudo o que você muda fica salvo no navegador.

![Mapa do RoamMoto](docs/map.jpg)

## Rodar

```bash
npm install
npm run dev
```

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos e build de produção |
| `npm run typecheck` | Só a checagem de tipos |
| `npm run terrain` | Gera de novo o terreno, as nuvens e a malha viária |

## O que dá para fazer

- **Mapa e rotas:** arrastar, zoom, girar conforme a direção, abrir estações, traçar rotas, simular a viagem e desviar de perigos.
- **Estações:** 19 estações com vagas, motos, distância a pé e comparação lado a lado.
- **Garagem:** 38 motos com filtros por categoria, autonomia e disponibilidade, e reserva simulada.
- **Perigos:** lista por severidade e zona. Para relatar um novo, toque na estrada.
- **Viagens:** histórico com trajeto no mapa, perfil de elevação e custo. Viagens simuladas entram aqui.
- **Operação:** troque o modo no menu da conta para ver a disponibilidade por zona, revisar relatos, mover motos e carregar cenários (tempestade, hora do rush).

Interface em inglês, espanhol e português, com temas claro e escuro.

## Como o mapa funciona

Não há API de mapas. O script `scripts/generate-terrain.mjs` cria um relevo com erosão, acha o caminho de menor esforço entre os pontos da malha e pinta as versões de dia e de noite. As estradas saem em `src/mocks/network.json` com a altitude de cada ponto. Por isso as rotas, as distâncias, os desvios (Dijkstra) e os perfis de elevação vêm do mesmo terreno que aparece na tela.

## Estrutura

```text
scripts/        gerador do terreno e definição da malha viária
src/
  components/   layout, map, stations, fleet, hazards, trips, ops, ui
  contexts/     preferências, dados, navegação, interface e toasts
  hooks/        câmera do mapa, tamanho de elementos, carregamento simulado
  locales/      en, es, pt
  mocks/        estações, motos, perigos, viagens e malha viária
  types/        modelos de dados
  utils/        rotas, armazenamento, filtros
```

O acesso ao `localStorage` passa todo por `src/utils/storage.ts`. O menu da conta tem opções separadas para restaurar os dados e as preferências.

Feito com React, TypeScript, Vite e Tailwind CSS.
