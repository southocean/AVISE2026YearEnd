# AVISE 2026 Year-End Gathering & Julbord

Two slideshows for the AVISE year-end gathering, Saturday 12 Dec 2026 (Stockholm ⇄ Lund).

- `review.html`: **Year in Review 2026: Looking Ahead to 2027**, presenter-driven (17 slides), built from the board's review doc.
- `mingle.html`: **Mingle & Julbord**, autoplays and loops (photos 9 s, cards 13 to 20 s).
- `index.html`: landing page linking both.

Shared engine: `deck.js` + `deck.css` (1920×1080 stage scaled to the screen; brand navy #0B1F59, Mulish + IBM Plex Mono).

Keys: → ← / clicker to move · F fullscreen · P autoplay on/off · S snow on/off.
The "← Trang chủ" button (top-left, appears on mouse move) goes back to the landing page.
URL options: `#5` opens slide 5 · `?auto` / `?auto=0` · `?snow=0`.

Photos in `img/photos/` (k = knowledge talks, m = mentoring, c = community, v = Vietnam cooperation, g = global), resized from the board's shared Drive folder.

Local preview: `npx http-server . -p 5250 -c-1`.

Text rule: no em or en dashes in slide text. Check with `node tools/check-text.js`.
