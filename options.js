// options.js

const defaultProfiles = [
  { username: 'Supervisor', password: 'Supervisor', alias: '' }
];

// DOM refs
const userList                = document.getElementById('user-list');
const addProfileBtn           = document.getElementById('add-profile-btn');
const deleteAllProfilesBtn    = document.getElementById('delete-all-profiles-btn');

const profileModal            = document.getElementById('profile-modal');
const profileForm             = document.getElementById('profile-form');
const modalTitle              = document.getElementById('modal-title');
const profileUsernameInput    = document.getElementById('profile-username');
const profilePasswordInput    = document.getElementById('profile-password');
const profileAliasInput       = document.getElementById('profile-alias');
const profileUrlInput         = document.getElementById('profile-url');
const profileAutologinCheckbox = document.getElementById('profile-autologin');
const saveProfileBtn          = document.getElementById('save-profile-btn');
const closeModalBtn           = document.querySelector('.close');
const cancelProfileBtn        = document.getElementById('cancel-profile');
const togglePasswordBtn       = document.getElementById('toggle-password');

const confirmModal            = document.getElementById('confirm-modal');
const confirmDeleteBtn        = document.getElementById('confirm-delete-btn');
const cancelDeleteBtn         = document.getElementById('cancel-delete-btn');
const confirmCloseBtn         = document.querySelector('.confirm-close');

const closeBtn                = document.getElementById('close-btn');

let currentDeleteIndexToDelete = -1;
let currentDeleteProfile = null;
let isBulkDelete = false;
let currentEditIndex = -1;
let currentEditProfile = null;
let passwordSettings = ClioPasswords.normalizeSettings();
let showOnlyAlerts = false;
let isEditMode = false;

// ── SVGs ─────────────────────────────────────────────────────────────────────

const SVG_PENCIL = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.5 2.5a2.12 2.12 0 0 1 3 3L5 15H2v-3L11.5 2.5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const SVG_TRASH  = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 4h12M5 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1m2 0v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4h10z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const SVG_COPY   = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="5" y="1" width="9" height="11" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="2" y="4" width="9" height="11" rx="1.5" stroke="currentColor" stroke-width="1.5"/></svg>`;
const SVG_CHECK  = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M2 8l4 4 8-8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const SVG_ALERT  = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.75v4M8 11.2v.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

// ── Focus trap ────────────────────────────────────────────────────────────────

function trapFocus(container, onEscape) {
  const selector = 'button:not([disabled]), input:not([disabled]), a[href], select, textarea, [tabindex]:not([tabindex="-1"])';

  function handleKeydown(e) {
    if (e.key === 'Escape') { onEscape?.(); return; }
    if (e.key !== 'Tab') return;

    const els = [...container.querySelectorAll(selector)];
    if (els.length === 0) return;

    const first = els[0];
    const last  = els[els.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      last.focus(); e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === last) {
      first.focus(); e.preventDefault();
    }
  }

  container.addEventListener('keydown', handleKeydown);
  return () => container.removeEventListener('keydown', handleKeydown);
}

let removeTrapProfile = null;
let removeTrapConfirm = null;

// ── Profile search ────────────────────────────────────────────────────────────

function filterProfiles(query) {
  const q = query.trim().toLowerCase();
  let visible = 0;

  userList.querySelectorAll('.profile-item').forEach(item => {
    const matches = (!q || item.dataset.searchText.includes(q)) && (!showOnlyAlerts || item.dataset.alerts === 'true');
    item.style.display = matches ? '' : 'none';
    if (matches) visible++;
  });

  const emptyEl = document.getElementById('profile-search-empty');
  const hasItems = userList.querySelectorAll('.profile-item').length > 0;
  emptyEl.style.display = hasItems && visible === 0 ? '' : 'none';
}

// ── Copy helper ───────────────────────────────────────────────────────────────

function copyToClipboard(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    btn.classList.add('copied');
    const original = btn.innerHTML;
    btn.innerHTML = SVG_CHECK;
    setTimeout(() => { btn.innerHTML = original; btn.classList.remove('copied'); }, 1500);
  });
}

// ── Profile list ─────────────────────────────────────────────────────────────

const WEAK_REASONS = {
  common: 'It is on the list of common passwords',
  username: 'It contains the user name',
  short: 'It is shorter than 12 characters',
  simple: 'It has too few different characters',
};

// What the list shows next to a profile: [{ text, title }]
function passwordAlerts(profile) {
  const { weak, expired, days } = ClioPasswords.assess(profile, passwordSettings, profile.url || '');
  const alerts = [];
  if (weak) alerts.push({ text: 'Weak password', title: WEAK_REASONS[weak] });
  if (expired) alerts.push({ text: `Expired, ${days} days old`, title: `The limit is ${passwordSettings.maxAgeDays} days` });
  if (profile.pendingPassword) {
    alerts.push({ text: 'New password not confirmed', title: 'Creatio did not confirm the last change. Log in to the site to check which password works.' });
  }
  return alerts;
}

function createAlertBadge({ text, title }) {
  const badge = document.createElement('span');
  badge.className = 'password-alert';
  badge.title = title;
  badge.innerHTML = SVG_ALERT;
  badge.append(text);
  return badge;
}

function renderAlertSummary(count, total) {
  if (count === 0) showOnlyAlerts = false;
  document.getElementById('password-summary').hidden = count === 0;
  document.getElementById('password-summary-text').textContent =
    `${count} of ${total} ${total === 1 ? 'profile needs' : 'profiles need'} a new password`;
  document.getElementById('password-summary-filter').textContent = showOnlyAlerts ? 'Show all' : 'Show only these';
}

function webUrl(text) {
  try {
    const url = new URL(text);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function loadProfiles() {
  ClioProfiles.load({ [ClioPasswords.SETTINGS_KEY]: {} }, (data) => {
    passwordSettings = ClioPasswords.normalizeSettings(data[ClioPasswords.SETTINGS_KEY]);
    // Cleared here, not before the read: two reloads at once would otherwise both append to the list
    userList.innerHTML = '';
    let withAlerts = 0;
    data.userProfiles.forEach((profile, index) => {
      const displayName = profile.alias && profile.alias.trim()
        ? `${profile.alias} (${profile.username})`
        : profile.username;

      const urlText = profile.url && profile.url.trim()
        ? profile.url
        : 'Default (all URLs)';

      const li = document.createElement('li');
      li.className = 'profile-item';
      li.dataset.searchText = [profile.username, profile.alias, profile.url]
        .filter(Boolean).join(' ').toLowerCase();

      const info = document.createElement('div');
      info.className = 'profile-item__info';

      const nameEl = document.createElement('div');
      nameEl.className = 'profile-item__name';
      nameEl.textContent = displayName;

      const metaEl = document.createElement('div');
      metaEl.className = 'profile-item__meta';
      metaEl.textContent = urlText;

      info.appendChild(nameEl);
      info.appendChild(metaEl);

      const alerts = passwordAlerts(profile);
      if (alerts.length) {
        withAlerts++;
        li.dataset.alerts = 'true';
        const alertsEl = document.createElement('div');
        alertsEl.className = 'profile-item__alerts';
        alertsEl.append(...alerts.map(createAlertBadge));
        info.appendChild(alertsEl);
      }

      const actions = document.createElement('div');
      actions.className = 'profile-item__actions';

      const copyUsernameBtn = document.createElement('button');
      copyUsernameBtn.className = 'icon-btn copy-btn';
      copyUsernameBtn.title = 'Copy username';
      copyUsernameBtn.innerHTML = SVG_COPY;
      copyUsernameBtn.addEventListener('click', () => copyToClipboard(profile.username, copyUsernameBtn));

      const editButton = document.createElement('button');
      editButton.className = 'icon-btn edit-button';
      editButton.title = 'Edit';
      editButton.innerHTML = SVG_PENCIL;
      editButton.addEventListener('click', () => openEditModal(profile, index));

      const deleteButton = document.createElement('button');
      deleteButton.className = 'icon-btn delete-button';
      deleteButton.title = 'Delete';
      deleteButton.innerHTML = SVG_TRASH;
      deleteButton.addEventListener('click', () => openConfirmModal(index, profile));

      const siteHref = alerts.length ? webUrl(profile.url) : '';
      if (siteHref) {
        const openSite = document.createElement('a');
        openSite.className = 'btn btn--text btn--sm profile-item__open-site';
        openSite.href = siteHref;
        openSite.target = '_blank';
        openSite.rel = 'noopener noreferrer';
        openSite.title = 'The password can be changed on the site after login';
        openSite.textContent = 'Open site';
        actions.appendChild(openSite);
      }
      actions.appendChild(copyUsernameBtn);
      actions.appendChild(editButton);
      actions.appendChild(deleteButton);

      li.appendChild(info);
      li.appendChild(actions);
      userList.appendChild(li);
    });

    renderAlertSummary(withAlerts, data.userProfiles.length);
    // Re-apply active search after list is rebuilt
    const searchInput = document.getElementById('profile-search');
    if (searchInput) filterProfiles(searchInput.value);
  });
}

// ── Login history ────────────────────────────────────────────────────────────

function loadHistory() {
  const historyCard = document.getElementById('history-card');
  const historyList = document.getElementById('history-list');
  historyList.innerHTML = '';

  ClioProfiles.load({ lastLoginProfiles: {} }, (data) => {
    const entries = Object.entries(data.lastLoginProfiles);
    if (entries.length === 0) {
      historyCard.style.display = 'none';
      return;
    }
    historyCard.style.display = '';

    const fmt = new Intl.DateTimeFormat(undefined, {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });

    entries
      .map(([origin, raw]) => {
        const username  = typeof raw === 'string' ? raw : raw?.username;
        const timestamp = typeof raw === 'object' ? (raw?.timestamp ?? 0) : 0;
        return { origin, username, timestamp };
      })
      .sort((a, b) => b.timestamp - a.timestamp)
      .forEach(({ origin, username, timestamp }) => {
        const profile = data.userProfiles.find(p => p.username === username);
        const displayName = profile
          ? (profile.alias && profile.alias.trim() ? `${profile.alias} (${profile.username})` : profile.username)
          : username;

        // Keys come from storage (synced, importable): treat them as untrusted text
        let hostname = origin;
        let safeHref = '';
        try {
          const url = new URL(origin);
          hostname = url.hostname || origin;
          if (url.protocol === 'http:' || url.protocol === 'https:') safeHref = url.origin;
        } catch {}

        const li = document.createElement('li');
        li.className = 'history-item';

        const link = document.createElement('a');
        link.className = 'history-item__site';
        if (safeHref) link.href = safeHref;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.title = origin;
        link.innerHTML = '<svg width="11" height="11" viewBox="0 0 16 16" fill="none"><path d="M7 3H3a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-4M10 2h4m0 0v4m0-4L8 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        link.appendChild(document.createTextNode(hostname));

        const profileEl = document.createElement('span');
        profileEl.className = 'history-item__profile';
        profileEl.textContent = displayName;

        const dateEl = document.createElement('span');
        dateEl.className = 'history-item__date';
        dateEl.textContent = timestamp ? fmt.format(new Date(timestamp)) : '—';

        li.appendChild(link);
        li.appendChild(profileEl);
        li.appendChild(dateEl);
        historyList.appendChild(li);
      });
  });
}

// ── Profile modal ────────────────────────────────────────────────────────────

function openAddModal() {
  isEditMode = false;
  currentEditIndex = -1;
  modalTitle.textContent = 'Add Profile';
  saveProfileBtn.textContent = 'Add Profile';
  profileForm.reset();
  profileModal.style.display = 'block';
  profileUsernameInput.focus();
  removeTrapProfile = trapFocus(profileModal.querySelector('.dialog'), closeProfileModal);
}

function openEditModal(profile, index) {
  isEditMode = true;
  currentEditIndex = index;
  currentEditProfile = profile;
  modalTitle.textContent = 'Edit Profile';
  saveProfileBtn.textContent = 'Save Changes';
  profileUsernameInput.value = profile.username;
  profilePasswordInput.value = profile.password;
  profileAliasInput.value = profile.alias || '';
  profileUrlInput.value = profile.url || '';
  profileAutologinCheckbox.checked = profile.autologin || false;
  profileModal.style.display = 'block';
  profileUsernameInput.focus();
  removeTrapProfile = trapFocus(profileModal.querySelector('.dialog'), closeProfileModal);
}

function closeProfileModal() {
  removeTrapProfile?.();
  removeTrapProfile = null;
  profileModal.style.display = 'none';
  currentEditIndex = -1;
  currentEditProfile = null;
  isEditMode = false;
  profileForm.reset();
  profilePasswordInput.type = 'password';
  togglePasswordBtn.style.opacity = '1';
}

function handleProfileSubmit(event) {
  event.preventDefault();

  const username  = profileUsernameInput.value.trim();
  const password  = profilePasswordInput.value;
  const alias     = profileAliasInput.value.trim();
  let   url       = profileUrlInput.value.trim();
  const autologin = profileAutologinCheckbox.checked;

  if (url) url = url.replace(/\/$/, '');

  if (!username || !password) {
    alert('Please fill in username and password fields.');
    return;
  }

  const fields = { username, alias, url, autologin };
  const edited = currentEditProfile;
  const index = currentEditIndex;
  if (isEditMode && !edited) return;

  ClioProfiles.update(profiles => {
    if (!edited) return [...profiles, { ...fields, password }];
    const position = findProfile(profiles, edited, index);
    if (position === -1) return null;
    const stored = profiles[position];
    const next = { ...stored, ...fields };
    // Only a password typed here replaces the stored one. The panel in Creatio may have changed it
    // while this form was open, and the form would put the old one back.
    if (password !== edited.password) {
      next.password = password;
      next.passwordChangedAt = Date.now();
      delete next.pendingPassword;
      delete next.createdForChange;
    }
    profiles[position] = next;
    return profiles;
  }, (error) => {
    if (error) { showSaveError(error); return; }
    closeProfileModal();
    loadProfiles();
  });
}

// The list may have changed since it was drawn, so the position alone does not identify a profile
function findProfile(profiles, wanted, index) {
  const same = p => p && p.username === wanted.username
    && (p.alias || '') === (wanted.alias || '') && (p.url || '') === (wanted.url || '');
  return same(profiles[index]) ? index : profiles.findIndex(same);
}

function showSaveError(error) {
  alert(`The profiles could not be saved: ${error.message}`);
}

// ── Confirm modal ────────────────────────────────────────────────────────────

function openConfirmModal(index, profile) {
  currentDeleteIndexToDelete = index;
  currentDeleteProfile = profile;
  confirmModal.style.display = 'block';
  confirmDeleteBtn.focus();
  removeTrapConfirm = trapFocus(confirmModal.querySelector('.dialog'), closeConfirmModal);
}

function closeConfirmModal() {
  removeTrapConfirm?.();
  removeTrapConfirm = null;
  confirmModal.style.display = 'none';
  currentDeleteIndexToDelete = -1;
  isBulkDelete = false;
  const msg = confirmModal.querySelector('.modal-body p');
  msg.textContent = 'Are you sure you want to delete this profile? This action cannot be undone.';
}

confirmDeleteBtn.addEventListener('click', () => {
  const deleteAll = isBulkDelete;
  const index = currentDeleteIndexToDelete;
  const profile = currentDeleteProfile;
  ClioProfiles.update(profiles => {
    if (deleteAll) return [];
    const position = findProfile(profiles, profile, index);
    return position === -1 ? null : profiles.filter((_, i) => i !== position);
  }, (error) => {
    if (error) showSaveError(error);
    confirmModal.style.display = 'none';
    isBulkDelete = false;
    loadProfiles();
  });
  currentDeleteIndexToDelete = -1;
});

function setToDefaults() {
  isBulkDelete = true;
  const msg = confirmModal.querySelector('.modal-body p');
  msg.textContent = 'Delete all profiles? This action cannot be undone.';
  confirmModal.style.display = 'block';
  confirmDeleteBtn.focus();
  removeTrapConfirm = trapFocus(confirmModal.querySelector('.dialog'), closeConfirmModal);
}

// ── Password toggle ──────────────────────────────────────────────────────────

togglePasswordBtn.addEventListener('click', () => {
  const isPassword = profilePasswordInput.type === 'password';
  profilePasswordInput.type = isPassword ? 'text' : 'password';
  togglePasswordBtn.style.opacity = isPassword ? '0.5' : '1';
});

// ── Copy buttons (modal) ─────────────────────────────────────────────────────

document.querySelectorAll('.copy-btn').forEach(btn => {
  if (!btn.dataset.copyTarget) return;
  btn.addEventListener('click', () => {
    const value = document.getElementById(btn.dataset.copyTarget)?.value;
    if (!value) return;
    copyToClipboard(value, btn);
  });
});

// ── Event listeners ──────────────────────────────────────────────────────────

closeBtn.addEventListener('click', () => window.close());
addProfileBtn.addEventListener('click', openAddModal);
deleteAllProfilesBtn.addEventListener('click', setToDefaults);
profileForm.addEventListener('submit', handleProfileSubmit);
closeModalBtn.addEventListener('click', closeProfileModal);
cancelProfileBtn.addEventListener('click', closeProfileModal);
cancelDeleteBtn.addEventListener('click', closeConfirmModal);
confirmCloseBtn.addEventListener('click', closeConfirmModal);

window.addEventListener('click', (event) => {
  if (event.target === profileModal) closeProfileModal();
  else if (event.target === confirmModal) closeConfirmModal();
});

// ── Theme management ─────────────────────────────────────────────────────────

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme || 'system');
}

document.getElementById('theme-toggle').addEventListener('click', (e) => {
  const btn = e.target.closest('.theme-switcher__btn');
  if (!btn) return;
  const theme = btn.dataset.themeValue;
  applyTheme(theme);
  chrome.storage.local.set({ theme });
});

// ── Init ─────────────────────────────────────────────────────────────────────

function initializeDefaultProfilesIfNeeded() {
  ClioProfiles.update(profiles => {
    if (profiles.length === 0) return defaultProfiles;
    if (profiles.every(p => 'alias' in p && 'url' in p)) return null;
    return profiles.map(p => ({ alias: '', url: '', ...p }));
  }, (error, written) => { if (written) loadProfiles(); });
}

// ── Password safety settings ─────────────────────────────────────────────────

function initPasswordSettings() {
  const enabled = document.getElementById('password-check-enabled');
  const age = document.getElementById('password-max-age');
  const length = document.getElementById('password-length');
  const skipLocal = document.getElementById('password-skip-local');
  const details = document.getElementById('password-details');
  const siteInput = document.getElementById('password-skip-site');
  const siteList = document.getElementById('password-skip-list');
  const siteError = document.getElementById('password-skip-error');

  function render() {
    enabled.checked = passwordSettings.enabled;
    age.value = String(passwordSettings.maxAgeDays);
    length.value = String(passwordSettings.length);
    skipLocal.checked = passwordSettings.skipLocal;
    details.disabled = !passwordSettings.enabled;
    siteList.replaceChildren(...passwordSettings.skipSites.map(site => {
      const item = document.createElement('li');
      item.className = 'skip-sites__item';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn btn--text btn--sm';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove ${site}`);
      remove.addEventListener('click', () => save({ skipSites: passwordSettings.skipSites.filter(s => s !== site) }));
      item.append(site, remove);
      return item;
    }));
  }

  function save(change) {
    passwordSettings = { ...passwordSettings, ...change };
    render();
    chrome.storage.sync.set({ [ClioPasswords.SETTINGS_KEY]: passwordSettings }, loadProfiles);
  }

  chrome.storage.sync.get({ [ClioPasswords.SETTINGS_KEY]: {} }, (data) => {
    passwordSettings = ClioPasswords.normalizeSettings(data[ClioPasswords.SETTINGS_KEY]);
    render();
  });

  enabled.addEventListener('change', () => save({ enabled: enabled.checked }));
  age.addEventListener('change', () => save({ maxAgeDays: Number(age.value) }));
  length.addEventListener('change', () => save({ length: Number(length.value) }));
  skipLocal.addEventListener('change', () => save({ skipLocal: skipLocal.checked }));
  document.getElementById('password-skip-form').addEventListener('submit', event => {
    event.preventDefault();
    const site = ClioPasswords.normalizeSite(siteInput.value);
    siteError.hidden = Boolean(site);
    if (!site) return;
    siteInput.value = '';
    if (!passwordSettings.skipSites.includes(site)) save({ skipSites: [...passwordSettings.skipSites, site] });
  });

  document.getElementById('password-summary-filter').addEventListener('click', () => {
    showOnlyAlerts = !showOnlyAlerts;
    loadProfiles();
  });
  // A password changed from the panel in Creatio shows up here without a reload
  chrome.storage.onChanged?.addListener((changes, area) => {
    if (area === 'sync' && ClioProfiles.KEYS.some(key => key in changes)) loadProfiles();
  });
}

// ── Developer news settings ──────────────────────────────────────────────────

const NEWS_AUDIENCES = ['admin', 'developer', 'other'];

function initNewsSettings() {
  const enabled = document.getElementById('news-enabled');
  const fieldset = document.getElementById('news-audiences');
  const boxes = [...document.querySelectorAll('input[name="news-audience"]')];
  if (!enabled || !fieldset) return;

  // On by default; only an explicit false turns news off
  chrome.storage.sync.get({ newsEnabled: true, newsAudiences: NEWS_AUDIENCES }, (data) => {
    enabled.checked = data.newsEnabled !== false;
    const chosen = Array.isArray(data.newsAudiences) && data.newsAudiences.length ? data.newsAudiences : NEWS_AUDIENCES;
    boxes.forEach(box => { box.checked = chosen.includes(box.value); });
    fieldset.disabled = !enabled.checked;
  });

  enabled.addEventListener('change', () => {
    fieldset.disabled = !enabled.checked;
    chrome.storage.sync.set({ newsEnabled: enabled.checked });
    chrome.runtime.sendMessage({ action: 'trackEvent', name: 'news_toggle', params: { enabled: enabled.checked } });
  });

  document.getElementById('news-open-all')?.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'openNewsArchive' });
  });

  boxes.forEach(box => box.addEventListener('change', () => {
    // At least one role stays on; to see nothing, turn news off above
    if (!boxes.some(b => b.checked)) box.checked = true;
    chrome.storage.sync.set({ newsAudiences: boxes.filter(b => b.checked).map(b => b.value) }, renderNewsDebug);
  }));

  initNewsDebug();
}

// ── Developer news troubleshooting ───────────────────────────────────────────
// Shows what the extension has cached and why each news item is or is not shown,
// and offers two resets so the feature can be checked without the DevTools console.

const NEWS_READ_STATE = { newsRead: {}, newsFirstShown: {}, newsAutoOpened: {}, newsSkipped: {} };

function compareVersions(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

function formatTime(ms) {
  return ms ? new Date(ms).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'never';
}

// Mirrors the checks of src/news/newsCore.js (selectVisible, isUnreadSignal) in plain words
function newsItemState(item, ctx) {
  const now = Date.now();
  if (ctx.skipped[item.id]) return 'hidden: skipped at the first run';
  if (Date.parse(item.publishedAt) > now) return 'hidden: not published yet';
  if (Date.parse(item.expiresAt) <= now) return 'hidden: expired';
  if (item.minVersion && compareVersions(ctx.version, item.minVersion) < 0) return `hidden: needs Clio Satellite ${item.minVersion}`;
  const audiences = Array.isArray(item.audiences) && item.audiences.length ? item.audiences : NEWS_AUDIENCES;
  if (item.priority !== 'critical' && !audiences.some(a => ctx.audiences.includes(a))) return 'hidden: topic is turned off above';
  if (ctx.read[item.id]) return 'read';
  return 'new';
}

function renderNewsDebug() {
  const status = document.getElementById('news-debug-status');
  const list = document.getElementById('news-debug-list');
  if (!status || !list) return;
  chrome.storage.sync.get({ newsEnabled: true, newsAudiences: NEWS_AUDIENCES, ...NEWS_READ_STATE }, (sync) => {
    chrome.storage.local.get({ newsFeedCache: {} }, (local) => {
      const cache = local.newsFeedCache || {};
      let items = [];
      try { items = cache.raw ? (JSON.parse(cache.raw).items || []) : []; } catch { items = []; }
      const refreshHours = cache.refreshHours || 6;
      const next = cache.fetchedAt ? cache.fetchedAt + refreshHours * 3600 * 1000 : 0;
      status.textContent = sync.newsEnabled !== false
        ? `Cached feed: ${items.length} item(s), downloaded ${formatTime(cache.fetchedAt)}${next ? `, next check after ${formatTime(next)}` : ''}.`
        : 'News are turned off: nothing is downloaded.';
      const ctx = {
        version: chrome.runtime.getManifest?.().version || '0',
        audiences: Array.isArray(sync.newsAudiences) && sync.newsAudiences.length ? sync.newsAudiences : NEWS_AUDIENCES,
        read: sync.newsRead || {},
        skipped: sync.newsSkipped || {},
      };
      list.replaceChildren(...items.map(item => {
        const li = document.createElement('li');
        li.className = 'news-debug__item';
        const state = document.createElement('span');
        const text = newsItemState(item, ctx);
        state.className = `news-debug__state news-debug__state--${text.split(':')[0]}`;
        state.textContent = text;
        const title = document.createElement('span');
        title.className = 'news-debug__title';
        title.textContent = String(item.title || item.id || '');
        li.append(state, title);
        const surfaces = Array.isArray(item.surfaces) && item.surfaces.length ? item.surfaces : ['login', 'shell'];
        if (surfaces.length === 1) {
          const where = document.createElement('span');
          where.className = 'news-debug__where';
          where.textContent = surfaces[0] === 'login' ? 'login page only' : 'inside Creatio only';
          li.appendChild(where);
        }
        return li;
      }));
    });
  });
}

// Anonymous usage statistics: on by default; only an explicit false stops sending (analytics/analytics.js)
function initAnalyticsSettings() {
  const enabled = document.getElementById('analytics-enabled');
  if (!enabled) return;
  chrome.storage.sync.get({ analyticsEnabled: true }, (data) => {
    enabled.checked = data.analyticsEnabled !== false;
  });
  enabled.addEventListener('change', () => {
    chrome.storage.sync.set({ analyticsEnabled: enabled.checked });
  });
}

// Settings and news icons of the Clio satellite menu: bottom-right by default, top on request (menuBuilder.js)
function initMenuSettings() {
  const atTop = document.getElementById('menu-icons-top');
  if (!atTop) return;
  chrome.storage.sync.get({ menuIconsAtTop: false }, (data) => {
    atTop.checked = data.menuIconsAtTop === true;
  });
  atTop.addEventListener('change', () => {
    chrome.storage.sync.set({ menuIconsAtTop: atTop.checked });
  });
}

// Login with a profile without a URL asks once per site (login/login-events.js); local sites are exempt by default
function initSharedProfileSettings() {
  const skipLocal = document.getElementById('shared-skip-local');
  if (!skipLocal) return;
  chrome.storage.sync.get({ sharedProfileSkipLocal: true }, (data) => {
    skipLocal.checked = data.sharedProfileSkipLocal !== false;
  });
  skipLocal.addEventListener('change', () => {
    chrome.storage.sync.set({ sharedProfileSkipLocal: skipLocal.checked });
  });
}

function initNewsDebug() {
  const details = document.getElementById('news-debug');
  const status = document.getElementById('news-debug-status');
  if (!details || !status) return;
  details.addEventListener('toggle', () => { if (details.open) renderNewsDebug(); });

  document.getElementById('news-refresh')?.addEventListener('click', (event) => {
    const btn = event.currentTarget;
    btn.disabled = true;
    status.textContent = 'Downloading news…';
    chrome.storage.local.remove(['newsFeedCache', 'newsMediaCache'], () => {
      chrome.runtime.sendMessage({ action: 'getNews' }, (response) => {
        try { void chrome.runtime.lastError; } catch { /* ignore */ }
        btn.disabled = false;
        if (!response?.ok) {
          status.textContent = response?.reason === 'disabled'
            ? 'News are turned off: turn them on above first.'
            : 'Could not download news. Check the connection and try again.';
          return;
        }
        renderNewsDebug();
      });
    });
  });

  document.getElementById('news-reset-read')?.addEventListener('click', () => {
    chrome.storage.sync.set(NEWS_READ_STATE, () => {
      chrome.storage.local.set({ newsNoticed: {} }, () => {
        renderNewsDebug();
        status.textContent += ' All news are unread again.';
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get({ theme: 'system' }, (data) => applyTheme(data.theme));
  initNewsSettings();
  initMenuSettings();
  initAnalyticsSettings();
  initPasswordSettings();
  initSharedProfileSettings();

  loadProfiles();
  loadHistory();
  initializeDefaultProfilesIfNeeded();

  const searchInput = document.getElementById('profile-search');
  const searchClear = document.getElementById('profile-search-clear');

  searchInput.addEventListener('input', e => {
    filterProfiles(e.target.value);
    searchClear.style.display = e.target.value ? '' : 'none';
  });

  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchClear.style.display = 'none';
    filterProfiles('');
    searchInput.focus();
  });
});
