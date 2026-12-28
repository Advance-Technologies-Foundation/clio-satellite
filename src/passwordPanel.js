// Panel at the top of Creatio after a login with a saved profile whose password is weak or expired.
import '../profiles/profileStore.js';
import '../profiles/passwordRules.js';
import {
  requestPasswordChange, passwordWorks, siteUrl, isCreatioShell, isSameProfile,
  storePending, confirmPending, discardPending, startPasswordAge,
} from './passwordChange.js';

const { ClioProfiles, ClioPasswords } = globalThis;

// Written by login/login-events.js when a login with a saved profile is submitted
export const loginMarkKey = origin => `passwordLogin:${origin}`;
const LOGIN_MAX_AGE_MS = 15 * 60 * 1000;
const PANEL_CLASS = 'csl-password-panel';
const OPEN_CLASS = 'csl-password-panel-open';
const MAX_LENGTH = 32;

const shield = inner => `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 2.5l7 2.6v5.2c0 4.4-2.9 7.6-7 9.2-4.1-1.6-7-4.8-7-9.2V5.1z"/>${inner}</svg>`;
const ICONS = {
  warning: shield('<path d="M11 7v4.5M11 14.6v.1"/>'),
  clock: shield('<path d="M11 7.5V11l2.3 1.5"/>'),
  done: shield('<path d="M8 11l2.2 2.2L14.2 9"/>'),
};
const CLOSE_ICON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';

const WEAK_TEXT = {
  common: 'It is on the list of common passwords, so it is easy to guess.',
  username: 'It contains the user name, so it is easy to guess.',
  short: 'It is shorter than 12 characters.',
  simple: 'It has too few different characters.',
};

export function warningText(username, { weak, expired, days }, maxAgeDays) {
  if (weak && expired) return { title: `The ${username} password is weak and has expired.`, text: `${WEAK_TEXT[weak]} It is ${days} days old.` };
  if (weak) return { title: `Weak password for ${username}.`, text: WEAK_TEXT[weak] };
  return { title: `The ${username} password has expired.`, text: `It is ${days} days old, and your limit is ${maxAgeDays} days.` };
}

// ── View ────────────────────────────────────────────────────────────────────

let resizeObserver = null;

function setOffset(px) {
  document.documentElement.style.setProperty('--csl-password-panel-height', `${px}px`);
  // The Clio satellite button is placed relative to the Creatio toolbar, which has just moved
  window.dispatchEvent(new Event('resize'));
}

function removePanel() {
  resizeObserver?.disconnect();
  resizeObserver = null;
  document.querySelector(`.${PANEL_CLASS}`)?.remove();
  document.documentElement.classList.remove(OPEN_CLASS);
  setOffset(0);
}

function button(label, kind, onClick) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `csl-password-panel__btn csl-password-panel__btn--${kind}`;
  el.textContent = label;
  // The page shares this DOM: its scripts must not be able to press a button that sends passwords
  el.addEventListener('click', event => { if (event.isTrusted) onClick(); });
  return el;
}

// Texts may come from Creatio or from profiles, so they are only ever set as textContent
function showPanel({ tone, icon, title, text, actions = [], onClose }) {
  let panel = document.querySelector(`.${PANEL_CLASS}`);
  if (!panel) {
    panel = document.createElement('div');
    panel.setAttribute('role', 'status');
    // Inside <body>: the Creatio theme class with the --crt-* variables is on it
    document.body.prepend(panel);
  }
  panel.className = `${PANEL_CLASS} ${PANEL_CLASS}--${tone}`;

  const iconEl = document.createElement('span');
  iconEl.className = 'csl-password-panel__icon';
  iconEl.innerHTML = ICONS[icon];
  const message = document.createElement('div');
  message.className = 'csl-password-panel__text';
  const strong = document.createElement('strong');
  strong.textContent = title;
  message.append(strong, ` ${text}`);
  const row = document.createElement('div');
  row.className = 'csl-password-panel__actions';
  row.append(...actions);
  if (onClose) {
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'csl-password-panel__close';
    close.setAttribute('aria-label', 'Close until the next login');
    close.title = 'Close until the next login';
    close.innerHTML = CLOSE_ICON;
    close.addEventListener('click', onClose);
    row.append(close);
  }
  panel.replaceChildren(iconEl, message, row);

  document.documentElement.classList.add(OPEN_CLASS);
  setOffset(panel.offsetHeight);
  if (!resizeObserver && typeof ResizeObserver === 'function') {
    let height = panel.offsetHeight;
    resizeObserver = new ResizeObserver(() => {
      if (panel.offsetHeight === height) return;
      height = panel.offsetHeight;
      setOffset(height);
    });
    resizeObserver.observe(panel);
  }
}

// navigator.clipboard does not exist on http sites
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // The password goes straight into the clipboard event, never into the page
    let copied = false;
    const onCopy = event => {
      if (!event.isTrusted) return; // made by the page to read the password from its own event
      event.stopImmediatePropagation();
      event.preventDefault();
      event.clipboardData.setData('text/plain', text);
      copied = true;
    };
    window.addEventListener('copy', onCopy, true);
    try { document.execCommand('copy'); } catch { /* not allowed on this page */ }
    window.removeEventListener('copy', onCopy, true);
    return copied;
  }
}

// ── Flow ────────────────────────────────────────────────────────────────────

const loadData = () => new Promise((resolve, reject) => {
  ClioProfiles.load({ [ClioPasswords.SETTINGS_KEY]: {} }, (data, error) => (error ? reject(error) : resolve(data)));
});
const readMark = key => new Promise(resolve => chrome.storage.local.get({ [key]: null }, d => resolve(d && d[key])));
const writeMark = (key, mark) => new Promise(resolve => chrome.storage.local.set({ [key]: mark }, resolve));
const dropMark = key => chrome.storage.local.remove([key]);

function belongsHere(profile) {
  const url = (profile.url || '').trim();
  return !url || ClioPasswords.normalizeSite(url) === window.location.host.toLowerCase();
}

export async function initPasswordPanel(now = Date.now()) {
  if (!isCreatioShell()) return;
  const key = loginMarkKey(window.location.origin);
  let mark = await readMark(key);
  if (!mark) return;
  // Not followed by Creatio in time: a failed login, not the one that opened this page
  if (!mark.seen && now - mark.time > LOGIN_MAX_AGE_MS) { dropMark(key); return; }

  const data = await loadData();
  const settings = ClioPasswords.normalizeSettings(data[ClioPasswords.SETTINGS_KEY]);
  const profile = data.userProfiles.find(p => isSameProfile(p, mark));
  const site = siteUrl();
  // A profile saved for another site is never used here, whatever the mark says: its password would be
  // sent to this one
  if (!profile || !belongsHere(profile)) { dropMark(key); return; }

  // Kept until the panel is closed, so reloading the page does not hide it
  if (!mark.seen) { mark = { ...mark, seen: true }; await writeMark(key, mark); }
  const close = () => { dropMark(key); removePanel(); };

  if (profile.pendingPassword) { showUnknown(profile, profile.password, profile.pendingPassword); return; }
  if (settings.enabled && !profile.passwordChangedAt) await startPasswordAge(profile, now);

  const verdict = ClioPasswords.assess(profile, settings, site, now);
  if (!verdict.weak && !verdict.expired) { dropMark(key); return; }

  const { title, text } = warningText(profile.username, verdict, settings.maxAgeDays);
  const shared = !(profile.url && profile.url.trim());
  showPanel({
    tone: 'warning',
    icon: verdict.weak ? 'warning' : 'clock',
    title,
    text: shared ? `${text} Only this site changes: it gets its own profile, the shared one stays the same.` : text,
    actions: [button('Change to a strong password', 'primary', () => change(settings.length))],
    onClose: close,
  });

  async function change(length) {
    showPanel({ tone: 'progress', icon: 'clock', title: 'Changing the password…', text: 'Keep this tab open. It takes a few seconds.' });
    const next = ClioPasswords.generatePassword(length, profile.username);
    let ref;
    try {
      ref = await storePending(profile, next, site);
    } catch (error) {
      showPanel({
        tone: 'error', icon: 'warning', title: 'The password was not changed.',
        text: `The new password could not be saved in your profile (${error.message}), so nothing was sent to Creatio.`,
        onClose: close,
      });
      return;
    }
    // From here on the login belongs to the profile that holds the new password
    await writeMark(key, { ...mark, ...ref });
    const result = await requestPasswordChange(profile.username, profile.password, next);
    if (result.status === 'unknown') { showUnknown(ref, profile.password, next); return; }
    try {
      if (result.status === 'changed') { await confirmPending(ref); showDone(next); return; }
      await discardPending(ref);
      await writeMark(key, mark);
    } catch {
      showUnknown(ref, profile.password, next);
      return;
    }
    showRefused(result.message, length);
  }

  function showRefused(reason, length) {
    const longer = Math.min(length + 8, MAX_LENGTH);
    showPanel({
      tone: 'error', icon: 'warning', title: 'The password was not changed.',
      text: `${reason ? `Creatio refused it: ${reason}` : 'Creatio refused it.'} Your current password still works.`,
      actions: longer > length ? [button(`Try with ${longer} characters`, 'primary', () => change(longer))] : [],
      onClose: close,
    });
  }

  function showDone(next) {
    dropMark(key);
    const copy = button('Copy password', 'secondary', async () => {
      copy.textContent = (await copyText(next)) ? 'Copied' : 'Copy it in plugin settings';
    });
    showPanel({
      tone: 'success', icon: 'done', title: `Password changed for ${profile.username}.`,
      text: `Your Clio satellite profile is updated. Other people and integrations that use ${profile.username} need the new password.`,
      actions: [copy],
      onClose: removePanel,
    });
  }

  function showUnknown(ref, current, next, text = 'Both passwords are kept in your profile until we know which one works.') {
    showPanel({
      tone: 'error', icon: 'warning', title: 'Creatio did not confirm the change.', text,
      actions: [button('Check which one works', 'primary', async () => {
        showPanel({ tone: 'progress', icon: 'clock', title: 'Checking the passwords…', text: 'It takes a few seconds.' });
        try {
          if (await passwordWorks(ref.username, next)) { await confirmPending(ref); showDone(next); return; }
          if (await passwordWorks(ref.username, current)) {
            await discardPending(ref);
            dropMark(key);
            showPanel({
              tone: 'error', icon: 'warning', title: 'The password was not changed.', text: 'Your current password still works.',
              onClose: removePanel,
            });
            return;
          }
        } catch { /* storage failed: both passwords are still there */ }
        showUnknown(ref, current, next, 'Neither password could be checked now. Both are kept in your profile, try again later.');
      })],
      onClose: close,
    });
  }
}
