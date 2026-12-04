/* ==========================================================================
   LIPedia Controls: Explorer Sidebar, Global Search, Legend & Timeline
   ========================================================================== */

import {
  LIP_TYPES,
  ERAS,
  LIP_TYPE_COLORS,
  ERA_COLORS,
  STRINGS,
  APP_VERSION,
  t,
  pick,
  formatArea,
  formatNumber,
} from './i18n.js';
import { getState, setState, getFilteredProvinces } from './state.js';

const ERA_RANGES = {
  all: [0, 2100],
  cenozoic: [0, 66],
  mesozoic: [66, 252],
  paleozoic: [252, 541],
  proterozoic: [541, 2100],
};

let onSelectProvinceFn = null;

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function applyStaticI18n() {
  const { lang } = getState();
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key, lang);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.setAttribute('placeholder', t(key, lang));
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    el.setAttribute('title', t(key, lang));
  });

  // Update version badge & active language buttons
  const versionBadge = document.getElementById('app-version-badge');
  if (versionBadge) versionBadge.textContent = `v${APP_VERSION}`;
  document.getElementById('lang-pt')?.classList.toggle('is-active', lang === 'pt');
  document.getElementById('lang-en')?.classList.toggle('is-active', lang === 'en');

  // Update about modal body
  const aboutBody = document.getElementById('about-modal-body');
  if (aboutBody) {
    aboutBody.innerHTML = STRINGS[lang]?.aboutHtml || STRINGS.pt.aboutHtml;
  }
}

export function renderExplorer() {
  const state = getState();
  const { lang, colorMode, activeTypes, activeEras, selectedProvinceId } = state;
  const filtered = getFilteredProvinces();

  // Stats strip
  const totalAreaKm2 = filtered.reduce((acc, p) => acc + p.areaKm2, 0);
  const totalPubs = filtered.reduce(
    (acc, p) => acc + (state.publicationsByProvince.get(p.id)?.length || 0),
    0
  );
  const statProv = document.getElementById('stat-provinces');
  const statArea = document.getElementById('stat-area');
  const statPubs = document.getElementById('stat-pubs');
  if (statProv) statProv.textContent = String(filtered.length);
  if (statArea) statArea.textContent = formatNumber(totalAreaKm2 / 1_000_000, lang, 1);
  if (statPubs) statPubs.textContent = String(totalPubs);

  // Color mode buttons
  document.getElementById('color-by-type')?.classList.toggle('is-active', colorMode === 'type');
  document.getElementById('color-by-era')?.classList.toggle('is-active', colorMode === 'era');

  // Interactive Legend / Filter Chips
  const chipsContainer = document.getElementById('legend-chips');
  if (chipsContainer) {
    if (colorMode === 'type') {
      chipsContainer.innerHTML = LIP_TYPES.map((typeKey) => {
        const active = activeTypes.has(typeKey);
        return `
          <button
            type="button"
            class="legend-chip ${active ? '' : 'is-inactive'}"
            data-filter-type="${typeKey}"
            aria-pressed="${active}"
          >
            <span class="chip-swatch" style="background:${LIP_TYPE_COLORS[typeKey]}"></span>
            <span>${t(`type_${typeKey}_short`, lang)}</span>
          </button>
        `;
      }).join('');
    } else {
      chipsContainer.innerHTML = ERAS.map((eraKey) => {
        const active = activeEras.has(eraKey);
        return `
          <button
            type="button"
            class="legend-chip ${active ? '' : 'is-inactive'}"
            data-filter-era="${eraKey}"
            aria-pressed="${active}"
          >
            <span class="chip-swatch" style="background:${ERA_COLORS[eraKey]}"></span>
            <span>${t(`era${eraKey[0].toUpperCase()}${eraKey.slice(1)}`, lang)}</span>
          </button>
        `;
      }).join('');
    }
  }

  // Province Catalog List
  const listEl = document.getElementById('province-list');
  if (listEl) {
    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-state">${t('listEmpty', lang)}</div>`;
    } else {
      listEl.innerHTML = filtered
        .map((p) => {
          const color = colorMode === 'era' ? ERA_COLORS[p.era] : LIP_TYPE_COLORS[p.type];
          const pubsCount = state.publicationsByProvince.get(p.id)?.length || 0;
          const isSelected = p.id === selectedProvinceId;
          const badgeText = p.featured ? `★ ${t('featuredBadge', lang)}` : p.acronym;

          return `
            <button
              type="button"
              role="listitem"
              class="province-card ${p.featured ? 'is-featured' : ''} ${isSelected ? 'is-selected' : ''}"
              data-province-id="${p.id}"
            >
              <div class="pcard-top">
                <div class="pcard-title-wrap">
                  <span class="chip-swatch" style="background:${color}"></span>
                  <span class="pcard-name">${escapeHtml(pick(p.name, lang))}</span>
                </div>
                <span class="pcard-badge ${p.featured ? 'featured' : ''}">${escapeHtml(badgeText)}</span>
              </div>
              <div class="pcard-meta">
                <span>~${p.ageMa.peak} Ma</span>
                <span>${formatArea(p.areaKm2, lang)}</span>
                <span>${pubsCount} ${lang === 'en' ? 'refs' : 'trabs.'}</span>
              </div>
            </button>
          `;
        })
        .join('');
    }
  }
}

export function renderTimeline() {
  const { lang, ageRange, activeEraPreset, mobileTimelineOpen } = getState();
  const [minAge, maxAge] = ageRange;
  const rangeText = `${formatNumber(minAge, lang, 0)} – ${formatNumber(maxAge, lang, 0)} Ma`;

  const labelEl = document.getElementById('age-range-label');
  if (labelEl) labelEl.textContent = rangeText;

  const mobilePill = document.getElementById('mobile-age-pill');
  if (mobilePill) mobilePill.textContent = rangeText;

  document.getElementById('mobile-timeline-toggle')?.setAttribute('aria-expanded', String(mobileTimelineOpen));

  const minSlider = document.getElementById('age-min-slider');
  const maxSlider = document.getElementById('age-max-slider');
  if (minSlider) minSlider.value = String(minAge);
  if (maxSlider) maxSlider.value = String(maxAge);

  const presetsEl = document.getElementById('era-presets');
  if (presetsEl) {
    const keys = [
      { id: 'all', label: t('eraAll', lang) },
      { id: 'cenozoic', label: t('eraCenozoic', lang) },
      { id: 'mesozoic', label: t('eraMesozoic', lang) },
      { id: 'paleozoic', label: t('eraPaleozoic', lang) },
      { id: 'proterozoic', label: t('eraProterozoic', lang) },
    ];
    presetsEl.innerHTML = keys
      .map(
        (k) => `
        <button
          type="button"
          class="era-btn ${activeEraPreset === k.id ? 'is-active' : ''}"
          data-era-preset="${k.id}"
        >${k.label}</button>
      `
      )
      .join('');
  }

  const milestonesEl = document.getElementById('timeline-milestones');
  if (milestonesEl) {
    const items = STRINGS[lang]?.milestones || STRINGS.pt.milestones;
    milestonesEl.innerHTML = items
      .map(
        (m) => `
        <button type="button" class="milestone-pill" data-milestone-province="${m.provinceId}">
          <strong>${m.age}</strong>
          <span>${escapeHtml(m.label)}</span>
        </button>
      `
      )
      .join('');
  }
}

function renderSearchDropdown(query) {
  const dropdown = document.getElementById('search-results');
  const clearBtn = document.getElementById('search-clear-btn');
  if (!dropdown) return;

  const trimmed = query.trim().toLowerCase();
  if (clearBtn) clearBtn.hidden = !trimmed;

  if (!trimmed) {
    dropdown.hidden = true;
    dropdown.innerHTML = '';
    return;
  }

  const { provinces, publications, provincesById, lang } = getState();

  const matchingProvinces = provinces
    .filter((p) => {
      const hay = [
        p.name.pt,
        p.name.en,
        p.acronym,
        p.region.pt,
        p.region.en,
        p.geologicalPeriod.pt,
        p.geologicalPeriod.en,
        ...(p.subunits || []).flatMap((s) => [s.name.pt, s.name.en]),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(trimmed);
    })
    .slice(0, 6);

  const matchingPubs = publications
    .filter((pub) => {
      const hay = [
        pub.title,
        pub.authors.join(' '),
        pub.journal,
        String(pub.year),
        pub.contribution.pt,
        pub.contribution.en,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(trimmed);
    })
    .slice(0, 5);

  if (!matchingProvinces.length && !matchingPubs.length) {
    dropdown.innerHTML = `<div class="empty-state">${t('searchEmpty', lang)}</div>`;
    dropdown.hidden = false;
    return;
  }

  let html = '';
  if (matchingProvinces.length) {
    html += `<div class="search-group-title">${t('searchGroupProvinces', lang)}</div>`;
    html += matchingProvinces
      .map(
        (p) => `
        <button type="button" class="search-item" data-search-province="${p.id}">
          <span class="search-item-title">${escapeHtml(pick(p.name, lang))}</span>
          <span class="search-item-meta">~${p.ageMa.peak} Ma • ${escapeHtml(pick(p.region, lang))}</span>
        </button>
      `
      )
      .join('');
  }

  if (matchingPubs.length) {
    html += `<div class="search-group-title">${t('searchGroupPubs', lang)}</div>`;
    html += matchingPubs
      .map((pub) => {
        const prov = provincesById.get(pub.provinceId);
        return `
          <button type="button" class="search-item" data-search-pub-province="${pub.provinceId}">
            <span class="search-item-title">${escapeHtml(pub.title)}</span>
            <span class="search-item-meta">${escapeHtml(pub.authors[0])} (${pub.year}) • ${escapeHtml(pick(prov?.name, lang))}</span>
          </button>
        `;
      })
      .join('');
  }

  dropdown.innerHTML = html;
  dropdown.hidden = false;
}

export function bindControls({ onSelectProvince, onBasemapChange, onProjectionChange, onResetView }) {
  onSelectProvinceFn = onSelectProvince;

  // Legend / Filter Chips click delegation
  document.getElementById('legend-chips')?.addEventListener('click', (e) => {
    const typeBtn = e.target.closest('[data-filter-type]');
    if (typeBtn) {
      const key = typeBtn.getAttribute('data-filter-type');
      const next = new Set(getState().activeTypes);
      if (next.has(key)) {
        if (next.size > 1) next.delete(key);
      } else {
        next.add(key);
      }
      setState({ activeTypes: next }, 'filter');
      return;
    }

    const eraBtn = e.target.closest('[data-filter-era]');
    if (eraBtn) {
      const key = eraBtn.getAttribute('data-filter-era');
      const next = new Set(getState().activeEras);
      if (next.has(key)) {
        if (next.size > 1) next.delete(key);
      } else {
        next.add(key);
      }
      setState({ activeEras: next }, 'filter');
    }
  });

  // Color Mode toggle
  document.getElementById('color-by-type')?.addEventListener('click', () => {
    setState({ colorMode: 'type' }, 'style');
  });
  document.getElementById('color-by-era')?.addEventListener('click', () => {
    setState({ colorMode: 'era' }, 'style');
  });

  // Sort select
  document.getElementById('sort-select')?.addEventListener('change', (e) => {
    setState({ sortBy: e.target.value }, 'sort');
  });

  // Province card click
  document.getElementById('province-list')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-province-id]');
    if (!card) return;
    const pid = card.getAttribute('data-province-id');
    onSelectProvinceFn?.(pid);
  });

  // Dual Age Sliders
  const minSlider = document.getElementById('age-min-slider');
  const maxSlider = document.getElementById('age-max-slider');
  const onSliderChange = () => {
    let minVal = Number(minSlider.value);
    let maxVal = Number(maxSlider.value);
    if (minVal > maxVal) {
      [minVal, maxVal] = [maxVal, minVal];
    }
    setState({ ageRange: [minVal, maxVal], activeEraPreset: 'custom' }, 'filter');
  };
  minSlider?.addEventListener('input', onSliderChange);
  maxSlider?.addEventListener('input', onSliderChange);

  // Era Preset buttons
  document.getElementById('era-presets')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-era-preset]');
    if (!btn) return;
    const preset = btn.getAttribute('data-era-preset');
    const range = ERA_RANGES[preset] || [0, 2100];
    setState(
      {
        ageRange: [...range],
        activeEraPreset: preset,
        activeEras: new Set(ERAS),
      },
      'filter'
    );
  });

  // Milestones click -> ensure visible and select province
  document.getElementById('timeline-milestones')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-milestone-province]');
    if (!btn) return;
    const pid = btn.getAttribute('data-milestone-province');
    setState(
      {
        activeTypes: new Set(LIP_TYPES),
        activeEras: new Set(ERAS),
        ageRange: [0, 2100],
        activeEraPreset: 'all',
      },
      'filter'
    );
    onSelectProvinceFn?.(pid);
  });

  // Featured Quick-Jump Pill (Paraná–Etendeka / Grupo Serra Geral)
  document.getElementById('featured-jump-btn')?.addEventListener('click', () => {
    setState(
      {
        activeTypes: new Set(LIP_TYPES),
        activeEras: new Set(ERAS),
        ageRange: [0, 2100],
        activeEraPreset: 'all',
      },
      'filter'
    );
    onSelectProvinceFn?.('parana-etendeka', { focusPrimary: true });
  });

  // Global Search
  const searchInput = document.getElementById('global-search');
  const searchDropdown = document.getElementById('search-results');
  searchInput?.addEventListener('input', (e) => renderSearchDropdown(e.target.value));
  searchInput?.addEventListener('focus', (e) => {
    if (e.target.value.trim()) renderSearchDropdown(e.target.value);
  });

  document.getElementById('search-clear-btn')?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    renderSearchDropdown('');
    searchInput?.focus();
  });

  searchDropdown?.addEventListener('click', (e) => {
    const provBtn = e.target.closest('[data-search-province]');
    if (provBtn) {
      const pid = provBtn.getAttribute('data-search-province');
      searchDropdown.hidden = true;
      onSelectProvinceFn?.(pid);
      return;
    }
    const pubBtn = e.target.closest('[data-search-pub-province]');
    if (pubBtn) {
      const pid = pubBtn.getAttribute('data-search-pub-province');
      searchDropdown.hidden = true;
      onSelectProvinceFn?.(pid, { tab: 'publications' });
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.hud-search') && searchDropdown) {
      searchDropdown.hidden = true;
    }
  });

  // Basemap selector
  document.getElementById('basemap-select')?.addEventListener('change', (e) => {
    const value = e.target.value;
    setState({ basemap: value, mobileLayersOpen: false }, 'basemap');
    onBasemapChange?.(value);
  });

  // Projection 2D / 3D
  document.querySelectorAll('[data-proj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const proj = btn.getAttribute('data-proj');
      document.querySelectorAll('[data-proj]').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-proj') === proj);
      });
      setState({ projection: proj }, 'projection');
      onProjectionChange?.(proj);
    });
  });

  // Language PT / EN
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      setState({ lang }, 'lang');
    });
  });

  // Explorer sidebar toggle
  document.getElementById('toggle-explorer-btn')?.addEventListener('click', () => {
    const nextOpen = !getState().explorerOpen;
    setState(
      {
        explorerOpen: nextOpen,
        mobileSearchOpen: false,
        mobileLayersOpen: false,
        mobileTimelineOpen: false,
      },
      'layout'
    );
  });

  bindMobileControls({ onResetView });

  // Reset global view
  document.getElementById('reset-view-btn')?.addEventListener('click', () => onResetView?.());
  document.getElementById('brand-reset')?.addEventListener('click', (e) => {
    e.preventDefault();
    onResetView?.();
  });

  // About Modal
  const aboutModal = document.getElementById('about-modal');
  document.getElementById('about-btn')?.addEventListener('click', () => {
    if (aboutModal) aboutModal.hidden = false;
  });
  document.getElementById('about-close-btn')?.addEventListener('click', () => {
    if (aboutModal) aboutModal.hidden = true;
  });
  aboutModal?.addEventListener('click', (e) => {
    if (e.target === aboutModal) aboutModal.hidden = true;
  });
}

function bindMobileControls({ onResetView }) {
  const searchInput = document.getElementById('global-search');

  document.getElementById('mobile-search-btn')?.addEventListener('click', () => {
    const next = !getState().mobileSearchOpen;
    setState({ mobileSearchOpen: next, mobileLayersOpen: false, mobileTimelineOpen: false }, 'mobile-hud');
    if (next) setTimeout(() => searchInput?.focus(), 40);
  });

  document.getElementById('mobile-layers-btn')?.addEventListener('click', () => {
    const next = !getState().mobileLayersOpen;
    setState({ mobileLayersOpen: next, mobileSearchOpen: false, mobileTimelineOpen: false }, 'mobile-hud');
  });

  document.getElementById('mobile-reset-btn')?.addEventListener('click', () => {
    setState({ mobileLayersOpen: false }, 'mobile-hud');
    onResetView?.();
  });

  document.getElementById('explorer-close-btn')?.addEventListener('click', () => {
    setState({ explorerOpen: false }, 'layout');
  });

  document.getElementById('mobile-timeline-toggle')?.addEventListener('click', () => {
    const next = !getState().mobileTimelineOpen;
    setState({ mobileTimelineOpen: next, mobileSearchOpen: false, mobileLayersOpen: false }, 'mobile-timeline');
  });

  document.getElementById('mobile-backdrop')?.addEventListener('click', () => {
    setState(
      {
        explorerOpen: false,
        mobileSearchOpen: false,
        mobileLayersOpen: false,
        mobileTimelineOpen: false,
      },
      'mobile-backdrop'
    );
  });

  document.addEventListener('click', (e) => {
    if (window.innerWidth > 900) return;
    if (!e.target.closest('#basemap-popover') && !e.target.closest('#mobile-layers-btn')) {
      if (getState().mobileLayersOpen) setState({ mobileLayersOpen: false }, 'mobile-hud');
    }
  });
}
