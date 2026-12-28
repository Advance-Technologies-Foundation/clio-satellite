// Saved profiles in chrome.storage.sync. Loaded as a classic script (login page, options, environments,
// service worker) and imported by src/ for its side effect, so it publishes a global.
//
// Chrome limits one sync item to 8 KB. Profiles that do not fit into `userProfiles` go to `userProfiles_2`,
// `userProfiles_3`, … The first item keeps its name and format, so no migration is needed and an older
// extension version on another device still reads and writes it without touching the rest.
(function (root) {
  const FIRST_KEY = 'userProfiles';
  const MAX_ITEMS = 10;
  const MAX_ITEM_BYTES = 8000; // Chrome's limit is 8192, key name included
  const KEYS = Array.from({ length: MAX_ITEMS }, (_, i) => (i === 0 ? FIRST_KEY : `${FIRST_KEY}_${i + 1}`));

  const lastError = () => (root.chrome.runtime && root.chrome.runtime.lastError) || null;

  // Chrome counts the serialized value and writes "<" as \u003C
  function byteSize(value) {
    return new TextEncoder().encode(JSON.stringify(value).replace(/</g, '\\u003C')).length;
  }

  function split(profiles) {
    const items = [[]];
    let size = 2;
    profiles.forEach(profile => {
      const bytes = byteSize(profile) + 1;
      if (size + bytes > MAX_ITEM_BYTES && items[items.length - 1].length > 0) {
        items.push([]);
        size = 2;
      }
      items[items.length - 1].push(profile);
      size += bytes;
    });
    return items;
  }

  // Calls back with { userProfiles, ...other keys } and an error or null.
  function load(otherDefaults, callback) {
    const defaults = { ...otherDefaults };
    KEYS.forEach(key => { defaults[key] = []; });
    root.chrome.storage.sync.get(defaults, data => {
      const error = lastError();
      if (error || !data) {
        callback({ ...otherDefaults, userProfiles: [] }, error || new Error('Profiles are not available'));
        return;
      }
      const result = {};
      Object.keys(otherDefaults).forEach(key => { result[key] = data[key]; });
      result.userProfiles = KEYS.flatMap(key => (Array.isArray(data[key]) ? data[key] : []));
      callback(result, null);
    });
  }

  // Writes everything in one set() call, which Chrome applies completely or not at all.
  function save(profiles, otherValues, callback = () => {}) {
    const items = split(profiles);
    if (items.length > MAX_ITEMS) {
      callback(new Error('Too many profiles for Chrome sync storage'));
      return;
    }
    root.chrome.storage.sync.get(Object.fromEntries(KEYS.map(key => [key, []])), current => {
      const readError = lastError();
      if (readError) { callback(readError); return; }
      const values = { ...otherValues };
      KEYS.forEach((key, i) => {
        if (i < items.length) values[key] = items[i];
        else if (current[key] && current[key].length) values[key] = [];
      });
      root.chrome.storage.sync.set(values, () => callback(lastError()));
    });
  }

  // Reads, changes and writes back. A failed read never leads to a write, which would erase the profiles.
  // The change function returns the new list, or null to leave everything as it is.
  function update(change, callback = () => {}) {
    load({}, (data, error) => {
      if (error) { callback(error); return; }
      const next = change(data.userProfiles);
      if (!next) { callback(null, false); return; }
      save(next, {}, saveError => callback(saveError, !saveError));
    });
  }

  root.ClioProfiles = { load, save, update, split, KEYS, MAX_ITEM_BYTES };
})(globalThis);
