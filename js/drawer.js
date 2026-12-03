/* ==========================================================================
   LIPedia Province Detail Drawer (KPIs, Characteristics, Studies, Compare)
   ========================================================================== */

import {
  LIP_TYPE_COLORS,
  t,
  pick,
  formatArea,
  formatVolume,
  formatThickness,
} from './i18n.js';
import { getState, setState } from './state.js';
import { renderGroupsSection } from './drawer-groups.js';

let callbacks = {};

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatApa(pub) {
  const authors = pub.authors.join(', ');
  const link = pub.doi ? ` https://doi.org/${pub.doi}` : pub.url ? ` ${pub.url}` : '';
  return `${authors} (${pub.year}). ${pub.title}. ${pub.journal}.${link}`;
}

function formatBibtex(pub) {
  const key = pub.id.replace(/[^a-zA-Z0-9_]/g, '_');
  const authors = pub.authors.join(' and ');
  const doiLine = pub.doi ? `,\n  doi = {${pub.doi}}` : '';
  return `@article{${key},\n  author = {${authors}},\n  title = {${pub.title}},\n  journal = {${pub.journal}},\n  year = {${pub.year}}${doiLine}\n}`;
}

async function copyText(text, toastKey) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (_) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  callbacks.onToast?.(t(toastKey, getState().lang));
}

function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  callbacks.onToast?.(t('toastExported', getState().lang));
}

function renderOverviewTab(prov, lang) {
  const { provinces, selectedGroupId } = getState();
  const maxArea = Math.max(...provinces.map((p) => p.areaKm2));
  const maxVol = Math.max(...provinces.map((p) => p.volumeKm3));
  const areaPct = Math.max(4, Math.round((prov.areaKm2 / maxArea) * 100));
  const volPct = Math.max(4, Math.round((Math.log10(prov.volumeKm3 + 1) / Math.log10(maxVol + 1)) * 100));

  const groupsHtml = renderGroupsSection(prov, selectedGroupId, lang);

  const subunitsHtml =
    !prov.groups?.length && prov.subunits?.length
      ? `
      <section class="info-block">
        <h3>${t('secStratigraphy', lang)}</h3>
        <div class="subunit-list">
          ${prov.subunits
            .map(
              (sub) => `
              <div class="subunit-item">
                <div class="subunit-name">${escapeHtml(pick(sub.name, lang))}</div>
                <div class="subunit-detail">${escapeHtml(pick(sub.detail, lang))}</div>
              </div>
            `
            )
            .join('')}
        </div>
      </section>
    `
      : '';

  return `
    <section class="info-block">
      <h3>${t('secSummary', lang)}</h3>
      <p>${escapeHtml(pick(prov.summary, lang))}</p>
    </section>

    ${groupsHtml}

    ${subunitsHtml}

    <section class="info-block">
      <h3>${t('secLithology', lang)}</h3>
      <p>${escapeHtml(pick(prov.lithology, lang))}</p>
    </section>

    <section class="info-block">
      <h3>${t('secGeodynamics', lang)}</h3>
      <p>${escapeHtml(pick(prov.geodynamics, lang))}</p>
    </section>

    <section class="info-block">
      <h3>${t('secImpact', lang)}</h3>
      <p>${escapeHtml(pick(prov.environmentalImpact, lang))}</p>
    </section>

    <section class="info-block">
      <h3>${t('secMinerals', lang)}</h3>
      <p>${escapeHtml(pick(prov.mineralResources, lang))}</p>
    </section>

    <section class="info-block">
      <h3>${t('secRelativeScale', lang)}</h3>
      <div class="scale-bar-group">
        <div>
          <div class="scale-row-head">
            <span>${t('scaleAreaLabel', lang)}</span>
            <strong>${formatArea(prov.areaKm2, lang)}</strong>
          </div>
          <div class="scale-track"><div class="scale-fill" style="width:${areaPct}%"></div></div>
        </div>
        <div>
          <div class="scale-row-head">
            <span>${t('scaleVolLabel', lang)} (log)</span>
            <strong>${formatVolume(prov.volumeKm3, lang)}</strong>
          </div>
          <div class="scale-track"><div class="scale-fill cyan" style="width:${volPct}%"></div></div>
        </div>
      </div>
    </section>
  `;
}

function buildPublicationsCardsHtml(provId) {
  const { publicationsByProvince, pubTopicFilter, pubSearchQuery, lang } = getState();
  const allPubs = publicationsByProvince.get(provId) || [];
  const q = pubSearchQuery.trim().toLowerCase();

  const filtered = allPubs.filter((pub) => {
    if (pubTopicFilter !== 'all' && !pub.topics.includes(pubTopicFilter)) return false;
    if (q) {
      const hay = [
        pub.title,
        pub.authors.join(' '),
        pub.journal,
        String(pub.year),
        pick(pub.contribution, lang),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    return `<div class="empty-state">${t('pubEmpty', lang)}</div>`;
  }

  return filtered
    .map((pub) => {
      const href = pub.doi ? `https://doi.org/${pub.doi}` : pub.url;
      const linkLabel = pub.doi ? `${t('openDoi', lang)}: ${pub.doi}` : t('openScholar', lang);
      return `
        <article class="pub-card">
          <div class="pub-meta-top">
            <span class="pub-year">${pub.year}</span>
            <span class="pub-journal">${escapeHtml(pub.journal)}</span>
          </div>
          <h4 class="pub-title">${escapeHtml(pub.title)}</h4>
          <div class="pub-authors">${escapeHtml(pub.authors.join('; '))}</div>
          <p class="pub-contribution">${escapeHtml(pick(pub.contribution, lang))}</p>
          <div class="pub-tags">
            ${pub.topics.map((topic) => `<span class="pub-tag">${escapeHtml(t(`topic_${topic}`, lang))}</span>`).join('')}
          </div>
          <div class="pub-actions">
            <a class="pub-link-btn" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">
              ${escapeHtml(linkLabel)} ↗
            </a>
            <button type="button" class="pub-copy-btn" data-copy-apa="${pub.id}">${t('copyApa', lang)}</button>
            <button type="button" class="pub-copy-btn" data-copy-bibtex="${pub.id}">${t('copyBibtex', lang)}</button>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderPublicationsTab(prov, lang) {
  const { publicationsByProvince, pubTopicFilter, pubSearchQuery } = getState();
  const pubs = publicationsByProvince.get(prov.id) || [];
  const topicSet = new Set();
  pubs.forEach((p) => p.topics.forEach((topic) => topicSet.add(topic)));
  const topics = ['all', ...Array.from(topicSet)];

  return `
    <div class="pub-toolbar">
      <input
        id="pub-search-input"
        class="pub-search"
        type="search"
        value="${escapeHtml(pubSearchQuery)}"
        placeholder="${escapeHtml(t('pubSearchPlaceholder', lang))}"
      />
      <div class="topic-pills" id="pub-topic-pills">
        ${topics
          .map(
            (topic) => `
            <button
              type="button"
              class="topic-pill ${pubTopicFilter === topic ? 'is-active' : ''}"
              data-pub-topic="${topic}"
            >${escapeHtml(t(`topic_${topic}`, lang))}</button>
          `
          )
          .join('')}
      </div>
    </div>
    <div class="pub-list" id="pub-cards-list">
      ${buildPublicationsCardsHtml(prov.id)}
    </div>
  `;
}

function renderCompareTab(prov, lang) {
  const state = getState();
  const others = state.provinces.filter((p) => p.id !== prov.id);
  let targetId = state.compareWithId;
  if (!targetId || targetId === prov.id) {
    targetId = prov.id === 'parana-etendeka' ? 'siberian-traps' : 'parana-etendeka';
  }
  const other = state.provincesById.get(targetId) || others[0];
  const pubsA = state.publicationsByProvince.get(prov.id)?.length || 0;
  const pubsB = state.publicationsByProvince.get(other.id)?.length || 0;

  return `
    <section class="info-block">
      <h3>${t('compareHeading', lang)}</h3>
      <label for="compare-select" style="font-size:12px;color:var(--text-secondary)">${t('compareWith', lang)}</label>
      <select id="compare-select" class="compare-select">
        ${others
          .map(
            (p) =>
              `<option value="${p.id}" ${p.id === other.id ? 'selected' : ''}>${escapeHtml(pick(p.name, lang))} (~${p.ageMa.peak} Ma)</option>`
          )
          .join('')}
      </select>

      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>${t('colMetric', lang)}</th>
              <th>${escapeHtml(prov.acronym)}</th>
              <th>${escapeHtml(other.acronym)}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${t('metricType', lang)}</td>
              <td>${escapeHtml(t(`type_${prov.type}_short`, lang))}</td>
              <td>${escapeHtml(t(`type_${other.type}_short`, lang))}</td>
            </tr>
            <tr>
              <td>${t('metricAge', lang)}</td>
              <td class="mono">~${prov.ageMa.peak} Ma</td>
              <td class="mono">~${other.ageMa.peak} Ma</td>
            </tr>
            <tr>
              <td>${t('metricArea', lang)}</td>
              <td class="mono">${formatArea(prov.areaKm2, lang)}</td>
              <td class="mono">${formatArea(other.areaKm2, lang)}</td>
            </tr>
            <tr>
              <td>${t('metricOrigArea', lang)}</td>
              <td class="mono">${formatArea(prov.originalAreaKm2, lang)}</td>
              <td class="mono">${formatArea(other.originalAreaKm2, lang)}</td>
            </tr>
            <tr>
              <td>${t('metricVolume', lang)}</td>
              <td class="mono">${formatVolume(prov.volumeKm3, lang)}</td>
              <td class="mono">${formatVolume(other.volumeKm3, lang)}</td>
            </tr>
            <tr>
              <td>${t('metricThickness', lang)}</td>
              <td class="mono">${formatThickness(prov.maxThicknessM, lang)}</td>
              <td class="mono">${formatThickness(other.maxThicknessM, lang)}</td>
            </tr>
            <tr>
              <td>${t('metricPubs', lang)}</td>
              <td class="mono">${pubsA}</td>
              <td class="mono">${pubsB}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="info-block">
      <h3>${t('exportHeading', lang)}</h3>
      <div class="export-row">
        <button type="button" class="action-pill" id="export-json-btn">⬇ ${t('exportJson', lang)}</button>
        <button type="button" class="action-pill" id="export-geojson-btn">⬇ ${t('exportGeojson', lang)}</button>
      </div>
    </section>
  `;
}

export function renderDrawer() {
  const shell = document.getElementById('app');
  const drawer = document.getElementById('detail-drawer');
  const content = document.getElementById('drawer-content');
  if (!shell || !drawer || !content) return;

  const state = getState();
  const { selectedProvinceId, lang, activeTab } = state;

  if (!selectedProvinceId) {
    shell.classList.remove('drawer-open');
    drawer.setAttribute('aria-hidden', 'true');
    return;
  }

  const prov = state.provincesById.get(selectedProvinceId);
  if (!prov) return;

  shell.classList.add('drawer-open');
  drawer.setAttribute('aria-hidden', 'false');

  const typeColor = LIP_TYPE_COLORS[prov.type] || '#f97316';
  const pubsCount = state.publicationsByProvince.get(prov.id)?.length || 0;

  let tabBody = '';
  if (activeTab === 'overview') tabBody = renderOverviewTab(prov, lang);
  else if (activeTab === 'publications') tabBody = renderPublicationsTab(prov, lang);
  else tabBody = renderCompareTab(prov, lang);

  const focusSerraBtn =
    prov.id === 'parana-etendeka'
      ? `<button type="button" class="action-pill" id="focus-primary-btn">⌖ ${t('focusSerraGeral', lang)}</button>`
      : '';

  const isPeek = state.drawerSnap === 'peek';
  const isFull = state.drawerSnap === 'full';
  const minLabel = isPeek ? t('sheetExpand', lang) : t('sheetCollapse', lang);
  const maxLabel = isFull ? t('sheetCollapse', lang) : t('sheetExpand', lang);

  content.innerHTML = `
    <div class="sheet-handle-bar" aria-label="${escapeHtml(t('sheetDragAria', lang))}">
      <div class="sheet-drag-pill" aria-hidden="true"></div>
      <div class="sheet-bar-row">
        <div class="sheet-bar-meta">
          <span class="chip-swatch" style="background:${typeColor}"></span>
          <span class="sheet-bar-title">${escapeHtml(pick(prov.name, lang))}</span>
          <span class="sheet-bar-age">~${prov.ageMa.peak} Ma</span>
        </div>
        <div class="sheet-bar-actions">
          <button type="button" class="icon-btn" id="sheet-min-btn" title="${escapeHtml(minLabel)}" aria-label="${escapeHtml(minLabel)}">${isPeek ? '▲' : '▼'}</button>
          <button type="button" class="icon-btn" id="sheet-max-btn" title="${escapeHtml(maxLabel)}" aria-label="${escapeHtml(maxLabel)}">${isFull ? '↙' : '↗'}</button>
          <button type="button" class="icon-btn" id="sheet-close-btn" aria-label="${escapeHtml(t('closePanel', lang))}">&times;</button>
        </div>
      </div>
    </div>

    <div class="drawer-scroll-mobile">
      <div class="drawer-header">
        <div class="drawer-header-top">
          <div class="badge-row">
            <span class="type-badge" style="color:${typeColor};background:${typeColor}22;border-color:${typeColor}55">
              ${escapeHtml(t(`type_${prov.type}`, lang))}
            </span>
            ${prov.featured ? `<span class="pcard-badge featured">★ ${t('featuredBadge', lang)}</span>` : ''}
          </div>
          <div class="drawer-actions">
            <button type="button" class="icon-btn" id="drawer-close-btn" aria-label="${escapeHtml(t('closePanel', lang))}">&times;</button>
          </div>
        </div>

        <h2 class="drawer-title">${escapeHtml(pick(prov.name, lang))}</h2>
        <p class="drawer-region">${escapeHtml(pick(prov.region, lang))}</p>

        <div class="drawer-quick-links">
          ${focusSerraBtn}
          <button type="button" class="action-pill" id="fit-province-btn">⤢ ${t('fitFullProvince', lang)}</button>
          <button type="button" class="action-pill" id="share-province-btn">🔗 ${t('shareLink', lang)}</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${t('kpiArea', lang)}</div>
          <div class="kpi-value">${formatArea(prov.areaKm2, lang)}</div>
          <div class="kpi-sub">${t('kpiOrigArea', lang)}: ${formatArea(prov.originalAreaKm2, lang)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('kpiAge', lang)}</div>
          <div class="kpi-value">~${prov.ageMa.peak} Ma</div>
          <div class="kpi-sub">${escapeHtml(pick(prov.geologicalPeriod, lang))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('kpiVolume', lang)}</div>
          <div class="kpi-value">${formatVolume(prov.volumeKm3, lang)}</div>
          <div class="kpi-sub">${t('kpiDuration', lang)}: ~${prov.ageMa.durationMyr} Myr</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('kpiThickness', lang)}</div>
          <div class="kpi-value">${formatThickness(prov.maxThicknessM, lang)}</div>
          <div class="kpi-sub">${prov.ageMa.min}–${prov.ageMa.max} Ma</div>
        </div>
      </div>

      <div class="drawer-tabs" role="tablist">
        <button type="button" role="tab" class="tab-btn ${activeTab === 'overview' ? 'is-active' : ''}" data-drawer-tab="overview">
          ${t('tabOverview', lang)}
        </button>
        <button type="button" role="tab" class="tab-btn ${activeTab === 'publications' ? 'is-active' : ''}" data-drawer-tab="publications">
          ${t('tabPublications', lang)}
          <span class="tab-count">${pubsCount}</span>
        </button>
        <button type="button" role="tab" class="tab-btn ${activeTab === 'compare' ? 'is-active' : ''}" data-drawer-tab="compare">
          ${t('tabCompare', lang)}
        </button>
      </div>

      <div class="drawer-body">
        ${tabBody}
      </div>
    </div>
  `;
}

export function bindDrawerEvents(cbs) {
  callbacks = cbs;
  const content = document.getElementById('drawer-content');
  if (!content) return;

  content.addEventListener('click', (e) => {
    const state = getState();
    const prov = state.provincesById.get(state.selectedProvinceId);
    if (!prov) return;

    if (e.target.closest('#drawer-close-btn')) {
      callbacks.onClose?.();
      return;
    }

    if (e.target.closest('#fit-province-btn')) {
      callbacks.onFitProvince?.(prov, false);
      return;
    }

    if (e.target.closest('#focus-primary-btn')) {
      callbacks.onFitProvince?.(prov, true);
      return;
    }

    if (e.target.closest('#share-province-btn')) {
      const shareUrl = `${window.location.origin}${window.location.pathname}#province=${prov.id}`;
      copyText(shareUrl, 'toastLinkCopied');
      return;
    }

    const tabBtn = e.target.closest('[data-drawer-tab]');
    if (tabBtn) {
      setState({ activeTab: tabBtn.getAttribute('data-drawer-tab') }, 'drawer-tab');
      return;
    }

    const groupBtn = e.target.closest('[data-province-group]');
    if (groupBtn) {
      const gid = groupBtn.getAttribute('data-province-group');
      setState({ selectedGroupId: state.selectedGroupId === gid ? null : gid }, 'drawer-group');
      return;
    }

    const focusGroupBtn = e.target.closest('[data-focus-group]');
    if (focusGroupBtn) {
      const gid = focusGroupBtn.getAttribute('data-focus-group');
      const grp = prov.groups?.find((g) => g.id === gid);
      if (grp?.bbox) callbacks.onFitProvince?.(prov, false, grp.bbox);
      return;
    }

    const topicBtn = e.target.closest('[data-pub-topic]');
    if (topicBtn) {
      setState({ pubTopicFilter: topicBtn.getAttribute('data-pub-topic') }, 'drawer-pub-filter');
      return;
    }

    const apaBtn = e.target.closest('[data-copy-apa]');
    if (apaBtn) {
      const pub = state.publications.find((p) => p.id === apaBtn.getAttribute('data-copy-apa'));
      if (pub) copyText(formatApa(pub), 'toastApaCopied');
      return;
    }

    const bibBtn = e.target.closest('[data-copy-bibtex]');
    if (bibBtn) {
      const pub = state.publications.find((p) => p.id === bibBtn.getAttribute('data-copy-bibtex'));
      if (pub) copyText(formatBibtex(pub), 'toastBibtexCopied');
      return;
    }

    if (e.target.closest('#export-json-btn')) {
      const payload = {
        province: prov,
        publications: state.publicationsByProvince.get(prov.id) || [],
      };
      downloadBlob(`${prov.id}-lipedia.json`, JSON.stringify(payload, null, 2), 'application/json');
      return;
    }

    if (e.target.closest('#export-geojson-btn')) {
      const feat = state.geojson?.features.find((f) => f.properties.id === prov.id);
      if (feat) {
        const fc = {
          type: 'FeatureCollection',
          features: [{ ...feat, properties: { ...feat.properties, ...prov } }],
        };
        downloadBlob(`${prov.id}.geojson`, JSON.stringify(fc, null, 2), 'application/geo+json');
      }
    }
  });

  // Live search inside Publications tab without losing input focus
  content.addEventListener('input', (e) => {
    if (e.target.id === 'pub-search-input') {
      setState({ pubSearchQuery: e.target.value }, 'drawer-pub-search');
      const state = getState();
      const listEl = document.getElementById('pub-cards-list');
      if (listEl && state.selectedProvinceId) {
        listEl.innerHTML = buildPublicationsCardsHtml(state.selectedProvinceId);
      }
    }
  });

  // Compare province select
  content.addEventListener('change', (e) => {
    if (e.target.id === 'compare-select') {
      setState({ compareWithId: e.target.value }, 'drawer-compare');
    }
  });
}
