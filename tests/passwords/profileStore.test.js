import { describe, it, expect } from 'vitest';
import '../../profiles/profileStore.js';

const { ClioProfiles } = globalThis;
const many = n => Array.from({ length: n }, (_, i) => ({
  username: `User${i}`, password: 'x'.repeat(20), alias: `Site ${i}`, url: `https://site-${i}.example.com`, autologin: false,
}));
const save = (profiles, other = {}) => new Promise(r => ClioProfiles.save(profiles, other, r));
const load = (other = {}) => new Promise(r => ClioProfiles.load(other, (data, error) => r({ data, error })));
const raw = () => new Promise(r => chrome.storage.sync.get(Object.fromEntries(ClioProfiles.KEYS.map(k => [k, null])), r));

describe('ClioProfiles', () => {
  it('reads profiles saved by older versions', async () => {
    chrome.storage.sync.set({ userProfiles: many(2) });
    expect((await load()).data.userProfiles).toEqual(many(2));
  });

  it('keeps a small list in the original item only', async () => {
    await save(many(3));
    const items = await raw();
    expect(items.userProfiles).toHaveLength(3);
    expect(items.userProfiles_2).toBeNull();
  });

  it('splits a long list into items under the Chrome limit and reads it back in order', async () => {
    const profiles = many(200);
    await save(profiles);
    const items = Object.entries(await raw()).filter(([, v]) => v);
    expect(items.length).toBeGreaterThan(2);
    items.forEach(([key, value]) => {
      expect(new TextEncoder().encode(key + JSON.stringify(value)).length).toBeLessThanOrEqual(8192);
    });
    expect((await load()).data.userProfiles).toEqual(profiles);
  });

  it('counts bytes, not characters', () => {
    const profiles = Array.from({ length: 60 }, () => ({ username: 'я'.repeat(60), password: '<'.repeat(20) }));
    ClioProfiles.split(profiles).forEach(item => {
      const chromeSize = new TextEncoder().encode(JSON.stringify(item).replace(/</g, '\\u003C')).length;
      expect(chromeSize).toBeLessThanOrEqual(ClioProfiles.MAX_ITEM_BYTES);
    });
  });

  it('empties the extra items when the list gets shorter', async () => {
    await save(many(200));
    await save(many(1));
    expect((await load()).data.userProfiles).toEqual(many(1));
  });

  it('refuses a list that does not fit instead of cutting it', async () => {
    await save(many(1));
    expect(await save(many(2000))).toBeInstanceOf(Error);
    expect((await load()).data.userProfiles).toEqual(many(1));
  });

  it('writes other values together with the profiles', async () => {
    await save(many(1), { lastLoginProfiles: { a: 1 } });
    expect((await load({ lastLoginProfiles: {} })).data.lastLoginProfiles).toEqual({ a: 1 });
  });

  it('does not write after a failed read', async () => {
    await save(many(2));
    chrome.storage.sync.set.mockClear();
    chrome.runtime.lastError = { message: 'read failed' };
    const error = await new Promise(r => ClioProfiles.update(() => [], r));
    chrome.runtime.lastError = undefined;
    expect(error.message).toBe('read failed');
    expect(chrome.storage.sync.set).not.toHaveBeenCalled();
  });
});
