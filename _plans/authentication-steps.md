# Authentication: Detailed Steps

**Parent plan:** [authentication.md](authentication.md)
**Specs:** [auth-forms.md](../specs/auth-forms.md), [auth-flow.md](../specs/auth-flow.md)

Each step lists its goal, the files it touches, what done looks like, and how to verify it. Finish a step and run its checks before starting the next one. Steps are ordered so that each one can be tested on its own.

Common checks used throughout:
- `npm test -- --run`
- `npx tsc --noEmit`
- `npm run lint` (expect only the existing apostrophe error in `app/(dashboard)/heists/page.tsx` until it is fixed)

---

## Phase 0: Decisions and setup

### Step 0.1: Confirm the open decisions

**Goal:** Lock in the answers the build depends on.

**Work:** Confirm each recommended default in `authentication.md`: sign up destination, return path after login, logout location, session length, password rule, password storage, and the provider choice.

**Done when:** Each decision is written in `CHANGELOG.md` with its date.

**Verify:** The changelog entry lists all seven decisions.

### Step 0.2: Pick the provider

**Goal:** Choose how accounts are stored and checked.

**Work:** Compare a hosted service (Supabase Auth, Auth0) against a self-built option (a database table plus hashed passwords). Check each option's setup steps and whether it works with Next.js 16 server actions.

**Done when:** One option is chosen and the reason is recorded in `CHANGELOG.md`.

**Verify:** The chosen provider's Next.js setup guide has been read, and the version it targets matches Next.js 16.

### Step 0.3: Fix the lint blocker

**Goal:** Make `npm run lint` pass before auth work starts, so later lint failures are clearly new.

**Files:** `app/(dashboard)/heists/page.tsx` line 8

**Work:** Replace the apostrophe in "You've" with `&apos;`.

**Done when:** `npm run lint` exits with no errors.

**Verify:** Run `npm run lint`. Run `npm test -- --run` to confirm nothing else changed.

---

## Phase 1: Account storage and environment

### Step 1.1: Add environment configuration

**Goal:** Give the app a safe place for provider keys.

**Files:** `.env.local` (not committed), `.env.example` (committed)

**Work:**
- Put the chosen provider's keys in `.env.local`.
- List the variable names in `.env.example` with empty values and a comment saying where to find each one.

**Done when:** The app starts with `npm run dev` and reads the keys without errors.

**Verify:** `git status` shows `.env.local` as ignored and `.env.example` as tracked. `.env*` is already in `.gitignore`.

### Step 1.2: Create a typed auth helper

**Goal:** Put all provider calls behind one module, so the rest of the app never imports the provider directly.

**Files:** new `lib/auth.ts`

**Work:** Export small functions: `createUser(email, password)`, `verifyUser(email, password)`, and `getSessionUser()`. Each returns a typed result or throws a named error. Keep provider-specific code only in this file.

**Done when:** The helper compiles and exports the three functions with types.

**Verify:** `npx tsc --noEmit` passes. No other file imports the provider package yet.

### Step 1.3: Add a test for the helper

**Goal:** Lock in the helper's behavior before anything calls it.

**Files:** new `tests/lib/auth.test.ts`

**Work:** Mock the provider. Test that `createUser` rejects a duplicate email and that `verifyUser` returns no user for a wrong password.

**Done when:** The new tests pass.

**Verify:** `npm test -- --run` shows the new file passing.

---

## Phase 2: Server-side sign up and login

### Step 2.1: Add the sign up server action

**Goal:** Create a user on the server.

**Files:** new `app/actions/auth.ts`

**Work:**
- Mark the file `"use server"`.
- Export `signUp(prevState, formData)`.
- Read `email` and `password` from `formData`.
- Validate: email format, password at least 8 characters.
- Call `createUser` from `lib/auth.ts`.
- Return `{ ok: true }` or `{ ok: false, error: "..." }`. Do not throw for expected errors such as a duplicate email.

**Done when:** Valid input creates a user. Invalid input returns a readable error.

**Verify:** Unit test the action with a mocked helper: valid input, short password, bad email, duplicate email.

### Step 2.2: Add the login server action

**Goal:** Check credentials on the server.

**Files:** `app/actions/auth.ts`

**Work:**
- Export `logIn(prevState, formData)`.
- Call `verifyUser`.
- On failure, return a generic error ("Email or password is incorrect"). Do not say which field was wrong.
- On success, create the session (Step 2.3) and return `{ ok: true, redirectTo }`.

**Done when:** Wrong credentials and right credentials both return the correct result.

**Verify:** Unit tests for both cases, plus a check that the error message is the same for an unknown email and a wrong password.

### Step 2.3: Store the session in an HTTP-only cookie

**Goal:** Keep the user logged in between requests without exposing the session to page scripts.

**Files:** `lib/session.ts` (new), `app/actions/auth.ts`

**Work:**
- Write a helper that sets a cookie with `httpOnly`, `sameSite: "lax"`, `secure` in production, and a 7-day `maxAge`.
- Write a helper that reads the cookie and returns the user, or null.
- Write a helper that clears the cookie.
- Call the set helper from `logIn` and `signUp`.

**Done when:** A successful login sets the cookie, and the read helper returns the user.

**Verify:** In the browser, after login, the cookie appears in devtools with `HttpOnly` checked. `document.cookie` in the console does not show it.

---

## Phase 3: Connect the forms

### Step 3.1: Add pending and error state to AuthForm

**Goal:** Show progress and errors without losing typed input.

**Files:** `components/AuthForm/AuthForm.tsx`, `components/AuthForm/AuthForm.module.css`

**Work:**
- Replace `handleSubmit` with a form action that calls `signUp` or `logIn` based on `mode`.
- Use React's `useActionState` for the result and `useFormStatus` or the pending value for the loading state.
- Keep `email` in state and clear only `password` on error.
- Render the error below the password field using the `error` theme token.
- While pending, disable the submit button and change its label to "Logging in..." or "Signing up...".

**Done when:** The form shows the error text, the loading label, and keeps the email after a failed submit.

**Verify:** Browser check with a wrong password. Email stays filled, password clears, error shows.

### Step 3.2: Update AuthForm tests

**Goal:** Cover the new states.

**Files:** `tests/components/AuthForm.test.tsx`

**Work:** Mock the server actions. Test: error text appears on failure, the button is disabled while pending, and the email value survives a failed submit. Remove the console-log test, since logging is replaced.

**Done when:** All AuthForm tests pass.

**Verify:** `npm test -- --run` shows the AuthForm file passing with the new cases.

### Step 3.3: Make the redirect after success

**Goal:** Send the user on after a successful sign up or login.

**Files:** `components/AuthForm/AuthForm.tsx`, `app/actions/auth.ts`

**Work:** On success, redirect on the server. Sign up goes to `/heists`. Login goes to `redirectTo` if present and safe, otherwise `/heists`.

**Done when:** Both forms land on the right page.

**Verify:** Browser check for each form. Also check that a `redirectTo` pointing to another site is ignored (only paths starting with `/` are allowed).

---

## Phase 4: Routing guard and redirect rules

### Step 4.1: Check the Next.js 16 guard API

**Goal:** Use the current file name and API, not an older one.

**Work:** Read the Next.js 16 docs for request interception. Confirm the file name and whether it runs on the Node.js runtime or the edge. Record the finding in `CHANGELOG.md`.

**Done when:** The file name and runtime are written down.

**Verify:** The notes match the installed version in `package.json` (`next` ^16.0.7).

### Step 4.2: Add the guard

**Goal:** Protect `/heists` and redirect auth pages for logged-in users.

**Files:** new guard file at the project root (name from Step 4.1)

**Work:**
- For `/heists` and any path under it: if there is no session, redirect to `/login?from=<original path>`.
- For `/login` and `/signup`: if there is a session, redirect to `/heists`.
- Everything else: pass through.
- Keep the matcher narrow, so static files and `_next` assets are not checked.

**Done when:** Each rule redirects as specified in `specs/auth-flow.md`.

**Verify:** Browser checks in logged-out and logged-in states for each route in the flow spec.

### Step 4.3: Update the splash page

**Goal:** Implement the redirect rule that is currently only a comment.

**Files:** `app/(public)/page.tsx`

**Work:** Read the session. Logged in: redirect to `/heists`. Logged out: redirect to `/login`. Remove the comment only after the code does what it describes.

**Done when:** Visiting `/` always lands on the right page.

**Verify:** Browser check in both states.

### Step 4.4: Test the redirect rules

**Goal:** Catch redirect loops and wrong destinations.

**Files:** `tests/` (new redirect test file)

**Work:** Test each rule from `specs/auth-flow.md` with a mocked session. Include one test that visits `/` while logged in and one that visits `/login` while logged in, to catch loops.

**Done when:** Every acceptance criterion for redirects has a passing test.

**Verify:** `npm test -- --run` passes. `npm run build` completes without redirect warnings.

---

## Phase 5: Logout and Navbar

### Step 5.1: Add the logout action

**Goal:** End the session on the server.

**Files:** `app/actions/auth.ts`

**Work:** Export `logOut()`. It clears the session cookie and redirects to `/login`.

**Done when:** Calling it removes the cookie.

**Verify:** Unit test: the clear helper is called and the redirect target is `/login`.

### Step 5.2: Add the Log out link to the Navbar

**Goal:** Give logged-in users a way to end their session.

**Files:** `components/Navbar/Navbar.tsx`, `components/Navbar/Navbar.module.css`, `tests/components/Navbar.test.tsx`

**Work:**
- Add a "Log out" control after the "Create Heist" link.
- Wrap it in a form that calls `logOut`, so it works without JavaScript.
- Style it as a plain link, not as `.btn`, so it doesn't compete with "Create Heist".
- Add a test that the control is present.

**Done when:** The control appears on `/heists` pages and logs the user out.

**Verify:** Browser check: click Log out, confirm redirect to `/login` and that `/heists` now redirects back to `/login`.

### Step 5.3: Recheck the layout rules

**Goal:** Confirm the Navbar and footer still follow the layout rules.

**Work:** Check the Navbar appears only on `/heists` pages and the footer only on the splash, login, and sign up pages.

**Done when:** Both rules hold in the browser.

**Verify:** Visit each route and check for the Navbar and footer.

---

## Phase 6: Full verification and docs

### Step 6.1: Run the full check suite

**Work:** Run `npm test -- --run`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`.

**Done when:** All four pass.

**Verify:** Record the exact output summary in `CHANGELOG.md`.

### Step 6.2: Walk the acceptance criteria

**Work:** Go through every checkbox in `specs/auth-flow.md` and `specs/auth-forms.md` in the browser. Tick each one only after seeing it pass.

**Done when:** Every criterion is ticked, or a gap is written down with a reason.

**Verify:** The spec files show the checked boxes.

### Step 6.3: Update docs

**Work:**
- Update `CLAUDE.md` with the new commands or conventions, such as the server action location and the guard file.
- Update `README.md` with the environment setup steps from `.env.example`.
- Update `specs/auth-flow.md` if any open question was answered.
- Log every change in `CHANGELOG.md`.

**Done when:** A new developer can set up auth from the README alone.

**Verify:** Follow the README on a clean checkout.

---

## Phase 7: Review and ship

### Step 7.1: Review for secrets and scope

**Work:** Run `git status` and `git diff`. Confirm no keys, no `.env.local`, and no files outside the list in `authentication.md`.

**Done when:** The diff contains only the intended files.

### Step 7.2: Commit and push

**Work:** Commit to `claude/feature/auth-forms` with a clear message. Push. Update PR #1 with a short summary of the auth work.

**Done when:** PR #1 shows the auth commits and its checks pass.

---

## Summary table

| Phase | Steps | Outcome |
| --- | --- | --- |
| 0. Decisions and setup | 0.1 to 0.3 | Decisions recorded, lint clean |
| 1. Storage and environment | 1.1 to 1.3 | Provider keys safe, helper tested |
| 2. Server sign up and login | 2.1 to 2.3 | Real accounts and cookie sessions |
| 3. Connect the forms | 3.1 to 3.3 | Forms show errors and redirect |
| 4. Routing guard | 4.1 to 4.4 | Protected routes and redirect rules |
| 5. Logout and Navbar | 5.1 to 5.3 | Users can log out, layout rules hold |
| 6. Verification and docs | 6.1 to 6.3 | Checks pass, acceptance criteria met |
| 7. Review and ship | 7.1 to 7.2 | Clean diff pushed to PR #1 |
