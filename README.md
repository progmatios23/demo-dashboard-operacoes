# Painel de Operações

[![ci](https://github.com/progmatios23/demo-dashboard-operacoes/actions/workflows/ci.yml/badge.svg)](https://github.com/progmatios23/demo-dashboard-operacoes/actions/workflows/ci.yml)

Dashboard web para acompanhar pedidos e desempenho de entrega. Os dados são um
mock local (sem back-end), mas todas as interações funcionam: filtro, busca,
ordenação, tema e exportação.

**Demo:** https://progmatios23.github.io/demo-dashboard-operacoes/

## O que está pronto
- 4 indicadores, gráfico em canvas (no prazo x atrasadas) e tabela de pedidos
- busca por cliente/código, filtro por status e ordenação por qualquer coluna
- exportação CSV gerada no navegador
- tema escuro e layout responsivo (sidebar vira topo no celular)
- sem bibliotecas: canvas, tabela e CSV na mão

## Stack
HTML5, CSS3, JavaScript puro (Canvas 2D, Blob, Intl.NumberFormat).

## Rodar
```bash
python3 -m http.server 8080
```

## Decisões
- **Gráfico sem dependência.** 40 linhas de Canvas em vez de 300 KB de biblioteca.
- **Filtro no cliente.** O mock tem 10 pedidos; para volume maior, o mesmo filtro iria para a API com paginação.
- **Exportar é botão, não promessa.** Gera o CSV real e baixa.

MIT.
