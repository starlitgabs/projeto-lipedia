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
import { renderAboutModal, bindGeneralRefs, openAboutModal, closeAboutModal } from './general-refs.js';
import { initMobileSheet } from './mobile-sheet.js';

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
  const {
    explorerOpen,
    drawerSnap,
    mobileTimelineOpen,
    mobileSearchOpen,
    mobileLayersOpen,
  } = getState();

  shell.classList.toggle('explorer-collapsed', !explorerOpen);
  shell.classList.toggle('sheet-peek', drawerSnap === 'peek');
  shell.classList.toggle('sheet-half', drawerSnap === 'half');
  shell.classList.toggle('sheet-full', drawerSnap === 'full');
  shell.classList.toggle('mobile-timeline-open', mobileTimelineOpen);
  shell.classList.toggle('mobile-search-open', mobileSearchOpen);
  shell.classList.toggle('mobile-layers-open', mobileLayersOpen);

  const backdrop = document.getElementById('mobile-backdrop');
  if (backdrop) {
    backdrop.hidden = window.innerWidth > 900 || !(explorerOpen || mobileSearchOpen || mobileLayersOpen);
  }

  const minBtn = document.getElementById('sheet-min-btn');
  const maxBtn = document.getElementById('sheet-max-btn');
  if (minBtn) minBtn.textContent = drawerSnap === 'peek' ? '▲' : '▼';
  if (maxBtn) maxBtn.textContent = drawerSnap === 'full' ? '↙' : '↗';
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
  const isMobile = window.innerWidth <= 900;
  setState(
    {
      selectedProvinceId: provinceId,
      selectedGroupId: isSame ? state.selectedGroupId : null,
      activeTab: options.tab || (isSame ? state.activeTab : 'overview'),
      pubTopicFilter: isSame ? state.pubTopicFilter : 'all',
      pubSearchQuery: isSame ? state.pubSearchQuery : '',
      drawerSnap: isMobile ? 'half' : state.drawerSnap,
      explorerOpen: isMobile ? false : state.explorerOpen,
      mobileSearchOpen: false,
      mobileLayersOpen: false,
      mobileTimelineOpen: false,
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
    onOpenGeneralRef: (pubId) => openAboutModal('references', { highlightPubId: pubId }),
    onBasemapChange: (bm) => setBasemap(bm),
    onProjectionChange: (proj) => applyProjection(proj),
    onResetView: () => {
      closeDrawer();
      resetGlobalView();
    },
  });

  bindGeneralRefs({ onToast: showToast });

  bindDrawerEvents({
    onClose: closeDrawer,
    onFitProvince: (prov, useFocus, customBbox) => fitProvinceBounds(prov, useFocus, customBbox),
    onToast: showToast,
  });

  initMobileSheet({
    onClose: closeDrawer,
    onSnapChange: (snap) => {
      if (snap !== 'full') {
        const prov = getState().provincesById.get(getState().selectedProvinceId);
        if (prov) setTimeout(() => fitProvinceBounds(prov, prov.id === 'parana-etendeka'), 180);
      }
    },
  });

  // Subscribe UI and map layers to state changes
  subscribe((_state, reason) => {
    syncShellClasses();
    if (
      reason === 'drawer-pub-search' ||
      reason === 'general-pub-search' ||
      reason === 'sheet-snap' ||
      reason === 'mobile-hud' ||
      reason === 'mobile-backdrop'
    ) {
      return;
    }
    if (reason === 'about-modal') {
      renderAboutModal();
      return;
    }
    if (reason === 'mobile-timeline') {
      renderTimeline();
      return;
    }
    if (reason === 'drawer-kpi-toggle') {
      renderDrawer();
      return;
    }
    if (reason === 'lang' || reason === 'data-loaded') {
      applyStaticI18n();
    }
    renderExplorer();
    renderTimeline();
    renderDrawer();
    renderAboutModal();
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
    if (getState().aboutModalOpen) {
      closeAboutModal();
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
