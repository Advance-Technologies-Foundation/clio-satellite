import { describe, it, expect } from 'vitest';
import '../../profiles/passwordRules.js';

const P = globalThis.ClioPasswords;
const DAY = 24 * 60 * 60 * 1000;
const STRONG = 'vK7#mQ2!xR9@pT4=wZ8+';

describe('weakness', () => {
  it.each([
    ['Supervisor', 'Supervisor', 'common'],
    ['Supervisor1!', 'admin', 'common'],
    ['P@ssw0rd', 'john', 'common'],
    ['', 'john', 'short'],
    ['Jsmith-2026-Xyz', 'jsmith', 'username'],
    ['aB3$xY9!', 'john', 'short'],
    ['aaaaaaaaaaaaaaaaaaaa', 'john', 'simple'],
    ['correcthorsz', 'john', 'simple'],
  ])('%s for %s is %s', (password, user, reason) => {
    expect(P.weakness(password, user)).toBe(reason);
  });

  it.each([[STRONG, 'Supervisor'], ['correct horse battery staple', 'john'], [STRONG, 'x']])('%s is fine', (password, user) => {
    expect(P.weakness(password, user)).toBeNull();
  });
});

describe('local and skipped sites', () => {
  it.each(['localhost', 'app.localhost', 'stand.local', '127.0.0.1', '10.1.2.3', '192.168.0.5', '172.16.0.1', '172.31.9.9', '[::1]', 'ts1-dev'])('%s is local', host => {
    expect(P.isLocalHost(host)).toBe(true);
  });
  it.each(['crm.example.com', '8.8.8.8', '172.32.0.1', '11.0.0.1', 'localhost.example.com', 'mylocal'.concat('.com')])('%s is not local', host => {
    expect(P.isLocalHost(host)).toBe(false);
  });

  it('normalizes what a person types', () => {
    expect(P.normalizeSite(' https://Dev.Example.com:8080/0/Shell ')).toBe('dev.example.com:8080');
    expect(P.normalizeSite('dev.example.com')).toBe('dev.example.com');
    expect(P.normalizeSite('not a site')).toBe('');
  });

  it('a skipped site without a port covers all its ports, with a port only that one', () => {
    const s = P.normalizeSettings({ skipSites: ['a.example.com', 'b.example.com:81'] });
    expect(P.isSkippedSite('https://a.example.com:8443', s)).toBe(true);
    expect(P.isSkippedSite('http://b.example.com:81', s)).toBe(true);
    expect(P.isSkippedSite('http://b.example.com:82', s)).toBe(false);
    expect(P.isSkippedSite('http://sub.a.example.com', s)).toBe(false);
  });
});

describe('needsSiteApproval', () => {
  const shared = { username: 'Supervisor', url: '' };
  const crm = 'https://crm.example.com';
  const approved = [{ origin: crm, username: 'Supervisor', alias: '' }];
  const ask = (profile, origin, over = {}) => P.needsSiteApproval(profile, origin, { skipLocal: true, approved: [], ...over });
  it('asks for a shared profile on a new site only', () => {
    expect(ask(shared, crm)).toBe(true);
    expect(ask(shared, crm, { approved })).toBe(false);
    expect(ask({ ...shared, url: crm }, crm)).toBe(false);
  });
  it('an agreement covers one profile and one origin', () => {
    expect(ask({ ...shared, username: 'admin' }, crm, { approved })).toBe(true);
    expect(ask({ ...shared, alias: 'Other' }, crm, { approved })).toBe(true);
    expect(ask(shared, 'http://crm.example.com', { approved })).toBe(true);
    expect(ask(shared, `${crm}:8443`, { approved })).toBe(true);
  });
  it('local sites follow the setting', () => {
    expect(ask(shared, 'http://localhost:40018')).toBe(false);
    expect(ask(shared, 'http://localhost:40018', { skipLocal: false })).toBe(true);
  });
});

describe('assess', () => {
  const now = 1000 * DAY;
  const settings = P.normalizeSettings();
  const profile = { username: 'u', password: STRONG };
  const at = days => ({ ...profile, passwordChangedAt: now - days * DAY });

  it('expires on the last day of the term', () => {
    expect(P.assess(at(89), settings, 'https://a.example.com', now).expired).toBe(false);
    expect(P.assess(at(90), settings, 'https://a.example.com', now)).toEqual({ weak: null, expired: true, days: 90 });
  });
  it('an unknown age never expires', () => {
    expect(P.assess(profile, settings, '', now).expired).toBe(false);
  });
  it('"Never" turns expiry off', () => {
    expect(P.assess(at(5000), P.normalizeSettings({ maxAgeDays: 0 }), '', now).expired).toBe(false);
  });
  it('checks profiles without a URL, skips local sites and everything when turned off', () => {
    const weak = { username: 'Supervisor', password: 'Supervisor' };
    expect(P.assess(weak, settings, '', now).weak).toBe('common');
    expect(P.assess(weak, settings, 'http://localhost:40018', now).weak).toBeNull();
    expect(P.assess(weak, P.normalizeSettings({ skipLocal: false }), 'http://localhost:40018', now).weak).toBe('common');
    expect(P.assess(weak, P.normalizeSettings({ enabled: false }), '', now).weak).toBeNull();
  });
  it('replaces damaged settings with defaults', () => {
    expect(P.normalizeSettings({ maxAgeDays: 'x', length: 3, skipSites: 5 })).toEqual({ ...P.DEFAULTS });
  });
});

describe('generatePassword', () => {
  it.each(P.LENGTH_OPTIONS)('%i characters, every kind at least twice, never weak', length => {
    const made = new Set();
    for (let i = 0; i < 200; i++) {
      const p = P.generatePassword(length, 'Supervisor');
      made.add(p);
      expect(p).toHaveLength(length);
      [/[a-z]/g, /[A-Z]/g, /\d/g, /[^A-Za-z0-9]/g].forEach(re => expect(p.match(re).length).toBeGreaterThanOrEqual(2));
      expect(P.weakness(p, 'Supervisor')).toBeNull();
    }
    expect(made.size).toBe(200);
  });
});
