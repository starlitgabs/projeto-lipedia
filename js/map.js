/* ==========================================================================
   LIPedia Map Engine (MapLibre GL JS v5 — 2D Mercator & 3D Globe)
   ========================================================================== */

import { LIP_TYPE_COLORS, ERA_COLORS, pick, t, formatArea } from './i18n.js';
import { getState, isProvinceVisible } from './state.js';

const BASEMAP_CONFIGS = {
  dark: {
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    ],
    attribution: 'Tiles &copy; Esri — Dark Gray Canvas',
    maxzoom: 16,
  },
  relief: {
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}',
    ],
    attribution: 'Tiles &copy; Esri — GEBCO, NOAA, National Geographic',
    maxzoom: 13,
  },
  satellite: {
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    ],
    attribution: 'Tiles &copy; Esri — World Imagery',
    maxzoom: 17,
  },
  light: {
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    ],
    attribution: 'Tiles &copy; Esri — Light Gray Canvas',
    maxzoom: 16,
  },
};

const INITIAL_VIEW = {
  center: [-16, -6],
  zoom: 2.05,
};

let map = null;
let mapLoaded = false;
let hoveredId = null;
let onSelectCallback = null;
let tooltipEl = null;

function buildStyle(basemapKey) {
  const cfg = BASEMAP_CONFIGS[basemapKey] || BASEMAP_CONFIGS.dark;
  return {
    version: 8,
    sources: {
      basemap: {
        type: 'raster',
        tiles: cfg.tiles,
        tileSize: 256,
        maxzoom: cfg.maxzoom,
        attribution: cfg.attribution,
      },
    },
    layers: [
      {
        id: 'basemap-layer',
        type: 'raster',
        source: 'basemap',
        paint: {
          'raster-fade-duration': 200,
        },
      },
    ],
  };
}

function buildEnrichedGeojson() {
  const state = getState();
  if (!state.geojson) return { type: 'FeatureCollection', features: [] };

  const features = state.geojson.features.map((feat, idx) => {
    const pid = feat.properties.id;
    const prov = state.provincesById.get(pid);
    const visible = prov ? isProvinceVisible(prov) : false;
    const isSelected = state.selectedProvinceId === pid;
    const color =
      state.colorMode === 'era'
        ? ERA_COLORS[prov?.era] || '#38bdf8'
        : LIP_TYPE_COLORS[prov?.type] || '#f97316';

    return {
      ...feat,
      id: idx + 1,
      properties: {
        ...feat.properties,
        numericId: idx + 1,
        color,
        visible: visible ? 1 : 0,
        selected: isSelected ? 1 : 0,
        featured: prov?.featured ? 1 : 0,
      },
    };
  });

  return { type: 'FeatureCollection', features };
}

function addLipLayers() {
  if (!map || map.getSource('lips-source')) return;

  map.addSource('lips-source', {
    type: 'geojson',
    data: buildEnrichedGeojson(),
  });

  // Soft outer halo for selected / featured provinces
  map.addLayer({
    id: 'lips-glow',
    type: 'line',
    source: 'lips-source',
    filter: ['==', ['get', 'visible'], 1],
    layout: {
      'line-join': 'round',
      'line-cap': 'round',
    },
    paint: {
      'line-color': ['get', 'color'],
      'line-width': [
        'case',
        ['==', ['get', 'selected'], 1],
        10,
        ['boolean', ['feature-state', 'hover'], false],
        7,
        ['==', ['get', 'featured'], 1],
        5,
        0,
      ],
      'line-opacity': [
        'case',
        ['==', ['get', 'selected'], 1],
        0.42,
        ['boolean', ['feature-state', 'hover'], false],
        0.32,
        ['==', ['get', 'featured'], 1],
        0.22,
        0,
      ],
      'line-blur': 4,
    },
  });

  // Main polygon fill
  map.addLayer({
    id: 'lips-fill',
    type: 'fill',
    source: 'lips-source',
    filter: ['==', ['get', 'visible'], 1],
    paint: {
      'fill-color': ['get', 'color'],
      'fill-opacity': [
        'case',
        ['==', ['get', 'selected'], 1],
        0.62,
        ['boolean', ['feature-state', 'hover'], false],
        0.54,
        ['==', ['get', 'featured'], 1],
        0.44,
        0.34,
      ],
    },
  });

  // Crisp polygon boundary
  map.addLayer({
    id: 'lips-outline',
    type: 'line',
    source: 'lips-source',
    filter: ['==', ['get', 'visible'], 1],
    layout: {
      'line-join': 'round',
      'line-cap': 'round',
    },
    paint: {
      'line-color': [
        'case',
        ['==', ['get', 'selected'], 1],
        '#ffffff',
        ['boolean', ['feature-state', 'hover'], false],
        '#f8fafc',
        ['get', 'color'],
      ],
      'line-width': [
        'case',
        ['==', ['get', 'selected'], 1],
        2.5,
        ['boolean', ['feature-state', 'hover'], false],
        2.0,
        ['==', ['get', 'featured'], 1],
        1.9,
        1.3,
      ],
      'line-opacity': 0.95,
    },
  });
}

function showTooltip(provinceId, clientX, clientY) {
  if (!tooltipEl) return;
  const state = getState();
  const prov = state.provincesById.get(provinceId);
  if (!prov) {
    hideTooltip();
    return;
  }
  const pubsCount = (state.publicationsByProvince.get(provinceId) || []).length;
  const lang = state.lang;

  tooltipEl.innerHTML = `
    <div class="tooltip-title">${pick(prov.name, lang)}</div>
    <div class="tooltip-row">
      <span>${t('tooltipAge', lang)}</span>
      <strong>~${prov.ageMa.peak} Ma</strong>
    </div>
    <div class="tooltip-row">
      <span>${t('tooltipArea', lang)}</span>
      <strong>${formatArea(prov.areaKm2, lang)}</strong>
    </div>
    <div class="tooltip-row">
      <span>${t('tooltipPubs', lang)}</span>
      <strong>${pubsCount}</strong>
    </div>
    <div class="tooltip-hint">${t('tooltipHint', lang)}</div>
  `;

  tooltipEl.hidden = false;

  const pad = 16;
  const rect = tooltipEl.getBoundingClientRect();
  let left = clientX + 16;
  let top = clientY + 16;
  if (left + rect.width + pad > window.innerWidth) {
    left = clientX - rect.width - 16;
  }
  if (top + rect.height + pad > window.innerHeight) {
    top = clientY - rect.height - 16;
  }
  tooltipEl.style.left = `${Math.max(pad, left)}px`;
  tooltipEl.style.top = `${Math.max(pad, top)}px`;
}

function hideTooltip() {
  if (tooltipEl) tooltipEl.hidden = true;
}

function bindMapEvents() {
  map.on('mousemove', 'lips-fill', (e) => {
    map.getCanvas().style.cursor = 'pointer';
    const feature = e.features?.[0];
    if (!feature) return;

    const fid = feature.id;
    if (hoveredId !== null && hoveredId !== fid) {
      map.setFeatureState({ source: 'lips-source', id: hoveredId }, { hover: false });
    }
    hoveredId = fid;
    map.setFeatureState({ source: 'lips-source', id: hoveredId }, { hover: true });

    showTooltip(feature.properties.id, e.originalEvent.clientX, e.originalEvent.clientY);
  });

  map.on('mouseleave', 'lips-fill', () => {
    map.getCanvas().style.cursor = '';
    if (hoveredId !== null) {
      map.setFeatureState({ source: 'lips-source', id: hoveredId }, { hover: false });
      hoveredId = null;
    }
    hideTooltip();
  });

  map.on('click', (e) => {
    const features = map.queryRenderedFeatures(e.point, { layers: ['lips-fill'] });
    const feature = features?.[0];
    if (!feature) return;
    hideTooltip();
    if (onSelectCallback) {
      onSelectCallback(feature.properties.id);
    }
  });
}

export function initMap(containerId, onSelectProvince) {
  onSelectCallback = onSelectProvince;
  tooltipEl = document.getElementById('map-tooltip');

  const state = getState();
  map = new maplibregl.Map({
    container: containerId,
    style: buildStyle(state.basemap),
    center: INITIAL_VIEW.center,
    zoom: INITIAL_VIEW.zoom,
    minZoom: 1.2,
    maxZoom: 10,
    attributionControl: false,
  });

  map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
  map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-right');

  map.on('load', () => {
    mapLoaded = true;
    addLipLayers();
    const currentBasemap = getState().basemap;
    if (currentBasemap !== 'dark') {
      setBasemap(currentBasemap);
    }
    applyProjection(getState().projection);
  });

  bindMapEvents();
  return map;
}

export function syncMapData() {
  if (!map) return;
  const src = map.getSource('lips-source');
  if (src) {
    src.setData(buildEnrichedGeojson());
  }
}

export function setBasemap(basemapKey) {
  if (!map || !mapLoaded) return;
  const cfg = BASEMAP_CONFIGS[basemapKey] || BASEMAP_CONFIGS.dark;
  hoveredId = null;
  hideTooltip();

  if (map.getLayer('basemap-layer')) map.removeLayer('basemap-layer');
  if (map.getSource('basemap')) map.removeSource('basemap');

  map.addSource('basemap', {
    type: 'raster',
    tiles: cfg.tiles,
    tileSize: 256,
    maxzoom: cfg.maxzoom,
    attribution: cfg.attribution,
  });

  const beforeId = map.getLayer('lips-glow') ? 'lips-glow' : undefined;
  map.addLayer(
    {
      id: 'basemap-layer',
      type: 'raster',
      source: 'basemap',
      paint: { 'raster-fade-duration': 200 },
    },
    beforeId
  );
  map.triggerRepaint();
}

export function applyProjection(projectionType) {
  if (!map || typeof map.setProjection !== 'function') return;
  try {
    map.setProjection({ type: projectionType === 'globe' ? 'globe' : 'mercator' });
  } catch (err) {
    console.warn('Projection switch fallback:', err);
  }
}

export function fitProvinceBounds(province, useFocusBbox = false, customBbox = null) {
  if (!map || !province) return;
  const box = customBbox || (useFocusBbox && province.focusBbox ? province.focusBbox : province.bbox);
  if (!box || box.length !== 4) return;

  const state = getState();
  const isMobile = window.innerWidth <= 900;
  const mobileBottomPad =
    state.drawerSnap === 'peek' ? 110 : Math.round(window.innerHeight * 0.52);

  const padding = isMobile
    ? { top: 72, bottom: mobileBottomPad, left: 22, right: 22 }
    : {
        top: 96,
        bottom: 118,
        left: state.explorerOpen ? 355 : 48,
        right: state.selectedProvinceId ? 510 : 48,
      };

  map.fitBounds(
    [
      [box[0], box[1]],
      [box[2], box[3]],
    ],
    {
      padding,
      duration: 950,
      maxZoom: 5.5,
      essential: true,
    }
  );
}

export function resetGlobalView() {
  if (!map) return;
  map.flyTo({
    center: INITIAL_VIEW.center,
    zoom: INITIAL_VIEW.zoom,
    pitch: 0,
    bearing: 0,
    duration: 900,
    essential: true,
  });
}
