import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { initPasswordPanel, loginMarkKey } from '../../src/passwordPanel.js';
import { appBasePath, isCreatioShell } from '../../src/passwordChange.js';

const DAY = 24 * 60 * 60 * 1000;
const STRONG = 'vK7#mQ2!xR9@pT4=wZ8+';
const KEY = loginMarkKey(window.location.origin);
const SITE = window.location.origin;

let server; // passwords Creatio accepts, and how it answers the change request
const panel = () => document.querySelector('.csl-password-panel');
const text = () => panel()?.textContent ?? '';
const findButton = label => [...panel().querySelectorAll('button')].find(b => b.textContent === label || b.getAttribute('aria-label') === label);
// jsdom cannot make trusted events, so a person's click is a direct call of the listener
const listeners = new WeakMap();
const addListener = HTMLButtonElement.prototype.addEventListener;
HTMLButtonElement.prototype.addEventListener = function (type, fn, ...rest) {
  if (type === 'click') listeners.set(this, fn);
  return addListener.call(this, type, fn, ...rest);
};
const clickButton = label => listeners.get(findButton(label))({ isTrusted: true });
const profiles = () => new Promise(r => globalThis.ClioProfiles.load({}, d => r(d.userProfiles)));
const mark = () => new Promise(r => chrome.storage.local.get({ [KEY]: null }, d => r(d[KEY])));

function setup(profile, { settings = { skipLocal: false }, markExtra = {} } = {}) {
  chrome.storage.sync.set({ userProfiles: [structuredClone(profile)], passwordSafety: settings });
  chrome.storage.local.set({ [KEY]: { username: profile.username, url: profile.url || '', alias: profile.alias || '', time: Date.now(), ...markExtra } });
}

const json = body => ({ ok: true, status: 200, json: async () => body });

beforeEach(() => {
  window.history.replaceState({}, '', '/0/Shell/');
  server = { password: 'Supervisor', change: 'ok', calls: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init) => {
    const body = JSON.parse(init.body);
    server.calls.push({ url, body });
    if (url.endsWith('/Login')) {
      if (server.offline) throw new TypeError('offline');
      return json({ Code: body.UserPassword === server.password ? 0 : 1 });
    }
    if (server.change === 'ok' || server.change === 'changed-no-answer' || server.change === 'changed-with-error') server.password = body.NewUserPassword;
    if (server.change === 'ok') return json({ Code: 0 });
    if (server.change === 'refused') return json({ Code: 1, Message: 'Too short' });
    if (server.change === 'changed-with-error') return json({ Code: 1, Message: 'One more step' });
    if (server.change === '404') return { ok: false, status: 404 };
    throw new TypeError('network');
  }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.className = '';
});

const shared = { username: 'Supervisor', password: 'Supervisor', alias: '', url: '' };
const own = { ...shared, url: SITE, autologin: true };

describe('when the panel is shown', () => {
  it('only after a login with a saved profile', async () => {
    chrome.storage.sync.set({ userProfiles: [{ ...own }], passwordSafety: { skipLocal: false } });
    await initPasswordPanel();
    expect(panel()).toBeNull();
  });
  it('names the reason: weak, expired, both', async () => {
    setup(own);
    await initPasswordPanel();
    expect(text()).toContain('Weak password for Supervisor.');
    setup({ ...own, password: STRONG, passwordChangedAt: Date.now() - 94 * DAY });
    await initPasswordPanel();
    expect(text()).toContain('It is 94 days old, and your limit is 90 days.');
    setup({ ...own, passwordChangedAt: Date.now() - 94 * DAY });
    await initPasswordPanel();
    expect(text()).toContain('is weak and has expired');
  });
  it('not for a strong password, a skipped site, a stale mark or when turned off', async () => {
    setup({ ...own, password: STRONG });
    await initPasswordPanel();
    setup(own, { settings: {} }); // localhost is skipped by default
    await initPasswordPanel();
    setup(own, { settings: { enabled: false, skipLocal: false } });
    await initPasswordPanel();
    setup(own, { markExtra: { time: Date.now() - DAY } });
    await initPasswordPanel();
    expect(panel()).toBeNull();
    expect(await mark()).toBeFalsy();
  });
  it('stays after a reload until it is closed', async () => {
    setup(own);
    await initPasswordPanel();
    panel().remove();
    await initPasswordPanel(Date.now() + DAY);
    expect(panel()).not.toBeNull();
    clickButton('Close until the next login');
    await initPasswordPanel();
    expect(panel()).toBeNull();
  });
  it('starts the term of a password with an unknown age', async () => {
    setup({ ...own, password: STRONG });
    await initPasswordPanel(12345678);
    expect((await profiles())[0].passwordChangedAt).toBe(12345678);
  });
  it('not outside the Creatio shell', async () => {
    window.history.replaceState({}, '', '/Login/NuiLogin.aspx?ReturnUrl=%2FShell%2F');
    setup(own);
    await initPasswordPanel();
    expect(panel()).toBeNull();
    expect(await mark()).toBeTruthy();
  });
});

describe('changing the password', () => {
  const change = async (label = 'Change to a strong password') => { clickButton(label); await vi.waitFor(() => expect(text()).not.toMatch(/Changing|Checking/)); };

  it('sends one request and updates the profile', async () => {
    setup(own);
    await initPasswordPanel();
    await change();
    expect(text()).toContain('Password changed for Supervisor.');
    expect(server.calls).toHaveLength(1);
    expect(server.calls[0].url).toBe(`${SITE}/ServiceModel/AuthService.svc/DoChangePasswordLogin`);
    const { UserName, UserPassword, NewUserPassword, ConfirmUserPassword } = server.calls[0].body;
    expect([UserName, UserPassword, ConfirmUserPassword]).toEqual(['Supervisor', 'Supervisor', NewUserPassword]);
    const [p] = await profiles();
    expect(p).toMatchObject({ username: 'Supervisor', password: server.password, url: SITE, autologin: true });
    expect(p.passwordChangedAt).toBeGreaterThan(0);
    expect(p).not.toHaveProperty('pendingPassword');
    expect(text()).not.toContain(server.password);
  });

  it('stores the new password before it is sent', async () => {
    setup(own);
    let stored;
    const send = fetch.getMockImplementation();
    fetch.mockImplementation(async (url, init) => { stored = structuredClone((await profiles())[0]); return send(url, init); });
    await initPasswordPanel();
    await change();
    expect(stored).toMatchObject({ password: 'Supervisor', pendingPassword: server.password });
  });

  it('sends nothing when the profile cannot be saved', async () => {
    setup(own);
    await initPasswordPanel();
    chrome.storage.sync.set.mockImplementationOnce((d, cb) => { chrome.runtime.lastError = { message: 'quota' }; cb(); chrome.runtime.lastError = undefined; });
    await change();
    expect(text()).toContain('nothing was sent to Creatio');
    expect(server.calls).toHaveLength(0);
  });

  it('leaves a shared profile alone and makes one for this site', async () => {
    setup(shared);
    await initPasswordPanel();
    expect(text()).toContain('Only this site changes');
    await change();
    const list = await profiles();
    expect(list).toHaveLength(2);
    expect(list[0].password).toBe('Supervisor');
    expect(list[1]).toMatchObject({ username: 'Supervisor', url: SITE, password: server.password });
    expect(list[1]).not.toHaveProperty('createdForChange');
  });

  it('a refusal restores everything and offers a longer password', async () => {
    server.change = 'refused';
    setup(shared);
    await initPasswordPanel();
    await change();
    expect(text()).toContain('Creatio refused it: Too short');
    expect(await profiles()).toHaveLength(1);
    server.change = 'ok';
    await change('Try with 28 characters');
    expect(server.password).toHaveLength(28);
  });

  it('an unsupported Creatio version changes nothing', async () => {
    server.change = '404';
    setup(own);
    await initPasswordPanel();
    await change();
    expect(text()).toContain('does not support');
    expect((await profiles())[0]).not.toHaveProperty('pendingPassword');
  });

  it.each(['changed-no-answer', 'changed-with-error'])('keeps both passwords after %s, then finds the new one', async mode => {
    server.change = mode;
    setup(own);
    await initPasswordPanel();
    await change();
    expect(text()).toContain('Creatio did not confirm the change.');
    expect((await profiles())[0]).toMatchObject({ password: 'Supervisor', pendingPassword: server.password });
    await change('Check which one works');
    expect(text()).toContain('Password changed for Supervisor.');
    expect((await profiles())[0].password).toBe(server.password);
  });

  it('finds that the old password still works', async () => {
    server.change = 'lost';
    setup(own);
    await initPasswordPanel();
    await change();
    await change('Check which one works');
    expect(text()).toContain('Your current password still works.');
    expect((await profiles())[0]).toMatchObject({ password: 'Supervisor' });
    expect((await profiles())[0]).not.toHaveProperty('pendingPassword');
  });

  it('keeps both when neither can be checked, and asks again after the next login', async () => {
    server.change = 'lost';
    setup(own);
    await initPasswordPanel();
    await change();
    server.offline = true;
    await change('Check which one works');
    expect(text()).toContain('Neither password could be checked now.');
    expect((await profiles())[0].pendingPassword).toBeTruthy();
    panel().remove();
    await initPasswordPanel();
    expect(text()).toContain('Creatio did not confirm the change.');
  });

  it('shows texts from Creatio as text', async () => {
    setup({ ...own, username: '<img src=x>' });
    await initPasswordPanel();
    expect(panel().querySelector('img')).toBeNull();
  });
});

describe('a hostile page', () => {
  it('gets no panel for a profile of another site, even with a forged mark', async () => {
    setup({ ...own, url: 'https://crm.example.com' });
    await initPasswordPanel();
    expect(panel()).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    expect(await mark()).toBeFalsy();
  });
  it('cannot press the button from a script', async () => {
    setup(own);
    await initPasswordPanel();
    findButton('Change to a strong password').click();
    await new Promise(r => setTimeout(r, 20));
    expect(fetch).not.toHaveBeenCalled();
    expect(text()).toContain('Weak password');
  });
});

describe('site address', () => {
  it.each([['/Shell/', ''], ['/0/Shell/', ''], ['/app/0/Shell/', '/app'], ['/app/ClientApp/', '/app']])('%s → "%s"', (path, base) => {
    expect(appBasePath(path)).toBe(base);
    expect(isCreatioShell(path)).toBe(true);
  });
  it('/Login/ is not the shell', () => expect(isCreatioShell('/Login/NuiLogin.aspx')).toBe(false));
});
