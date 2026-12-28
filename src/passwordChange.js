// Password change in Creatio: the requests and the profile updates around them.
// The new password is stored as `pendingPassword` before the request is sent, so whatever happens to the
// answer, the password that works is always in the profile.
import '../profiles/profileStore.js';

const { ClioProfiles } = globalThis;
const SHELL_PATH = /\/(?:0\/)?(?:shell|clientapp)(?:\/.*)?$/i;
const REQUEST_TIMEOUT_MS = 30000;

// "/app/0/Shell/" → "/app": the authentication service belongs to the root application, not to "/0"
export function appBasePath(pathname) {
  return pathname.replace(SHELL_PATH, '').replace(/\/$/, '');
}

export const isCreatioShell = (pathname = window.location.pathname) => SHELL_PATH.test(pathname);

export function siteUrl(location = window.location) {
  return location.origin + appBasePath(location.pathname);
}

function csrfToken() {
  const match = document.cookie.match(/(?:^|;\s*)BPMCSRF=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : '';
}

async function callAuthService(method, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const headers = { 'Content-Type': 'application/json', 'ForceUseSession': 'true' };
    const token = csrfToken();
    if (token) headers.BPMCSRF = token;
    const response = await fetch(`${siteUrl()}/ServiceModel/AuthService.svc/${method}`, {
      method: 'POST', credentials: 'same-origin', headers, body: JSON.stringify(body), signal: controller.signal,
    });
    if (!response.ok) return { http: response.status };
    const answer = await response.json();
    return answer && typeof answer.Code === 'number' ? { code: answer.Code, message: messageOf(answer) } : {};
  } catch {
    return {}; // no connection, timeout or not JSON: the server may or may not have done it
  } finally {
    clearTimeout(timer);
  }
}

function messageOf(answer) {
  const text = answer.Message || (answer.Exception && answer.Exception.Message) || '';
  return String(text).trim().slice(0, 300);
}

// 'changed', 'refused' (certainly not changed, the current password works) or 'unknown'
export async function requestPasswordChange(username, current, next) {
  const answer = await callAuthService('DoChangePasswordLogin', {
    UserName: username, UserPassword: current, NewUserPassword: next, ConfirmUserPassword: next,
  });
  if (answer.code === 0) return { status: 'changed' };
  if (answer.code !== undefined) {
    // An error can also mean "changed, but the new login needs one more step". The old password is only
    // declared valid, and the new one thrown away, after the old one has been tried.
    return { status: (await passwordWorks(username, current)) ? 'refused' : 'unknown', message: answer.message };
  }
  if (answer.http === 404 || answer.http === 405) {
    return { status: 'refused', message: 'This Creatio version does not support changing the password this way.' };
  }
  if (answer.http >= 400 && answer.http < 500) return { status: 'refused', message: `Creatio answered with error ${answer.http}.` };
  return { status: 'unknown' };
}

export async function passwordWorks(username, password) {
  const answer = await callAuthService('Login', { UserName: username, UserPassword: password });
  return answer.code === 0;
}

// ── Profiles ────────────────────────────────────────────────────────────────

const hasUrl = profile => Boolean(profile.url && profile.url.trim());
const sameText = (a, b) => (a || '').trim() === (b || '').trim();
// Like the login page: the protocol, letter case and a trailing slash do not matter
const plainUrl = url => (url || '').trim().replace(/^https?:\/\//i, '').replace(/\/$/, '').toLowerCase();

export function isSameProfile(profile, ref) {
  return profile.username === ref.username && sameText(profile.url, ref.url) && sameText(profile.alias, ref.alias);
}

export const refOf = ({ username, url = '', alias = '' }) => ({ username, url, alias });

function update(change) {
  return new Promise((resolve, reject) => {
    ClioProfiles.update(change, (error, written) => (error ? reject(error) : resolve(written)));
  });
}

// Stores the new password next to the old one. A profile without a URL is used by other sites too, so it is
// left alone and this site gets its own copy. Returns the reference of the profile that holds the change.
export async function storePending(profile, next, site) {
  let ref = refOf(profile);
  const written = await update(profiles => {
    const source = profiles.find(p => isSameProfile(p, profile) && p.password === profile.password);
    if (!source) return null; // edited or deleted meanwhile
    let target = source;
    if (!hasUrl(source)) {
      target = profiles.find(p => p.username === source.username && plainUrl(p.url) === plainUrl(site));
      if (target) {
        target.password = source.password; // the one that has just logged in
      } else {
        target = { ...source, url: site, createdForChange: true };
        profiles.push(target);
      }
    }
    target.pendingPassword = next;
    ref = refOf(target);
    return profiles;
  });
  if (!written) throw new Error('The profile was changed meanwhile');
  return ref;
}

function settle(ref, apply) {
  return update(profiles => {
    const target = profiles.find(p => isSameProfile(p, ref) && p.pendingPassword);
    if (!target) return null;
    return apply(profiles, target);
  });
}

export function confirmPending(ref, now = Date.now()) {
  return settle(ref, (profiles, target) => {
    target.password = target.pendingPassword;
    target.passwordChangedAt = now;
    delete target.pendingPassword;
    delete target.createdForChange;
    return profiles;
  });
}

export function discardPending(ref) {
  return settle(ref, (profiles, target) => {
    if (target.createdForChange) return profiles.filter(p => p !== target);
    delete target.pendingPassword;
    return profiles;
  });
}

// The age of a password saved before this feature is unknown: its term starts at the first login
export function startPasswordAge(ref, now = Date.now()) {
  return update(profiles => {
    const target = profiles.find(p => isSameProfile(p, ref));
    if (!target || target.passwordChangedAt) return null;
    target.passwordChangedAt = now;
    return profiles;
  });
}
