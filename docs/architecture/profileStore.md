## profileStore (profiles/profileStore.js)

**Purpose:** The only way to read and write saved profiles in `chrome.storage.sync`. One sync item holds at most 8 KB, which site-specific copies made by password changes would soon fill.

**Public API** (global `ClioProfiles`):
- `load(otherDefaults, callback(data, error))`: `data.userProfiles` is the joined list, next to the other requested keys.
- `save(profiles, otherValues, callback(error))`: one `set()` call, so everything is written or nothing.
- `update(change, callback(error, written))`: read, change, write. `change` returns the new list, or `null` to write nothing.
- `split(profiles)`, `KEYS`, `MAX_ITEM_BYTES`.

**Key decisions:**
- The first item keeps the old name and format (`userProfiles`), the rest are `userProfiles_2` … `userProfiles_10`. No migration, and an older version on another device keeps working with the first item.
- A failed read never leads to a write: a default empty list would erase the profiles.
- A classic script with a global, because the login page, Options, Environments and the service worker are not bundled; `src/` imports it for its side effect.

**Dependencies:** `chrome.storage.sync`.
