/* ==========================================================================
   LIPedia Reactive Application State Store
   ========================================================================== */

import { LIP_TYPES, ERAS } from './i18n.js';

const STORAGE_LANG_KEY = 'lipedia_lang';
export const GENERAL_PROVINCE_ID = 'general';

const initialLang = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
  } catch (_) {}
  return 'pt';
})();

const state = {
  provinces: [],
  provincesById: new Map(),
  geojson: null,
  publications: [],
  publicationsByProvince: new Map(),
  generalPublications: [],

  lang: initialLang,
  basemap: 'dark',
  projection: 'mercator',
  colorMode: 'type', // 'type' | 'era'

  activeTypes: new Set(LIP_TYPES),
  activeEras: new Set(ERAS),
  ageRange: [0, 2100],
  activeEraPreset: 'all',
  sortBy: 'featured',

  selectedProvinceId: null,
  selectedGroupId: null,
  activeTab: 'overview',
  compareWithId: null,
  pubTopicFilter: 'all',
  pubSearchQuery: '',

  explorerOpen: window.innerWidth > 900,
  kpiCollapsed: false,
  drawerSnap: 'half', // 'peek' | 'half' | 'full' (mobile <= 900px)
  mobileTimelineOpen: false,
  mobileSearchOpen: false,
  mobileLayersOpen: false,

  aboutModalOpen: false,
  aboutModalTab: 'about', // 'about' | 'references'
  generalTopicFilter: 'all',
  generalSearchQuery: '',
  highlightedGeneralPubId: null,
};

const listeners = new Set();

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setState(patch, reason = 'update') {
  Object.assign(state, patch);
  if (patch.lang) {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, patch.lang);
    } catch (_) {}
    document.documentElement.lang = patch.lang === 'en' ? 'en' : 'pt-BR';
  }
  listeners.forEach((fn) => fn(state, reason));
}

export function initData({ provinces, geojson, publications }) {
  const provincesById = new Map();
  provinces.forEach((p) => provincesById.set(p.id, p));

  const publicationsByProvince = new Map();
  const generalPublications = [];
  provinces.forEach((p) => publicationsByProvince.set(p.id, []));
  publications.forEach((pub) => {
    if (pub.provinceId === GENERAL_PROVINCE_ID) {
      generalPublications.push(pub);
      return;
    }
    const list = publicationsByProvince.get(pub.provinceId) || [];
    list.push(pub);
    publicationsByProvince.set(pub.provinceId, list);
  });

  // Sort publications newest first
  publicationsByProvince.forEach((list) => {
    list.sort((a, b) => b.year - a.year);
  });
  generalPublications.sort((a, b) => b.year - a.year);

  setState(
    {
      provinces,
      provincesById,
      geojson,
      publications,
      publicationsByProvince,
      generalPublications,
    },
    'data-loaded'
  );
}

export function isProvinceVisible(p) {
  if (!state.activeTypes.has(p.type)) return false;
  if (!state.activeEras.has(p.era)) return false;
  const [minAge, maxAge] = state.ageRange;
  if (p.ageMa.peak < minAge || p.ageMa.peak > maxAge) return false;
  return true;
}

export function getFilteredProvinces() {
  const visible = state.provinces.filter(isProvinceVisible);

  visible.sort((a, b) => {
    if (state.sortBy === 'featured') {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.areaKm2 - a.areaKm2;
    }
    if (state.sortBy === 'area') return b.areaKm2 - a.areaKm2;
    if (state.sortBy === 'age') return a.ageMa.peak - b.ageMa.peak;
    if (state.sortBy === 'pubs') {
      const pa = (state.publicationsByProvince.get(a.id) || []).length;
      const pb = (state.publicationsByProvince.get(b.id) || []).length;
      return pb - pa || b.areaKm2 - a.areaKm2;
    }
    return 0;
  });

  return visible;
}
