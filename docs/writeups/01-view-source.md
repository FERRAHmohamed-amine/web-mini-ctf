# 01 — Hidden in Plain Sight

## Challenge

A developer left a careless comment in the page markup near the challenge grid. The visible UI never prints it — you have to look at what the browser actually received.

## Category

Information Disclosure

## Difficulty

Easy

## Goal

Find the flag in the HTML source near the challenge container, then submit it in challenge 01.

## Approach

1. Right-click the page and choose **View Page Source** (or press `Ctrl+U`, or `Option+Cmd+U` on macOS).
2. Search the source for `TODO`, `flag`, or `challenge-container`.
3. Around the `<div id="challenges">` container, look for an HTML comment beginning with `<!-- TODO(dev):`.
4. Copy the `CTF{...}` value from that comment exactly.
5. Paste it into challenge 01's **Submit flag** field and press **Enter**.

## Intended solve

Viewing the source of `index.html` shows a comment immediately before the challenge grid:

```html
<!-- TODO(dev): remove staging flag before launch — CTF{...} -->
```

The value in the comment is the flag. No UI bypass or login is required. `robots.txt` also mentions a disallowed `/secret/` path as a decoy, along with the note that there is "nothing here, look at the source."

## Why it works

HTML comments are delivered to every visitor as part of the page source. Browsers simply choose not to render them. "View Source", "Save Page As", curl, and browser developer tools all reveal the raw markup. `robots.txt` is equally public: it hides nothing and often advertises interesting paths instead.

## How to defend against it

- Never place secrets, credentials, internal URLs, or sensitive TODO notes in HTML, CSS, JavaScript comments, or source maps.
- Strip comments and debug markers with a production build step, and review templates before deployment.
- Treat `robots.txt` as a public hint file, not an access-control mechanism.
- If a real secret was committed to source, rotate it immediately — deleting the comment later is not enough.

## Flag

`CTF{REDACTED}` — submit it in challenge 01 to mark the card solved.
