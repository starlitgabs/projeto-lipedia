/* ==========================================================================
   LIPedia About Modal & General LIP References Section
   ========================================================================== */

import { STRINGS, t } from './i18n.js';
import { getState, setState } from './state.js';
import {
  escapeHtml,
  filterPublications,
  buildTopicPillsHtml,
  buildPublicationCardsHtml,
  copyPublicationCitation,
} from './publications-ui.js';

let onToastFn = null;

function buildGeneralCardsMarkup() {
  const { generalPublications, generalTopicFilter, generalSearchQuery, highlightedGeneralPubId, lang } =
    getState();
  const filtered = filterPublications(generalPublications, generalTopicFilter, generalSearchQuery, lang);
  return buildPublicationCardsHtml(filtered, lang, { highlightedId: highlightedGeneralPubId });
}

export function renderAboutModal() {
  const modal = document.getElementById('about-modal');
  const body = document.getElementById('about-modal-body');
  if (!modal || !body) return;

  const { aboutModalOpen, aboutModalTab, generalPublications, generalTopicFilter, generalSearchQuery, lang } =
    getState();

  modal.hidden = !aboutModalOpen;
  if (!aboutModalOpen) return;

  document.querySelectorAll('[data-about-tab]').forEach((btn) => {
    const active = btn.getAttribute('data-about-tab') === aboutModalTab;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  const countBadge = document.getElementById('general-refs-tab-count');
  if (countBadge) countBadge.textContent = String(generalPublications.length);

  if (aboutModalTab === 'about') {
    body.innerHTML = STRINGS[lang]?.aboutHtml || STRINGS.pt.aboutHtml;
    return;
  }

  body.innerHTML = `
    <p class="general-refs-intro">${escapeHtml(t('generalRefsIntro', lang))}</p>
    <div class="pub-toolbar general-refs-toolbar">
      <input
        id="general-pub-search"
        class="pub-search"
        type="search"
        value="${escapeHtml(generalSearchQuery)}"
        placeholder="${escapeHtml(t('generalSearchPlaceholder', lang))}"
      />
      <div class="topic-pills" id="general-topic-pills">
        ${buildTopicPillsHtml(generalPublications, generalTopicFilter, 'data-general-topic', lang)}
      </div>
    </div>
    <div class="pub-list" id="general-cards-list">
      ${buildGeneralCardsMarkup()}
    </div>
  `;
}

export function openAboutModal(tab = 'about', { highlightPubId = null } = {}) {
  setState(
    {
      aboutModalOpen: true,
      aboutModalTab: tab,
      generalTopicFilter: highlightPubId ? 'all' : getState().generalTopicFilter,
      generalSearchQuery: highlightPubId ? '' : getState().generalSearchQuery,
      highlightedGeneralPubId: highlightPubId,
      mobileSearchOpen: false,
      mobileLayersOpen: false,
    },
    'about-modal'
  );

  if (highlightPubId) {
    requestAnimationFrame(() => {
      const target = document.querySelector(`#general-cards-list [data-pub-id="${highlightPubId}"]`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}

export function closeAboutModal() {
  if (!getState().aboutModalOpen) return;
  setState({ aboutModalOpen: false, highlightedGeneralPubId: null }, 'about-modal');
}

export function bindGeneralRefs({ onToast }) {
  onToastFn = onToast;

  document.getElementById('about-btn')?.addEventListener('click', () => openAboutModal('about'));
  document.getElementById('about-close-btn')?.addEventListener('click', closeAboutModal);

  const modal = document.getElementById('about-modal');
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeAboutModal();
      return;
    }
    const tabBtn = e.target.closest('[data-about-tab]');
    if (tabBtn) {
      setState(
        { aboutModalTab: tabBtn.getAttribute('data-about-tab'), highlightedGeneralPubId: null },
        'about-modal'
      );
      return;
    }
    const topicBtn = e.target.closest('[data-general-topic]');
    if (topicBtn) {
      setState(
        { generalTopicFilter: topicBtn.getAttribute('data-general-topic'), highlightedGeneralPubId: null },
        'about-modal'
      );
      return;
    }
    const apaBtn = e.target.closest('[data-copy-apa]');
    if (apaBtn) {
      copyPublicationCitation(
        apaBtn.getAttribute('data-copy-apa'),
        'apa',
        getState().generalPublications,
        getState().lang,
        onToastFn
      );
      return;
    }
    const bibBtn = e.target.closest('[data-copy-bibtex]');
    if (bibBtn) {
      copyPublicationCitation(
        bibBtn.getAttribute('data-copy-bibtex'),
        'bibtex',
        getState().generalPublications,
        getState().lang,
        onToastFn
      );
    }
  });

  modal?.addEventListener('input', (e) => {
    if (e.target.id !== 'general-pub-search') return;
    setState({ generalSearchQuery: e.target.value, highlightedGeneralPubId: null }, 'general-pub-search');
    const listEl = document.getElementById('general-cards-list');
    if (listEl) listEl.innerHTML = buildGeneralCardsMarkup();
  });

  document.getElementById('general-refs-shortcut')?.addEventListener('click', () => {
    openAboutModal('references');
  });
}
