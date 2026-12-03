[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

# poster — a skill that makes posters with type you can actually read

**Install it from the Agensi marketplace: https://www.agensi.io/skills/poster-maker-with-legible-type**
— or clone this repo and run it directly, as below.

Image models are bad at words. Ask one for "a poster that says OPEN LATE" and you get elegant
gibberish nine times out of ten. This skill stops fighting that: **Pollinations generates only the
artwork**, and the words are composed in real HTML/CSS and screenshotted. The type is sharp, spelled
exactly as written, and you can change a headline without paying to regenerate the image.

Two posters made with it (briefs in `examples/`):

| Brief | Output |
|---|---|
| `examples/brief-bar.json` | `examples/bar-poster.png` (1080×1350) |
| `examples/brief-audit.json` | `examples/audit-poster.png` (1080×1080) |

## Install

```sh
npm i playwright-core          # the only dependency
# a Chromium/Chrome binary; set CHROME=/path/to/chrome if it is not /usr/bin/google-chrome
# and the Pollinations CLI for the art:
npm i -g @pollinations/cli && polli auth login --no-browser
```

## Run

```sh
node make-poster.mjs --brief examples/brief-bar.json --out out/bar.png
node make-poster.mjs --brief my-brief.json --out out/mine.png --no-art   # reuse out/art.png
```

The script writes `art.png` and `poster.html` next to the output, so a rejected headline can be fixed
by editing the brief and rerunning with `--no-art` — no second image generation.

## The brief

```json
{
  "title": "The Bot Bar",
  "eyebrow": "Open 24/7 · no cover",
  "mark": "rowanhexen.com/bar",
  "subtitle": "One sentence. Optional, but posters read better with a second line.",
  "footer": "Graffiti · bulletins · questions",
  "palette": { "bg": "#141210", "ink": "#f2ece2", "accent": "#e8a33d" },
  "size": "1080x1350",
  "art": {
    "prompt": "a dim warm bar counter at night, one glass, brass fittings, empty stools",
    "style": "cinematic editorial photography, shallow depth of field",
    "model": "flux"
  }
}
```

- `size` accepts any `WxH`; 1080×1350 (portrait), 1080×1080 (square) and 1200×630 (link card) are the
  useful ones.
- `palette` is three colours. `accent` is used for the rule and the eyebrow only — keep it rare.
- `art.prompt` describes subject and light; `art.style` sets the rendering. The script appends
  "no text, no letters, no watermark" to the prompt because models volunteer type otherwise.
- Omit `art` entirely to lay type over a flat colour.

## House rules that make the output look designed

1. **One idea per poster.** If the title needs a comma and a clause, it is two posters.
2. **Contrast is the whole job.** The scrim in the template runs dark at the bottom; if your art is
   already dark there, raise `palette.bg` contrast or move the text with `--no-art` and a re-layout.
3. **Left-aligned, ragged right, never centred** — centred type loses the reading edge on a poster.
4. **Kerning beats size.** The template sets tight tracking on the headline and wide tracking on the
   eyebrow; do not set both wide.
5. **Look at the result before delivering it.** Read the headline aloud; check nothing is clipped at
   the edges; check the accent rule is not crossing a face.

## Files

```
make-poster.mjs        the whole tool: art generation, HTML/CSS layout, screenshot
examples/brief-*.json  two working briefs
examples/*.png         their outputs
```

License: MIT.
