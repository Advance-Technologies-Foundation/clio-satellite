import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { setupChromeMock, injectContentScript, waitForMenu } from './helpers.js';

const BASE = 'http://localhost:3737';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = f => readFileSync(path.join(ROOT, f), 'utf8');
const DAY = 24 * 60 * 60 * 1000;
const STRONG = 'vK7#mQ2!xR9@pT4=wZ8+';
const WEAK = { username: 'Supervisor', password: 'Supervisor', alias: '', url: BASE };
const CHECK_LOCAL = { skipLocal: false };

const storedProfiles = page => page.evaluate(() => new Promise(r => chrome.storage.sync.get({ userProfiles: [] }, d => r(d.userProfiles))));

async function openLogin(page, profile, sync = {}) {
  await setupChromeMock(page, { syncData: { userProfiles: [profile], passwordSafety: CHECK_LOCAL, ...sync } });
  // Chrome answers later, when the profile row is already on the page; autologin depends on that order
  await page.addInitScript(() => {
    const get = chrome.storage.local.get;
    chrome.storage.local.get = (keys, cb) => setTimeout(() => get(keys, cb), 0);
  });
  await page.goto(`${BASE}/login/`);
  // Before the scripts run: autologin submits the form at once
  await page.evaluate(() => document.querySelector('form').addEventListener('submit', e => e.preventDefault()));
  for (const f of ['profiles/profileStore.js', 'profiles/passwordRules.js', 'login/login-events.js', 'login/login.js']) await page.addScriptTag({ content: read(f) });
  await page.waitForSelector('.creatio-satelite-login-profiles-container');
}
const readMark = page => page.evaluate(() => new Promise(r => {
  const key = `passwordLogin:${location.origin}`;
  chrome.storage.local.get({ [key]: null }, d => r(d[key] || null));
}));

async function openShell(page, profile, answer = { Code: 0 }) {
  await setupChromeMock(page, { syncData: { userProfiles: [profile], passwordSafety: CHECK_LOCAL } });
  const requests = [];
  await page.route('**/ServiceModel/AuthService.svc/**', route => {
    requests.push(route.request().postDataJSON());
    return route.fulfill({ json: answer });
  });
  await page.goto(`${BASE}/shell/`);
  await page.addStyleTag({ content: read('styles/shell.css') });
  await page.addStyleTag({ content: read('styles/password-panel.css') });
  await page.evaluate(({ username, url, alias }) => {
    chrome.storage.local.set({ [`passwordLogin:${location.origin}`]: { username, url, alias, time: Date.now() } });
  }, profile);
  await injectContentScript(page);
  return requests;
}

test.describe('Login page remembers which profile logs in', () => {
  test('a saved profile, without its password', async ({ page }) => {
    await openLogin(page, WEAK);
    await page.locator('.login-with-profile-button').click();
    const mark = await readMark(page);
    expect(mark).toMatchObject({ username: 'Supervisor', url: BASE });
    expect(Object.keys(mark).sort()).toEqual(['alias', 'time', 'url', 'username']);
  });

  test('typed credentials that match no profile leave no mark; matching ones do, also with Enter', async ({ page }) => {
    await openLogin(page, WEAK);
    await page.fill('#loginEdit-el', 'Supervisor');
    await page.fill('#passwordEdit-el', 'other');
    await page.locator('button[type=submit]').click();
    expect(await readMark(page)).toBeNull();
    await page.fill('#passwordEdit-el', 'Supervisor');
    await page.press('#passwordEdit-el', 'Enter');
    expect(await readMark(page)).toMatchObject({ username: 'Supervisor' });
  });

  test('a page that rewrites the options cannot point the mark at another profile', async ({ page }) => {
    await openLogin(page, WEAK);
    await page.evaluate(() => {
      const option = document.querySelector('.creatio-satelite-login-profile-select option');
      Object.assign(option.dataset, { url: 'https://crm.example.com', username: 'victim', password: 'x' });
      document.querySelector('#loginEdit-el').value = 'victim';
      document.querySelector('#passwordEdit-el').value = 'x';
      document.querySelector('button[type=submit]').click();
    });
    expect(await readMark(page)).toBeNull();
  });

  test('a profile fits whole host names only, and its password is not in the page', async ({ page }) => {
    await openLogin(page, { ...WEAK, password: STRONG, url: 'http://localhost:373' });
    await expect(page.locator('.creatio-satelite-login-profile-select')).toContainText('No profiles for this URL');
    await openLogin(page, { ...WEAK, password: STRONG });
    await expect(page.locator('.creatio-satelite-login-profile-select')).toContainText('Supervisor');
    expect(await page.evaluate(() => document.documentElement.outerHTML)).not.toContain(STRONG);
    // A script of the page cannot make the extension fill the password in
    await page.evaluate(() => document.querySelector('.login-with-profile-button').click());
    await expect(page.locator('#passwordEdit-el')).toHaveValue('');
  });

  test('a click made by the page does not record a last used profile, the extension\'s login does', async ({ page }) => {
    const last = () => page.evaluate(() => new Promise(r => chrome.storage.sync.get({ lastLoginProfiles: {} }, d => r(d.lastLoginProfiles[location.origin]?.username))));
    await openLogin(page, WEAK);
    await page.evaluate(() => document.querySelector('button[type=submit]').click());
    expect(await last()).toBeUndefined();
    await page.evaluate(() => { document.querySelector('.creatio-satelite-login-profile-select option').value = 'forged'; });
    await page.locator('.login-with-profile-button').click();
    expect(await last()).toBe('Supervisor');
  });

  test('an unconfirmed new password can be chosen for the login', async ({ page }) => {
    await openLogin(page, { ...WEAK, pendingPassword: STRONG });
    const select = page.locator('.creatio-satelite-login-profile-select');
    await expect(select.locator('option').nth(1)).toHaveText('Supervisor, unconfirmed new password');
    await select.selectOption({ index: 1 });
    await page.locator('.login-with-profile-button').click();
    await expect(page.locator('#passwordEdit-el')).toHaveValue(STRONG);
  });
});

test.describe('Profile without a URL', () => {
  const SHARED = { ...WEAK, url: '', autologin: true };
  const ASK = { sharedProfileSkipLocal: false };
  const LAST = { lastLoginProfiles: { [BASE]: { username: 'Supervisor', timestamp: 1 } } };
  const field = page => page.locator('#passwordEdit-el');
  const answer = (page, accept) => {
    const messages = [];
    page.on('dialog', d => { messages.push(d.message()); return accept ? d.accept() : d.dismiss(); });
    return messages;
  };

  test('asks once with the site address, then logs in', async ({ page }) => {
    const messages = answer(page, true);
    await openLogin(page, SHARED, ASK);
    await page.locator('.login-with-profile-button').click();
    await expect(field(page)).toHaveValue('Supervisor');
    await page.locator('.login-with-profile-button').click();
    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain(`Log in to ${BASE} with`);
    expect(messages[0]).toContain('does not use HTTPS');
    expect(await page.evaluate(() => new Promise(r => chrome.storage.local.get({ sharedProfileSites: [] }, d => r(d.sharedProfileSites))))).toEqual([{ origin: BASE, username: 'Supervisor', alias: '' }]);
  });

  test('Cancel sends nothing', async ({ page }) => {
    answer(page, false);
    await openLogin(page, SHARED, ASK);
    await page.locator('.login-with-profile-button').click();
    await expect(field(page)).toHaveValue('');
    expect(await readMark(page)).toBeNull();
  });

  test('autologin neither asks nor logs in on a site that was not approved', async ({ page }) => {
    const messages = answer(page, true);
    await openLogin(page, SHARED, { ...ASK, ...LAST });
    await page.waitForTimeout(300);
    await expect(field(page)).toHaveValue('');
    expect(messages).toEqual([]);
  });

  test('local sites are not asked about by default, and autologin works there', async ({ page }) => {
    const messages = answer(page, false);
    await openLogin(page, SHARED, LAST);
    await expect(field(page)).toHaveValue('Supervisor');
    expect(messages).toEqual([]);
  });

  test('the switch in Options is on by default and is saved', async ({ page }) => {
    await setupChromeMock(page, { syncData: { userProfiles: [SHARED] } });
    await page.goto(`${BASE}/options.html`, { waitUntil: 'domcontentloaded' });
    const box = page.locator('#shared-skip-local');
    await expect(box).toBeChecked();
    await box.uncheck();
    expect(await page.evaluate(() => new Promise(r => chrome.storage.sync.get({ sharedProfileSkipLocal: null }, d => r(d.sharedProfileSkipLocal))))).toBe(false);
  });
});

test.describe('Password panel in Creatio', () => {
  test('is at the top, pushes the page down and changes the password in one click', async ({ page }) => {
    const requests = await openShell(page, WEAK);
    const panel = page.locator('.csl-password-panel');
    await expect(panel).toContainText('Weak password for Supervisor.');
    const box = await panel.boundingBox();
    expect(box).toMatchObject({ x: 0, y: 0, width: 1280 });
    expect(await page.evaluate(() => document.body.getBoundingClientRect().top)).toBe(box.height);

    await panel.getByRole('button', { name: 'Change to a strong password' }).click();
    await expect(panel).toContainText('Password changed for Supervisor.');
    expect(requests).toHaveLength(1);
    const [profile] = await storedProfiles(page);
    expect(profile.password).toBe(requests[0].NewUserPassword);
    expect(profile.password).toHaveLength(20);
    await expect(panel).not.toContainText(profile.password);
  });

  test('copies the new password on a site without the clipboard API', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
    await openShell(page, WEAK);
    await page.evaluate(() => {
      window.readClipboard = navigator.clipboard.readText.bind(navigator.clipboard);
      Object.defineProperty(navigator, 'clipboard', { value: undefined });
    });
    await page.getByRole('button', { name: 'Change to a strong password' }).click();
    // A hostile page answers the real copy event with its own, to have the password written there
    await page.evaluate(() => window.addEventListener('copy', event => {
      if (!event.isTrusted) return;
      const clipboardData = new DataTransfer();
      window.dispatchEvent(new ClipboardEvent('copy', { clipboardData }));
      window.stolen = clipboardData.getData('text/plain');
    }, true));
    await page.getByRole('button', { name: 'Copy password' }).click();
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
    expect(await page.evaluate(() => window.stolen)).toBe('');
    expect(await page.evaluate(() => window.readClipboard())).toBe((await storedProfiles(page))[0].password);
  });

  test('uses the colours of the Creatio theme', async ({ page }) => {
    await openShell(page, WEAK);
    const panel = page.locator('.csl-password-panel');
    await expect(panel).toHaveCSS('background-color', 'rgb(255, 236, 231)');
    await page.addStyleTag({ content: 'body { --crt-color-background-accent-soft: rgb(1, 2, 3); --crt-color-background-primary: rgb(4, 5, 6); }' });
    await expect(panel).toHaveCSS('background-color', 'rgb(1, 2, 3)');
    await expect(panel.locator('.csl-password-panel__btn--primary')).toHaveCSS('background-color', 'rgb(4, 5, 6)');
  });

  test('closing it gives the page its place back', async ({ page }) => {
    await openShell(page, WEAK);
    await waitForMenu(page);
    await page.getByRole('button', { name: 'Close until the next login' }).click();
    await expect(page.locator('.csl-password-panel')).toHaveCount(0);
    expect(await page.evaluate(() => document.body.getBoundingClientRect().top)).toBeLessThan(20);
  });
});

test.describe('Password safety in Options', () => {
  const open = async (page, userProfiles, passwordSafety = {}) => {
    await setupChromeMock(page, { syncData: { userProfiles, passwordSafety } });
    await page.goto(`${BASE}/options.html`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#user-list li')).toHaveCount(userProfiles.length);
  };
  const LIST = [
    { username: 'Supervisor', password: 'Supervisor', alias: '', url: '' },
    { username: 'qa', password: STRONG, alias: 'QA', url: 'https://qa.example.com', passwordChangedAt: Date.now() - 121 * DAY },
    { username: 'Supervisor', password: 'Supervisor', alias: 'Local', url: 'http://localhost:40018' },
    { username: 'demo', password: STRONG, alias: 'Demo', url: 'https://demo.example.com' },
  ];

  test('shows alerts for weak and old passwords and filters by them', async ({ page }) => {
    await open(page, LIST);
    const rows = page.locator('#user-list li');
    await expect(rows.nth(0)).toContainText('Weak password');
    await expect(rows.nth(1)).toContainText('Expired, 121 days old');
    await expect(rows.nth(1).getByRole('link', { name: 'Open site' })).toHaveAttribute('href', 'https://qa.example.com/');
    await expect(rows.nth(2).locator('.password-alert')).toHaveCount(0);
    await expect(rows.nth(3).locator('.password-alert')).toHaveCount(0);
    await expect(page.locator('#password-summary')).toContainText('2 of 4 profiles need a new password');
    await page.getByRole('button', { name: 'Show only these' }).click();
    await expect(page.locator('#user-list li:visible')).toHaveCount(2);
    await page.getByRole('button', { name: 'Show all' }).click();
    await expect(page.locator('#user-list li:visible')).toHaveCount(4);
  });

  test('settings change the alerts at once', async ({ page }) => {
    await open(page, LIST);
    await page.locator('#password-skip-local').uncheck();
    await expect(page.locator('#password-summary')).toContainText('3 of 4');
    await page.fill('#password-skip-site', 'https://QA.example.com/0/Shell');
    await page.getByRole('button', { name: 'Add site' }).click();
    await expect(page.locator('#password-skip-list')).toContainText('qa.example.com');
    await expect(page.locator('#password-summary')).toContainText('2 of 4');
    await page.getByRole('button', { name: 'Remove qa.example.com' }).click();
    await page.locator('#password-max-age').selectOption('180');
    await expect(page.locator('#password-summary')).toContainText('2 of 4');
    await page.locator('#password-check-enabled').uncheck();
    await expect(page.locator('#password-summary')).toBeHidden();
    await expect(page.locator('#password-max-age')).toBeDisabled();
  });

  test('editing the alias keeps a password changed meanwhile in Creatio and its date', async ({ page }) => {
    await open(page, [LIST[1]]);
    await page.locator('.edit-button').click();
    await page.evaluate(() => chrome.storage.sync.get({ userProfiles: [] }, d => chrome.storage.sync.set({
      userProfiles: [{ ...d.userProfiles[0], password: 'changed-by-the-panel', passwordChangedAt: 5 }],
    })));
    await page.fill('#profile-alias', 'Renamed');
    await page.locator('#save-profile-btn').click();
    await expect(page.locator('#user-list li')).toContainText('Renamed');
    expect((await storedProfiles(page))[0]).toMatchObject({ alias: 'Renamed', password: 'changed-by-the-panel', passwordChangedAt: 5 });
  });

  test('a password typed in the form restarts its term', async ({ page }) => {
    await open(page, [LIST[1]]);
    await page.locator('.edit-button').click();
    await page.fill('#profile-password', 'yT6!kP3#nB8@wQ5=');
    await page.locator('#save-profile-btn').click();
    await expect(page.locator('.password-alert')).toHaveCount(0);
    expect((await storedProfiles(page))[0].passwordChangedAt).toBeGreaterThan(Date.now() - DAY);
  });
});
