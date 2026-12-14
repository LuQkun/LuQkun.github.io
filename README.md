# Luqmanul Hafiz · Portfolio

Personal site of a BCSS student focused on cybersecurity, web development and databases.
Live at **https://luqkun.github.io**.

## Features
- Remixable Bauhaus-style hero
- Skills explorer
- Case studies of real projects, with diagrams, charts and screenshots
- Live GitHub repositories and a 90-day activity heatmap (GitHub REST API, cached 30 min)
- Password lab: strength estimate (zxcvbn) and a k-anonymity breach check (Have I Been Pwned range API)
- Security toolbox, all in the browser:
  - encode and decode Base64, URL, hex, HTML entities, binary and ROT13
  - JWT decoder with claim notes and HS256/384/512 signature check
  - MD5 and SHA hashes of text or a file, with a compare box
  - hash-type identifier with hashcat modes
  - password and passphrase generator (EFF Large Wordlist)
  - CVSS 3.1 calculator with NVD-scored examples
- Spot the vulnerability: a six-round code-review game mapped to CWE and the OWASP Top 10:2021
- Linux-style terminal and a Ctrl+K / ⌘K command palette; both can run the tools too (try `help` or paste a JWT)

Plain HTML, CSS and JavaScript. No build step, no framework.

## Files
| File | What it is |
|---|---|
| `index.html` | Page content and CSS |
| `site.js` | Page scripts, including the `EDIT HERE` settings |
| `tools.js` | Logic for the toolbox and the game (no page code) |
| `words.js` | EFF Large Wordlist for passphrases ([eff.org/dice](https://www.eff.org/dice)), loaded only when first needed |
| `img/` | Case-study screenshots (full size, plus `-t` thumbnails) |
| `LICENSE` | Copyright terms: all rights reserved |
| `404.html` | Page shown for addresses that don't exist |
| `.well-known/security.txt` | How to report a security issue ([RFC 9116](https://www.rfc-editor.org/rfc/rfc9116)) |
| `og.png`, `apple-touch-icon.png` | Link-preview image and home-screen icon |
| `robots.txt`, `sitemap.xml` | Files for search engines |
| `.nojekyll` | Makes GitHub Pages serve the files as they are, including `.well-known/` |

## Update your details
Edit the `EDIT HERE` block at the top of `site.js`:

| Setting | Example | Effect |
|---|---|---|
| `ME.cv` | `'cv.pdf'` | Shows CV download buttons (put the PDF next to `index.html`) |
| `ME.email` | `'you@example.com'` | Shows email card and copy button |
| `ME.photo` | `'photo.jpg'` | Replaces the LH monogram |
| `EDU` | `{from:'2023-09', to:'', title:'…', org:'…', notes:['…']}` | Shows the education timeline |
| `CERTS` | `{name:'…', issuer:'…', date:'2025-06', img:'certs/x.jpg', url:'https://…'}` | Shows the certificate gallery |

Empty values stay hidden, so the site never shows placeholders.

## Security
- **Content Security Policy** (a meta tag at the top of `index.html`): scripts may run only from this site and one pinned file (zxcvbn 4.4.2 on jsDelivr). Inline scripts and `onclick=` attributes are blocked, connections are limited to the GitHub and Have I Been Pwned APIs, and forms, plugins and `<base>` are off.
- **Subresource Integrity**: `site.js` loads zxcvbn with a `sha384` hash. If that file on the CDN ever changes, the browser refuses it and the lab falls back to its built-in estimate. To change the version, update the URL in both the CSP and `site.js`, then recompute the hash:
  ```bash
  curl -s https://cdn.jsdelivr.net/npm/zxcvbn@4.4.2/dist/zxcvbn.js | openssl dgst -sha384 -binary | openssl base64 -A
  ```
- **No referrer** is sent to other sites.
- **GitHub data is untrusted**: names, descriptions and READMEs are shown as text, never as HTML, and only `http(s):` links are kept.
- **Password lab privacy**: the password never leaves the browser. The breach check sends only the first five characters of its SHA-1 hash.
- **Toolbox privacy**: tokens, hashes and passwords are processed in the browser and never sent anywhere. Random values come from `crypto.getRandomValues` with rejection sampling.
- GitHub Pages can't set HTTP headers, so header-only protections such as `frame-ancestors` and `X-Content-Type-Options` aren't available. GitHub serves the site over HTTPS.

When you change the site:
- New code goes in `site.js` (page behaviour) or `tools.js` (tool logic). Inline `<script>` blocks and `on…=` attributes won't run.
- A new outside service (script, font, API, image host) needs its address added to the CSP.
- `security.txt` expires on **2027-12-12**. Move the `Expires` date forward before then (RFC 9116 asks for less than a year ahead).

## Deploy on GitHub Pages
1. Create a **public** repository named `LuQkun.github.io`.
2. Push these files to its `main` branch.
3. In the repository: Settings → Pages → Build and deployment → Source: *Deploy from a branch*, branch `main`, folder `/ (root)`.
4. The site goes live at https://luqkun.github.io within a few minutes.

If the site moves to another address, update the canonical, `og:url` and `og:image` tags in `<head>`, plus `robots.txt`, `sitemap.xml`, the `Canonical` line in `security.txt` and the Base64 home address in the ownership block of `site.js` (otherwise the new address shows the copy notice).

## Run locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Ownership
- © 2026 Luqmanul Hafiz Ahmad Fairul. All rights reserved: read the code and learn from it, but don't copy the site or publish it under another name. See [LICENSE](LICENSE).
- Served from any other address, the page shows a notice linking to the original and tells search engines that support it not to index the copy. Local, LAN, framed, translated and archived views are left alone.
- `rel="me"` links and structured data tie the site to the GitHub and LinkedIn profiles.

## Credits
- Passphrase words: EFF Large Wordlist by Joseph Bonneau and the Electronic Frontier Foundation ([eff.org/dice](https://www.eff.org/dice))
- Password strength: [zxcvbn](https://github.com/dropbox/zxcvbn) by Dropbox
- Breach data: [Have I Been Pwned](https://haveibeenpwned.com) by Troy Hunt
- CVSS example scores: NIST [National Vulnerability Database](https://nvd.nist.gov)
