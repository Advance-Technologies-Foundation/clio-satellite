# Profiles saved for a site are selected before the common Supervisor

**What changed** — `login/login.js`: profiles whose URL matches the site are listed first, the closest
match on top, so one of them is preselected. A last used common profile (no URL) no longer overrides
them. The selection is tracked by option element instead of user name. Tests in
`tests/e2e/autologin.spec.js`.

**Why** — the dropdown followed the storage order, where the built-in Supervisor/Supervisor is first.
Any click on the native login button also recorded the preselected Supervisor as last used, so it stayed
selected after the user saved a profile for the site. A site profile named `Supervisor` with another
password was never restored, because the lookup by user name found the built-in one first.

**Decision** — the last used profile still decides among the profiles of one site. The stored "last
used" format is unchanged. When the last used profile is a common one and the site has its own, the
site profile is only selected, not submitted: it was not the one used last. To autologin with a common
profile on such a site, save a copy of it with the site URL.
