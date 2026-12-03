/* ==========================================================================
   LIPedia Province Drawer — Collapsible KPI Metrics Section
   ========================================================================== */

import { t, pick, formatArea, formatVolume, formatThickness } from './i18n.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Renders the collapsible KPI grid (area, age, volume, max thickness) with a
 * compact single-line summary when collapsed to maximize reading space.
 */
export function renderKpiSection(prov, collapsed, lang) {
  const toggleLabel = collapsed ? t('kpiExpand', lang) : t('kpiCollapse', lang);
  const summary = `${formatArea(prov.areaKm2, lang)} · ~${prov.ageMa.peak} Ma · ${formatVolume(prov.volumeKm3, lang)} · ${formatThickness(prov.maxThicknessM, lang)}`;

  return `
    <section class="kpi-section ${collapsed ? 'is-collapsed' : ''}">
      <button
        type="button"
        id="kpi-toggle-btn"
        class="kpi-toggle-btn"
        aria-expanded="${!collapsed}"
        aria-controls="drawer-kpi-grid"
        title="${collapsed ? escapeHtml(summary) : escapeHtml(toggleLabel)}"
      >
        <span class="kpi-toggle-left">
          ${
            collapsed
              ? `<span class="kpi-collapsed-summary">${escapeHtml(summary)}</span>`
              : `<span class="kpi-toggle-title">${escapeHtml(t('kpiSectionTitle', lang))}</span>`
          }
        </span>
        <span class="kpi-toggle-action">
          <span>${escapeHtml(toggleLabel)}</span>
          <span class="kpi-toggle-chevron" aria-hidden="true">${collapsed ? '▾' : '▴'}</span>
        </span>
      </button>

      <div id="drawer-kpi-grid" class="kpi-grid" ${collapsed ? 'hidden' : ''}>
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
    </section>
  `;
}
