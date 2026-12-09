/* ==========================================================================
   LIPedia Shared Publications UI & Citation Helpers
   ========================================================================== */

import { t, pick } from './i18n.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function formatApa(pub) {
  const authors = pub.authors.join(', ');
  const link = pub.doi ? ` https://doi.org/${pub.doi}` : pub.url ? ` ${pub.url}` : '';
  return `${authors} (${pub.year}). ${pub.title}. ${pub.journal}.${link}`;
}

export function formatBibtex(pub) {
  const key = pub.id.replace(/[^a-zA-Z0-9_]/g, '_');
  const authors = pub.authors.join(' and ');
  const doiLine = pub.doi ? `,\n  doi = {${pub.doi}}` : '';
  return `@article{${key},\n  author = {${authors}},\n  title = {${pub.title}},\n  journal = {${pub.journal}},\n  year = {${pub.year}}${doiLine}\n}`;
}

export async function copyToClipboard(text) {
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
}

export async function copyPublicationCitation(pubId, mode, publications, lang, onToast) {
  const pub = publications.find((p) => p.id === pubId);
  if (!pub) return;
  const text = mode === 'apa' ? formatApa(pub) : formatBibtex(pub);
  const toastKey = mode === 'apa' ? 'toastApaCopied' : 'toastBibtexCopied';
  await copyToClipboard(text);
  onToast?.(t(toastKey, lang));
}

export function filterPublications(pubs, topicFilter, searchQuery, lang) {
  const q = searchQuery.trim().toLowerCase();
  return pubs.filter((pub) => {
    if (topicFilter !== 'all' && !pub.topics.includes(topicFilter)) return false;
    if (!q) return true;
    const hay = [
      pub.title,
      pub.authors.join(' '),
      pub.journal,
      String(pub.year),
      pick(pub.contribution, lang),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function buildTopicPillsHtml(pubs, activeTopic, dataAttr, lang) {
  const topicSet = new Set();
  pubs.forEach((p) => p.topics.forEach((topic) => topicSet.add(topic)));
  const topics = ['all', ...Array.from(topicSet)];

  return topics
    .map(
      (topic) => `
      <button
        type="button"
        class="topic-pill ${activeTopic === topic ? 'is-active' : ''}"
        ${dataAttr}="${topic}"
      >${escapeHtml(t(`topic_${topic}`, lang))}</button>
    `
    )
    .join('');
}

export function buildPublicationCardsHtml(pubs, lang, { highlightedId = null } = {}) {
  if (!pubs.length) {
    return `<div class="empty-state">${t('pubEmpty', lang)}</div>`;
  }

  return pubs
    .map((pub) => {
      const href = pub.doi ? `https://doi.org/${pub.doi}` : pub.url;
      const linkLabel = pub.doi ? `${t('openDoi', lang)}: ${pub.doi}` : t('openScholar', lang);
      const isHighlighted = highlightedId && pub.id === highlightedId;
      return `
        <article class="pub-card ${isHighlighted ? 'is-highlighted' : ''}" data-pub-id="${escapeHtml(pub.id)}">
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
