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
- 2026-12-20: Implemented authentication per `_plans/authentication-steps.md`.
  Provider decision: a self-built, dependency-free option was chosen instead of
  a hosted service, so no third-party account or keys are needed. Changes:
  - Added `lib/auth/` (scrypt password hashing, HMAC-signed session tokens with
    Web Crypto, file-backed user store in `data/users.json`, safe redirect
    helper, redirect rules, cookie helpers, and constants).
  - Added `app/actions/auth.ts` with server actions `signUp`, `logIn`, and `logOut`.
  - Added `proxy.ts` at the project root (Next.js 16 request guard) to protect
    `/heists/*` and redirect logged-in visits to `/login` and `/signup`.
  - Changed the splash page (`app/(public)/page.tsx`) to redirect to `/heists`
    or `/login`. Its intro text and footer are no longer shown there.
  - `AuthForm` now submits through the server actions, shows errors and a
    pending state, keeps the email after a failed submit, and passes the
    return path on login.
  - Login page reads the `from` query parameter.
  - Added a "Log out" button to the Navbar.
  - Added `AUTH_SECRET` setup (`.env.example`, README), gitignored `data/`, and
    fixed the apostrophe lint error in `app/(dashboard)/heists/page.tsx`.
  - Tests: 55 passing across password hashing, tokens, redirects, guard rules,
    the user store (with a fake file system), server actions, AuthForm, and
    Navbar. Type check and lint pass. `npm run build` succeeds.
  - Browser-checked: sign up, short-password block, wrong and correct login,
    deep-link return, log out, logged-in redirects, and splash redirects.
- 2026-12-21: Added `.claude/settings.json` with a PostToolUse hook that runs
  `npm run lint` after every Edit, Write, or MultiEdit. If lint fails, the
  errors are reported back to Claude. The hook was tested and passes on the
  current code.
- 2026-12-20: Updated `CLAUDE.md` to document the current codebase: routes,
  the components table, the authentication files and rules, the `proxy.ts`
  guard, styling classes, test layout and count, the environment setup command,
  and validation notes. All existing rules were kept.
- 2026-12-20: Rewrote `_plans/authentication.md` after reviewing the codebase.
  It now lists the routes and layouts, the component inventory, the AuthForm
  markup and state, the styling tokens and classes, the files likely to change,
  and a step-by-step plan tied to those files. Documentation only; no code
  changed.
- 2026-12-20: Added `_plans/authentication-steps.md`, a detailed step-by-step
  breakdown of the authentication plan across eight phases. Each step lists its
  goal, files, done criteria, and verification. Documentation only; no code
  changed.
