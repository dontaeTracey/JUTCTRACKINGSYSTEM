import { isDemoMode } from './supabase.js';

function showAppError(error) {
  const notice = document.getElementById("app-error");
  if (!notice) return;
  notice.hidden = false;
  notice.textContent = "The bus information could not be loaded. " + error.message;
}

const notice = document.createElement('p');
notice.className = 'prototype-notice';
notice.textContent = isDemoMode()
  ? 'Local demo · Data is saved only in this browser.'
  : 'Academic demo · Not official JUTC service information.';
document.querySelector('.site-header')?.after(notice);

async function initializePage() {
  try {
    if (document.body.dataset.page === 'home') await (await import('./home.js')).initHome();
    if (document.body.dataset.page === 'admin') await (await import('./admin.js')).initAdmin();
    if (document.body.dataset.page === 'driver') await (await import('./driver.js')).initDriver();
  } catch (error) {
    console.error("Could not initialize the JUTC bus tracker demonstration.", error);
    showAppError(error);
  } finally {
    // Ends the loading shimmer on empty lists (see style.css).
    document.documentElement.dataset.jutcReady = 'true';
    scrollToLinkedSection();
  }
}

// The browser jumps to a #section link before the routes and stops load,
// and the loaded content then pushes the section down the page. Jump again
// once the page is ready so links such as index.html#tracker land correctly.
function scrollToLinkedSection() {
  const hash = globalThis.window?.location?.hash ?? '';
  const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  target?.scrollIntoView?.({ block: 'start' });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializePage, { once: true });
else await initializePage();
