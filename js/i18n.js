/* ==========================================================================
   LIPedia Internationalization (PT-BR / EN) & Formatting Helpers
   ========================================================================== */

export const LIP_TYPE_COLORS = {
  cfb: '#f97316',
  oceanic_plateau: '#06b6d4',
  volcanic_margin: '#eab308',
  silicic: '#c084fc',
  intrusive_dike: '#10b981',
};

export const ERA_COLORS = {
  cenozoic: '#facc15',
  mesozoic: '#38bdf8',
  paleozoic: '#34d399',
  proterozoic: '#fb7185',
};

export const LIP_TYPES = ['cfb', 'oceanic_plateau', 'volcanic_margin', 'silicic', 'intrusive_dike'];
export const ERAS = ['cenozoic', 'mesozoic', 'paleozoic', 'proterozoic'];
export const APP_VERSION = '0.1.3-alpha';

export const STRINGS = {
  pt: {
    brandSubtitle: 'Atlas de Grandes Províncias Ígneas',
    versionTitle: 'Versão atual do LIPedia',
    featuredPill: 'Paraná-Etendeka (PMPE)',
    searchPlaceholder: 'Buscar província, região ou trabalho...',
    basemapDark: 'Escuro Científico',
    basemapRelief: 'Relevo & Batimetria',
    basemapSatellite: 'Satélite',
    basemapLight: 'Claro Editorial',
    resetView: 'Resetar visão global',
    aboutTitle: 'Sobre o LIPedia',
    aboutModalTitle: 'Sobre o LIPedia — Atlas de Grandes Províncias Ígneas',
    aboutTabInfo: 'Sobre o LIPedia',
    aboutTabGeneralRefs: 'Referências Gerais',
    generalRefsIntro: 'Literatura conceitual, metodológica e revisões globais sobre Grandes Províncias Ígneas (LIPs), não restritas a uma única província.',
    generalSearchPlaceholder: 'Filtrar referências gerais por título, autor ou ano...',
    generalRefsShortcut: 'Referências Gerais (LIPs)',
    mobileSearchLabel: 'Buscar',
    mobileLayersLabel: 'Camadas do mapa',
    mobileCatalogHeader: 'Filtros & Províncias',
    sheetExpand: 'Expandir painel',
    sheetCollapse: 'Minimizar painel',
    sheetDragAria: 'Arrastar para redimensionar painel',
    closePanel: 'Fechar',
    wipBadge: 'Em desenvolvimento',
    wipModalTitle: 'Aviso sobre o projeto',
    wipMessage: 'Este é um projeto em andamento, o site está sujeito a bugs e inconsistências em alguns dados.',
    wipConfirm: 'Entendi, acessar o mapa',

    statProvinces: 'Províncias',
    statArea: 'M km²',
    statPubs: 'Trabalhos',
    colorModeLabel: 'Colorir mapa por',
    colorByType: 'Tipo',
    colorByEra: 'Era',
    catalogLabel: 'Catálogo',
    sortFeatured: 'Destaque',
    sortArea: 'Maior área',
    sortAge: 'Jovem → Antiga',
    sortPubs: 'Mais trabalhos',

    timelineHeading: 'Idade Geológica',
    eraAll: 'Todas',
    eraCenozoic: 'Cenozoico',
    eraMesozoic: 'Mesozoico',
    eraPaleozoic: 'Paleozoico',
    eraProterozoic: 'Proterozoico',

    type_cfb: 'Derrame Basáltico Continental (CFB)',
    type_cfb_short: 'CFB Continental',
    type_oceanic_plateau: 'Platô Oceânico',
    type_oceanic_plateau_short: 'Platô Oceânico',
    type_volcanic_margin: 'Margem Passiva Vulcânica',
    type_volcanic_margin_short: 'Margem Vulcânica',
    type_silicic: 'Província Ígnea Silicosa (SLIP)',
    type_silicic_short: 'Silicosa (SLIP)',
    type_intrusive_dike: 'Intrusiva / Enxame de Diques',
    type_intrusive_dike_short: 'Intrusiva / Diques',

    era_cenozoic: 'Cenozoico (0–66 Ma)',
    era_mesozoic: 'Mesozoico (66–252 Ma)',
    era_paleozoic: 'Paleozoico (252–541 Ma)',
    era_proterozoic: 'Proterozoico (>541 Ma)',

    topic_all: 'Todos',
    topic_geochronology: 'Geocronologia',
    topic_geochemistry: 'Geoquímica',
    topic_petrogenesis: 'Petrogênese',
    topic_stratigraphy: 'Estratigrafia',
    topic_tectonics: 'Tectônica',
    topic_geodynamics: 'Geodinâmica',
    topic_paleomagnetism: 'Paleomagnetismo',
    topic_climate_extinction: 'Clima & Extinções',
    topic_mineralization: 'Recursos Minerais',
    topic_review: 'Revisão / Síntese',

    tooltipAge: 'Idade',
    tooltipArea: 'Área',
    tooltipPubs: 'Trabalhos',
    tooltipHint: 'Clique para ver características e trabalhos',

    featuredBadge: 'Destaque',
    focusSerraGeral: 'Focar Bacia do Paraná (Serra Geral)',
    fitFullProvince: 'Enquadrar província inteira',
    shareLink: 'Copiar link',

    kpiArea: 'Área Preservada',
    kpiOrigArea: 'Est. original',
    kpiVolume: 'Volume Estimado',
    kpiAge: 'Idade Principal',
    kpiThickness: 'Espessura Máx.',
    kpiDuration: 'Pulso',
    kpiSectionTitle: 'Métricas principais',
    kpiCollapse: 'Recolher',
    kpiExpand: 'Expandir',

    tabOverview: 'Características',
    tabPublications: 'Trabalhos',
    tabCompare: 'Comparar & Dados',

    secSummary: 'Visão Geral',
    secSubgroups: 'Grupos da Província',
    groupSelectHint: 'Clique em um dos grupos abaixo para explorar seus dados específicos:',
    groupShare: 'Participação no volume',
    groupFocusMap: 'Enquadrar grupo no mapa',
    groupRegionLabel: 'Área de ocorrência',
    groupStratigraphy: 'Estratigrafia & Unidades Principais',
    secStratigraphy: 'Estratigrafia & Unidades Principais',
    secLithology: 'Litologias & Geoquímica',
    secGeodynamics: 'Origem & Contexto Geodinâmico',
    secImpact: 'Impacto Ambiental & Extinções',
    secMinerals: 'Recursos Minerais & Relevância',
    secRelativeScale: 'Escala Relativa no Catálogo Global',
    scaleAreaLabel: 'Área preservada vs. maior LIP',
    scaleVolLabel: 'Volume magmático vs. maior LIP',

    pubSearchPlaceholder: 'Filtrar trabalhos por título, autor ou ano...',
    pubEmpty: 'Nenhum trabalho encontrado para os filtros aplicados.',
    openDoi: 'Abrir DOI',
    openScholar: 'Buscar referência',
    copyApa: 'Copiar APA',
    copyBibtex: 'Copiar BibTeX',

    compareHeading: 'Comparar lado a lado',
    compareWith: 'Comparar com outra província:',
    colMetric: 'Característica',
    metricType: 'Classificação',
    metricEra: 'Era / Período',
    metricAge: 'Idade Principal',
    metricArea: 'Área Preservada',
    metricOrigArea: 'Área Original Est.',
    metricVolume: 'Volume Magmático',
    metricThickness: 'Espessura Máx.',
    metricPubs: 'Trabalhos Catalogados',
    exportHeading: 'Exportar Dados da Província',
    exportJson: 'Baixar Metadados (JSON)',
    exportGeojson: 'Baixar Polígono (GeoJSON)',

    searchGroupProvinces: 'Províncias Ígneas',
    searchGroupPubs: 'Trabalhos por Província',
    searchGroupGeneral: 'Referências Gerais (LIPs)',
    searchEmpty: 'Nenhum resultado encontrado.',
    listEmpty: 'Nenhuma província corresponde aos filtros atuais.',

    toastLinkCopied: 'Link direto da província copiado!',
    toastApaCopied: 'Citação APA copiada para a área de transferência!',
    toastBibtexCopied: 'Entrada BibTeX copiada para a área de transferência!',
    toastExported: 'Arquivo exportado com sucesso!',

    milestones: [
      { label: 'K–Pg (Deccan)', age: '66 Ma', provinceId: 'deccan-traps' },
      { label: 'PMPE (Serra Geral)', age: '134 Ma', provinceId: 'parana-etendeka' },
      { label: 'OAE-1a (OJP)', age: '122 Ma', provinceId: 'ontong-java' },
      { label: 'Toarciano (Karoo)', age: '183 Ma', provinceId: 'karoo-ferrar' },
      { label: 'T–J (CAMP)', age: '201 Ma', provinceId: 'camp' },
      { label: 'P–T (Sibéria)', age: '252 Ma', provinceId: 'siberian-traps' },
    ],

    aboutHtml: `
      <p>O <strong>LIPedia</strong> é um atlas interativo voltado à exploração espacial e bibliográfica de <strong>Grandes Províncias Ígneas (Large Igneous Provinces — LIPs)</strong>, com foco especial inicial na <strong>Província Magmática Paraná-Etendeka (PMPE)</strong> (Grupos Serra Geral e Etendeka).</p>
      <h3>O que define uma Grande Província Ígnea?</h3>
      <p>Segundo os critérios amplamente adotados de <em>Bryan &amp; Ernst (2008)</em> e <em>Ernst (2014)</em>, LIPs são eventos magmáticos intraplacas (predominantemente máficos, mas incluindo equivalentes silicosos — SLIPs) com área superior a <strong>100.000 km²</strong> e volume maior que <strong>100.000 km³</strong>, emplacados em pulsos geologicamente breves (&lt;1–5 Ma, ou duração total &lt;50 Ma).</p>
      <h3>Base de Dados &amp; Arquitetura Aberta</h3>
      <p>Os contornos cartográficos são representações regionais em GeoJSON baseadas em sínteses clássicas da literatura (Coffin &amp; Eldholm, Ernst, Peate, Rossetti et al.), estruturadas para fácil substituição por shapefiles/GeoJSON de alta resolução.</p>
      <p>Todos os dados residem em arquivos versionáveis: <code>data/lips.geojson</code>, <code>data/provinces.json</code> e <code>data/publications.json</code>, validados localmente via <code>python scripts/validate_data.py</code>.</p>
    `,
  },

  en: {
    brandSubtitle: 'Large Igneous Provinces Atlas',
    versionTitle: 'Current LIPedia version',
    featuredPill: 'Paraná-Etendeka (PEMP)',
    searchPlaceholder: 'Search province, region, or study...',
    basemapDark: 'Scientific Dark',
    basemapRelief: 'Relief & Bathymetry',
    basemapSatellite: 'Satellite',
    basemapLight: 'Editorial Light',
    resetView: 'Reset global view',
    aboutTitle: 'About LIPedia',
    aboutModalTitle: 'About LIPedia — Large Igneous Provinces Atlas',
    aboutTabInfo: 'About LIPedia',
    aboutTabGeneralRefs: 'General References',
    generalRefsIntro: 'Global conceptual, methodological, and synthesis literature on Large Igneous Provinces (LIPs), not restricted to a single province.',
    generalSearchPlaceholder: 'Filter general references by title, author, or year...',
    generalRefsShortcut: 'General References (LIPs)',
    mobileSearchLabel: 'Search',
    mobileLayersLabel: 'Map layers',
    mobileCatalogHeader: 'Filters & Provinces',
    sheetExpand: 'Expand panel',
    sheetCollapse: 'Minimize panel',
    sheetDragAria: 'Drag to resize panel',
    closePanel: 'Close',
    wipBadge: 'Work in progress',
    wipModalTitle: 'Project notice',
    wipMessage: 'This is a work-in-progress project; the site is subject to bugs and inconsistencies in some data.',
    wipConfirm: 'Got it, explore map',

    statProvinces: 'Provinces',
    statArea: 'M km²',
    statPubs: 'Studies',
    colorModeLabel: 'Color map by',
    colorByType: 'Type',
    colorByEra: 'Era',
    catalogLabel: 'Catalog',
    sortFeatured: 'Featured',
    sortArea: 'Largest area',
    sortAge: 'Young → Old',
    sortPubs: 'Most studies',

    timelineHeading: 'Geological Age',
    eraAll: 'All',
    eraCenozoic: 'Cenozoic',
    eraMesozoic: 'Mesozoic',
    eraPaleozoic: 'Paleozoic',
    eraProterozoic: 'Proterozoic',

    type_cfb: 'Continental Flood Basalt (CFB)',
    type_cfb_short: 'Continental CFB',
    type_oceanic_plateau: 'Oceanic Plateau',
    type_oceanic_plateau_short: 'Oceanic Plateau',
    type_volcanic_margin: 'Volcanic Rifted Margin',
    type_volcanic_margin_short: 'Volcanic Margin',
    type_silicic: 'Silicic LIP (SLIP)',
    type_silicic_short: 'Silicic (SLIP)',
    type_intrusive_dike: 'Intrusive / Dike Swarm',
    type_intrusive_dike_short: 'Intrusive / Dikes',

    era_cenozoic: 'Cenozoic (0–66 Ma)',
    era_mesozoic: 'Mesozoic (66–252 Ma)',
    era_paleozoic: 'Paleozoic (252–541 Ma)',
    era_proterozoic: 'Proterozoic (>541 Ma)',

    topic_all: 'All',
    topic_geochronology: 'Geochronology',
    topic_geochemistry: 'Geochemistry',
    topic_petrogenesis: 'Petrogenesis',
    topic_stratigraphy: 'Stratigraphy',
    topic_tectonics: 'Tectonics',
    topic_geodynamics: 'Geodynamics',
    topic_paleomagnetism: 'Paleomagnetism',
    topic_climate_extinction: 'Climate & Extinctions',
    topic_mineralization: 'Mineral Resources',
    topic_review: 'Review / Synthesis',

    tooltipAge: 'Age',
    tooltipArea: 'Area',
    tooltipPubs: 'Studies',
    tooltipHint: 'Click to inspect properties & publications',

    featuredBadge: 'Featured',
    focusSerraGeral: 'Focus Paraná Basin (Serra Geral)',
    fitFullProvince: 'Fit full province',
    shareLink: 'Copy link',

    kpiArea: 'Preserved Area',
    kpiOrigArea: 'Orig. est.',
    kpiVolume: 'Est. Volume',
    kpiAge: 'Peak Age',
    kpiThickness: 'Max Thickness',
    kpiDuration: 'Pulse',
    kpiSectionTitle: 'Key metrics',
    kpiCollapse: 'Collapse',
    kpiExpand: 'Expand',

    tabOverview: 'Characteristics',
    tabPublications: 'Studies',
    tabCompare: 'Compare & Data',

    secSummary: 'Overview',
    secSubgroups: 'Province Groups',
    groupSelectHint: 'Click one of the groups below to inspect its specific data:',
    groupShare: 'Volume share',
    groupFocusMap: 'Focus group on map',
    groupRegionLabel: 'Occurrence area',
    groupStratigraphy: 'Stratigraphy & Key Units',
    secStratigraphy: 'Stratigraphy & Key Units',
    secLithology: 'Lithology & Geochemistry',
    secGeodynamics: 'Origin & Geodynamic Setting',
    secImpact: 'Environmental Impact & Extinctions',
    secMinerals: 'Mineral Resources & Significance',
    secRelativeScale: 'Relative Scale in Global Catalog',
    scaleAreaLabel: 'Preserved area vs. largest LIP',
    scaleVolLabel: 'Magma volume vs. largest LIP',

    pubSearchPlaceholder: 'Filter studies by title, author, or year...',
    pubEmpty: 'No studies match the current filter.',
    openDoi: 'Open DOI',
    openScholar: 'Find reference',
    copyApa: 'Copy APA',
    copyBibtex: 'Copy BibTeX',

    compareHeading: 'Side-by-Side Comparison',
    compareWith: 'Compare with another province:',
    colMetric: 'Property',
    metricType: 'Classification',
    metricEra: 'Era / Period',
    metricAge: 'Peak Age',
    metricArea: 'Preserved Area',
    metricOrigArea: 'Est. Original Area',
    metricVolume: 'Magma Volume',
    metricThickness: 'Max Thickness',
    metricPubs: 'Cataloged Studies',
    exportHeading: 'Export Province Data',
    exportJson: 'Download Metadata (JSON)',
    exportGeojson: 'Download Polygon (GeoJSON)',

    searchGroupProvinces: 'Igneous Provinces',
    searchGroupPubs: 'Province Studies',
    searchGroupGeneral: 'General References (LIPs)',
    searchEmpty: 'No matching results found.',
    listEmpty: 'No provinces match the active filters.',

    toastLinkCopied: 'Direct province link copied!',
    toastApaCopied: 'APA citation copied to clipboard!',
    toastBibtexCopied: 'BibTeX entry copied to clipboard!',
    toastExported: 'File exported successfully!',

    milestones: [
      { label: 'K–Pg (Deccan)', age: '66 Ma', provinceId: 'deccan-traps' },
      { label: 'PEMP (Serra Geral)', age: '134 Ma', provinceId: 'parana-etendeka' },
      { label: 'OAE-1a (OJP)', age: '122 Ma', provinceId: 'ontong-java' },
      { label: 'Toarcian (Karoo)', age: '183 Ma', provinceId: 'karoo-ferrar' },
      { label: 'T–J (CAMP)', age: '201 Ma', provinceId: 'camp' },
      { label: 'P–T (Siberia)', age: '252 Ma', provinceId: 'siberian-traps' },
    ],

    aboutHtml: `
      <p><strong>LIPedia</strong> is an interactive cartographic and bibliographic atlas of <strong>Large Igneous Provinces (LIPs)</strong>, with special emphasis on the <strong>Paraná-Etendeka Magmatic Province (PEMP)</strong> (Serra Geral and Etendeka groups).</p>
      <h3>What Defines a Large Igneous Province?</h3>
      <p>Following <em>Bryan &amp; Ernst (2008)</em> and <em>Ernst (2014)</em>, LIPs are intraplate magmatic provinces (predominantly mafic, plus silicic equivalents — SLIPs) exceeding <strong>100,000 km²</strong> in areal extent and <strong>100,000 km³</strong> in volume, emplaced in geologically short pulses (&lt;1–5 Myr, or total duration &lt;50 Myr).</p>
      <h3>Open Data Architecture</h3>
      <p>Polygons are regional GeoJSON outlines synthesized from standard LIP literature (Coffin &amp; Eldholm, Ernst, Peate, Rossetti et al.), structured so high-resolution shapefiles or GeoJSON layers can be dropped in seamlessly.</p>
      <p>All records are stored in Git-friendly files: <code>data/lips.geojson</code>, <code>data/provinces.json</code>, and <code>data/publications.json</code>, validated locally via <code>python scripts/validate_data.py</code>.</p>
    `,
  },
};

export function t(key, lang = 'pt') {
  return STRINGS[lang]?.[key] ?? STRINGS.pt[key] ?? key;
}

export function pick(bilingual, lang = 'pt') {
  if (!bilingual) return '';
  if (typeof bilingual === 'string') return bilingual;
  return bilingual[lang] ?? bilingual.pt ?? bilingual.en ?? '';
}

export function getLocale(lang) {
  return lang === 'en' ? 'en-US' : 'pt-BR';
}

export function formatNumber(value, lang = 'pt', maxFrac = 1) {
  return new Intl.NumberFormat(getLocale(lang), { maximumFractionDigits: maxFrac }).format(value);
}

export function formatArea(km2, lang = 'pt') {
  if (km2 >= 1_000_000) {
    return `${formatNumber(km2 / 1_000_000, lang, 2)} M km²`;
  }
  return `${formatNumber(km2, lang, 0)} km²`;
}

export function formatVolume(km3, lang = 'pt') {
  if (km3 >= 1_000_000) {
    return `${formatNumber(km3 / 1_000_000, lang, 2)} M km³`;
  }
  return `${formatNumber(km3, lang, 0)} km³`;
}

export function formatThickness(meters, lang = 'pt') {
  if (meters >= 1000) {
    return `${formatNumber(meters / 1000, lang, 2)} km`;
  }
  return `${formatNumber(meters, lang, 0)} m`;
}
