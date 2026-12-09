# Arquitetura do Projeto — LIPedia

> **Documento vivo (Exclusivo de Arquitetura | Limite: ≤ 250 linhas):** Este arquivo descreve **exclusivamente** a arquitetura vigente do **LIPedia** e serve como guia técnico de navegação no repositório. Regras de desenvolvimento, padrões e limites operacionais ficam em [AGENTS.md](AGENTS.md). **Atualize este documento em todo commit ou tarefa que altere a arquitetura do projeto** — incluindo criação, remoção ou renomeação de módulos/diretórios, mudanças no schema dos arquivos de dados, alterações no fluxo de estado, novas camadas de mapa, novas dependências ou mudanças na estratégia de build/deploy.

---

## 1. Visão Geral

O **LIPedia** é uma aplicação web estática (**zero-build**), bilíngue (`PT-BR` e `EN`), centrada em um **mapa mundi interativo 2D/3D** de **Grandes Províncias Ígneas (Large Igneous Provinces — LIPs)**, com prioridade editorial e estratigráfica para a **Província Paraná–Etendeka e o Grupo Serra Geral**.

### Decisões Arquiteturais Principais

| Decisão | Escolha Atual | Motivo |
| :--- | :--- | :--- |
| **Stack Frontend** | HTML5 + CSS3 + JavaScript **ES Modules** nativo | Roda diretamente no navegador sem etapa de build ou Node.js; manutenção simples e deploy estático imediato. |
| **Motor Cartográfico** | **MapLibre GL JS v5** (carregado via CDN em `index.html`) | Renderização vetorial WebGL suave, suporte nativo a **projeção 2D (Mercator) e Globo 3D**, sem necessidade de chave de API. |
| **Mapas Base (Basemaps)** | Tiles raster públicos da **Esri ArcGIS** (`Dark Gray Canvas`, `World Ocean Base`, `World Imagery`, `Light Gray Canvas`) | Livres de chave de API e de marca d'água; o *World Ocean Base* evidencia relevo continental e batimetria de platôs oceânicos. |
| **Persistência de Dados** | Arquivos estáticos versionados em Git (`GeoJSON` + `JSON`) separados por domínio | Facilita curadoria colaborativa: adicionar trabalhos científicos em `publications.json` não exige editar geometrias em `lips.geojson`. |
| **Qualidade dos Dados** | Validador local em **Python 3 (stdlib pura)** em `scripts/validate_data.py` | Garante integridade referencial 1:1, polígonos fechados e traduções `pt`/`en` sem dependências externas. |
| **Internacionalização (i18n)** | Dicionário de interface em `js/i18n.js` + campos `{ pt, en }` nos JSONs + persistência em `localStorage` | Troca instantânea de idioma sem recarregar a página. |

---

## 2. Mapa de Arquivos e Diretórios

```text
projeto-lipedia/
├── index.html                  # Shell HTML, carregamento do MapLibre GL JS, fontes e containers de UI
├── README.md                   # Guia rápido de uso local, contribuição de dados e deploy estático
├── GEMINI.md                   # Ponto de entrada padrão de IA (referencia AGENTS.md e architecture.md)
├── AGENTS.md                   # Regras do projeto, restrições, limites de linhas e validações para agentes
├── architecture.md             # Este documento (exclusivo para arquitetura, fluxos e contratos)
├── LICENSE                     # Licença MIT do projeto
│
├── css/
│   ├── tokens.css              # Design System: fontes, cores de superfícies, paleta por Tipo de LIP e Era Geológica
│   ├── layout.css              # Grid/posicionamento full-bleed (mapa, HUD superior, sidebar, timeline, drawer e breakpoints)
│   ├── components.css          # Estilos visuais dos componentes (cards, chips, slider duplo, tooltip, abas, publicações, modal, toast)
│   ├── notice.css              # Estilos do modal de aviso inicial ("projeto em andamento")
│   ├── groups.css              # Botões e cards detalhados de subgrupos (Grupo Serra Geral / Grupo Etendeka)
│   ├── drawer-kpis.css         # Estilos da seção recolhível de KPIs (métricas principais) no drawer
│   ├── version.css             # Estilos da etiqueta de versão (.version-badge) abaixo do logotipo
│   ├── general-refs.css        # Estilos das abas do modal Sobre, Referências Gerais e atalho no catálogo
│   └── mobile.css              # Layout responsivo mobile (<= 900px / <= 440px): HUD 1 linha, popovers e bottom-sheet 3 níveis
│
├── js/
│   ├── app.js                  # Entry point: bootstrap, fetch dos dados, coordenação entre módulos, URL hash e atalhos de teclado
│   ├── state.js                # Store reativo central (pub/sub), estado da aplicação e lógica de filtragem/ordenação das províncias
│   ├── i18n.js                 # Traduções PT/EN, constantes de cores/categorias e formatadores numéricos (km², km³, m/km)
│   ├── map.js                  # Motor MapLibre GL JS: basemaps Esri, projeção 2D/3D, camadas GeoJSON, hover tooltip e fitBounds
│   ├── controls.js             # HUD superior, busca global, sidebar esquerda, legenda interativa, timeline e controles mobile
│   ├── publications-ui.js      # Helpers compartilhados de cards de publicações, filtros e citações APA/BibTeX
│   ├── general-refs.js         # Controlador do modal Sobre e da seção de Referências Gerais (LIPs globais)
│   ├── drawer.js               # Painel lateral direito: KPIs, abas (Características, Trabalhos, Comparar & Dados), APA/BibTeX e exportação
│   ├── drawer-groups.js        # Renderizador dos botões e dados individuais dos grupos da província (Serra Geral / Etendeka)
│   ├── drawer-kpis.js          # Seção recolhível de KPIs (área, idade, volume, espessura) com resumo compacto
│   └── mobile-sheet.js         # Controlador do bottom-sheet mobile: gestos verticais e níveis peek / half / full
│
├── data/
│   ├── lips.geojson            # Geometrias (Polygon / MultiPolygon) das 18 LIPs ligadas via properties.id
│   ├── provinces.json          # Metadados bilíngues, métricas geológicas, bboxes e subunidades estratigráficas das 18 LIPs
│   └── publications.json       # Catálogo de publicações por provinceId (incluindo "general" para referências globais de LIPs)
│
└── scripts/
    ├── preview.py              # Servidor local de pré-visualização (valida dados, desativa cache, abre navegador)
    ├── preview.bat             # Atalho Windows (detecta py/python/python3) para executar scripts/preview.py
    ├── preview.sh              # Atalho macOS/Linux (detecta python3/python) para executar scripts/preview.py
    └── validate_data.py        # Validador automatizado de integridade referencial, schema, coordenadas GeoJSON e traduções PT/EN
```

---

## 3. Diagrama de Arquitetura e Fluxo de Dados

```mermaid
flowchart TB
    subgraph Data["Camada de Dados Estáticos (data/)"]
        GEO["lips.geojson\n(Geometrias das LIPs)"]
        PROV["provinces.json\n(Metadados PT/EN + KPIs + Subunidades)"]
        PUB["publications.json\n(Trabalhos, DOIs e Temas)"]
    end

    subgraph Validation["Validação Local (scripts/)"]
        VAL["validate_data.py\n(Checa IDs 1:1, coordenadas e PT/EN)"]
    end

    subgraph Core["Núcleo da Aplicação (js/)"]
        APP["app.js\n(Bootstrap, URL Hash, Coordenação)"]
        STATE["state.js\n(Store Reativo Pub/Sub + Filtros)"]
        I18N["i18n.js\n(Dicionário PT/EN + Cores + Formatadores)"]
    end

    subgraph Views["Camada de Visualização e Interação"]
        MAP["map.js\n(MapLibre GL JS 2D/3D + Esri Tiles)"]
        CTRL["controls.js\n(Busca, Sidebar, Legenda, Timeline)"]
        DRAWER["drawer.js\n(KPIs, Características, Trabalhos, Comparação)"]
    end

    VAL -.-> Data
    GEO --> APP
    PROV --> APP
    PUB --> APP

    APP --> STATE
    APP --> MAP
    APP --> CTRL
    APP --> DRAWER

    STATE -->|"notifica inscritos"| MAP
    STATE -->|"notifica inscritos"| CTRL
    STATE -->|"notifica inscritos"| DRAWER

    I18N --> STATE
    I18N --> MAP
    I18N --> CTRL
    I18N --> DRAWER

    CTRL -->|"altera filtros / seleciona LIP"| STATE
    MAP -->|"clique em polígono"| APP
    DRAWER -->|"abas / filtros internos / comparação"| STATE
```

---

## 4. Como os Módulos Funcionam Internamente

### 4.1 Inicialização e Coordenação (`js/app.js`)
1. `bootstrap()` inicializa o mapa imediatamente (`initMap('map', ...)`) enquanto carrega em paralelo (`Promise.all`) os três arquivos de `data/`.
2. Registra os ouvintes de eventos dos controles (`bindControls`) e do painel lateral (`bindDrawerEvents`).
3. Inscreve uma função central no store (`subscribe`) que, a cada alteração de estado:
   - Sincroniza classes estruturais no `#app` (`explorer-collapsed`, `drawer-open`).
   - Reaplica textos estáticos de idioma (`applyStaticI18n`) quando `reason` é `'lang'` ou `'data-loaded'`.
   - Re-renderiza a sidebar (`renderExplorer`), a linha do tempo (`renderTimeline`), o painel de detalhes (`renderDrawer`) e atualiza a fonte GeoJSON do mapa (`syncMapData`).
4. Controla deep-linking na URL (`#province=<id>`) via `updateUrlHash` / `parseInitialHash`, além do atalho `Escape` para fechar o modal *Sobre* ou o drawer.

### 4.2 Gerenciamento de Estado (`js/state.js`)
- Store reativo leve baseado em `getState()`, `setState(patch, reason)` e `subscribe(fn)`.
- Mantém índices em memória construídos por `initData()`:
  - `provincesById`: `Map<id, Province>` para lookup $O(1)$ no mapa, tooltips e comparação.
  - `publicationsByProvince`: `Map<provinceId, Publication[]>` já ordenado do artigo mais recente para o mais antigo.
- A visibilidade de cada província é calculada de forma única em `isProvinceVisible(province)` (cruzando `activeTypes`, `activeEras` e `ageRange`) e consumida tanto pela lista lateral (`getFilteredProvinces`) quanto pelo mapa (`map.js`).

### 4.3 Motor Cartográfico (`js/map.js`)
- **Basemaps (`BASEMAP_CONFIGS`):** define os 4 conjuntos de tiles raster da Esri (`dark`, `relief`, `satellite`, `light`) com `AttributionControl({ compact: true })`.
- **Fonte Vetorial (`lips-source`):** `buildEnrichedGeojson()` combina as geometrias de `data/lips.geojson` com propriedades dinâmicas derivadas do estado atual (`color`, `visible`, `selected`, `featured`, `numericId`).
- **Pilha de Camadas MapLibre:**
  1. `basemap-layer` (`raster`): mapa base selecionado.
  2. `lips-glow` (`line` com `line-blur`): halo suave para província selecionada, em hover ou em destaque.
  3. `lips-fill` (`fill`): preenchimento translúcido colorido por Tipo de LIP ou Era Geológica.
  4. `lips-outline` (`line`): contorno nítido com destaque branco na província ativa.
- **Interações:**
  - `mousemove` / `mouseleave` em `lips-fill` atualizam `feature-state` (`hover`) na GPU e posicionam `#map-tooltip`.
  - `click` em `lips-fill` dispara `selectProvince(id)` em `app.js`.
  - `setBasemap()` chama `map.setStyle(...)` e reanexa as camadas e a projeção no evento `style.load`.
  - `fitProvinceBounds(province, useFocusBbox)` enquadra `focusBbox` (ex.: foco exclusivo na Bacia do Paraná / Grupo Serra Geral) ou `bbox` (província inteira), aplicando `padding` dinâmico conforme o estado da sidebar esquerda e do drawer direito.

### 4.4 Controles e Exploração (`js/controls.js`)
- **Busca Global (`renderSearchDropdown`):** pesquisa simultaneamente em `provinces` (nomes PT/EN, sigla, região, período e subunidades estratigráficas) e `publications` (título, autores, periódico, ano e contribuição). Clicar em um trabalho abre a província diretamente na aba `publications`.
- **Legenda Interativa (`renderExplorer`):** alterna entre modo `Tipo` e `Era`; os chips funcionam tanto como legenda visual quanto como filtros liga/desliga.
- **Linha do Tempo (`renderTimeline`):** sincroniza o slider duplo (`0 – 2.100 Ma`), presets de eras geológicas (`ERA_RANGES`) e marcos clicáveis (`milestones` em `i18n.js`).

### 4.5 Painel de Detalhes Científicos (`js/drawer.js`, `js/drawer-groups.js` e `js/mobile-sheet.js`)
- Renderiza cabeçalho com ações rápidas (`focus-primary-btn` para PMPE/Serra Geral, enquadramento completo e cópia do link `#province=...`), grade de 4 KPIs e 3 abas:
  1. **Características (`overview`):** visão geral, seletor de grupos (`js/drawer-groups.js`, com botões *Grupo Serra Geral* e *Grupo Etendeka* e seus respectivos dados/enquadramento), subunidades estratigráficas (`subunits`), litologias/geoquímica, geodinâmica, impactos ambientais/extinções, recursos minerais e barras de escala relativa.
  2. **Trabalhos (`publications`):** busca interna (atualiza apenas `#pub-cards-list` via `setState` com `reason='drawer-pub-search'` para preservar o foco do campo), filtro por tags temáticas, link DOI/Scholar e cópia para área de transferência em **APA** (`formatApa`) e **BibTeX** (`formatBibtex`).
  3. **Comparar & Dados (`compare`):** tabela comparativa lado a lado com qualquer outra LIP (tendo Paraná–Etendeka como comparação padrão ao visualizar outras províncias) e download client-side via `Blob` de `<id>-lipedia.json` e `<id>.geojson`.
- No mobile (`<= 900px`), `js/mobile-sheet.js` gerencia o bottom-sheet em 3 níveis (`peek` ~86px, `half` ~48dvh padrão e `full` ~calc(100dvh - 72px)) via gestos verticais ou botões, mantendo scroll unificado dentro de `.drawer-scroll-mobile`.

### 4.6 Camada de Estilos (`css/`)
Ordem de carregamento em `index.html`:
1. `css/tokens.css` — variáveis CSS (`--surface-*`, `--lip-*`, `--era-*`, `--explorer-width`, `--drawer-width`) e reset global.
2. `css/layout.css` — posicionamento fixo do HUD superior, sidebar esquerda, timeline inferior, drawer direito e media queries (`1320px`, `1180px`, `900px`).
3. `css/components.css` — aparência granular de botões, cards, badges, sliders, tooltips, abas, tabelas e modal.
4. `css/notice.css` — estilos específicos do modal de aviso inicial de projeto em andamento (`#wip-modal`).
5. `css/groups.css` — estilos dos botões e painel de dados dos grupos da província (`Grupo Serra Geral` / `Grupo Etendeka`).
6. `css/drawer-kpis.css` — estilos do botão e resumo compacto da seção recolhível de KPIs no drawer.
7. `css/version.css` — estilos da etiqueta de versão (`#app-version-badge`) abaixo do logotipo no cabeçalho.
8. `css/general-refs.css` — estilos das abas do modal *Sobre*, seção de *Referências Gerais* e atalho no catálogo.
9. `css/mobile.css` — layout responsivo mobile (`<= 900px` e `<= 440px`): HUD em linha única, popovers de busca/camadas, timeline recolhível, backdrop e bottom-sheet em 3 níveis com `100dvh` e `safe-area-inset`.

---

## 5. Contratos da Camada de Dados (`data/`)

Todos os arquivos de dados são interligados pelo slug `id` da província:

- **`data/lips.geojson` (`FeatureCollection`)**
  - Cada `Feature` possui `properties.id` único e geometria `Polygon` ou `MultiPolygon` com anéis fechados e coordenadas `[lon, lat]` válidas (`[-180, 180]`, `[-90, 90]`).
- **`data/provinces.json` (`Province[]`)**
  - Chave primária: `id` (correspondência obrigatória 1:1 com `lips.geojson`).
  - Campos estruturais: `featured` (boolean), `acronym`, `type` (`cfb` | `oceanic_plateau` | `volcanic_margin` | `silicic` | `intrusive_dike`), `era` (`cenozoic` | `mesozoic` | `paleozoic` | `proterozoic`), `ageMa` (`{ peak, min, max, durationMyr }`), `areaKm2`, `originalAreaKm2`, `volumeKm3`, `maxThicknessM`, `bbox`, `focusBbox` (opcional).
  - Campos bilíngues obrigatórios (`{ pt, en }`): `name`, `region`, `geologicalPeriod`, `summary`, `lithology`, `geodynamics`, `environmentalImpact`, `mineralResources`, além de `subunits[]` opcional (`{ name: {pt, en}, detail: {pt, en} }`) e `groups[]` opcional (`{ id, name, subtitle, bbox, metrics, region, summary, lithology, stratigraphy[], mineralResources }`).
- **`data/publications.json` (`Publication[]`)**
  - Chave primária: `id`; chave estrangeira obrigatória: `provinceId` (um `id` de `provinces.json` ou `"general"` para referências conceituais/globais sobre LIPs).
  - Campos: `title`, `authors[]`, `year`, `journal`, `doi` (ou `null` quando `url` for fornecida), `url` (opcional se `doi` existir), `topics[]` (lista controlada em `VALID_TOPICS`), `contribution: { pt, en }`.

### Validação Obrigatória
Sempre após editar qualquer arquivo em `data/`, execute:
```bash
python scripts/validate_data.py
```

---

## 6. Guia Rápido: Como se Localizar no Projeto

Use esta tabela para encontrar rapidamente onde editar cada parte do sistema:

| O que você quer fazer | Onde mexer | Observações |
| :--- | :--- | :--- |
| **Adicionar um novo trabalho científico** | `data/publications.json` | Use o `provinceId` existente (ex.: `"parana-etendeka"`). Valide com `python scripts/validate_data.py`. |
| **Adicionar ou editar uma província ígnea** | `data/provinces.json` + `data/lips.geojson` (+ trabalhos em `data/publications.json`) | Mantenha o mesmo `id` nos arquivos. Se houver novo tópico ou tipo, atualize `js/i18n.js` e `scripts/validate_data.py`. |
| **Substituir polígonos por um GeoJSON de alta resolução** | `data/lips.geojson` | Preserve `properties.id` igual aos IDs de `data/provinces.json`. |
| **Adicionar/editar unidades do Grupo Serra Geral** | `data/provinces.json` (bloco `subunits` de `"parana-etendeka"`) | Renderizado automaticamente na aba *Características* por `renderOverviewTab()` em `js/drawer.js`. |
| **Alterar cores de tipos de LIP ou eras** | `js/i18n.js` (`LIP_TYPE_COLORS`, `ERA_COLORS`) e `css/tokens.css` | `js/i18n.js` alimenta os polígonos WebGL e badges dinâmicos; `tokens.css` define tokens globais. |
| **Adicionar ou trocar um mapa base (basemap)** | `js/map.js` (`BASEMAP_CONFIGS`) + `index.html` (`#basemap-select`) + `js/i18n.js` | Prefira tiles públicos sem API key; o evento `style.load` reanexa as camadas automaticamente. |
| **Alterar posição inicial do mapa ou comportamento de zoom** | `js/map.js` (`INITIAL_VIEW` e `fitProvinceBounds`) | O `padding` em `fitProvinceBounds` compensa a largura da sidebar e do drawer. |
| **Mudar textos da interface ou adicionar um 3º idioma** | `js/i18n.js` (`STRINGS`) + botões em `index.html` | Elementos estáticos usam `data-i18n`, `data-i18n-placeholder` e `data-i18n-title`. |
| **Criar uma nova aba ou métrica no painel da província** | `js/drawer.js` (`renderDrawer`, `bindDrawerEvents`) + `js/i18n.js` | Eventos internos do drawer usam delegação em `#drawer-content`. |
| **Ajustar filtros, ordenação ou linha do tempo** | `js/state.js` (`isProvinceVisible`, `getFilteredProvinces`) e `js/controls.js` | Qualquer novo filtro no store reflete automaticamente na sidebar e no mapa via `subscribe`. |
| **Ajustar layout desktop/mobile ou sobreposições** | `css/layout.css`, `css/mobile.css`, `css/components.css` e `js/mobile-sheet.js` | Breakpoints ativos: `1320px`, `1180px`, `900px` e `440px`. |

---

## 7. Registro de Mudanças Arquiteturais

| Data | Versão | Descrição da Mudança |
| :--- | :---: | :--- |
| **2026-12-02** | `1.0` | Arquitetura inicial zero-build em ES Modules + MapLibre GL JS v5 (2D/3D), 4 mapas base Esri sem API key, dados separados (`lips.geojson`, `provinces.json`, `publications.json`) com 18 LIPs e 62 publicações (destaque para Paraná–Etendeka / Grupo Serra Geral), interface bilíngue PT/EN e validador `scripts/validate_data.py`. |
| **2026-12-03** | `1.1` | Experiência mobile dedicada via `css/mobile.css` e `js/mobile-sheet.js`: bottom-sheet em 3 níveis (`peek`/`half`/`full`) com arraste e scroll unificado, HUD em linha única com busca/camadas em popover, timeline recolhível e exclusividade entre catálogo e detalhes da LIP. |
| **2026-12-03** | `1.2` | Renomeada a província para *Província Magmática Paraná-Etendeka (PMPE)* / *Paraná-Etendeka Magmatic Province (PEMP)* e adicionada subdivisão interativa em dois botões abaixo da descrição (`Grupo Serra Geral` e `Grupo Etendeka`) via `js/drawer-groups.js` e `css/groups.css`. |
| **2026-12-04** | `1.3` | Adicionada etiqueta suave de versão (`v0.1.3-alpha`) abaixo do logotipo (`css/version.css`, `APP_VERSION` em `js/i18n.js`). |
| **2026-12-09** | `1.4` | Adicionada seção *Referências Gerais* para trabalhos globais sobre LIPs (`provinceId: "general"`), acessível pela busca global, filtros por tema e aba no modal *Sobre*, via `js/publications-ui.js`, `js/general-refs.js` e `css/general-refs.css`. |
