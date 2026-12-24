# Assets Directory

Place your media and static PDF invitation cards in this folder using the exact filenames below. All four invitation pages and the shared scripts reference these paths automatically.

## Required & Optional Placeholders

| Filename | Type | Used By | Notes |
| --- | --- | --- | --- |
| `hero.jpg` | Image (JPEG/WebP) | All pages (Hero background & Open Graph preview) | Recommended: `1920x1280` or portrait-friendly high-resolution photo (`< 500 KB` optimized). If omitted, the hero falls back to a Konkan coastal gradient canvas. |
| `music.mp3` | Audio (MP3) | Optional floating music toggle | Recommended: soft instrumental track (`< 2 MB`, 128 kbps). If omitted, the floating music toggle hides itself gracefully without errors. |
| `card-wedding.pdf` | PDF | `/wedding/` | Downloaded after RSVP on the Wedding-only page. |
| `card-pujan-wedding.pdf` | PDF | `/pujan-wedding/` | Downloaded after RSVP on the Pujan + Wedding page. |
| `card-wedding-reception.pdf` | PDF | `/wedding-reception/` | Downloaded after RSVP on the Wedding + Reception page. |
| `card-reception.pdf` | PDF | `/reception/` | Downloaded after RSVP on the Reception-only page. |

## Deployment Tips (Cloudflare Pages)

1. **Google Sheets RSVP Endpoint**: Open `/app.js` and set `GOOGLE_SCRIPT_URL` to your deployed Google Apps Script Web App URL.
2. **WhatsApp Link Preview Image**: Once deployed to your Cloudflare Pages domain (for example, `https://your-site.pages.dev`), update the `og:image` meta tag in each HTML file to the full absolute HTTPS URL (`https://your-site.pages.dev/assets/hero.jpg`) so WhatsApp displays the hero preview thumbnail reliably.
