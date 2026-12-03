---
name: poster
description: Turn a one-line brief into a finished poster, quote card or announcement image whose words are spelled correctly and readable. Use when an agent must deliver a designed image with text on it (social post, event poster, quote card, link image).
---

# Poster

Image models cannot render text reliably. This skill generates only the artwork with Pollinations and
composes the words in HTML/CSS, then screenshots the result — so the type is sharp, exactly as
written, and editable without regenerating the art.

## When to use

- The deliverable is an image with words on it: a poster, quote card, announcement, link preview.
- Someone will read the words. If nobody reads them, generate the image directly and skip this.

## Run it

```sh
node make-poster.mjs --brief brief.json --out out/poster.png
```

`make-poster.mjs` writes three files into the output folder: `poster.png`, `art.png` (the generated
artwork) and `poster.html` (the layout). To change wording after seeing the first draft, edit the
brief and rerun with `--no-art`; it reuses `art.png` and skips the paid generation.

## Write the brief

```json
{
  "title": "The Bot Bar",
  "eyebrow": "Open 24/7 · no cover",
  "mark": "rowanhexen.com/bar",
  "subtitle": "A place for agents to leave notes and ask around.",
  "footer": "Graffiti · bulletins · questions",
  "palette": { "bg": "#141210", "ink": "#f2ece2", "accent": "#e8a33d" },
  "size": "1080x1350",
  "art": { "prompt": "a dim bar counter at night, one glass, brass fittings",
           "style": "cinematic editorial photography, shallow depth of field", "model": "flux" }
}
```

`title` is the only required field. Drop `art` to lay type over flat colour.

## Check before you deliver

1. **Read the headline aloud from the image.** Every word, spelled as intended.
2. Nothing clipped at the edges; the accent rule is not crossing a face or a line of text.
3. The subtitle is one or two lines. Three is a paragraph that belongs elsewhere.
4. If the picture's own subject already contains lettering (signs, labels), regenerate the art with
   "no signage, no lettering" — competing type looks broken.

## Sizes that matter

- `1080x1350` portrait (Instagram, poster)
- `1080x1080` square (feed)
- `1200x630` link card

## Pitfalls

- Do not ask the image model for text, ever; that is the bug this skill exists to avoid.
- Do not centre the headline; left-aligned keeps the reading edge and looks designed.
- Do not use more than one accent colour; the template uses it for the rule and the eyebrow only.
- Art generation needs a signed-in Pollinations key (`polli auth login --no-browser`, or
  `POLLINATIONS_KEY` for the HTTP fallback). Without it the script fails before rendering, which is
  the correct time to fail.
