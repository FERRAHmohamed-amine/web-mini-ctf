# web-mini-ctf — A browser-based mini CTF that teaches classic web security through six safe, simulated challenges.

**Live demo:** `https://<username>.github.io/web-mini-ctf/`

<!-- TODO: Replace <username> above and in the Deployment section with your GitHub username after enabling GitHub Pages. -->

**Screenshot:**

<!-- TODO: Add a screenshot at assets/screenshots/gameplay.png, then uncomment the image below and remove the placeholder note. -->
<!-- ![Web Mini CTF gameplay — challenge grid, scoreboard, and progress bar](assets/screenshots/gameplay.png) -->

> **Screenshot placeholder:** add your own capture of the running app at `assets/screenshots/gameplay.png` (the folder currently contains only `.gitkeep`). Then embed it with `![Web Mini CTF gameplay](assets/screenshots/gameplay.png)`.

A tiny capture-the-flag arcade for learning how common web vulnerabilities work. Six self-contained challenges cover information disclosure, encoding, client-side access control, cookie tampering, and simulated SQL injection and JWT `alg: none` attacks. Everything runs in the browser with vanilla HTML, CSS, and JavaScript — no backend, no build step, no dependencies, and no real systems are touched.

## Play

1. Open the live demo (once GitHub Pages is enabled): `https://<username>.github.io/web-mini-ctf/`
2. Or run it locally from the repository root:

   ```bash
   python3 -m http.server 8000
   ```

   Then visit <http://localhost:8000>. No install or build step is needed.
3. Open your browser's developer tools. Solve each challenge, copy the flag it reveals, paste it into that challenge's **Submit flag** field, and press **Enter** or **Submit**.
4. Progress is saved automatically in your browser's `localStorage` under `webmini:progress`. Use **Reset progress** in the header to start over.

The flags are hidden in different layers — page source, encodings, client-side JavaScript, cookies, and simulated protocol logic. View Source and the Elements/Application/Storage panels are your friends.

## Challenges

| # | ID | Title | Category | Difficulty |
|---|----|-------|----------|------------|
| 01 | `01-view-source` | Hidden in Plain Sight | Information Disclosure | Easy |
| 02 | `02-decode-chain` | Decode Chain | Encoding | Easy |
| 03 | `03-client-gate` | Client-Side Gate | Client-Side Auth Bypass | Easy |
| 04 | `04-cookie-monster` | Cookie Monster | Cookie Tampering | Easy |
| 05 | `05-sql-puzzle` | SQL Logic Puzzle | SQL Injection (Simulated) | Medium |
| 06 | `06-jwt-none` | JWT "none" | JWT Algorithm Confusion (Simulated) | Medium |

Writeups in `docs/writeups/` explain each challenge and redact every live flag.

## How it works

- **`index.html`** holds the header, scoreboard, challenge mount point, toast live region, and ordered script tags. One HTML comment near `#challenges` is the flag for challenge 01.
- **`js/challenges/*.js`** each register a self-contained module on `window.CTFChallenges`. They render their interactive area, keep all state in memory, and call `window.CTF.revealFlag(id, flag)` only when the challenge mechanic succeeds.
- **`js/app.js`** defines the challenge config array (id, title, category, difficulty, description, explanation, mount), renders the cards and scoreboard, verifies flags, and manages persistence.
- **`js/flags.js`** stores only lowercase SHA-256 hashes, keyed by challenge ID. No plaintext flags live there.
- **`js/sha256.js`** is a compact, dependency-free synchronous SHA-256 implementation exposed as `window.sha256(text)`. It logs a self-test against the NIST `"abc"` vector in the console.
- **Flag submission:** the input is trimmed, hashed with `sha256()`, and compared to `CTF_FLAGS[id]`. A match marks the card solved, stores `{ "<id>": true }` in `localStorage`, updates the header and scoreboard, hides the form, and shows the explanation. Wrong answers produce an inline message plus a toast (never an `alert`).
- **Reset:** clears `webmini:progress`, dispatches `ctf:reset` (so the cookie challenge can drop its demo cookie), and re-mounts every challenge.
- **`window.CTF`** exposes `revealFlag(id, flagText)`, `isSolved(id)`, `checkSolved(id)`, and `getProgress()` for challenge modules and curious learners.

Because this is a client-side educational game, a determined player can read every line of source. That is intentional: the goal is to understand *why* client-side trust fails, not to protect the flags.

## Safety & Ethics

- **Educational use only.** This project exists to teach defensive and offensive web-security fundamentals in a safe sandbox.
- **All vulnerabilities are simulated in JavaScript.** The SQL lookup is a toy pattern matcher, the JWT verifier is a mock with no signing or cryptography, and the cookie/admin gate is demo code. No real server, database, or filesystem is exposed, and no SQL or tokens are ever executed or sent anywhere.
- **No network requests.** The app loads only its own relative files; there are no CDNs, fonts, trackers, or API calls. The only browser state is `localStorage` progress and the demo `isAdmin` cookie on this site.
- **Do not use these techniques against systems you do not own** or systems you lack explicit written permission to test. The simulated payloads here are for learning in this app; unauthorized testing is illegal and unethical.
- **Flags are stored as SHA-256 hashes in `js/flags.js`.** Some flags necessarily appear or are encoded inside their own challenge mechanics (for example, an HTML comment or an encoded string) so that the puzzle is solvable in the browser. None are printed in plaintext in `js/flags.js`, this README, or the writeups.

## Tech

- Vanilla **HTML5**, **CSS3** (custom properties, grid, flexbox, responsive breakpoints), and **JavaScript** — no frameworks, no npm, no build step, no external CDN or fonts.
- Works from **GitHub Pages root or project subpaths**: every asset and script uses relative paths. `robots.txt` is included at the repo root as a decoy for challenge 01.
- **Accessibility:** semantic landmarks and headings, skip link, associated labels, visible `:focus-visible` outlines, live regions for status/toast messages, keyboard-friendly forms (Enter submits), high-contrast palette, and `prefers-reduced-motion` support.
- **Theme:** `#0d1117` background, `#c9d1d9` text, `#3fb950` green and `#58a6ff` blue accents, monospace terminal styling. Responsive: one-column cards on mobile, two columns from 900px.
- Designed for current evergreen browsers (uses `TextEncoder`/`TextDecoder`, `atob`/`btoa`, `CustomEvent`).

## Project structure

```text
web-mini-ctf/
├── README.md
├── LICENSE
├── .gitignore
├── robots.txt
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── sha256.js
│   ├── flags.js
│   └── challenges/
│       ├── 01-view-source.js
│       ├── 02-decode-chain.js
│       ├── 03-client-gate.js
│       ├── 04-cookie-monster.js
│       ├── 05-sql-puzzle.js
│       └── 06-jwt-none.js
├── assets/
│   └── screenshots/
│       └── .gitkeep        # add gameplay.png here
└── docs/
    └── writeups/
        ├── 01-view-source.md
        ├── 02-decode-chain.md
        ├── 03-client-gate.md
        ├── 04-cookie-monster.md
        ├── 05-sql-puzzle.md
        └── 06-jwt-none.md
```

## Deployment (GitHub Pages)

1. Create a public GitHub repository named `web-mini-ctf`.
2. Replace the placeholders: `<your name>` in `LICENSE` and `<username>` in this README. Add `assets/screenshots/gameplay.png` and uncomment the image at the top.
3. Initialize and push:

   ```bash
   git init -b main
   git add .
   git commit -m "feat: web mini CTF with 6 simulated web-security challenges"
   git remote add origin https://github.com/<username>/web-mini-ctf.git
   git push -u origin main
   ```

   Or, with the GitHub CLI authenticated:

   ```bash
   gh repo create web-mini-ctf --public --source=. --remote=origin --push
   ```
4. On GitHub, open **Settings → Pages → Build and deployment**. Set **Source** to **Deploy from a branch**, choose branch **main** and folder **/ (root)**, then **Save**.
5. Wait for the Pages workflow to finish, then visit `https://<username>.github.io/web-mini-ctf/`. No custom 404, server config, or build command is required.
6. Optional repository metadata (description + topics):

   ```bash
   gh repo edit --description "A small browser-based mini CTF teaching classic web security — view-source, encoding, client-side gates, cookies, and simulated SQLi and JWT concepts. Vanilla JS, no backend, playable on GitHub Pages." --add-topic ctf --add-topic web-security --add-topic ctf-challenges --add-topic javascript --add-topic github-pages --add-topic security-education --add-topic mini-ctf --add-topic client-side
   ```

7. Pin the repository on your GitHub profile so visitors can find it.

## License

[MIT](LICENSE) © 2026 `<your name>`. Replace the author placeholder in `LICENSE` before publishing.
