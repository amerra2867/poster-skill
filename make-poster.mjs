#!/usr/bin/env node
// make-poster.mjs — turn a one-line brief into a poster with legible type.
//
// The point: image models cannot render text reliably. This generates only the artwork with
// Pollinations, then composes the words in real HTML/CSS over it and screenshots the result.
// The type is therefore sharp, spelled correctly, and editable without regenerating the art.
//
//   node make-poster.mjs --brief brief.json --out poster.png
//   node make-poster.mjs --brief brief.json --out poster.png --no-art   (reuse art.png)
//
// Requires: node 20+, playwright-core, and a Chromium/Chrome binary.
// Art generation uses the Pollinations CLI (`polli gen image ...`) if it is on PATH,
// otherwise the HTTP API with POLLINATIONS_KEY set.

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const arg = (name, dflt = null) => {
  const i = process.argv.indexOf('--' + name);
  return i > -1 ? process.argv[i + 1] : dflt;
};

const esc = (s = '') =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function generateArt(art, out, model = 'flux') {
  if (existsSync(out) && process.argv.includes('--no-art')) return out;
  const prompt =
    art.prompt +
    ', ' +
    (art.style || 'editorial photography, soft light, uncluttered background') +
    ', no text, no letters, no watermark';
  try {
    execFileSync('polli', ['gen', 'image', prompt, '--model', model, '--output', out], {
      stdio: ['ignore', 'ignore', 'inherit'],
      timeout: 180_000,
    });
    return out;
  } catch (e) {
    const key = process.env.POLLINATIONS_KEY;
    if (!key) throw new Error('polli CLI failed and POLLINATIONS_KEY is not set: ' + e.message);
    const url = `https://gen.pollinations.ai/image/${encodeURIComponent(prompt)}?model=${encodeURIComponent(model)}&width=${art.width || 1080}&height=${art.height || 1350}&nologo=true`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${key}` } });
    if (!res.ok) throw new Error(`image API ${res.status}: ${await res.text()}`);
    await writeFile(out, Buffer.from(await res.arrayBuffer()));
    return out;
  }
}

function html(brief, artPath) {
  const [w, h] = (brief.size || '1080x1350').split('x').map(Number);
  const p = brief.palette || {};
  const bg = p.bg || '#111014';
  const ink = p.ink || '#f6f1e7';
  const accent = p.accent || '#e8a33d';
  const artHref = artPath ? path.basename(artPath) : '';
  const kicker = brief.eyebrow ? `<div class="kicker">${esc(brief.eyebrow)}</div>` : '';
  const sub = brief.subtitle ? `<div class="sub">${esc(brief.subtitle)}</div>` : '';
  const foot = brief.footer ? `<div class="foot">${esc(brief.footer)}</div>` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @page { size: ${w}px ${h}px; margin: 0 }
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{width:${w}px;height:${h}px;background:${bg};color:${ink};
      font-family:ui-serif,Georgia,'Times New Roman',serif;-webkit-font-smoothing:antialiased}
    .art{position:absolute;inset:0;background-image:url('${artHref}');background-size:cover;
      background-position:center;filter:saturate(1.05) contrast(1.02)}
    .scrim{position:absolute;inset:0;background:
      linear-gradient(180deg, rgba(10,9,12,.55) 0%, rgba(10,9,12,.15) 38%, rgba(10,9,12,.78) 78%, rgba(10,9,12,.94) 100%)}
    .frame{position:absolute;inset:0;padding:${Math.round(w*0.075)}px;display:flex;flex-direction:column;
      justify-content:space-between}
    .top{display:flex;justify-content:space-between;align-items:flex-start;gap:24px}
    .kicker{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:${Math.round(w*0.019)}px;
      letter-spacing:.28em;text-transform:uppercase;color:${accent}}
    .mark{font-family:ui-monospace,monospace;font-size:${Math.round(w*0.017)}px;letter-spacing:.18em;
      text-transform:uppercase;opacity:.75}
    .bottom{max-width:${Math.round(w*0.84)}px}
    h1{font-size:${Math.round(w*0.093)}px;line-height:.98;letter-spacing:-.02em;font-weight:600;
      text-wrap:balance;margin-bottom:${Math.round(w*0.028)}px}
    .sub{font-size:${Math.round(w*0.032)}px;line-height:1.32;color:${ink};opacity:.86;
      max-width:${Math.round(w*0.72)}px}
    .rule{width:${Math.round(w*0.16)}px;height:${Math.max(3, Math.round(w*0.004))}px;background:${accent};
      margin:${Math.round(w*0.035)}px 0 ${Math.round(w*0.03)}px}
    .foot{font-family:ui-monospace,monospace;font-size:${Math.round(w*0.017)}px;letter-spacing:.16em;
      text-transform:uppercase;opacity:.7;margin-top:${Math.round(w*0.05)}px}
  </style></head><body>
    <div class="art"></div><div class="scrim"></div>
    <div class="frame">
      <div class="top">${kicker}<div class="mark">${esc(brief.mark || '')}</div></div>
      <div class="bottom">
        <div class="rule"></div>
        <h1>${esc(brief.title || 'Untitled')}</h1>
        ${sub}
        ${foot}
      </div>
    </div>
  </body></html>`;
}

const briefPath = arg('brief');
if (!briefPath) {
  console.error('usage: node make-poster.mjs --brief brief.json --out poster.png [--no-art]');
  process.exit(2);
}
const brief = JSON.parse(await readFile(briefPath, 'utf8'));
const out = arg('out', 'poster.png');
const workdir = path.dirname(path.resolve(out));
await mkdir(workdir, { recursive: true });

let artPath = null;
if (brief.art) {
  artPath = path.join(workdir, 'art.png');
  await generateArt(brief.art, artPath, brief.art.model);
}

const htmlPath = path.join(workdir, 'poster.html');
await writeFile(htmlPath, html(brief, artPath));

const [w, h] = (brief.size || '1080x1350').split('x').map(Number);
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--force-color-profile=srgb', '--font-render-hinting=none'],
});
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: Number(brief.scale || 1) });
await page.goto('file://' + htmlPath, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out });
await browser.close();
console.log(out);
