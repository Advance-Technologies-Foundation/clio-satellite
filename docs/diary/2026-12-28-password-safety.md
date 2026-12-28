# Password safety: panel, one-click change, alerts in Options

**What changed**
- After a login with a saved profile, a panel in the Creatio theme colours warns about a weak or expired password and replaces it in one click (`src/passwordPanel.js`, `src/passwordChange.js`).
- Options: alerts in the profile list with a filter, and a "Password safety" card.
- Saved profiles are split over several sync items (`profiles/profileStore.js`); all readers and writers use it.
- Editing a profile no longer drops its other fields, and does not put back a password that was changed in Creatio while the form was open.

**Why** Many sites, some of them public, run with `Supervisor/Supervisor`.

**Decision**
- Direct request instead of automating the Creatio form: one click, and the profile is updated at once.
- Both passwords are kept until it is certain which one works; the login page offers both.
- An error answer is verified by a login with the old password, because it does not prove that nothing changed.
- After a security review: the panel uses only profiles of the current host and only real clicks, because the page can forge both the options and a click.
- The login page no longer keeps passwords in `data-*` attributes and matches whole host names (a profile for `crm.example.co` used to fit `crm.example.com`).

**Not verified:** the request and the page shift on a live Creatio site; see the checklist in `docs/features/password-safety.md`.
