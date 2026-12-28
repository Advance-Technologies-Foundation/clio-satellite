# Password safety: requirements recorded

**What changed** — added `docs/features/password-safety.md`. No code changes.

**Why** — many Creatio sites keep weak or default passwords. The extension should warn after login and in
the Options profile list, and change the password in one click.

**Decision** — colours come from the `--crt-*` variables of the active Creatio theme, so custom themes are
followed too. The Creatio palette has no yellow, so warnings use the `accent` role. The change is a direct
`DoChangePasswordLogin` request, with the new password stored before it is sent, so a lost answer cannot
lock the user out.
