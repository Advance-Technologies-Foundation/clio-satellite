## login (login/login.js, login/login-events.js, styles/login.css)

**Purpose:** On the Creatio login page, add one row with the saved-profile selector (with the
extension pages inside the dropdown) and a "Login with profile" button, and log in automatically
with the last used profile when its autologin flag is on.

**Public API (classic scripts, shared global scope, `login-events.js` loads first):**
- `getLoginElements() → { usernameField, passwordField, loginButton }` — Creatio ids first, generic
  selectors as fallback.
- `fillLoginField(field, value)` — sets the value and dispatches `input`, `change`, `blur`, `focusout`.
- `loginWithSelectedProfile(trigger)` — fills both fields from the selected option, clicks the
  native login button, logs the outcome; `trigger` is `button` (user click) or `autologin`.
- `registerLoginEvents(loginCaption)` — wires the "Login with profile" button.
- `autologinLog(event, details)` — diagnostic entry to the console and to
  `chrome.storage.local.autologinLog` (last 100). Events: `form-found`, `autologin-skipped` (with
  `reason`), `autologin-start`, `login-clicked`, `login-skipped`, `still-on-login-page` (8 s after the
  click, with visible validation messages). Every entry has `time`, `origin`, `readyState`,
  `visibility`, `hasFocus`. Read it from the service worker console:
  `chrome.storage.local.get('autologinLog', console.log)`.
- `login.js` — self-running IIFE that polls every 500 ms until the form exists.

**Key decisions:**
- Which profile is preselected: profiles whose URL matches the site come first in the dropdown (longest
  match on top), common ones (no URL) after them. The last used profile is restored, except a common
  one when the site has its own profile. Autologin starts only for the restored last used profile.
- The selection is kept as an option element, not a value: a common and a site profile may share a
  user name (option values are user names).
- Creatio's `Terrasoft.TextEdit` updates its model only on the field's `blur`; `focus()` fires no
  events in an unfocused window, so the blur is dispatched explicitly.
- The log is written only on Creatio login pages (`#loginEdit-el`), holds no passwords and stays local.
- `login.js` also runs on non-Creatio pages (`<all_urls>`); without `#passwordEdit-wrap` it stops.

- `rememberProfileLogin` marks which saved profile logs in (`passwordLogin:<origin>` in local storage, no
  password) for the password panel. Typed credentials that match no profile remove the mark.
- Passwords are kept in `optionProfiles` (a WeakMap by option), not in `data-*` attributes, and the button
  ignores clicks made by scripts: the page shares the DOM and could otherwise collect saved passwords.
- `lastLoginProfiles` is written only for a real click or the extension's own login, because autologin
  follows it.
- A profile without a URL is used on a new site only after `approveSite` asked once. `window.confirm` is
  used because the page can neither cover nor imitate it. Autologin never asks; it is skipped until then.
  Agreements: `sharedProfileSites` (local), one per profile and origin, so http and https are separate. Exemption for local sites: `sharedProfileSkipLocal`
  (sync, on by default). The rule itself is `ClioPasswords.needsSiteApproval`.
- A profile URL must match the whole host and whole path parts, not just the beginning of the address.
- A profile with a `pendingPassword` gets a second option, "unconfirmed new password": after a change
  Creatio did not confirm, either password may be the valid one (see `passwordSafety.md`).

**Dependencies:** `profiles/profileStore.js`, `chrome.storage.sync` (`lastLoginProfiles`), `chrome.storage.local`
(`autologinLog`), `chrome.runtime.sendMessage` (open Options / Environments pages).
