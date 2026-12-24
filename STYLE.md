# bloom Brand Guidelines Style Notes

bloom is a fictional private image archive whose creed is **a private collection of things worth looking at again**. This booklet turns that sentence into a tactile paper language through restrained editorial design, and the whole page turn happens in the browser: paper curls, bends and casts shadows, while the layout stays quiet and flat.

These notes cover two things: the brand rules inside the booklet (colour, type, monogram, layout, embossing) and the parameters and techniques behind the page turn.

## Voice

- Copy is short, light and filed like an archive label: `one colour only: ink on paper, or paper on night.`
- Numbers replace headings: `01 the idea`, `04 the signature`, `05 the numerals`.
- Dates use roman numerals: `XXXI-I-MMXXII`.
- Body copy stays lowercase, even at the start of a sentence; headings are lowercase too.
- Nothing is explained or sold: `By invitation, not for sale.`

## Colour

| Name | Value | Use |
| --- | --- | --- |
| card | `#FBFAF7` | Brightest paper white, first swatch |
| paper | `#F6F4EF` | Print paper white, second swatch |
| plate | `#EDE8E1` | Warm grey card stock (ink on plate) |
| card line | `#E2DED6` | Light dividers |
| rule | `#D0CBC0` | Card dashes and guide lines |
| muted | `#A9A296` | Quiet graphics and grey swatch |
| ink soft | `#6A665F` | Body copy and captions |
| ink | `#1B1A17` | Headings, monogram, black pages |
| Desk | `#E2DDD6` | Canvas backdrop; shifts to `#6F6659` while the black spread is open |

- There is no brand accent colour: the booklet runs on paper white, warm greys and ink black. The only blue, `#7FB4E4`, appears in the "recolour" misuse tile.
- Reversed pages (04 the signature) sit on `#171512` with `#F3F0EA` and `#C9C4BB` text; the dark embossed pattern is only a shade lighter than the page.
- The desk is more than a flat fill: slightly brighter at the center, darker at the edges, with a faint contact shadow beneath the real cast shadows.

## Typography

| Typeface | Role | Use |
| --- | --- | --- |
| **Fraunces** (variable) | Headings, numbers, specimens | Section headings around 47px on the 900 × 1200 artboard with `opsz 72`, `SOFT 40`, `WONK 0` and -1% tracking; the giant `Aa` uses `opsz 144`, weight 300 and tight tracking with embossing; roman numerals and `M = 1000` use `opsz 72`; the footer roman numerals are stroked, never filled |
| **Cutive Mono** | Body, labels, captions | 18px / 22 leading for spread copy, 16.5px for tables and notes, 12.5–15.5px for labels; paragraphs are justified by stretching spacing with `textLength`, giving typewriter-style hard edges |
| **Mr Dafoe** | Hand-drawn `bloom` signature | Only for the signature itself: large cover emboss, endpaper and page watermarks, the vertical white signature on 04, and the small back-cover signature |

- The signature is stretched horizontally 1.2–1.7× and tilted slightly counterclockwise (-9° to -11°). On the right page of 04 it rotates -90° and stretches along the vertical to fill the page.
- English body copy is always lowercase; table labels and the footer roman numerals stay uppercase.
- No bold weights, no second serif and no text shadows. Only embossing uses a highlight and a shadow.

## Monogram

- Two equal squares side by side (2:1 overall); an inscribed circle fills the left square; a horizontal midline runs through both; a vertical line splits them.
- Stroke is 1/28 of the square height with square caps, and the mark is never filled. Minimum height is 32px on screen (10mm in print), with clear space of half the mark's height on every side.
- Eight misuse tiles: stretch or squash, recolour, line weight, rotate, add shadows, fill any shape, set on busy image, wrong font.
- The footer lockup is fixed: small monogram bottom left, stroked roman `XXXI-I-MMXXII` bottom right, all in blind emboss only a shade darker than paper.

## Layout

- Artboard is 900 × 1200 (3:4). Left pages have a 92 outer margin and 74 gutter margin; right pages have 74 gutter and 88–90 outer margins.
- Headings sit on a baseline near y = 160 on both sides; the 04 left heading lands near the vertical middle (y ≈ 606).
- Body blocks are 222–276 wide, placed to the right of the heading or at the top right, justified with a flush-left last line.
- Numbered tables use 1px hairlines (`#B9B5AD`) with 39–62 row heights, quiet labels in the left column and body copy on the right. No fills and no boxes.
- Footers sit near y = 1080–1097 with at least 80 units of space above them.
- Reading order: cover → endpaper → contents → 01 the idea → 02 the monogram → 03 logo usage → 04 the signature → 05 the numerals → 06 colour palette → 07 typography → back cover.

## Embossing and paper

- **Blind emboss**: glyphs use paper white slightly darkened (`#F5F3EF`), with a white highlight offset -1.8 / -2.2 at top left and a warm grey shadow (`#A39C8E`, 36%) offset 2.2 / 2.9 at bottom right, blurred by 1.9. Dark pages use a dark emboss: pure black shadow at 42% and a `#3B352D` highlight at 42%.
- **Paper**: `#FAF9F8` base with about 2% monochrome grain, a 140px gutter gradient (up to 11% warm black), and 3% top and bottom edge shading.
- **Footers and endpaper**: the endpaper is a six-row offset `bloom` emboss pattern tilted -11° and stretched 1.25× horizontally. Interior pages carry at most one watermark behind the copy or in a corner.
- **Sheet thickness**: seven sheets at 0.024 world units each, resting 0.1 above the desk; thin-lined `#ECE9E3` page-edge blocks supply the visible stack.
- **Lighting**: warm white directional light from the upper left (1.27) plus ambient light (2.2), page roughness 0.93. VSM soft shadows use radius 11 with 16 blur samples on a 2048 map, dropping to 1024 / 8 samples in software-rendered environments.

## Page turn

- In world units a page is 3 wide and 4 tall, with the spine at x = 0. Each sheet is a 44 × 30 grid, integrated along u (spine to outer edge) while v (bottom to top) sets the corner phase.
- Progress `t` runs from 0 (flat on the right) to 1 (flat on the left). Each row gets its own local progress:

  `tv = clamp(t + dir × cornerSign × lead × sign(1−2v) · |1−2v|^0.72)`

- While `tv < PEEL` (0.5), the inner `u₀ = 1 − tv / PEEL` stays flat and only the outer strip curls, giving the lifted-corner fold. Beyond that the whole row rotates around the spine.
- Rotation is `h = π · tv^0.85` and bend is `K = 0.5 · sin(π · tv)`, with an extra `K · s^1.15` curvature along the arc. At `t = 1`, `h = π` and `K = 0`, so the sheet lands flat on the left.
- The material switches front and back textures on `gl_FrontFacing` and mirrors the back UV horizontally; normals come from grid finite differences so the curl shades naturally.
- **Drag**: local progress tracks horizontal pointer movement linearly, with a full turn at about 1.02 page widths. `lead` depends on where the sheet is grabbed: up to 0.2 near a corner and 0.016 near the middle. On release, past 28% or with enough speed the turn completes, otherwise the sheet falls back.
- **Hover**: within 0.95 world units of an outer corner, `lead` rises to 0.17 so the paper lifts before the drag begins.
- **Click and automatic turns**: 0.88–1.02 seconds with `easeInOutCubic`; `lead` of 0.15–0.21 pulls back over the last 45% of the turn.
- **Auto demo (about 15 seconds)**: cover 1.0s + hold 0.64s → contents 0.95s + 0.88s → 01/02 0.95s + 1.0s → 03 0.95s + 1.0s → black spread 1.02s + 1.62s → 05/06 0.9s + 0.34s → 07 0.88s + 0.3s → back cover 0.95s + 0.5s → all seven sheets fan back in reverse order, staggered 0.115s apart at 0.82s each with `easeInOutSine` and `lead` 0.22.
- **Backdrop**: darkness is `clamp(t₃) × clamp(1 − t₄)`, forced to 0 while the fan has several sheets in flight, smoothed at 6.5/s; above 0.45 the UI text turns light.
- **Centering**: the closed front shifts the booklet half a page width left and the closed back shifts it half a page width right, while open spreads stay centered. The shift eases at 3.4/s, so it glides during the turn.
- **Fallbacks**: `prefers-reduced-motion` skips the auto demo; pointer events use pointer capture so touch drags work too; rendering stops while idle and only redraws on state changes.

## File roles

| File | Role |
| --- | --- |
| `index.html` | Canvas, loader, hint and replay button |
| `src/pages.js` | 14 SVG layouts, emboss filters, footers and watermarks |
| `src/book.js` | Grid geometry, curl and normals, double-sided material, animation and page stacks |
| `src/main.js` | Camera, lights and shadows, desk and contact shadow, pointer input, auto demo and film mode |
| `src/fonts-data.js` | Base64-inlined latin subsets of the three typefaces |
| `src/styles.css` | Page backdrop, loader, hint bar and mobile layout |
| `vendor/` | Three.js r175 module and core module |
| `examples/media/` | Demo video, GIF, key frames and spread screenshots |

## Image sources

The monogram, patterns, layouts and all copy in this repository were created for the fictional brand bloom. The page-turn interaction and demo video come from this repository's own WebGL renderer, with no external screenshots or assets.
