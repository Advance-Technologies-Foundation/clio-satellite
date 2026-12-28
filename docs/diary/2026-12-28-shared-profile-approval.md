# Ask before a profile without a URL is used on a new site

**What changed** The first login with such a profile on a site shows a dialog with the site address (`login/login-events.js`). Autologin starts there only after the user agreed. Options has "Do not ask on local sites", on by default.

**Why** These profiles are offered on every page with a Creatio-like login form, so a fake site could get the password with one misleading click, or without any click when autologin is on.

**Decision** An agreement covers one profile on one origin; http and https are separate, and the dialog warns about http. The browser's own confirm dialog instead of one drawn in the page, which a hostile page could cover. The site list stays in local storage: it has no 8 KB limit there, at the cost of asking once per browser.
