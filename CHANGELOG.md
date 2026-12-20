# Changelog

- 2026-12-13: Created `CLAUDE.md` to track changes made in this chat or VS Code.
- 2026-12-13: Expanded `CLAUDE.md` with project overview, command reference,
  project guidelines, validation rules, testing conventions, structure
  conventions, and an append-only change log.
- 2026-12-13: Removed the empty `Change Tracking` heading from `CLAUDE.md`.
- 2026-12-13: Added detailed architecture, route organization, import alias,
  and styling architecture guidance to `CLAUDE.md`.
- 2026-12-13: Moved the change log out of `CLAUDE.md` into this file, and
  rewrote `CLAUDE.md` to remove hardcoded paths, the incorrect `apply_patch`
  tool reference, and duplicated sections.
- 2026-12-13: Added a dummy intro paragraph, then replaced it with a Pocket
  Heist description, in `app/(public)/page.tsx` (splash page). Lint, type
  check, and tests were not run after these edits.
- 2026-12-13: Added `components/SkeletonCard/` (component, CSS Module, and
  `index.ts`) with a loading placeholder card styled with the project's theme
  colors, plus `tests/components/SkeletonCard.test.tsx`. Tests and type check
  pass. Lint reports one existing error in `app/(dashboard)/heists/page.tsx`
  (unescaped apostrophe), which was not changed.
- 2026-12-13: Rendered `SkeletonCard` on `app/(public)/preview/page.tsx` to
  check it in the browser. Verified the layout at `/preview`; the card is
  low-contrast against the page background.
- 2026-12-13: Changed `app/(public)/preview/page.tsx` to show six
  `SkeletonCard` items in a responsive grid (1, 2, or 3 columns).
- 2026-12-13: Added `components/Footer/` (component, CSS Module, `index.ts`)
  with a copyright notice using the current year. Added it to the splash page
  (`app/(public)/page.tsx`), `app/(public)/login/page.tsx`, and
  `app/(public)/signup/page.tsx` only; dashboard pages do not use it.
- 2026-12-13: Added a `.btn` class to `app/globals.css` with a gradient from
  the theme's primary to secondary color, and applied it to the "Create Heist"
  link in `components/Navbar/Navbar.tsx`.
- 2026-12-19: Added `components/AuthForm/` (client component with email and
  password fields, a show/hide password toggle using Eye/EyeOff icons, a submit
  button, and a link to switch between log in and sign up). Submit only logs
  the email and password to the console. Used in `app/(public)/login/page.tsx`
  and `app/(public)/signup/page.tsx`. Renamed the login page's component from
  `SignupPage` to `LoginPage`. Added `tests/components/AuthForm.test.tsx`.
  Tests (8 passing), type check, and lint pass; lint shows only the existing
  apostrophe error in `heists/page.tsx`.
- 2026-12-20: Added `specs/auth-flow.md`, which defines the redirect rules
  between the splash page, login, sign up, and the heist pages, and lists open
  questions about sign up destination, logout, and sessions. Documentation
  only; no code changed.
- 2026-12-20: Created the `_plans/` folder with a `.gitkeep` placeholder so
  git tracks it. No other files added.
- 2026-12-20: Added `_plans/authentication.md`, a draft implementation plan
  for real login, sign up, sessions, route protection, and logout. Documentation
  only; no code changed.
- 2026-12-20: Rewrote `_plans/authentication.md` after reviewing the codebase.
  It now lists the routes and layouts, the component inventory, the AuthForm
  markup and state, the styling tokens and classes, the files likely to change,
  and a step-by-step plan tied to those files. Documentation only; no code
  changed.
- 2026-12-20: Added `_plans/authentication-steps.md`, a detailed step-by-step
  breakdown of the authentication plan across eight phases. Each step lists its
  goal, files, done criteria, and verification. Documentation only; no code
  changed.
