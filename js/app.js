/* ==========================================================================
   LIPedia Application Entry Point
   ========================================================================== */

import { getState, setState, subscribe, initData } from './state.js';
import {
  initMap,
  syncMapData,
  setBasemap,
  applyProjection,
  fitProvinceBounds,
  resetGlobalView,
} from './map.js';
import { applyStaticI18n, renderExplorer, renderTimeline, bindControls } from './controls.js';
import { renderDrawer, bindDrawerEvents } from './drawer.js';

let toastTimer = null;

function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function syncShellClasses() {
  const shell = document.getElementById('app');
  if (!shell) return;
  const { explorerOpen } = getState();
  shell.classList.toggle('explorer-collapsed', !explorerOpen);
}

function updateUrlHash(provinceId) {
  const nextHash = provinceId ? `#province=${provinceId}` : '';
  if (window.location.hash !== nextHash) {
    history.replaceState(null, '', nextHash || window.location.pathname);
  }
}

function selectProvince(provinceId, options = {}) {
  const state = getState();
  const prov = state.provincesById.get(provinceId);
  if (!prov) return;

  const isSame = state.selectedProvinceId === provinceId;
  setState(
    {
      selectedProvinceId: provinceId,
      activeTab: options.tab || (isSame ? state.activeTab : 'overview'),
      pubTopicFilter: isSame ? state.pubTopicFilter : 'all',
      pubSearchQuery: isSame ? state.pubSearchQuery : '',
    },
    'select-province'
  );

  updateUrlHash(provinceId);
  fitProvinceBounds(prov, Boolean(options.focusPrimary));
}

function closeDrawer() {
  setState({ selectedProvinceId: null }, 'close-drawer');
  updateUrlHash(null);
}

function parseInitialHash() {
  const match = window.location.hash.match(/province=([a-z0-9-]+)/i);
  return match ? match[1] : null;
}

function bindWipNotice() {
  const wipModal = document.getElementById('wip-modal');
  if (!wipModal) return;
  const dismiss = () => {
    wipModal.hidden = true;
  };
  document.getElementById('wip-close-btn')?.addEventListener('click', dismiss);
  document.getElementById('wip-confirm-btn')?.addEventListener('click', dismiss);
  wipModal.addEventListener('click', (e) => {
    if (e.target === wipModal) dismiss();
  });
}

async function bootstrap() {
  applyStaticI18n();
  bindWipNotice();
  // Initialize interactive map immediately while JSON data loads
  initMap('map', (pid) => selectProvince(pid));

  bindControls({
    onSelectProvince: selectProvince,
    onBasemapChange: (bm) => setBasemap(bm),
    onProjectionChange: (proj) => applyProjection(proj),
    onResetView: () => {
      closeDrawer();
      resetGlobalView();
    },
  });

  bindDrawerEvents({
    onClose: closeDrawer,
    onFitProvince: (prov, useFocus) => fitProvinceBounds(prov, useFocus),
    onToast: showToast,
  });

  // Subscribe UI and map layers to state changes
  subscribe((_state, reason) => {
    syncShellClasses();
    if (reason === 'lang' || reason === 'data-loaded') {
      applyStaticI18n();
    }
    renderExplorer();
    renderTimeline();
    renderDrawer();
    syncMapData();
  });

  // Keyboard shortcuts (Escape closes notice/about modal or drawer)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const wipModal = document.getElementById('wip-modal');
    if (wipModal && !wipModal.hidden) {
      wipModal.hidden = true;
      return;
    }
    const aboutModal = document.getElementById('about-modal');
    if (aboutModal && !aboutModal.hidden) {
      aboutModal.hidden = true;
      return;
    }
    if (getState().selectedProvinceId) {
      closeDrawer();
    }
  });

  try {
    const [provinces, geojson, publications] = await Promise.all([
      fetch('data/provinces.json').then((r) => {
        if (!r.ok) throw new Error(`provinces.json: HTTP ${r.status}`);
        return r.json();
      }),
      fetch('data/lips.geojson').then((r) => {
        if (!r.ok) throw new Error(`lips.geojson: HTTP ${r.status}`);
        return r.json();
      }),
      fetch('data/publications.json').then((r) => {
        if (!r.ok) throw new Error(`publications.json: HTTP ${r.status}`);
        return r.json();
      }),
    ]);

    initData({ provinces, geojson, publications });

    // Check URL deep-link (#province=parana-etendeka)
    const hashProvince = parseInitialHash();
    if (hashProvince && getState().provincesById.has(hashProvince)) {
      setTimeout(() => selectProvince(hashProvince, { focusPrimary: hashProvince === 'parana-etendeka' }), 350);
    }
  } catch (err) {
    console.error('Erro ao carregar dados do LIPedia:', err);
    showToast('Erro ao carregar dados. Execute o site via servidor HTTP local (python -m http.server).');
  }
}

bootstrap();
