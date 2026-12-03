/* ==========================================================================
   LIPedia Mobile Bottom-Sheet Controller (peek / half / full snap & drag)
   ========================================================================== */

import { getState, setState } from './state.js';

const SNAP_UP = { peek: 'half', half: 'full', full: 'full' };
const SNAP_DOWN = { full: 'half', half: 'peek', peek: 'peek' };
const DRAG_THRESHOLD_PX = 36;
const DISMISS_THRESHOLD_PX = 84;

export function initMobileSheet({ onClose, onSnapChange }) {
  const container = document.getElementById('drawer-content');
  if (!container) return;

  let dragStartY = null;

  container.addEventListener('click', (e) => {
    const { drawerSnap } = getState();

    if (e.target.closest('#sheet-close-btn')) {
      onClose?.();
      return;
    }

    if (e.target.closest('#sheet-min-btn')) {
      const next = drawerSnap === 'peek' ? 'half' : 'peek';
      setState({ drawerSnap: next }, 'sheet-snap');
      onSnapChange?.(next);
      return;
    }

    if (e.target.closest('#sheet-max-btn')) {
      const next = drawerSnap === 'full' ? 'half' : 'full';
      setState({ drawerSnap: next }, 'sheet-snap');
      onSnapChange?.(next);
    }
  });

  container.addEventListener('pointerdown', (e) => {
    if (window.innerWidth > 900) return;
    if (!e.target.closest('.sheet-handle-bar')) return;
    if (e.target.closest('button')) return;
    dragStartY = e.clientY;
  });

  window.addEventListener('pointerup', (e) => {
    if (dragStartY === null) return;
    const deltaY = e.clientY - dragStartY;
    dragStartY = null;

    if (Math.abs(deltaY) < DRAG_THRESHOLD_PX) return;

    const { drawerSnap } = getState();
    if (deltaY > DISMISS_THRESHOLD_PX && drawerSnap === 'peek') {
      onClose?.();
      return;
    }

    const next = deltaY < 0 ? SNAP_UP[drawerSnap] || 'half' : SNAP_DOWN[drawerSnap] || 'peek';
    if (next !== drawerSnap) {
      setState({ drawerSnap: next }, 'sheet-snap');
      onSnapChange?.(next);
    }
  });

  window.addEventListener('pointercancel', () => {
    dragStartY = null;
  });
}
