# AGENTS.md — Regras e Diretrizes do Projeto LIPedia

> Fonte única de verdade para agentes de IA que atuam neste repositório.
> Para entender a estrutura técnica, fluxos e localização de código, leia [architecture.md](architecture.md).

---

## 1. Separação de Documentos (Arquitetura de IA)

- **[GEMINI.md](GEMINI.md)**: ponto de entrada enxuto para agentes Gemini/Antigravity; apenas referencia este arquivo e [architecture.md](architecture.md).
- **[AGENTS.md](AGENTS.md)** *(este arquivo)*: regras do projeto, restrições técnicas, limites de linhas, padrões de código/dados e rotina de validação.
- **[architecture.md](architecture.md)**: reservado **exclusivamente** para a arquitetura do sistema (stack, mapa de arquivos, diagramas, fluxo de dados/estado e contratos). Nunca adicione regras operacionais aqui; atualize-o apenas quando houver mudança arquitetural.

---

## 2. Stack e Restrições Inegociáveis

1. **Zero-build obrigatório:** HTML5, CSS3 e JavaScript **ES Modules** nativos (`type="module"`). Não introduzir Node.js, npm, bundlers (`vite`, `webpack`) ou etapas de compilação.
2. **100% estático e sem API keys:** todos os recursos devem funcionar via servidor HTTP simples (`python -m http.server 8000`) e em hospedagem estática (GitHub Pages, Cloudflare Pages, Netlify). Não adicionar backends ou serviços pagos/com chave de API.
3. **Dependências externas mínimas:** manter apenas MapLibre GL JS v5 (CDN em `index.html`) e basemaps públicos da Esri definidos em `js/map.js`.
4. **Python stdlib pura:** scripts em `scripts/` devem usar apenas a biblioteca padrão do Python 3.

---

## 3. Regras de Dados e Curadoria (`data/`)

- **Integridade 1:1:** todo `id` em `data/provinces.json` deve existir em `data/lips.geojson` (`properties.id`) e vice-versa.
- **Publicações obrigatórias:** toda província precisa ter ao menos 1 registro vinculado via `provinceId` em `data/publications.json`, com `doi` ou `url` válido e `topics` dentro de `VALID_TOPICS`. Referências globais/conceituais sobre LIPs usam `"provinceId": "general"`.
- **Bilíngue obrigatório (`pt` e `en`):** todos os campos descritivos de `provinces.json`, `subunits` e `contribution` em `publications.json` devem conter `{ "pt": "...", "en": "..." }` não vazios.
- **Geometria válida:** apenas `Polygon` ou `MultiPolygon` com anéis fechados (primeiro ponto == último ponto) e coordenadas `[lon, lat]` válidas.
- **Destaque editorial:** preservar rigor científico e estratigráfico de `parana-etendeka` (Grupo Serra Geral) como província em destaque.

---

## 4. Regras de Código, UI e i18n

- **Sem texto hardcoded na UI:** toda string visível deve estar em `js/i18n.js` (`STRINGS`) usando atributos `data-i18n`, `data-i18n-placeholder` ou `data-i18n-title` para elementos estáticos.
- **Versionamento explícito:** a versão exibida na etiqueta do cabeçalho é definida por `APP_VERSION` em `js/i18n.js` (com fallback em `index.html`); **não alterar a versão automaticamente** — modifique-a apenas quando o usuário solicitar explicitamente.
- **Estado centralizado:** alterar estado somente via `setState(patch, reason)` em `js/state.js`; nunca mutar `state` diretamente fora do store.
- **Consistência visual e responsiva:** manter tokens em `css/tokens.css` e preservar os breakpoints de `css/layout.css` (`1320px`, `1180px`, `900px`).
- **Qualidade e modularidade:** funções pequenas e coesas, retorno antecipado, sem duplicação de lógica e preservando comentários/docstrings existentes.

---

## 5. Limites de Linhas (Calibrados ao Projeto)

O LIPedia é um projeto estático compacto (~3.800 linhas de código). Respeite os limites abaixo para manter legibilidade e contexto enxuto para IA:

| Escopo | Alvo / Limite | Regra ao ultrapassar |
| :--- | :--- | :--- |
| `GEMINI.md` | **≤ 40 linhas** | Manter apenas ponteiros; mover regras para `AGENTS.md`. |
| `AGENTS.md` | **≤ 140 linhas** | Manter objetivo; não duplicar `architecture.md`. |
| `architecture.md` | **≤ 250 linhas** | Manter foco exclusivo em arquitetura e contratos. |
| `js/*.js` | Alvo **≤ 400** / Máx. **550 linhas** | Extrair submódulo coeso (ex.: `controls.js` [501] e `drawer.js` [511] estão próximos do teto). |
| `css/tokens.css`, `css/layout.css` | **≤ 350 linhas** | Não misturar estilos de componentes em `layout.css` ou `tokens.css`. |
| `css/components.css` | **Não expandir** (atual: 1197 linhas) | Novos componentes complexos devem ir para arquivo CSS dedicado em `css/`. |
| `scripts/*.py` | **≤ 300 linhas** | Dividir em módulos auxiliares se crescer além disso. |
| `index.html` | **≤ 260 linhas** | Manter apenas shell semântico e containers de UI. |
| Funções / métodos | **≤ 60 linhas** | Quebrar em helpers privados com responsabilidade única. |

---

## 6. Checklist de Validação Obrigatória

1. **Após editar `data/`, `js/i18n.js` ou `scripts/validate_data.py`:**
   ```bash
   python scripts/validate_data.py
   ```
   Só considerar concluído quando retornar código `0` (`[OK]`).
2. **Após editar `index.html`, `css/` ou `js/`:**
   - Verificar sintaxe/importações ES Modules e testar em servidor local (`python -m http.server 8000`) nos idiomas `PT-BR` e `EN`.
3. **Após mudanças estruturais** (novos arquivos, pastas, rotas de estado ou schema):
   - Atualizar [architecture.md](architecture.md) mantendo-o dentro do limite de linhas.
