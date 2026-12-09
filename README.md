# LIPedia — Atlas Interativo de Grandes Províncias Ígneas

Aplicação web cartográfica bilíngue (**Português / Inglês**) e 100% estática para explorar a distribuição global de **Grandes Províncias Ígneas (Large Igneous Provinces — LIPs)**, com destaque especial inicial para a **Província Paraná–Etendeka e o Grupo Serra Geral**.

## Funcionalidades Principais

- **Mapa Mundi Interativo (2D e Globo 3D)** em **MapLibre GL JS** com 4 camadas base gratuitas (*Escuro Científico*, *Relevo & Batimetria*, *Satélite* e *Claro Editorial*).
- **Catálogo curado de 18 LIPs mundiais** cobrindo derrames basálticos continentais (CFB), platôs oceânicos, margens passivas vulcânicas, províncias silicosas (SLIPs) e complexos intrusivos/enxames de diques proterozoicos.
- **Destaque Paraná–Etendeka / Grupo Serra Geral:** contorno detalhado da Bacia do Paraná e segmento conjugado de Etendeka (Namíbia/Angola), unidades estratigráficas e magmatipos (Formações Torres, Vale do Sol, Pitanga, Paranapanema, Esmeralda, Palmas, Chapecó) e 10 referências científicas clássicas e recentes verificadas com DOI.
- **Painel de Detalhes Científicos:** área preservada/original ($\text{km}^2$), volume ($\text{km}^3$), idade (Ma), período geológico, espessura máxima, geoquímica, geodinâmica, impactos ambientais/extinções e recursos minerais.
- **Trabalhos Realizados na Província:** busca interna, filtros por tema/método (Geocronologia, Geoquímica, Estratigrafia, Clima & Extinções, etc.), links DOI diretos e cópia instantânea de citações em **APA** e **BibTeX**.
- **Linha do Tempo Geológica e Comparação:** filtro interativo por faixa de idade (0–2.100 Ma), atalhos de marcos geológicos, comparação lado a lado entre províncias e exportação individual em **JSON** e **GeoJSON**.

## Arquitetura e Navegação no Código

Para entender a arquitetura completa do projeto, o fluxo de dados/estado e onde alterar cada funcionalidade, consulte [architecture.md](architecture.md).

## Como Rodar Localmente

Não é necessário instalar Node.js nem dependências externas. Basta usar o Python instalado na máquina:

```bash
python scripts/preview.py
```

- **Windows:** dê duplo clique em `scripts/preview.bat` (detecta automaticamente `py`, `python` ou `python3`).
- **macOS / Linux:** execute `sh scripts/preview.sh` (ou `python3 scripts/preview.py`).
- O script valida os dados, inicia um servidor local sem cache e abre automaticamente `http://127.0.0.1:8000/`. (Se preferir o servidor básico do Python, use `python -m http.server 8000`.)

## Como Adicionar Novas Províncias ou Trabalhos Científicos

Todos os dados são versionáveis em Git dentro de `data/`:

1. **`data/lips.geojson`** — Adicione um `Feature` (`Polygon` ou `MultiPolygon`) com `properties.id` único.
2. **`data/provinces.json`** — Adicione o registro correspondente com o mesmo `id`, métricas numéricas e textos bilíngues (`pt` e `en`).
3. **`data/publications.json`** — Adicione quantos artigos, livros ou teses quiser vinculados pelo campo `provinceId`.

Antes de publicar, execute o validador automático:

```bash
python scripts/validate_data.py
```

## Publicação Estática (Gratuita)

Por ser 100% estático (HTML/CSS/JS + GeoJSON/JSON), o projeto pode ser publicado diretamente sem etapa de build em:
- **GitHub Pages** (basta ativar Pages apontando para a branch principal `/` raiz)
- **Cloudflare Pages** ou **Netlify** (deploy direto da pasta do repositório)

## Licença

Este projeto está licenciado sob a [Licença MIT](LICENSE).
