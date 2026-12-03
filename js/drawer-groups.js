/* ==========================================================================
   LIPedia Province Group Switcher & Detail Renderer
   ========================================================================== */

import { t, pick, formatArea, formatThickness } from './i18n.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderGroupDetailCard(grp, lang) {
  const m = grp.metrics || {};
  const stratHtml = (grp.stratigraphy || [])
    .map(
      (item) => `
      <div class="subunit-item">
        <div class="subunit-name">${escapeHtml(pick(item.name, lang))}</div>
        <div class="subunit-detail">${escapeHtml(pick(item.detail, lang))}</div>
      </div>
    `
    )
    .join('');

  return `
    <article class="group-detail-card" aria-live="polite">
      <div class="group-detail-head">
        <div>
          <h4 class="group-detail-title">${escapeHtml(pick(grp.name, lang))}</h4>
          <p class="group-detail-sub">${escapeHtml(pick(grp.subtitle, lang))}</p>
        </div>
        ${
          grp.bbox
            ? `<button type="button" class="action-pill" data-focus-group="${grp.id}">⌖ ${t('groupFocusMap', lang)}</button>`
            : ''
        }
      </div>

      <div class="group-kpis">
        <div class="group-kpi">
          <div class="group-kpi-label">${t('kpiArea', lang)}</div>
          <div class="group-kpi-val">${formatArea(m.areaKm2 || 0, lang)}</div>
        </div>
        <div class="group-kpi">
          <div class="group-kpi-label">${t('groupShare', lang)}</div>
          <div class="group-kpi-val">${escapeHtml(m.volumeShare || '—')}</div>
        </div>
        <div class="group-kpi">
          <div class="group-kpi-label">${t('kpiThickness', lang)}</div>
          <div class="group-kpi-val">${formatThickness(m.maxThicknessM || 0, lang)}</div>
        </div>
        <div class="group-kpi">
          <div class="group-kpi-label">${t('kpiAge', lang)}</div>
          <div class="group-kpi-val">${escapeHtml(m.ageRange || '—')}</div>
        </div>
      </div>

      <div class="group-subblock">
        <h4>${t('groupRegionLabel', lang)}</h4>
        <p>${escapeHtml(pick(grp.region, lang))}</p>
      </div>

      <div class="group-subblock">
        <h4>${t('secSummary', lang)}</h4>
        <p>${escapeHtml(pick(grp.summary, lang))}</p>
      </div>

      <div class="group-subblock">
        <h4>${t('secLithology', lang)}</h4>
        <p>${escapeHtml(pick(grp.lithology, lang))}</p>
      </div>

      <div class="group-subblock">
        <h4>${t('groupStratigraphy', lang)}</h4>
        <div class="subunit-list">${stratHtml}</div>
      </div>

      <div class="group-subblock">
        <h4>${t('secMinerals', lang)}</h4>
        <p>${escapeHtml(pick(grp.mineralResources, lang))}</p>
      </div>
    </article>
  `;
}

export function renderGroupsSection(prov, selectedGroupId, lang) {
  if (!prov.groups?.length) return '';

  const activeGroup = prov.groups.find((g) => g.id === selectedGroupId) || null;
  const buttonsHtml = prov.groups
    .map((grp) => {
      const active = activeGroup?.id === grp.id;
      return `
        <button
          type="button"
          class="group-btn ${active ? 'is-active' : ''}"
          data-province-group="${grp.id}"
          aria-pressed="${active}"
        >
          <span class="group-btn-title">${escapeHtml(pick(grp.name, lang))}</span>
          <span class="group-btn-sub">${escapeHtml(pick(grp.subtitle, lang))}</span>
        </button>
      `;
    })
    .join('');

  return `
    <section class="info-block group-section">
      <h3>${t('secSubgroups', lang)}</h3>
      <p class="group-hint">${t('groupSelectHint', lang)}</p>
      <div class="group-btn-grid">${buttonsHtml}</div>
      ${activeGroup ? renderGroupDetailCard(activeGroup, lang) : ''}
    </section>
  `;
}
