# 06 — JWT "none"

## Challenge

The card shows a sample JWT with header `{"alg":"RS256","typ":"JWT"}` and payload `{"user":"guest","admin":false}`. A simulated verifier accepts a pasted token claims-first: it decodes the header and payload, ignores the signature when `alg` is `none`, and checks whether `admin` is true.

## Category

JWT Algorithm Confusion (Simulated)

## Difficulty

Medium

## Goal

Forge a token whose header declares `"alg":"none"` and whose payload claims `"admin":true`, get the simulated verifier to accept it, and submit the revealed flag.

## Approach

1. Inspect the intercepted token shown at the top of the card. Its header and payload are Base64URL-encoded JSON; the header chooses `RS256`.
2. In the **Header JSON editor**, change `alg` to `none`: `{"alg":"none","typ":"JWT"}`.
3. Click **Encode header**. The first segment of the token in the textarea is replaced with the Base64URL encoding of your header. **Decode header** reverses this for inspection.
4. In the **Payload JSON editor**, change `"admin":false` to `"admin":true`.
5. Click **Encode payload** to write the new second segment into the token. The original fake signature is kept, but it will be ignored.
6. Click **Verify token**. The verifier reports "Accepted (simulated)" and reveals the flag.
7. Submit the flag in challenge 06's **Submit flag** field.

You can also build the token by hand: `base64url(header) + "." + base64url(payload) + "."`. A trailing empty signature is accepted as well.

## Intended solve

Header after encoding: `{"alg":"none","typ":"JWT"}`. Payload after encoding: `{"user":"guest","admin":true}`. The verifier logic is:

```js
if (header.alg === "none" && payload.admin === true) {
  accept(); // signature ignored, flag revealed
}
```

If `alg` is still `RS256`, verification fails because the simulated verifier cannot validate a real signature. If `alg` is `none` but `admin` is not `true`, access is rejected.

## Why it works

A JWT's header is attacker-controlled input. If the verifier lets that header pick the algorithm — and accepts `none` — an attacker can strip the signature entirely and add any claims they like. This class of bug (accepting `alg: none`, algorithm confusion between asymmetric and symmetric verification, and trusting claims before verifying) has affected real JWT libraries. Here nothing is actually signed or verified; the demo models only the faulty decision logic.

## How to defend against it

- Pin the expected algorithm(s) in verifier configuration; never trust the token's `alg` header to select the verification method.
- Explicitly reject `none`, and require a valid signature before reading or acting on any claim.
- Use a well-maintained JWT library correctly, validate `iss`, `aud`, `exp`, and `nbf`, and manage keys carefully (including rotation).
- Do not put authorization decisions solely in client-supplied claims; confirm roles and permissions against server-side state for sensitive actions.

## Flag

`CTF{REDACTED}` — submit it in challenge 06 to mark the card solved.
