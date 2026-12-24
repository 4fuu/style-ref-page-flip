# bloom — Brand Guidelines

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

A brand booklet you can actually turn. A white cover with a blind-embossed `bloom` signature sits on a warm grey desk; drag a page corner and the sheet curls from the corner, flips over and settles, casting soft shadows on the pages and the desk below. Inside are an embossed endpaper, a contents page and seven numbered sections, 01 through 07. Section 04 the signature is a full black spread, and while it is open the whole desk sinks into dark taupe. The booklet closes on a black back cover, then fans all seven sheets back to the white cover.

<p align="center">
  <a href="examples/media/demo.mp4"><img src="examples/media/demo.gif" width="720" alt="The bloom brand booklet: dragging the cover open, turning through seven spreads, closing the black back cover and fanning back to the front"></a>
</p>

<p align="center">
  <a href="examples/media/demo.mp4"><strong>▶ Full demo (MP4)</strong></a> · 15 seconds · 960 × 720 · 15 fps · <a href="examples/media/preview.png">Key frames</a>
</p>

![Cover](examples/media/cover.jpg)

## Interaction

- **Drag a page corner.** Grab the outer half of a right-hand page and pull left, or a left-hand page and pull right. The turn follows the horizontal pointer movement, the grabbed corner leads the sheet and folds diagonally, and releasing past about 28% completes the turn while anything shorter settles back.
- **Click** a right page to turn forward, or a left page to turn back.
- **Scroll or use the keyboard**: `↓`, `→`, `Space` or `PageDown` for the next page; `↑`, `←` or `PageUp` for the previous one.
- **Hover** near an outer page corner and the paper lifts slightly before you touch it.
- **Auto demo**: the booklet plays a 15-second sequence on load that follows the reference clip: cover → contents → 01/02 → 03 → the black 04 spread → 05/06 → 07 → black back cover → a fast fan back to the cover. Any input takes over immediately, and **replay demo** at the bottom right runs it again.
- `?spread=0..7` opens a specific spread, `?demo=0` turns off the intro demo, and `?pages` shows a contact sheet of all 14 page textures.

## The seven spreads

| Spread | Content | Left page | Right page |
| --- | --- | --- | --- |
| 0 | Cover | — | White cover with blind-embossed signature |
| 1 | Endpaper and contents | Full-bleed embossed pattern | Contents list and `contents` |
| 2 | 01 and 02 | 01 the idea: statement, watermark, four-row principles table | 02 the monogram: proportions and clear space, four-row spec table |
| 3 | 03 logo usage | Three sample cards (paper, night, warm grey plate) | Eight misuse tiles |
| 4 | 04 the signature | Black left page: heading and note | Black right page: four rules and the vertical white signature |
| 5 | 05 and 06 | 05 the numerals: roman date and M/X/I key | 06 colour palette: eight-row table and swatch grid |
| 6 | 07 typography | 07 typography: giant `Aa` and character set | 07 typography: type scale and character set |
| 7 | Back cover | Black back cover, centered monogram and small signature | — |

![01 and 02](examples/media/spread-idea.jpg)

## How the page turn works

- **Pages.** All 14 faces are generated as SVG in [`src/pages.js`](src/pages.js), then rasterised to 1080 × 1440 textures with Fraunces, Cutive Mono and Mr Dafoe embedded as data URLs. Embossing, paper grain, gutter shading and the outlined roman footer are all produced in this step.
- **Paper.** Each sheet is a 44 × 30 grid curled around the spine. Progress `t` sets the rotation and bend of the whole page; `lead` makes the grabbed corner run ahead to form a diagonal fold; `PEEL = 0.5` keeps the inner part flat while only the outer strip rolls up, the way a real corner lifts.
- **Two sides.** One grid carries a double-sided material. `gl_FrontFacing` chooses the front or back texture, and the back texture mirrors horizontally, so the physical corner stays the same corner after the sheet flips.
- **Light and shadow.** A warm directional light from the upper left plus ambient light, with VSM soft shadows between pages and onto the desk and a faint contact shadow beneath the book. When the black spread is fully open, the backdrop eases from `#E2DDD6` to `#6F6659`.
- **Binding.** Seven sheets at 0.024 world units each give the stack its thickness, with thin-lined page-edge blocks underneath. The closed front keeps the spine half a page width left of center, and the closed back slides the whole booklet half a page width the other way so the view stays centered.
- **Auto demo.** `runDemo` schedules seven turns and one staggered fan using real time; `?film` evaluates the same schedule analytically for any timestamp, so the demo video is rendered frame by frame from that timeline rather than recorded from a screen.

![The signature spread](examples/media/spread-signature.jpg)

## Files

```
index.html            Entry: canvas, loader and hint UI
src/main.js           Scene, camera, lights, pointer and keyboard input, auto demo, film mode
src/book.js           Seven-sheet geometry, curl deformation, double-sided material, animation and stacks
src/pages.js          14 SVG page layouts with emboss and paper filters
src/fonts-data.js     Base64-inlined fonts generated from assets/fonts/*.woff2
src/styles.css        Page frame, loader, hints and responsive rules
assets/fonts/         Fraunces, Cutive Mono and Mr Dafoe woff2 files (latin subsets)
vendor/               Three.js r175 (three.module.min.js + three.core.min.js)
examples/media/       Screenshots, demo video, GIF and key frames
STYLE.md              Brand and page-turn style notes
```

## View locally

No build step and no runtime dependencies. Serve the repository root with any static file server:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/`. The live version is published on GitHub Pages: <https://4fuu.github.io/style-ref-page-flip/>.

> Headless or software-rendered browsers (SwiftShader / llvmpipe) drop the pixel ratio to 1 and the shadow map to 1024 automatically; interaction still works, but frame rate depends on the machine. Real GPUs run at up to 2× pixel ratio with a 2048 shadow map. `prefers-reduced-motion` skips the auto demo.

## Accessibility

- Every page turn is possible from the keyboard: arrow keys, `Space`, `PageUp` / `PageDown`. The replay control is a native `button`.
- The canvas has an `aria-label`, and the loader uses `aria-live="polite"`.
- Under `prefers-reduced-motion: reduce` the auto demo does not start, while manual page turns keep working.

## License

bloom — Brand Guidelines is licensed under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE), SPDX identifier `LicenseRef-MITNC-1.0`. This is a modified MIT license with the NO CLAUDE exclusion in Section 2, not the standard MIT license. Three.js and the fonts (Fraunces, Cutive Mono, Mr Dafoe) keep their original licenses; bloom is a fictional brand and all copy and layouts in this repository are original work.
