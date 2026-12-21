# Claude Code Project Instructions

## Project Overview

- Project: Pocket Heist, a starter project for the Claude Code Masterclass.
- The app is a web interface for creating and managing small office-mischief
  missions called "heists".
- Framework: Next.js 16 (App Router, Turbopack), React 19, strict TypeScript.
- Styling: Tailwind CSS 4 through PostCSS, plus CSS Modules for component styles.
- Testing: Vitest with the jsdom environment and React Testing Library.
- Package manager: npm.
- Run all commands from the project root. Use relative paths in code and docs.
- Not yet a git repository in this folder. The code is pushed to
  https://github.com/JaSaeed-Syne/Claude-Code-Masterclass on branch
  `claude/feature/auth-forms` (PR #1).
- Authentication is implemented with a local, dependency-free user store. It is
  for development only. See the Authentication section.
- Not yet built: heist data (create, list, edit, assign, expire), and any API
  routes beyond the authentication server actions.

## Structure

### Routes

- `app/(public)/` holds pages that do not need login. Its layout wraps pages in `<main className="public">`.
  - `page.tsx` is the splash page (`/`). It only redirects: logged-in users go to `/heists`, others to `/login`.
  - `login/page.tsx` renders `AuthForm mode="login"`. It reads the `from` query parameter and passes it on as the return path.
  - `signup/page.tsx` renders `AuthForm mode="signup"`.
  - `preview/page.tsx` is a scratch page for trying out new components. It currently shows a grid of six `SkeletonCard`s.
- `app/(dashboard)/` holds heist pages. Its layout adds the shared `Navbar` and a `<main>` element. These routes require login.
  - `heists/` lists active, assigned, and expired heists (placeholder headings only).
  - `heists/create/` holds the create-heist page (title only).
  - `heists/[id]/` holds the heist-details page (title only; it does not read `id` yet).
- `app/layout.tsx` is the root layout. It sets `<html>`, `<body>`, the page metadata, and imports `globals.css`.
- Route groups such as `(public)` and `(dashboard)` organize routes without
  changing their URLs. Routes inherit their parent layouts.

### Components (`components/`)

Each component lives in its own folder with a `.tsx` file, a CSS Module if it
needs one, and an `index.ts` that re-exports it.

| Component | Used on | Purpose |
| --- | --- | --- |
| `AuthForm` (client) | login, signup | Email and password form. Submits through the server actions, shows errors, and has a show/hide password toggle and a switch link. |
| `Navbar` | dashboard layout | Logo, tagline, "Create Heist" button, and a "Log out" button. |
| `Footer` | splash, login, signup | Copyright line with the current year. |
| `SkeletonCard` | preview page | Loading placeholder card with avatar and text lines. |

### Authentication (`lib/auth/`, `app/actions/`, `proxy.ts`)

- `app/actions/auth.ts` holds the server actions: `signUp`, `logIn`, and `logOut`. It is marked `"use server"`, so it may export only async functions.
- `proxy.ts` at the project root is the Next.js 16 request guard. Next.js 16 uses `proxy.ts`, not `middleware.ts`. Its matcher covers `/heists/:path*`, `/login`, and `/signup`.
- `lib/auth/guard.ts` holds the redirect rules as a plain function, so they can be unit tested.
- `lib/auth/users.ts` is the only file that reads or writes `data/users.json`.
- `lib/auth/password.ts` hashes passwords with scrypt. Plain passwords are never stored or logged.
- `lib/auth/token.ts` signs and verifies session tokens with HMAC-SHA256 using Web Crypto, so it runs in the Node.js and Edge runtimes.
- `lib/auth/session.ts` reads, sets, and clears the session cookie. Only call it from server actions or server components.
- `lib/auth/redirect.ts` (`safeRedirectPath`) limits post-login redirects to paths on this site.
- `lib/auth/form-state.ts` holds the `AuthFormState` type and validation constants.
- `lib/auth/constants.ts` holds the cookie name, cookie lifetime, and route paths.
- Session cookie: `pocket_heist_session`, HTTP-only, `SameSite=Lax`, 7 days.
- `AUTH_SECRET` (at least 32 characters) must be set in `.env.local`. The code throws a clear error if it is missing.
- Users are stored in `data/users.json`, which is gitignored. Replace `lib/auth/users.ts` with a real database before deploying.
- Login failures return the same message for an unknown email and a wrong password, and login always runs a password check, so timing does not reveal which emails exist.

### Other folders

- `tests/` mirrors the source layout: `tests/components/`, `tests/lib/auth/`, and `tests/app/actions/`.
- `specs/` holds feature specs: `auth-forms.md` and `auth-flow.md`.
- `_specs/template.md` is the spec template. Use it for new specs.
- `_plans/` holds implementation plans: `authentication.md` (overview) and `authentication-steps.md` (detailed steps).
- `data/` holds local user data. It is gitignored.
- `public/` holds static assets such as `skeleton.png`.
- `CHANGELOG.md` is the append-only record of changes.

### Import aliases

- The `@/*` path alias maps to the project root. Example:
  `import Navbar from "@/components/Navbar"`.

## Commands

```bash
npm install            # install dependencies from package.json and package-lock.json
npm run dev            # dev server at http://localhost:3000
npm run build          # production build (also confirms the proxy and server actions compile)
npm run start          # production server (run `npm run build` first)
npm run lint           # ESLint
npm test -- --run      # Vitest once, without watch mode (`npm test` watches)
npx tsc --noEmit       # TypeScript type check without generating files
```

Create the session secret once (this overwrites `.env.local`, so check it first):

```bash
node -e "console.log('AUTH_SECRET=' + require('crypto').randomBytes(48).toString('base64url'))" > .env.local
```

To confirm the dev server is serving the preview route:

```bash
curl --retry 10 --retry-delay 1 --retry-connrefused --fail --silent --show-error --head http://localhost:3000/preview
```

To open the project in VS Code, run `code .` from the project root. This needs
the `code` command, which you can install from VS Code's Command Palette
(Shell Command: Install 'code' command in PATH).

## Code Guidelines

- Make precise, surgical changes that stay within the requested task.
- Follow the existing naming, formatting, and project patterns. Reuse existing
  helpers and components instead of duplicating logic.
- Update documentation directly related to a change.
- Surface errors explicitly. Do not add broad catches or silent fallbacks.
- Keep TypeScript strict mode passing.
- If you notice unrelated problems, mention them rather than fixing them
  unless the user asks.
- Use `Edit` or `Write` for file changes.
- Do not run destructive commands such as `git reset --hard`, `git checkout --`,
  or `rm -rf` without explicit approval.
- Never commit or expose secrets. `.env*` files are gitignored; `.env.example` is the only tracked exception.
- Never store or log real passwords, `AUTH_SECRET`, or other credentials.
- Comment only when the logic is not obvious from the code.
- Server-only code (`next/headers`, `next/navigation` redirects, the user store) must not be imported by client components.

## Styling

- `app/globals.css` contains the Tailwind import, the `@theme` tokens, global
  typography, and the shared classes:
  - Theme colors: `primary` (#C27AFF), `secondary` (#FB64B6), `dark`, `light`, `lighter`, `success`, `error`, `heading`, `body`.
  - Layout: `public`, `page-content`, `center-content`, `form-title`.
  - Buttons: `.btn`, a gradient from primary to secondary with dark text.
- Add to `app/globals.css` only for styles used across multiple pages.
- Component styles belong in a CSS Module beside the component, such as
  `components/Navbar/Navbar.module.css`. Import the module and apply classes
  through `styles.<className>`.
- A CSS Module that uses Tailwind utilities starts with
  `@reference "../../app/globals.css";` (adjust the relative path to the
  module's location) so it can access the theme and Tailwind definitions.
- Do not add component-specific selectors to `app/globals.css`.

## Testing

- Add focused tests only for behavior that the change introduces or fixes.
- Add to existing test files where they fit before creating new ones.
- Vitest runs with the jsdom environment and global test APIs. `vitest.setup.ts`
  loads the jest-dom matchers.
- Current suite: 10 files, 55 tests, all passing.
- Mock server actions and `next/navigation` in component tests (`vi.mock("@/app/actions/auth", ...)`).
- Test the user store with a fake file system, never the real `data/users.json`.
- Test password and token code with real crypto, using a test `AUTH_SECRET`.
- Keep redirect rules in pure functions (such as `lib/auth/guard.ts`) so they can be tested without Next.js.

## Validation

- Run the smallest relevant check for a change: lint, type check, tests, or build.
- For UI changes, run the relevant tests or the build, then check the page in the browser.
- For dependency changes, use npm and validate with the build.
- For auth changes, run the build as well as the tests, because the build catches proxy and server-action errors that tests can miss.
- Report only results you have observed. Say which checks you did not run.
- Known lint status: clean as of the last auth commit.

## Change Log

- Record every change made in this chat or in VS Code in `CHANGELOG.md`.
- Each entry gives the date, the affected file or folder, and a short summary.
- Update `CHANGELOG.md` during the same work session as the change.
- The change log is append-only. Do not remove earlier entries unless the user asks.
