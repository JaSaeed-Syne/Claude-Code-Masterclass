# Spec for: Authentication Flow

**Branch:** Not applicable for this spec (the project's GitHub branch is `claude/feature/auth-forms`, PR #1)
**Figma component(s):** None

## Summary

This spec defines how a visitor moves through the app based on whether they are logged in. The splash page decides where to send the user. Login and sign up lead into the heist pages, and the heist pages are only available to logged-in users. The forms themselves are covered in [specs/auth-forms.md](auth-forms.md). This spec covers the flow between pages. Real credential checking and sessions are not built yet, so this spec describes the intended behavior and lists the gaps.

## Functional Requirements

- Visiting `/` (the splash page) sends a logged-in user to `/heists`.
- Visiting `/` sends a logged-out user to `/login`.
- Visiting any `/heists` route (`/heists`, `/heists/create`, `/heists/[id]`) while logged out sends the user to `/login`.
- A successful login sends the user to `/heists`.
- A successful sign up sends the user to `/heists`, unless the open questions below decide otherwise.
- Visiting `/login` or `/signup` while logged in sends the user to `/heists`.
- The Navbar appears on all `/heists` pages and does not appear on the public pages.
- The "Create Heist" button in the Navbar goes to `/heists/create`, and the logo goes to `/heists`.
- Until authentication exists, no route is protected. Every redirect above is a planned behavior to add once login state exists.

## Figma Design References

No Figma designs were used for this feature.

| File | Component | Key Visual Constraints |
| --- | --- | --- |
| None | Not applicable | Redirects have no visual output. The navigation follows the existing Navbar and form styles. |

## Edge Cases

- A logged-in user who types `/login` or `/signup` in the address bar is redirected to `/heists`, not shown the form.
- A logged-out user who opens a deep link such as `/heists/[id]` is sent to `/login` and should return to that link after logging in. Whether to keep this return path is an open question.
- A user whose session expires while on a `/heists` page is sent to `/login` on the next navigation.
- Submitting a login or sign up form twice does not create two sessions or redirect twice.
- A user who visits a dashboard page directly from a bookmark goes through the same check as a navigation from inside the app.

## Acceptance Criteria

- [ ] Logged-out visit to `/` lands on `/login`.
- [ ] Logged-in visit to `/` lands on `/heists`.
- [ ] Logged-out visit to `/heists`, `/heists/create`, or `/heists/[id]` lands on `/login`.
- [ ] Logged-in visit to `/login` or `/signup` lands on `/heists`.
- [ ] Successful login lands on `/heists`.
- [ ] Successful sign up lands on the destination chosen in the open questions.
- [ ] The Navbar shows on all `/heists` pages and on no public page.
- [ ] Each redirect has a test in `tests/` that checks the destination.

## Open Questions

Decided during implementation (see `_plans/authentication.md`):
- Sign up goes straight to `/heists`.
- After login, the user returns to the page they asked for, if it is a safe path on this site.
- Logout is a "Log out" button in the Navbar. It clears the session and goes to `/login`.
- Sessions last 7 days.

Still open:
- What should the app show when a session expires in the middle of a task, such as creating a heist?
- Should the app remember the last visited page between visits?
- Should the splash page (`/`) keep its intro content for visitors? The redirect rule means logged-out visitors go straight to `/login`, so the intro text and footer on `/` are no longer shown.

## Testing Guidelines

- Add unit or component tests in `tests/` for each redirect rule once the logic exists. Use the mocked login state, not real credentials.
- Manual checks: open `/`, `/login`, `/signup`, and `/heists` in a private browser window with and without a logged-in state, and confirm each destination.
- Check that the Navbar appears only on `/heists` pages.
- Add end-to-end tests for the full login and sign up journey only after a browser test tool is set up in the project.
