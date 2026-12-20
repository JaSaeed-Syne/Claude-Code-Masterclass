# Plan: Authentication

**Status:** Draft, not started
**Specs:** [specs/auth-forms.md](../specs/auth-forms.md), [specs/auth-flow.md](../specs/auth-flow.md)
**Current state:** The login and sign up forms exist and only log to the console. No credentials are checked, no session is stored, and no routes are protected.

## Goal

Replace the console-only forms with real login and sign up, store a session, send users to the right page based on whether they are logged in, and let them log out. Done means every acceptance criterion in `specs/auth-flow.md` passes.

## Decisions to make first

These come from the open questions in the specs. Each has a recommended default so work can start, but the user should confirm them.

| Decision | Recommended default |
| --- | --- |
| Where does a successful sign up go? | `/heists`, so new users skip a second login |
| Return to the requested page after login? | Yes, for deep links such as `/heists/[id]` |
| Where is logout? | A "Log out" item in the Navbar, which sends the user to `/login` |
| Session length | 7 days, with the session ending when the user logs out |
| Password rules | Minimum 8 characters, nothing else for now |
| Credential storage | Passwords hashed with a standard password-hashing library; never stored in plain text |
| Auth provider | Decide between a hosted service (such as Supabase or Auth0) and a self-built option. Recommend a hosted service for the masterclass. |

## Steps

1. **Pick the provider and record the decision.** Compare two or three options on cost, setup effort, and Next.js 16 support. Record the choice and the reason in `CHANGELOG.md`.
2. **Set up the account store.** Connect the provider or database and add the environment variables needed for it. Keep secrets in `.env.local`, which is already gitignored.
3. **Add the server-side sign up and login.** Build them as server actions or API routes, not in the browser. Return errors for wrong credentials, duplicate email, and weak passwords.
4. **Store the session.** Use an HTTP-only cookie so scripts on the page cannot read it.
5. **Connect the forms.** Update `components/AuthForm/AuthForm.tsx` to call the server code instead of logging. Show inline errors and a loading state while submitting. Keep the existing show/hide toggle and switch links.
6. **Protect the heist routes.** Check the session for every `/heists` route before the page renders. Use the Next.js request-interception file for this. Check the current Next.js 16 docs first, because the file name and API changed from earlier versions.
7. **Add the redirect rules.** Implement each rule in `specs/auth-flow.md`: splash page, protected routes, login and sign up destinations, and logged-in visits to public auth pages.
8. **Add logout.** Clear the cookie, end the server session, and redirect to `/login`. Add the control to the Navbar, with the `.btn` style or a plain link style.
9. **Keep the Navbar and footer rules.** The Navbar appears only on `/heists` pages, and the footer appears only on the splash, login, and sign up pages. Check both after the changes.

## Testing

- **Unit tests** in `tests/`: form error display, loading state, and the logout control.
- **Server code tests**: correct results for valid and invalid credentials, duplicate email, and weak passwords. Use a test account or a mocked provider, never real credentials.
- **Redirect tests**: one test for each rule in `specs/auth-flow.md`.
- **Manual checks**: sign up, log out, log back in, open a deep link while logged out, and open `/login` while logged in.
- **Commands:** `npm test -- --run`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`. The build catches route-protection mistakes that tests can miss.

## Risks

- **Secrets in the repo.** Never commit provider keys. Check `git status` before each commit.
- **Redirect loops.** A protected route that redirects to a page which redirects back is easy to create. Test each rule in both logged-in and logged-out states.
- **Session expiry during a form.** A user who expires mid-task should not lose typed data silently. Decide the behavior before building (see the open question in `specs/auth-flow.md`).
- **Next.js version differences.** Confirm APIs against the installed Next.js 16 version, not older examples online.

## Out of scope

- Password reset and email verification
- Social login (Google, GitHub)
- Roles or permissions beyond logged in and logged out
- Creating, editing, or assigning heists (separate feature)
