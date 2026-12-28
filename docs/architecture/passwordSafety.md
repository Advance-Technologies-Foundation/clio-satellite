## passwordSafety (profiles/passwordRules.js, src/passwordChange.js, src/passwordPanel.js, styles/password-panel.css)

**Purpose:** Warn about weak and expired passwords of saved profiles and replace them in one click. Requirements: `docs/features/password-safety.md`.

**Public API:**
- `profiles/passwordRules.js` (global `ClioPasswords`, pure): `normalizeSettings`, `normalizeSite`, `isLocalHost`, `isSkippedSite`, `weakness`, `assess(profile, settings, url, now)`, `generatePassword(length, username)`. Used by the panel and by Options, so both always agree.
- `src/passwordChange.js`: `requestPasswordChange` → `changed` / `refused` / `unknown`; `passwordWorks`; `storePending`, `confirmPending`, `discardPending`, `startPasswordAge`; `siteUrl`, `isCreatioShell`.
- `src/passwordPanel.js`: `initPasswordPanel()`, called once from `src/index.js`.

**Storage:** sync `passwordSafety` (settings) and the profile fields `passwordChangedAt`, `pendingPassword`, `createdForChange`; local `passwordLogin:<origin>` (which profile logged in, no password; kept until the panel is closed, so a reload does not hide it).

**Key decisions:**
- The new password is saved as `pendingPassword` before the request, and the old one is dropped only when it is known which one works. Losing the only valid password is the worst possible outcome.
- An error answer is not proof that nothing changed: the old password is tried with `Login` before the new one is thrown away.
- A profile without a URL serves many sites, so it is never changed; the site gets a copy with its URL. `createdForChange` marks the copy so that a refusal removes it again.
- The panel lives in `<body>`, where the Creatio theme class and its `--crt-*` variables are. The page is moved with a margin on `<body>`, and the heights Creatio computes from `100vh` are reduced by the panel height. A `resize` event makes the Clio satellite button follow the toolbar.
- The page is not trusted, since it shares the DOM: a profile saved for another host is never used, the panel buttons ignore clicks made by scripts, and the login mark is built from the saved profiles, not from the options' `data-*` values. Otherwise a hostile page could get another site's password sent to itself.
- Texts from Creatio and from profiles are set only as `textContent`.

**Dependencies:** `profiles/profileStore.js`, `chrome.storage`, Creatio `AuthService.svc`.
