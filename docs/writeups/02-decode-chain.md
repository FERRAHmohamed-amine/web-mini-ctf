# 02 — Decode Chain

## Challenge

The flag was wrapped in three classic encodings. The card shows the final encoded string and three stage buttons laid out in encoding order — **Base64 decode → ROT13 → Hex decode**.

## Category

Encoding

## Difficulty

Easy

## Goal

Undo all three encoding layers to recover the flag, then submit it in challenge 02.

## Approach

1. Read the pipeline: the encoder applied Base64 first, then ROT13, then Hex.
2. Because Hex was applied last, it is the outermost layer. Click **Hex decode** first.
3. The output becomes readable ROT13 text (letters shifted by 13, digits and symbols unchanged).
4. ROT13 is its own inverse. Click **ROT13** to recover the Base64 text (it ends with `=` padding).
5. Click **Base64 decode** to recover the plaintext flag.
6. Copy the revealed flag into challenge 02's **Submit flag** field.

The buttons unlock one at a time in reverse encoding order, so there is no ambiguity about which layer to remove next. Working manually with a hex decoder, ROT13 tool, and Base64 decoder in the same order gives the same result.

## Intended solve

The stored constant is `hex(rot13(base64(flag)))`. Applying the inverse functions from the outside in gives:

```text
hex(rot13(base64(flag)))  --Hex decode-->  rot13(base64(flag))
rot13(base64(flag))       --ROT13------->  base64(flag)
base64(flag)              --Base64----->  flag
```

After the third stage, the card reveals the flag inline.

## Why it works

Base64, ROT13, and Hex are reversible encodings, not encryption. None uses a secret key. ROT13 is a fixed Caesar shift of 13 and is self-inverse; Hex and Base64 have simple, deterministic inverses. Stacking encodings and naming them in the UI tests whether you understand *layer order*: to reverse a composition, undo the last-applied layer first. Recognizing formats (hex digits, `=` Base64 padding, ROT13-looking letters) is the core skill.

## How to defend against it

- Do not use encoding as a substitute for encryption or access control. Use vetted encryption (for example, AES-GCM or TLS) with proper key management.
- Assume any client-side encoding can be reversed instantly; never ship secrets protected only by Base64, ROT13, or Hex.
- For password storage, use a slow salted hash such as Argon2id, scrypt, or bcrypt — never reversible encoding.
- Teach the difference between encoding (data representation), hashing (one-way fingerprint), and encryption (confidentiality with keys).

## Flag

`CTF{REDACTED}` — submit it in challenge 02 to mark the card solved.
