# Password Safety

**Status:** implemented, not yet checked on a live Creatio site (see the checklist below). The interactive UX mockup is a private Claude design canvas.

## Goal

Many Creatio sites, including ones open to the internet, run with weak or default passwords such as `Supervisor/Supervisor`. The extension warns about weak and expired passwords and replaces them with a strong one in one click.

## Requirements

### Panel after login

- R1. After every new login with a saved profile, a panel is shown at the top of Creatio when the password is weak, expired, or both. The text names the reason.
- R2. The panel can be closed. It stays closed until the next login, then appears again while the reason remains.
- R3. The panel pushes the page down; it does not cover the Creatio toolbar or the Clio satellite button.
- R4. One click on `Change to a strong password` generates the password, changes it in Creatio and updates the profile. No form and no confirmation step.
- R5. After a change the panel says that the profile is updated and that other people and integrations using the login need the new password. It offers `Copy password`. The password itself is not displayed.

### Changing the password

- R6. The change is a direct request to Creatio, not automation of a Creatio form.
- R7. The profile (user name, new password, change date) is updated at once, so the next login and autologin use the new password.
- R8. A profile without a URL is never changed, because other sites use it. A new profile with the same user name and this site's URL is created; it is preselected on the login page because site profiles come first.
- R9. The new password is stored as pending, next to the old one, before the request is sent. If storing fails, nothing is sent.
  - Success: the pending password becomes current and the old one is removed.
  - Refusal: the pending password is removed; the panel shows Creatio's reason and says the current password still works.
  - No answer, or an error after which the current password does not log in: both are kept and the panel offers `Check which one works`. The login page offers both passwords, and Options shows `New password not confirmed`.
- R10. Passwords are generated locally with `crypto.getRandomValues`, 20 characters by default, with lowercase, uppercase, digits and special characters.

### Alerts in Options

- R11. Each saved profile in the Options list shows its alerts: `Weak password` and `Expired, N days old`. Both can be shown at once.
- R12. Above the list, a summary `N of M profiles need a new password` with a `Show only these` / `Show all` filter. It is hidden when there are no alerts.
- R13. A password cannot be changed from Options, because that needs a session on the site. A profile with a URL and an alert has `Open site`; the panel appears there after login.
- R14. A profile whose password age is unknown gets no expiry alert.
- R15. Editing a profile keeps its other stored fields and resets the change date only when the password was changed.

### Settings (Options, card "Password safety")

| Setting | Default |
|---|---|
| Check passwords after login (panel and list alerts) | On |
| Passwords expire after: 30 / 60 / 90 / 180 days / Never | 90 days |
| Length of new passwords: 16 / 20 / 24 / 32 | 20 |
| Skip local sites: `localhost`, `127.0.0.1`, `::1`, `*.localhost`, `*.local`, names without a dot, private network addresses | On |
| Also skip these sites | Empty |

- R16. Skipped sites get neither the panel nor list alerts. A profile without a URL is still checked.

### Look: Creatio theme

- R17. The panel uses the colours, fonts and component sizes of the active Creatio theme, including custom themes. Colours come from the theme's CSS variables (`--crt-*`), never from fixed values; the default Creatio palette is only the `var()` fallback for versions without these variables.

| Panel state | Background | Text | Icon |
|---|---|---|---|
| Weak, expired | `--crt-color-background-accent-soft` | `--crt-color-text-on-accent-soft` | `--crt-palette-accent-600` |
| In progress | `--crt-color-background-primary-soft` | `--crt-color-text-on-primary-soft` | `--crt-color-icon-primary` |
| Changed | `--crt-color-background-success-soft` | `--crt-color-text-on-success-soft` | `--crt-color-icon-success` |
| Refused, unknown result | `--crt-color-background-error-soft` | `--crt-color-text-on-error-soft` | `--crt-color-icon-error` |

- R18. The Creatio palette has no yellow "warning" role, so warnings use `accent`.
- R19. Buttons follow the Creatio large button: 32 px high, 16 px side padding, 4 px radius, `--crt-button-*` typography. The main button uses `--crt-color-background-primary` with `-hover` and `-selected`, and `--crt-color-text-on-primary`.
- R20. The theme class is on `<body>`, so the panel is added inside `<body>` to inherit the variables.
- R21. Creatio's Angular components cannot be instantiated from a content script. The panel uses native elements with our own token-based CSS, because the scoped Angular styles do not apply to them.
- R22. Options is an extension page without access to the site theme. Its alerts use the default Creatio `accent` colours, with a variant for the dark theme.

### Privacy

- R23. Checks run locally. Passwords are sent only to the user's own Creatio site, and never logged or included in usage statistics.
- R24. The privacy policy, Chrome Web Store privacy practices and all agent instruction files are updated together with the implementation.

## Password change request

Found in the assemblies of the public CreatioSDK 10.1 and clio 8.1 packages; not yet called on a live site.

```
POST /ServiceModel/AuthService.svc/DoChangePasswordLogin
{ "UserName", "UserPassword", "NewUserPassword", "ConfirmUserPassword" }
```

The response has the login format: `Code`, `Message`, `Exception`.

## To check on a test stand before release

1. Whether the current session survives the change.
2. The answer when the password breaks the site's password policy.
3. Behaviour with two-factor authentication.
4. That `Login`, called from inside Creatio to find out which password works, does not disturb the current session or lock the account.
5. Theme variables on Creatio 8.x and on a custom theme, and that the page can be pushed down without breaking the Shell layout.

Use a test account, not `Supervisor`.

## Known limits

- Only passwords of saved profiles are checked. A password typed by hand that differs from the profile is ignored.
- The age of existing passwords is unknown, so their term starts at the first login after the update.
- Profiles are split over up to 10 sync items (`docs/architecture/profileStore.md`). An older extension version on another device sees only the first item.
- If Creatio itself requires a change before login, the panel cannot be shown. A button on the login page is planned as a second stage.
