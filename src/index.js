import { debugLog } from './debug.js';
import { getCreatioPageType } from './pageDetection.js';
import { checkCreatioPageAndCreateMenu, monitorButtons, setupObserver, initDebugHelper } from './observer.js';
import { initLoginNews } from './news/loginStrip.js';
import { initPasswordPanel } from './passwordPanel.js';

// On login pages only the developer news strip runs (login/login.js builds the profile row)
const initialType = getCreatioPageType();
if (initialType === 'login') {
  initLoginNews().catch(error => console.error('[Clio Satellite] Developer news failed:', error));
} else {
  // Offer to replace a weak or expired password after a login with a saved profile
  initPasswordPanel().catch(error => console.error('[Clio Satellite] Password panel failed:', error.message));

  // Initial check after page settles
  setTimeout(() => checkCreatioPageAndCreateMenu(), 1000);

  // Check on DOM ready and full load
  document.addEventListener('DOMContentLoaded', () => {
    debugLog('DOMContentLoaded');
    checkCreatioPageAndCreateMenu();
  });

  window.addEventListener('load', () => {
    debugLog('Window load');
    checkCreatioPageAndCreateMenu();
  });

  // Periodic check for dynamically loaded Creatio content
  let checkCount = 0;
  const checkInterval = setInterval(() => {
    checkCount++;
    const done = checkCreatioPageAndCreateMenu();
    if (done || checkCount >= 20) clearInterval(checkInterval);
  }, 1000);

  // MutationObserver for SPA navigation
  setupObserver();

  // Restore buttons if removed by host app
  setInterval(monitorButtons, 2000);

  // Dev helper available in browser console
  initDebugHelper();
}
