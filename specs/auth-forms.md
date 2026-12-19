# Spec for: Authentication Forms

**Branch:** Not applicable (project is not a git repo)
**Figma component(s):** None

## Summary

The login and sign up pages need working authentication forms. Both forms share one component and use the same fields and layout. Each form lets the user switch to the other page. Authentication itself is not built yet, so submitting a form only logs the entered details to the browser console.

## Functional Requirements

- The login page (`/login`) shows an email field, a password field, a submit button labeled "Log in", and a link to the sign up page.
- The sign up page (`/signup`) shows an email field, a password field, a submit button labeled "Sign up", and a link to the login page.
- The password field has a show/hide toggle, shown as an eye icon, that switches the password between hidden and visible.
- The email field only accepts email-formatted input, and both fields are required before the form can be submitted.
- Submitting a form logs the mode (`login` or `signup`), the email, and the password to the browser console. Nothing is sent to a server.
- Each form links to the other page: the login page to sign up, and the sign up page to log in.
- Both forms use the shared footer and the `.btn` button style.

## Figma Design References

No Figma designs were used for this feature. Visual styling follows the project theme in `app/globals.css`.

| File | Component | Key Visual Constraints |
| --- | --- | --- |
| None | `AuthForm` | Centered column, about 384px wide. Inputs use the `light` background and `lighter` border. Submit button uses the `.btn` gradient from primary to secondary. |

## Edge Cases

- A submitted form with an empty field does not log anything, because the browser's required-field check blocks submission.
- An email without an `@` symbol is blocked by the browser's email-format check.
- Toggling the password visibility keeps the typed password value unchanged.
- Switching between login and sign up does not carry over typed values, because each page loads its own form.
- Very long email or password values stay inside the input boxes.

## Acceptance Criteria

- [ ] `/login` and `/signup` each render their form with the correct fields, submit label, and switch link.
- [ ] The show/hide toggle changes the password field between `password` and `text` types, and its label changes to match.
- [ ] Submitting a valid form logs `[login] submitted` or `[signup] submitted` with the email and password to the console.
- [ ] The switch links point to `/signup` and `/login`.
- [ ] Empty or invalid email submissions are blocked before logging.
- [ ] `npm test -- --run`, `npx tsc --noEmit`, and `npm run lint` pass for the changed files.

## Open Questions

- Should sign up ask the user to confirm the password?
- What should happen after a successful login? Redirect to `/heists`, as the splash page comment suggests?
- What password rules apply, such as minimum length?
- Should the forms show error messages from the server once authentication is built?

## Testing Guidelines

- Unit tests live in `tests/components/AuthForm.test.tsx`. They cover rendering, the password toggle, console logging on submit, and the switch links.
- Manual checks: open `/login` and `/signup` in the browser, toggle the password, submit both forms, and check the console output.
- Add end-to-end tests only after a browser test tool is set up in the project.
