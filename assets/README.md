# Assets Directory

All four invitation pages and the shared scripts reference the files in this folder automatically.

## Media & Invitation Card Files

| Filename | Type | Used By | Notes |
| --- | --- | --- | --- |
| `hero.jpg` | Image (JPEG) | Page 1 Hero background & Open Graph preview | Full-bleed hero photo with subtle warm/dark gradient scrim. |
| `couple-photo.jpg` | Image (JPEG) | Page 2 Couple Photo section | Displayed with `object-fit: cover; object-position: top;` inside a muted gold hairline frame. |
| `rsvp-bg.jpg` | Image (JPEG) | Page 5 RSVP section background | Displayed behind the frosted translucent RSVP card. |
| `music.mp3` | Audio (MP3) | Optional floating music toggle | Recommended: soft instrumental track (`< 2 MB`, 128 kbps). Auto-hides gracefully if omitted, and starts cleanly on unlock/first tap once added. |
| `card-simant-pujan-wedding.pdf` | PDF | `/simant-pujan-wedding/` | Downloaded after RSVP on the Simant Pujan + Wedding page. |
| `card-wedding.pdf` | PDF | `/wedding/` | Downloaded after RSVP on the Wedding-only page. |
| `card-simant-pujan-wedding-reception.pdf` | PDF | `/simant-pujan-wedding-reception/` | Downloaded after RSVP on the Simant Pujan + Wedding + Reception page. |
| `card-reception.pdf` | PDF | `/reception/` | Downloaded after RSVP on the Reception-only page. |

## Deployment Tips (Cloudflare Pages)

1. **Invitation Passcode**: Change `INVITE_PASSWORD` at the top of `/app.js` anytime (for example, to lock the site as a private keepsake after the wedding).
2. **WhatsApp Link Preview Image**: Once deployed to your Cloudflare Pages domain, update the `og:image` meta tag in each HTML file to the full absolute HTTPS URL (`https://your-site.pages.dev/assets/hero.jpg`).
