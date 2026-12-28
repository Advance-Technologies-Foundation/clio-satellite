// Option of the profile dropdown → { profile, password }. Kept here and not in data-* attributes, because
// the page can read and rewrite those.
const optionProfiles = new WeakMap();

// True while the extension itself presses the login button, which looks like a script's click
let extensionLoginRunning = false;

// Which profiles without a URL may be used on which sites: [{ origin, username, alias }]. Kept in this browser only; until both
// values are read, every such profile needs approval.
const APPROVED_SITES_KEY = 'sharedProfileSites';
const siteApproval = { skipLocal: false, approved: [] };

function loadSiteApproval(callback) {
  chrome.storage.sync.get({ sharedProfileSkipLocal: true }, (sync) => {
    siteApproval.skipLocal = Boolean(sync) && sync.sharedProfileSkipLocal !== false;
    chrome.storage.local.get({ [APPROVED_SITES_KEY]: [] }, (local) => {
      const list = local && local[APPROVED_SITES_KEY];
      siteApproval.approved = Array.isArray(list) ? list : [];
      callback();
    });
  });
}

const needsSiteApproval = profile => ClioPasswords.needsSiteApproval(profile, window.location.origin, siteApproval);

// The browser's own dialog: the page can neither imitate its answer nor cover it
function approveSite(profile) {
  const { origin, protocol } = window.location;
  const agreed = window.confirm(
    `Log in to ${origin} with the shared profile "${profile.username}"?\n\n`
    + 'This profile has no URL, so it is offered on every site. Its password will be sent to this site. '
    + 'You will not be asked again for this profile on this site.'
    + (protocol === 'http:' ? '\n\nThis site does not use HTTPS, so the password can be read on the way.' : '')
  );
  if (!agreed) return false;
  siteApproval.approved = [...siteApproval.approved, { origin, username: profile.username, alias: profile.alias || '' }];
  try {
    chrome.storage.local.set({ [APPROVED_SITES_KEY]: siteApproval.approved });
  } catch { /* extension reloaded: asked again next time */ }
  return true;
}

function getLoginElements() {
  return {
    usernameField: document.querySelector('#loginEdit-el') ||
                   document.querySelector('input[name*="username"]') ||
                   document.querySelector('input[name*="login"]') ||
                   document.querySelector('input[name*="email"]') ||
                   document.querySelector('input[name*="user"]') ||
                   document.querySelector('input[type="text"]') ||
                   document.querySelector('input[type="email"]'),
    passwordField: document.querySelector('#passwordEdit-el') ||
                   document.querySelector('input[type="password"]'),
    loginButton:   document.querySelector('.login-button-login') ||
                   document.querySelector('button[type="submit"]') ||
                   document.querySelector('input[type="submit"]'),
  };
}

// Local diagnostic log of login-page decisions, kept for "autologin did not work" reports.
// Stored only in chrome.storage.local (never synced, never sent anywhere); passwords are never logged.
const AUTOLOGIN_LOG_KEY = 'autologinLog';
const AUTOLOGIN_LOG_MAX = 100;

function autologinLog(event, details = {}) {
  // login.js also runs on other sites' login forms; their addresses are not recorded
  if (!document.querySelector('#loginEdit-el')) return;
  const entry = {
    time: new Date().toISOString(),
    origin: window.location.origin,
    event,
    readyState: document.readyState,
    visibility: document.visibilityState,
    hasFocus: document.hasFocus(),
    ...details,
  };
  console.info('[Clio Satellite] autologin:', event, entry);
  pendingAutologinLog.push(entry);
  writeAutologinLog();
}

// Storage calls are async: entries logged in the same tick would each read the same old list and
// the last write would drop the others, so one write at a time takes everything queued so far.
const pendingAutologinLog = [];
let autologinLogWriting = false;

function writeAutologinLog() {
  if (autologinLogWriting || pendingAutologinLog.length === 0) return;
  autologinLogWriting = true;
  const done = () => { autologinLogWriting = false; writeAutologinLog(); };
  try {
    chrome.storage.local.get({ [AUTOLOGIN_LOG_KEY]: [] }, (data) => {
      const log = Array.isArray(data && data[AUTOLOGIN_LOG_KEY]) ? data[AUTOLOGIN_LOG_KEY] : [];
      log.push(...pendingAutologinLog.splice(0));
      chrome.storage.local.set({ [AUTOLOGIN_LOG_KEY]: log.slice(-AUTOLOGIN_LOG_MAX) }, done);
    });
  } catch {
    // Extension context invalidated (extension reloaded): the console lines are all we can keep
    pendingAutologinLog.length = 0;
    autologinLogWriting = false;
  }
}

// Creatio copies a field's DOM value into its view model only on the field's blur event.
// focus() fires no focus/blur events while the window is not focused (a slow login page is
// exactly when the user switches away), so the model stayed empty and Creatio answered the
// click with "Enter a value". A dispatched blur updates the model whatever the window focus.
function fillLoginField(field, value) {
  field.focus();
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
  field.dispatchEvent(new FocusEvent('blur'));
  field.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
}

const LOGIN_RESULT_CHECK_MS = 8000;

// Visible validation or error messages on the login page, for the diagnostic log
function visibleLoginMessages() {
  return [...document.querySelectorAll('[class*="validation"], [class*="error"], [class*="info-message"]')]
    .filter(el => el.offsetParent !== null && el.children.length === 0)
    .map(el => el.textContent.trim())
    .filter(Boolean)
    .slice(0, 5);
}

function loginWithSelectedProfile(trigger) {
  const profileSelect = document.querySelector('.creatio-satelite-login-profile-select');
  const selectedOption = profileSelect && profileSelect.options[profileSelect.selectedIndex];
  const saved = selectedOption && optionProfiles.get(selectedOption);
  const username = saved && saved.profile.username;
  const password = saved && saved.password;
  if (!username || !password) {
    autologinLog('login-skipped', { trigger, reason: 'selected profile has no username or password' });
    return;
  }
  const { usernameField, passwordField, loginButton } = getLoginElements();
  if (!usernameField || !passwordField || !loginButton) {
    autologinLog('login-skipped', {
      trigger, reason: 'login form elements missing',
      usernameField: !!usernameField, passwordField: !!passwordField, loginButton: !!loginButton,
    });
    return;
  }
  // Autologin never asks: it waits for a login with the button
  if (needsSiteApproval(saved.profile) && (trigger !== 'button' || !approveSite(saved.profile))) {
    autologinLog('login-skipped', { trigger, reason: 'shared profile is not approved for this site' });
    return;
  }
  fillLoginField(usernameField, username);
  fillLoginField(passwordField, password);
  extensionLoginRunning = true;
  try { loginButton.click(); } finally { extensionLoginRunning = false; }
  autologinLog('login-clicked', { trigger, usernameFilled: usernameField.value === username });

  const loginPath = window.location.pathname;
  setTimeout(() => {
    if (window.location.pathname !== loginPath || !document.contains(usernameField)) return;
    autologinLog('still-on-login-page', {
      trigger, afterMs: LOGIN_RESULT_CHECK_MS, messages: visibleLoginMessages(),
    });
  }, LOGIN_RESULT_CHECK_MS);
}

// Only the profile's identity is stored, in chrome.storage.local, never the password. Credentials that
// belong to no saved profile remove the mark, because then there is no profile to check or update.
function rememberProfileLogin(profileSelect, username, password) {
  const key = `passwordLogin:${window.location.origin}`;
  const matches = option => {
    const saved = option && optionProfiles.get(option);
    return Boolean(saved) && saved.profile.username === username && saved.password === password;
  };
  const selected = profileSelect.options[profileSelect.selectedIndex];
  const option = username && password
    ? (matches(selected) ? selected : [...profileSelect.options].find(matches))
    : null;
  try {
    if (!option) {
      chrome.storage.local.remove([key]);
      return;
    }
    const { url = '', alias = '' } = optionProfiles.get(option).profile;
    chrome.storage.local.set({ [key]: { username, url, alias, time: Date.now() } });
  } catch { /* extension reloaded: no panel after this login */ }
}

function registerLoginEvents(loginCaption) {
  loginCaption.addEventListener('click', (event) => {
    // A click made by a script of the page must not fill in a saved password
    if (event.isTrusted) loginWithSelectedProfile('button');
  });
}
