# 04 — Cookie Monster

## Challenge

The card shows "Access denied" because the page sets `isAdmin=false`. The simulated admin panel reads `document.cookie` and changes its mind if it sees `isAdmin=true`.

## Category

Cookie Tampering

## Difficulty

Easy

## Goal

Make the page see an `isAdmin=true` cookie, refresh access, and submit the revealed flag.

## Approach

1. Open the app so the card seeds its default cookie: `isAdmin=false`.
2. Open developer tools and go to **Application** (Chrome/Edge) or **Storage** (Firefox) → **Cookies** → this site. You should see `isAdmin` with value `false`.
3. Edit the value of `isAdmin` to `true` and save it. Alternatively, run this in the Console:
   `document.cookie = "isAdmin=true; path=/";`
4. Back in the card, click **Refresh access**. The status card turns green ("Access granted") and the flag appears.
5. Copy the flag and submit it in challenge 04's **Submit flag** field.

If the card still shows denied, confirm the cookie name is exactly `isAdmin` and the value is `true`. The reader checks every `isAdmin` cookie and grants access if any value is `true`.

## Intended solve

The page logic is effectively:

```js
if (document.cookie.includes("isAdmin=true")) {
  grantAccess(); // reveals the flag
}
```

Because `document.cookie` is writable by the user on the same origin, changing `isAdmin` from `false` to `true` is enough. This is a simulation on a static page: no server receives or validates the cookie.

## Why it works

Cookies are stored on the client and are fully controlled by the person using the browser. Any authorization decision based solely on an unsigned cookie value can be flipped by the user. The demo intentionally performs the check client-side and reacts on load and on **Refresh access**. **Reset progress** removes this demo cookie and sets it back to `isAdmin=false`.

## How to defend against it

- Never trust client-side flags such as `isAdmin=true` for authorization. Derive roles from server-side session state.
- If a token must carry claims, protect it with a server-verified signature, and reject tampered values. Prefer opaque session IDs over client-readable role flags.
- Set session cookies with `HttpOnly`, `Secure`, and an appropriate `SameSite` policy so scripts and cross-site requests cannot freely alter or read them.
- Enforce server-side authorization on every sensitive endpoint, and treat all cookie data as untrusted input.

## Flag

`CTF{REDACTED}` — submit it in challenge 04 to mark the card solved.
