# RoamMoto

> Plan the ride, know the road, own the journey.

Aluguel, compartilhamento e planejamento de rotas para motos e scooters. É uma SPA só de frontend: os dados são fictícios e tudo o que você muda fica salvo no navegador.

![Tela principal do RoamMoto no computador](docs/screens/web/map.webp)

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
- **Garagem:** 38 motos de dez modelos reais, com fotos e filtros por categoria, autonomia e disponibilidade, e reserva simulada.
- **Perigos:** lista por severidade e zona. Para relatar um novo, toque na estrada.
- **Viagens:** histórico com trajeto no mapa, perfil de elevação e custo. Viagens simuladas entram aqui.
- **Operação:** troque o modo no menu da conta para ver a disponibilidade por zona, revisar relatos, mover motos e carregar cenários (tempestade, hora do rush).
- **Preferências:** interface em inglês, espanhol e português, com temas claro e escuro em paleta monocromática. Só o mapa e as fotos das motos têm cor. O tema inicial segue o do sistema.

No computador, o painel da moto fica à esquerda do mapa e pode ser redimensionado. No celular, ele vira um painel recolhível acima da barra de navegação flutuante.

## Telas

A interface das capturas está em inglês, o idioma padrão. Clique em uma imagem para abrir no tamanho original.

### Web

<table>
  <tr>
    <td width="50%" align="center" valign="top"><a href="docs/screens/web/stations.webp"><img src="docs/screens/web/stations.webp" alt="Estações, com comparação lado a lado, no computador"></a><br><sub>Estações, com comparação lado a lado</sub></td>
    <td width="50%" align="center" valign="top"><a href="docs/screens/web/fleet.webp"><img src="docs/screens/web/fleet.webp" alt="Garagem da frota, no computador"></a><br><sub>Garagem da frota</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><a href="docs/screens/web/hazards.webp"><img src="docs/screens/web/hazards.webp" alt="Perigos na rota, no computador"></a><br><sub>Perigos na rota</sub></td>
    <td width="50%" align="center" valign="top"><a href="docs/screens/web/trips.webp"><img src="docs/screens/web/trips.webp" alt="Histórico de viagens, no computador"></a><br><sub>Histórico de viagens</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><a href="docs/screens/web/trip-details.webp"><img src="docs/screens/web/trip-details.webp" alt="Detalhes da viagem, no computador"></a><br><sub>Detalhes da viagem</sub></td>
    <td width="50%" align="center" valign="top"><a href="docs/screens/web/booking.webp"><img src="docs/screens/web/booking.webp" alt="Reserva de moto, no computador"></a><br><sub>Reserva de moto</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><a href="docs/screens/web/report-hazard.webp"><img src="docs/screens/web/report-hazard.webp" alt="Relato de perigo, no computador"></a><br><sub>Relato de perigo</sub></td>
    <td width="50%" align="center" valign="top"><a href="docs/screens/web/ops.webp"><img src="docs/screens/web/ops.webp" alt="Operação de frota e rotas, no computador"></a><br><sub>Operação de frota e rotas</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><a href="docs/screens/web/map-dark.webp"><img src="docs/screens/web/map-dark.webp" alt="Mapa no tema escuro, no computador"></a><br><sub>Mapa no tema escuro</sub></td>
    <td width="50%" align="center" valign="top"><a href="docs/screens/web/fleet-dark.webp"><img src="docs/screens/web/fleet-dark.webp" alt="Garagem no tema escuro, no computador"></a><br><sub>Garagem no tema escuro</sub></td>
  </tr>
</table>

### Mobile

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/map.webp"><img src="docs/screens/mobile/map.webp" alt="Mapa, no celular"></a><br><sub>Mapa</sub></td>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/station.webp"><img src="docs/screens/mobile/station.webp" alt="Estação, no celular"></a><br><sub>Estação</sub></td>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/moto.webp"><img src="docs/screens/mobile/moto.webp" alt="Painel da moto, no celular"></a><br><sub>Painel da moto</sub></td>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/stations.webp"><img src="docs/screens/mobile/stations.webp" alt="Estações, no celular"></a><br><sub>Estações</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/fleet.webp"><img src="docs/screens/mobile/fleet.webp" alt="Garagem, no celular"></a><br><sub>Garagem</sub></td>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/booking.webp"><img src="docs/screens/mobile/booking.webp" alt="Reserva, no celular"></a><br><sub>Reserva</sub></td>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/hazards.webp"><img src="docs/screens/mobile/hazards.webp" alt="Perigos, no celular"></a><br><sub>Perigos</sub></td>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/report-hazard.webp"><img src="docs/screens/mobile/report-hazard.webp" alt="Relato de perigo, no celular"></a><br><sub>Relato de perigo</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/trips.webp"><img src="docs/screens/mobile/trips.webp" alt="Viagens, no celular"></a><br><sub>Viagens</sub></td>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/trip-details.webp"><img src="docs/screens/mobile/trip-details.webp" alt="Detalhes da viagem, no celular"></a><br><sub>Detalhes da viagem</sub></td>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/ops.webp"><img src="docs/screens/mobile/ops.webp" alt="Operação, no celular"></a><br><sub>Operação</sub></td>
    <td width="25%" align="center" valign="top"><a href="docs/screens/mobile/map-dark.webp"><img src="docs/screens/mobile/map-dark.webp" alt="Mapa no tema escuro, no celular"></a><br><sub>Mapa no tema escuro</sub></td>
  </tr>
</table>

## Como o mapa funciona

Não há API de mapas. O script `scripts/generate-terrain.mjs` cria um relevo com erosão, acha o caminho de menor esforço entre os pontos da malha e pinta as versões de dia e de noite. As estradas saem em `src/mocks/network.json` com a altitude de cada ponto. Por isso as rotas, as distâncias, os desvios (Dijkstra) e os perfis de elevação vêm do mesmo terreno que aparece na tela.

## Fotos

As fotos vêm do Wikimedia Commons. O fundo foi removido e algumas tiveram retoques pequenos: placa apagada e suportes de exposição escurecidos ou cortados. As versões em `public/motos/` seguem a mesma licença da foto original. As marcas pertencem aos donos e não têm relação com este projeto. Autonomias de motos a combustão são estimativas.

| Modelo | Autor | Licença |
| --- | --- | --- |
| [Honda CG 150 Titan](https://commons.wikimedia.org/wiki/File:Moto_Honda_Flex_Titan_CG_150_Mix_Fuel_Injection_06_2009_Itu.jpg) | Mario Roberto Durán Ortiz (Mariordo) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [KTM 200 Duke](https://commons.wikimedia.org/wiki/File:Ktm_DUKE_DUKE_200.jpg) | Harikrishnank8089 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [BMW CE 02](https://commons.wikimedia.org/wiki/File:BMW_CE_02_IAA_2023_1X7A0423.jpg) | Alexander-93 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [Vespa Elettrica](https://commons.wikimedia.org/wiki/File:Vespa_elettrica_2.jpg) | Triplecaña | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [SEAT MÓ 125](https://commons.wikimedia.org/wiki/File:Seat_M%C3%B3_-_Silence_S01_a.jpg) | Herodotptlomeu | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [Honda PCX 125](https://commons.wikimedia.org/wiki/File:Honda_PCX125_2011.JPG) | Khaosaming | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [Yamaha Ténéré 700](https://commons.wikimedia.org/wiki/File:Yamaha_T%C3%A9n%C3%A9r%C3%A9_700_2025.jpg) | AVMOTO | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [Royal Enfield Himalayan 450](https://commons.wikimedia.org/wiki/File:Royal-Enfield-Himalayan-450.jpg) | Rouv1505 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [Honda Gold Wing](https://commons.wikimedia.org/wiki/File:Honda_Gold_Wing_1800,_right_view.jpg) | Cjp24 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [Suzuki V-Strom 650](https://commons.wikimedia.org/wiki/File:Suzuki_vstrom_dl650_motorcycle.jpg) | Ibanix | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) |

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
