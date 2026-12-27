# Web Mini CTF

A small browser-based mini CTF teaching classic web-security concepts — no AI, no prompt injection.

![Web Mini CTF gameplay](https://github.com/FERRAHmohamed-amine/web-mini-ctf/blob/main/ferrahmohamed-amine.github.io_web-mini-ctf_.png)

## Play

👉 **[https://ferrahmohamed-amine.github.io/web-mini-ctf/](https://ferrahmohamed-amine.github.io/web-mini-ctf/)**

Local:
 
python -m http.server 8000
# then open http://localhost:8000



```bash


web-mini-ctf/
├── index.html                      # Single-page app shell
├── robots.txt                      # Decoy hint for challenge 01
├── LICENSE                         # MIT
├── README.md
├── .gitignore
├── css/
│   └── style.css                   # Dark terminal-style theme
├── js/
│   ├── app.js                      # Card renderer, progress, flag submit
│   ├── sha256.js                   # Dependency-free SHA-256 + self-test
│   ├── flags.js                    # SHA-256 hashes of the 6 flags (no plaintext)
│   └── challenges/
│       ├── 01-view-source.js       # Information disclosure
│       ├── 02-decode-chain.js      # Base64 → ROT13 → Hex
│       ├── 03-client-gate.js       # Client-side auth bypass
│       ├── 04-cookie-monster.js    # Cookie tampering
│       ├── 05-sql-puzzle.js        # Simulated SQLi
│       └── 06-jwt-none.js          # Simulated JWT alg:none
├── assets/
│   └── screenshots/
│       └── gameplay.png            # Add your own screenshot here
└── docs/
    └── writeups/
        ├── 01-view-source.md
        ├── 02-decode-chain.md
        ├── 03-client-gate.md
        ├── 04-cookie-monster.md
        ├── 05-sql-puzzle.md
        └── 06-jwt-none.md
