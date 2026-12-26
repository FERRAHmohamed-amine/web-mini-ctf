# 03 — Client-Side Gate

## Challenge

A login form checks a username and password in JavaScript. The page claims it is an admin panel, but the entire authentication decision happens in the browser.

## Category

Client-Side Auth Bypass

## Difficulty

Easy

## Goal

Reach the success branch of the login check and use the credentials you find in the source to sign in.

## Approach

1. Open developer tools and inspect the loaded scripts (Sources tab), or open `js/challenges/03-client-gate.js` directly.
2. Look for the comment `// TODO: move this server-side`.
3. Read `checkAuth(username, password)` below it. The demo credentials are hardcoded in plain sight: username `admin`, password `hunter2`.
4. Enter those credentials in the card's login form and select **Sign in**.
5. The success branch displays a green status and reveals the flag. Submit it in challenge 03's **Submit flag** field.

Reading the success branch also reveals the flag directly in the source; the form is there to demonstrate the intended login path.

## Intended solve

Inspect `js/challenges/03-client-gate.js`:

```js
// TODO: move this server-side
function checkAuth(username, password) {
  var validUser = 'admin';
  var validPass = 'hunter2';
  return username === validUser && password === validPass;
}
```

Sign in with `admin` / `hunter2`. The `if (checkAuth(...))` branch is the only place that calls `window.CTF.revealFlag(...)`, so the flag appears only after the check succeeds.

## Why it works

Every line of JavaScript sent to the browser is readable and modifiable by the user. A client-side credential check is only a suggestion: the credentials are visible, the function can be called from the console, and the flag-reveal branch can be invoked or simply read. There is no trusted server deciding whether the login is valid. Hiding the function or minifying the code does not change this.

## How to defend against it

- Perform authentication and authorization checks on the server. The client should only render what the server authorizes.
- Never hardcode credentials, API keys, or admin flags in shipped JavaScript.
- After login, use a server-issued session (for example, an `HttpOnly`, `Secure`, `SameSite` cookie) and verify authorization on every protected request.
- Add rate limiting, MFA for sensitive accounts, and server-side logging. Treat all client input and client state as untrusted.

## Flag

`CTF{REDACTED}` — submit it in challenge 03 to mark the card solved.
