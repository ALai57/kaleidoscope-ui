# Login return-to-originating-page

**Date:** 2026-08-07
**Status:** Design approved, pending spec review

## Problem

After logging in, users always land on the homepage (`/`) regardless of which page
they started from. The login side is already half-wired for a better behavior —
`login()` in `src/auth/AuthProvider.tsx` stashes the current page into
`appState.returnTo` — but nothing on the return path ever reads it. `Auth0Provider`
has no `onRedirectCallback`, so after Auth0 redirects back to `redirect_uri`
(`window.location.origin`), the SDK strips the query string and leaves the user on `/`.

## Goal

After login, return the user to the exact URL they initiated login from, including
query string and hash, restricted to same-origin relative paths.

## Constraints & context

- `AuthProvider` sits **above** the router: `src/main.tsx` wraps `<App>` in
  `<AuthProvider>`, and the `createBrowserRouter` / `RouterProvider` live inside
  `src/App.tsx`. So the redirect callback cannot use `useNavigate()`.
- Routing uses the React Router 7 data router (`createBrowserRouter`), whose `router`
  object is created at module scope in `App.tsx`.
- `appState` round-trips through the Auth0 transaction, so the returned `returnTo`
  value must be treated as untrusted and validated before navigation.

## Design

Three changes:

### 1. Capture full location at login

In `AuthProvider.tsx`, `login()`:

```ts
appState: { returnTo: window.location.pathname + window.location.search + window.location.hash }
```

(Currently only `window.location.pathname`.) This preserves query params and hash
across the round-trip.

### 2. Consume `returnTo` on the way back

- Export the module-level `router` instance from `src/App.tsx`.
- Add an `onRedirectCallback` to `<Auth0Provider>` in `AuthProvider.tsx` that calls
  `router.navigate(safeReturnTo(appState?.returnTo), { replace: true })`.
  - `replace: true` keeps the Auth0 callback URL (`?code=…&state=…`) out of history.
  - This is the idiomatic pattern for a data router when the Auth0 provider is
    mounted above the router — no extra bridge component or context needed.

### 3. Validate before navigating

A small pure helper `safeReturnTo(value: unknown): string`:

- Returns `value` only if it is a string that starts with a single `/` (i.e. starts
  with `/` but **not** `//`, which would be protocol-relative → external).
- Otherwise returns `/`.

This rejects absolute URLs, protocol-relative URLs (`//evil.com`), and empty/non-string
values, guarding against open-redirect.

Location: co-locate the helper in `AuthProvider.tsx` and export it so it can be
unit-tested directly.

## Testing

- **`safeReturnTo` unit tests:** relative path passes (`/library?tab=x#y`);
  protocol-relative (`//evil.com`), absolute (`https://evil.com`), empty string, and
  non-string values all fall back to `/`.
- **`AuthProvider` test (extend existing `src/auth/AuthProvider.test.tsx`):** assert the
  `onRedirectCallback` wired into `Auth0Provider` navigates to the provided `returnTo`,
  and that a malicious `returnTo` falls back to `/`.

## Rejected alternatives

- **`<LoginReturn>` component inside the router** that reads a stashed value on mount
  and navigates — more indirection for no benefit vs. driving the exported `router`.
- **Per-page `redirect_uri`** instead of `appState` — would require every path to be an
  Auth0 Allowed Callback URL; not scalable.

## Out of scope (YAGNI)

- Persisting `returnTo` across full reloads beyond Auth0's own transaction storage.
- Per-tenant special-casing of the return target.
