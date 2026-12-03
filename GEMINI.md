# GEMINI.md — Instruções para Agentes Gemini / Antigravity

> **Limite deste arquivo:** ≤ 40 linhas. Este arquivo é apenas o ponto de entrada padrão de IA.

## Ordem de Leitura Obrigatória

1. **[AGENTS.md](AGENTS.md)** — Leia integralmente antes de editar qualquer arquivo. Contém todas as regras do projeto, restrições zero-build, padrões de dados/i18n, limites de linhas e comandos obrigatórios de validação.
2. **[architecture.md](architecture.md)** — Consulte para entender a arquitetura, fluxo de estado, camadas do mapa, contratos JSON/GeoJSON e localização rápida no código.

## Diretrizes Rápidas de Sessão

- **Fonte única de verdade:** não duplique regras aqui nem misture regras de workflow dentro de `architecture.md`.
- **Respeite os limites de linhas** definidos em `AGENTS.md` (tanto para código quanto para documentação).
- **Validação obrigatória:** após qualquer mudança em `data/`, execute `python scripts/validate_data.py` e confirme saída `[OK]`.
- **Idioma:** código e identificadores seguem o padrão existente do módulo; documentação do repositório e respostas ao usuário em Português (`PT-BR`), mantendo dados e UI bilíngues (`pt`/`en`).
