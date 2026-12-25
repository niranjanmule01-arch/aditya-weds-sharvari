# Assets Directory

Place your final media and static PDF invitation cards in this folder using the exact filenames below. All four invitation pages and the shared scripts reference these paths automatically.

## Media & Invitation Card Files

| Filename | Type | Used By | Notes |
| --- | --- | --- | --- |
| `hero.jpg` | Image (JPEG/WebP) | All invite pages (Hero background & Open Graph preview) | Recommended: `1440x960` or `1920x1280` optimized (`< 500 KB`). Placeholder currently included for testing. |
| `sample-1.jpg` | Image (JPEG/WebP) | Moments photo gallery (slot 1) | Recommended: `4:5` portrait (`900x1125`). Replace with real couple/venue photo. |
| `sample-2.jpg` | Image (JPEG/WebP) | Moments photo gallery (slot 2) | Recommended: `4:5` portrait (`900x1125`). Replace with real couple/venue photo. |
| `sample-3.jpg` | Image (JPEG/WebP) | Moments photo gallery (slot 3) | Recommended: `4:5` portrait (`900x1125`). Replace with real couple/venue photo. |
| `music.mp3` | Audio (MP3) | Optional floating music toggle | Recommended: soft instrumental track (`< 2 MB`, 128 kbps). If omitted, the floating music toggle hides itself gracefully without errors. |
| `card-simant-pujan-wedding.pdf` | PDF | `/simant-pujan-wedding/` | Downloaded after RSVP on the Simant Pujan + Wedding page. |
| `card-wedding.pdf` | PDF | `/wedding/` | Downloaded after RSVP on the Wedding-only page. |
| `card-simant-pujan-wedding-reception.pdf` | PDF | `/simant-pujan-wedding-reception/` | Downloaded after RSVP on the Simant Pujan + Wedding + Reception page. |
| `card-reception.pdf` | PDF | `/reception/` | Downloaded after RSVP on the Reception-only page. |

## Deployment Tips (Cloudflare Pages)

1. **WhatsApp Link Preview Image**: Once deployed to your Cloudflare Pages domain (for example, `https://your-site.pages.dev`), update the `og:image` meta tag in each HTML file to the full absolute HTTPS URL (`https://your-site.pages.dev/assets/hero.jpg`) so WhatsApp displays the hero preview thumbnail reliably.
