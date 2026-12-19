# Claude Code Project Instructions

## Project Overview

- Project: Pocket Heist, a starter project for the Claude Code Masterclass.
- The app is a web interface for creating and managing small office-mischief
  missions called "heists".
- Framework: Next.js 16 (App Router), React 19, strict TypeScript.
- Styling: Tailwind CSS 4 through PostCSS, plus CSS Modules for component styles.
- Testing: Vitest with the jsdom environment and React Testing Library.
- Package manager: npm.
- Run all commands from the project root. Use relative paths in code and docs.
- Not yet a git repository.
- Not yet built: authentication, a data layer, and API routes. The
  `(dashboard)` routes are intended to require login, but nothing enforces it yet.

## Structure

- `app/(public)/` holds the splash page (`/`), `/login`, `/signup`, and
  `/preview`. Its layout wraps pages in `<main className="public">`.
- `app/(dashboard)/` holds heist management pages. Its layout adds the shared
  `Navbar` and a `<main>` element.
  - `heists/` lists active, assigned, and expired heists.
  - `heists/create/` holds the create-heist page.
  - `heists/[id]/` holds the heist-details page.
- Route groups such as `(public)` and `(dashboard)` organize routes without
  changing their URLs. Routes inherit their parent layouts.
- `components/` holds shared UI. Each component lives in its own folder with a
  `.tsx` file, an optional `.module.css` file, and an `index.ts` that re-exports it.
- `tests/` mirrors the source layout, for example `tests/components/Navbar.test.tsx`.
- The `@/*` path alias maps to the project root. Example:
  `import Navbar from "@/components/Navbar"`.

## Commands

```bash
npm install            # install dependencies from package.json and package-lock.json
npm run dev            # dev server at http://localhost:3000
npm run build          # production build
npm run start          # production server (run `npm run build` first)
npm run lint           # ESLint
npm test -- --run      # Vitest once, without watch mode (`npm test` watches)
npx tsc --noEmit       # TypeScript type check without generating files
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
- Never commit or expose secrets. `.env*` files are gitignored and must stay that way.
- Comment only when the logic is not obvious from the code.

## Styling

- `app/globals.css` contains the Tailwind import, the `@theme` tokens (colors
  and the Inter font), global typography, and the shared classes `public`,
  `page-content`, `center-content`, and `form-title`.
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

## Validation

- Run the smallest relevant check for a change: lint, type check, tests, or build.
- For UI changes, run the relevant tests or the build.
- For dependency changes, use npm and validate with the build.
- Report only results you have observed. Say which checks you did not run.

## Change Log

- Record every change made in this chat or in VS Code in `CHANGELOG.md`.
- Each entry gives the date, the affected file or folder, and a short summary.
- Update `CHANGELOG.md` during the same work session as the change.
- The change log is append-only. Do not remove earlier entries unless the user asks.
