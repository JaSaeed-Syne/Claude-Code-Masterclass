# Plan: Authentication

**Status:** Draft, not started
**Specs:** [specs/auth-forms.md](../specs/auth-forms.md), [specs/auth-flow.md](../specs/auth-flow.md)
**Branch:** `claude/feature/auth-forms` (PR #1), if this plan is added to that PR

## Current state

The app has no authentication. The forms exist but do not check anything.

- No routing guard: there is no `middleware` or `proxy` file in the project.
- No server code: there are no route handlers, server actions, or database calls.
- No session: nothing is stored in cookies or state.
- No logout control.
- The `/heists` pages are placeholders with headings only.

## Codebase inventory

### Routes

| Route file | Group | Renders | Layout |
| --- | --- | --- | --- |
| `app/(public)/page.tsx` | public | Splash: logo, tagline, intro paragraph, Footer | `app/(public)/layout.tsx` |
| `app/(public)/login/page.tsx` | public | `h2.form-title` and `AuthForm mode="login"`, Footer | `app/(public)/layout.tsx` |
| `app/(public)/signup/page.tsx` | public | `h2.form-title` and `AuthForm mode="signup"`, Footer | `app/(public)/layout.tsx` |
| `app/(public)/preview/page.tsx` | public | Preview of SkeletonCard grid | `app/(public)/layout.tsx` |
| `app/(dashboard)/heists/page.tsx` | dashboard | Three empty sections | `app/(dashboard)/layout.tsx` |
| `app/(dashboard)/heists/create/page.tsx` | dashboard | Title only | `app/(dashboard)/layout.tsx` |
| `app/(dashboard)/heists/[id]/page.tsx` | dashboard | Title only; does not read `id` | `app/(dashboard)/layout.tsx` |

Layouts:
- `app/layout.tsx` (root): `<html>`, `<body>`, metadata, global CSS import.
- `app/(public)/layout.tsx`: wraps children in `<main className="public">`.
- `app/(dashboard)/layout.tsx`: renders `Navbar`, then `<main>`.

### Components

| Component | Folder | Type | Used on | Role for auth |
| --- | --- | --- | --- | --- |
| `AuthForm` | `components/AuthForm/` | Client (`"use client"`) | login, signup | Owns all form state and submission |
| `Navbar` | `components/Navbar/` | Server | dashboard layout | Gets a logout control |
| `Footer` | `components/Footer/` | Server | splash, login, signup | No change |
| `SkeletonCard` | `components/SkeletonCard/` | Server | preview only | No change |

Each component folder has a `.tsx` file, a CSS Module, and an `index.ts` re-export.

### AuthForm structure

`AuthForm` takes one prop, `mode: "login" | "signup"`. A `modeCopy` record holds the per-mode text and switch link.

| Mode | Submit label | Switch prompt | Switch link |
| --- | --- | --- | --- |
| login | Log in | Don't have an account? | Sign up, to `/signup` |
| signup | Sign up | Already have an account? | Log in, to `/login` |

Markup, top to bottom:
1. `div.wrapper`
2. `form.form` with `onSubmit`
   - `label.field`: `span` "Email", then `input[type=email]` (`name="email"`, `autoComplete="email"`, `required`)
   - `label.field`: `span` "Password", then `div.passwordRow` containing:
     - `input` (`name="password"`, `required`, type toggles between `password` and `text`; `autoComplete` is `current-password` for login and `new-password` for signup)
     - `button.toggle` (type="button", Eye/EyeOff icon from lucide-react, `aria-label` and `aria-pressed`)
   - `button.btn.submit` (type="submit")
3. `p.switch` with the prompt and a Next.js `Link`

State: `email`, `password`, and `showPassword`, all local `useState`.

Submit handler: calls `preventDefault` and logs `[mode] submitted` with the email and password. This is the only piece that must change.

Not present yet: error messages, a loading state, a disabled submit button, and a link to a password reset page.

### Styling

- Theme tokens in `app/globals.css`: `primary`, `secondary`, `dark`, `light`, `lighter`, `success`, `error`, `heading`, `body`.
- Shared classes: `.public`, `.page-content`, `.center-content`, `.form-title`, `.btn`.
- `AuthForm.module.css` uses `.input`, `.field`, `.passwordRow`, `.toggle`, `.submit`, `.switch`, and `.wrapper`. Errors should use the `error` token and follow the same pattern.

## Decisions to make first

These come from the open questions in the specs. Each has a recommended default, but you should confirm them.

| Decision | Recommended default |
| --- | --- |
| Where does a successful sign up go? | `/heists` |
| Return to the requested page after login? | Yes, for deep links such as `/heists/[id]` |
| Where is logout? | A "Log out" link in the Navbar, which goes to `/login` |
| Session length | 7 days, ended early by logout |
| Password rules | Minimum 8 characters |
| Password storage | Hashed with a standard library; never stored in plain text |
| Auth provider | A hosted service (such as Supabase or Auth0) for the masterclass, or self-built. Compare on cost, setup, and Next.js 16 support. |

## Steps

1. **Choose the provider and record it.** Add the decision and reason to `CHANGELOG.md`.
2. **Add environment configuration.** Create `.env.local` with the provider's keys. It's already gitignored. Add a `.env.example` listing the names without values, so others know what to set.
3. **Add server-side sign up and login.** Use server actions called from `AuthForm`. Put them in `app/actions/auth.ts` or a similar file. Return a result object with an error code for: wrong credentials, duplicate email, and password under 8 characters.
4. **Store the session in an HTTP-only cookie.** Set it in the server action on success and clear it on logout.
5. **Update `AuthForm`.**
   - Replace the console log with a call to the server action.
   - Add `isPending` state. Disable the submit button and change its label while submitting.
   - Show an inline error below the password field using the `error` token.
   - Keep the show/hide toggle and switch links unchanged.
   - Add tests for each state.
6. **Add a routing guard.** Create a `proxy` file at the project root (check the Next.js 16 docs for the exact file name and API before writing it, since this changed in recent versions). It checks the session cookie for `/heists/*` and redirects logged-out users to `/login`. It also redirects logged-in visits to `/login` and `/signup` to `/heists`.
7. **Handle the splash page.** Update `app/(public)/page.tsx` so a logged-in user goes to `/heists` and a logged-out user goes to `/login`. The current page has a comment describing this rule but no code.
8. **Add the return path.** When the guard redirects, pass the original path as a query parameter. The login action reads it and redirects there after success.
9. **Add logout.** Add a logout action that clears the cookie and redirects to `/login`. Add a "Log out" link to `components/Navbar/Navbar.tsx` after the "Create Heist" link. Only the dashboard layout renders the Navbar, so logout only appears on protected pages.
10. **Keep the Navbar and footer rules.** The Navbar appears only on `/heists` pages. The footer appears only on the splash, login, and sign up pages. Check both after the changes.

## Files likely to change

- `components/AuthForm/AuthForm.tsx`, `AuthForm.module.css`, and its test
- `app/(public)/page.tsx` and `app/(public)/login/page.tsx`, `signup/page.tsx` (only if the page structure changes)
- `components/Navbar/Navbar.tsx` and its test
- New: `app/actions/auth.ts`, the proxy file at the project root, `.env.example`
- `CLAUDE.md` if new commands or conventions are added

## Testing

- **Component tests** in `tests/components/`: error display, pending state, and the logout link in the Navbar.
- **Server action tests**: valid and invalid credentials, duplicate email, and short passwords. Mock the provider. Never use real credentials.
- **Redirect tests**: one for each rule in `specs/auth-flow.md`. Mock the session cookie.
- **Manual checks**: sign up, log out, log back in, open a deep link while logged out, and open `/login` while logged in.
- **Commands**: `npm test -- --run`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`. The build catches route-guard mistakes that tests can miss.

## Risks

- **Secrets in git.** Keep keys in `.env.local`. Run `git status` before each commit.
- **Redirect loops.** The guard and the splash page both redirect. Test each rule while logged in and logged out.
- **Losing typed input on error.** Keep the email value on failure. Clear only the password.
- **Version differences.** Check Next.js 16 APIs in the installed version, not older examples.
- **The existing lint error** in `app/(dashboard)/heists/page.tsx` will still fail `npm run lint`. Fix it as part of this work only if it is in scope, or leave it and note it.

## Out of scope

- Password reset and email verification
- Social login
- Roles or permissions beyond logged in and logged out
- Creating, editing, or assigning heists
