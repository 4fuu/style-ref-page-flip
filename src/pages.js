import { FRAUNCES_URL, CUTIVE_URL, DAFOE_URL } from './fonts-data.js';

export const PAGE_W_PX = 900;
export const PAGE_H_PX = 1200;

const PAPER = '#FAF9F8';
const INK = '#1C1A17';
const BODY = '#625F59';
const MUTED = '#8D8982';
const LINE = '#B9B5AD';
const EMB_FILL = '#F5F3EF';
const EMB_STROKE = '#D8D4CB';
const NIGHT = '#171512';
const NIGHT_PAT = '#221F1B';
const NIGHT_BODY = '#C9C4BB';
const NIGHT_MUTED = '#9A948B';
const NIGHT_LINE = '#3B3731';
const BLUE = '#7FB4E4';
const CARD_BEIGE = '#E4DFD4';

const FONT_CSS = `
@font-face{font-family:'Fraunces';src:url('${FRAUNCES_URL}') format('woff2');font-weight:100 900;font-style:normal;}
@font-face{font-family:'Cutive';src:url('${CUTIVE_URL}') format('woff2');font-weight:400;font-style:normal;}
@font-face{font-family:'MrDafoe';src:url('${DAFOE_URL}') format('woff2');font-weight:400;font-style:normal;}
.serif{font-family:'Fraunces';font-weight:375;font-variation-settings:'opsz' 72,'SOFT' 40,'WONK' 0;letter-spacing:-0.01em;}
.serif-big{font-family:'Fraunces';font-weight:300;font-variation-settings:'opsz' 144,'SOFT' 0,'WONK' 0;}
.serif-sm{font-family:'Fraunces';font-weight:380;font-variation-settings:'opsz' 36,'SOFT' 40,'WONK' 0;}
.mono{font-family:'Cutive';font-weight:400;letter-spacing:0.3px;}
.script{font-family:'MrDafoe';font-weight:400;}
`;

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function margins(side) {
  return side === 'right' ? { L: 74, R: 812 } : { L: 92, R: 812 };
}

function text(x, y, str, o = {}) {
  const {
    cls = 'mono',
    size = 18,
    fill = BODY,
    anchor = 'start',
    ls = 0,
    opacity = 1,
    extra = '',
  } = o;
  return `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" fill="${fill}"${
    anchor !== 'start' ? ` text-anchor="${anchor}"` : ''
  }${ls ? ` letter-spacing="${ls}"` : ''}${opacity !== 1 ? ` opacity="${opacity}"` : ''} ${extra}>${esc(
    str
  )}</text>`;
}

function para(x, top, w, lines, o = {}) {
  const { size = 18, lh = 22, fill = BODY, justify = true, cls = 'mono' } = o;
  const first = top + size * 0.8;
  return lines
    .map((ln, i) => {
      const last = i === lines.length - 1;
      const attrs = justify && !last ? ` textLength="${w}" lengthAdjust="spacing"` : '';
      return `<text x="${x}" y="${first + i * lh}" class="${cls}" font-size="${size}" fill="${fill}"${attrs}>${esc(
        ln
      )}</text>`;
    })
    .join('\n');
}

function line(x1, y1, x2, y2, stroke = LINE, sw = 1.1) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

function monogram(cx, cy, s, color = INK, sw = null) {
  const w = 2 * s;
  const x = cx - s;
  const y = cy - s / 2;
  const t = sw ?? Math.max(1.15, s / 27);
  return `<g fill="none" stroke="${color}" stroke-width="${t}" stroke-linecap="square">
    <rect x="${x}" y="${y}" width="${w}" height="${s}"/>
    <circle cx="${x + s / 2}" cy="${cy}" r="${s / 2}"/>
    <line x1="${x}" y1="${cy}" x2="${x + w}" y2="${cy}"/>
    <line x1="${x + s}" y1="${y}" x2="${x + s}" y2="${y + s}"/>
  </g>`;
}

function scriptWord(x, y, size, o = {}) {
  const {
    fill = EMB_FILL,
    rot = -10,
    stretch = 1.3,
    anchor = 'middle',
    filter = null,
    opacity = 1,
    word = 'bloom',
    sw = null,
  } = o;
  const tf = `translate(${x} ${y}) rotate(${rot}) scale(${stretch} 1)`;
  return `<g transform="${tf}"${filter ? ` filter="url(#${filter})"` : ''}${
    opacity !== 1 ? ` opacity="${opacity}"` : ''
  }><text x="0" y="0" class="script" font-size="${size}" fill="${fill}"${
    anchor !== 'start' ? ` text-anchor="${anchor}"` : ''
  }${sw ? ` stroke="${fill}" stroke-width="${sw}"` : ''}>${esc(word)}</text></g>`;
}

function defs(side) {
  const gx1 = side === 'right' ? '0' : '1';
  const gx2 = side === 'right' ? '1' : '0';
  return `<defs>
  <style>${FONT_CSS}</style>
  <linearGradient id="gutter" x1="${gx1}" y1="0" x2="${gx2}" y2="0">
    <stop offset="0" stop-color="#3a3327" stop-opacity="0.115"/>
    <stop offset="0.14" stop-color="#3a3327" stop-opacity="0.05"/>
    <stop offset="0.42" stop-color="#3a3327" stop-opacity="0.012"/>
    <stop offset="1" stop-color="#3a3327" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="edge" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3a3327" stop-opacity="0.03"/>
    <stop offset="0.05" stop-color="#3a3327" stop-opacity="0"/>
    <stop offset="0.95" stop-color="#3a3327" stop-opacity="0"/>
    <stop offset="1" stop-color="#3a3327" stop-opacity="0.035"/>
  </linearGradient>
  <filter id="emb" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="1.9" result="b"/>
    <feOffset in="b" dx="2.2" dy="2.9" result="o1"/>
    <feFlood flood-color="#A39C8E" flood-opacity="0.36" result="c1"/>
    <feComposite in="c1" in2="o1" operator="in" result="sh"/>
    <feOffset in="b" dx="-1.8" dy="-2.2" result="o2"/>
    <feFlood flood-color="#FFFFFF" flood-opacity="0.85" result="c2"/>
    <feComposite in="c2" in2="o2" operator="in" result="hi"/>
    <feMerge><feMergeNode in="sh"/><feMergeNode in="hi"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="embD" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="1.9" result="b"/>
    <feOffset in="b" dx="2.2" dy="2.9" result="o1"/>
    <feFlood flood-color="#000000" flood-opacity="0.42" result="c1"/>
    <feComposite in="c1" in2="o1" operator="in" result="sh"/>
    <feOffset in="b" dx="-1.8" dy="-2.2" result="o2"/>
    <feFlood flood-color="#3b352d" flood-opacity="0.42" result="c2"/>
    <feComposite in="c2" in2="o2" operator="in" result="hi"/>
    <feMerge><feMergeNode in="sh"/><feMergeNode in="hi"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <pattern id="checker" width="28" height="28" patternUnits="userSpaceOnUse">
    <rect width="28" height="28" fill="#F4F2EE"/>
    <rect width="14" height="14" fill="#E6E3DD"/>
    <rect x="14" y="14" width="14" height="14" fill="#E6E3DD"/>
  </pattern>
  <clipPath id="pageClip"><rect width="900" height="1200"/></clipPath>
  </defs>`;
}

function footer(side, dark = false) {
  const { L, R } = margins(side);
  const color = dark ? '#3B3731' : EMB_STROKE;
  const s = 40;
  return `<g filter="url(#${dark ? 'embD' : 'emb'})" opacity="0.95">
    ${monogram(L + s, 1080, s, color, 1.45)}
    ${text(R, 1097, 'XXXI-I-MMXXII', {
      cls: 'serif',
      size: 46,
      fill: 'none',
      anchor: 'end',
      ls: 2,
      extra: `stroke="${color}" stroke-width="1.35"`,
    })}
  </g>`;
}

function gutter(side) {
  return `<rect x="${side === 'right' ? 0 : 760}" y="0" width="140" height="1200" fill="url(#gutter)"/>
  <rect x="0" y="0" width="900" height="1200" fill="url(#edge)"/>`;
}

function svgDoc(side, content, bg = PAPER) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
  ${defs(side)}
  <rect width="900" height="1200" fill="${bg}"/>
  ${content}
  ${gutter(side)}
</svg>`;
}

function title(side, str, y = 160) {
  const { L } = margins(side);
  return text(L, y, str, { cls: 'serif', size: 47, fill: INK });
}

function wavePattern(color, filterName, size = 250) {
  const rows = [
    [210, 135, -11],
    [700, 330, -11],
    [220, 520, -11],
    [690, 715, -11],
    [215, 900, -11],
    [700, 1085, -11],
  ];
  return rows
    .map(([x, y, rot]) =>
      scriptWord(x, y, size, {
        fill: color,
        rot,
        stretch: 1.25,
        filter: filterName,
      })
    )
    .join('\n');
}

/* ------------------------------- pages -------------------------------- */

function cover() {
  return svgDoc(
    'right',
    `
  ${scriptWord(452, 408, 300, { fill: EMB_FILL, rot: -9, stretch: 1.32, filter: 'emb' })}
  ${text(100, 742, 'Brand Guidelines', { size: 20.5, fill: '#5B5852', ls: 0.8 })}
  ${para(536, 702, 276, [
    'A  private  collection',
    'of     things     worth',
    'looking at again',
  ], { size: 19.5, lh: 23.5, fill: BODY })}
  ${footer('right')}
  `
  );
}

function endpaper() {
  return svgDoc(
    'left',
    `<g opacity="0.92">${wavePattern(EMB_FILL, 'emb', 255)}</g>`
  );
}

function contents() {
  const items = [
    ['01', 'the idea'],
    ['02', 'the monogram'],
    ['03', 'logo usage'],
    ['04', 'the signature'],
    ['05', 'the numerals'],
    ['06', 'colour'],
    ['07', 'typography'],
  ];
  const x0 = 336;
  const x1 = 806;
  const y0 = 168;
  const rh = 37;
  let list = '';
  items.forEach(([n, label], i) => {
    const y = y0 + i * rh;
    list += text(x0, y, n, { size: 15.5, fill: MUTED });
    list += text(x0 + 42, y, label, { size: 15.5, fill: '#5B5852' });
    list += line(x0, y + 10, x1, y + 10, LINE, 1);
  });
  return svgDoc(
    'right',
    `
  ${list}
  ${text(34, 704, 'contents', { cls: 'serif', size: 50, fill: INK })}
  ${footer('right')}
  `
  );
}

function idea() {
  const { L, R } = margins('left');
  const descX = 286;
  const rows = [
    ['dim', ['paper and ink. no accent colour of its own;', 'the collected pieces bring it']],
    ['editorial', ['one serif, set large and tight. hairlines', 'instead of boxes. numbered, catalogued']],
    ['archival', ['everything is filed: No. 001, No. 002. Dates,', 'sources and counts are shown, not hidden']],
    ['personal', ['a hand-drawn signature and a private date in', 'roman numerals. By invitation, not for sale']],
  ];
  let table = '';
  const top = 742;
  const rowH = 62;
  rows.forEach(([label, lines], i) => {
    const y = top + i * rowH;
    table += line(L, y, R, y, LINE, 1.1);
    table += text(L, y + 27, label, { size: 16.5, fill: MUTED });
    table += para(descX, y + 12, R - descX, lines, { size: 16.5, lh: 19.5, fill: BODY, justify: false });
  });
  table += line(L, top + rows.length * rowH, R, top + rows.length * rowH, LINE, 1.1);

  return svgDoc(
    'left',
    `
  ${title('left', '01 the idea')}
  ${para(566, 96, 262, [
    'this is a personal',
    'archive of images,',
    'films, links and notes',
    'kept because they were',
    'worth a second look.',
    'The brand behaves like',
    'the collection it',
    'holds: a dim room',
    'where the work on the',
    'walls provides the',
    'colour',
  ], { size: 18, lh: 22.5 })}
  ${scriptWord(318, 486, 232, { fill: EMB_FILL, rot: -11, stretch: 1.34, filter: 'emb' })}
  ${table}
  ${footer('left')}
  `
  );
}

function monogramPage() {
  const { L, R } = margins('right');
  const rows = [
    ['proportion', '2:1, two equal squares'],
    ['line', '1/28 of a square (20 on 566 units)'],
    ['clear space', "half the mark's height, every side"],
    ['smallest', '32px tall on screen · 10mm in print'],
  ];
  const top = 800;
  const rowH = 46;
  const descX = 306;
  let table = '';
  rows.forEach(([label, val], i) => {
    const y = top + i * rowH;
    table += line(L, y, R, y, LINE, 1.1);
    table += text(L, y + 28, label, { size: 16.5, fill: MUTED });
    table += text(descX, y + 28, val, { size: 16.5, fill: BODY });
  });
  table += line(L, top + rows.length * rowH, R, top + rows.length * rowH, LINE, 1.1);

  return svgDoc(
    'right',
    `
  <rect x="212" y="148" width="476" height="238" fill="none" stroke="#D2CEC5" stroke-width="1.2" stroke-dasharray="5 6"/>
  ${monogram(450, 267, 82, INK)}
  ${line(450, 148, 450, 128, '#D2CEC5', 1)}
  ${line(212, 267, 190, 267, '#D2CEC5', 1)}
  ${line(688, 267, 710, 267, '#D2CEC5', 1)}
  ${line(450, 386, 450, 408, '#D2CEC5', 1)}
  ${text(450, 436, '2 : 1', { size: 14, fill: MUTED, anchor: 'middle', ls: 1 })}
  ${text(L, 628, '02 the monogram', { cls: 'serif', size: 47, fill: INK })}
  ${para(560, 566, 252, [
    'two squares sit side',
    'by side on the',
    'horizon. a circle sits',
    'in the first; a',
    'diagonal runs through',
    'each. it is drawn as a',
    'single even line and',
    'never filled',
  ], { size: 18, lh: 22 })}
  ${table}
  ${footer('right')}
  `
  );
}

function usageLeft() {
  const { L } = margins('left');
  const cards = [
    { x: L, bg: null, fg: INK, dashed: true, cap: 'ink on paper' },
    { x: L + 228, bg: NIGHT, fg: '#F4F1EA', dashed: false, cap: 'reversed · paper on night' },
    { x: L + 456, bg: CARD_BEIGE, fg: INK, dashed: false, cap: 'ink on plate · hover states' },
  ];
  let cardSvg = '';
  const cw = 218;
  const ch = 214;
  const cy = 716;
  cards.forEach((c) => {
    if (c.bg) cardSvg += `<rect x="${c.x}" y="${cy}" width="${cw}" height="${ch}" fill="${c.bg}"/>`;
    if (c.dashed)
      cardSvg += `<rect x="${c.x}" y="${cy}" width="${cw}" height="${ch}" fill="none" stroke="#CBC7BF" stroke-width="1.2" stroke-dasharray="6 5"/>`;
    cardSvg += monogram(c.x + cw / 2, cy + ch / 2, 62, c.fg);
    cardSvg += text(c.x, cy + ch + 28, c.cap, { size: 13, fill: MUTED });
  });

  return svgDoc(
    'left',
    `
  ${title('left', '03 logo usage')}
  ${para(L, 356, 252, [
    'one colour only: ink',
    'on paper, or paper on',
    'night. it sits top-',
    'left, alone with its',
    'clear space intact',
  ], { size: 18, lh: 22 })}
  ${scriptWord(655, 348, 245, { fill: EMB_FILL, rot: -11, stretch: 1.32, filter: 'emb' })}
  ${cardSvg}
  ${footer('left')}
  `
  );
}

function usageRight() {
  const { L } = margins('right');
  const cols = 4;
  const tw = 178;
  const th = 150;
  const gapX = 13;
  const x0 = 61;
  const row1 = 74;
  const row2 = 286;
  const labelDy = th + 22;
  const tiles = [];
  let tileSvg = '';
  const tileBox = (x, y, bg = null, dashed = true) => {
    let s = '';
    if (bg) s += `<rect x="${x}" y="${y}" width="${tw}" height="${th}" fill="${bg}"/>`;
    if (dashed)
      s += `<rect x="${x}" y="${y}" width="${tw}" height="${th}" fill="none" stroke="#CFCBC3" stroke-width="1.2" stroke-dasharray="6 5"/>`;
    return s;
  };
  const pos = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < cols; c++) {
      pos.push([x0 + c * (tw + gapX), r === 0 ? row1 : row2]);
    }
  }
  const s = 45;
  tiles.push({ label: 'stretch or squash', svg: `${tileBox(...pos[0])}<g transform="translate(${pos[0][0] + tw / 2} 0) scale(1.12 1) translate(${-(pos[0][0] + tw / 2)} 0)">${monogram(pos[0][0] + tw / 2, pos[0][1] + th / 2, s, INK)}</g>` });
  tiles.push({ label: 'recolour', svg: `${tileBox(...pos[1])}${monogram(pos[1][0] + tw / 2, pos[1][1] + th / 2, s, BLUE)}` });
  tiles.push({ label: 'line weight', svg: `${tileBox(...pos[2])}${monogram(pos[2][0] + tw / 2, pos[2][1] + th / 2, s, INK, s / 9)}` });
  tiles.push({ label: 'rotate', svg: `${tileBox(...pos[3])}<g transform="rotate(-17 ${pos[3][0] + tw / 2} ${pos[3][1] + th / 2})">${monogram(pos[3][0] + tw / 2, pos[3][1] + th / 2, s, INK)}</g>` });
  tiles.push({ label: 'add shadows', svg: `${tileBox(...pos[4])}${monogram(pos[4][0] + tw / 2 + 5, pos[4][1] + th / 2 + 7, s, '#B4AFA6', s / 15)}${monogram(pos[4][0] + tw / 2, pos[4][1] + th / 2, s, INK)}` });
  {
    const [x, y] = pos[5];
    const cx = x + tw / 2;
    const cy = y + th / 2;
    const bx = cx - s;
    const by = cy - s / 2;
    tiles.push({
      label: 'fill any shape',
      svg: `${tileBox(...pos[5])}
        <rect x="${bx}" y="${by}" width="${s}" height="${s}" fill="${INK}"/>
        <g fill="none" stroke="${INK}" stroke-width="${Math.max(1.15, s / 27)}">
          <rect x="${bx + s}" y="${by}" width="${s}" height="${s}"/>
          <line x1="${bx + s}" y1="${cy}" x2="${bx + 2 * s}" y2="${cy}"/>
        </g>`,
    });
  }
  tiles.push({ label: 'set on busy image', svg: `${tileBox(...pos[6], 'url(#checker)')}${monogram(pos[6][0] + tw / 2, pos[6][1] + th / 2, s, INK)}` });
  {
    const [x, y] = pos[7];
    const cx = x + tw / 2;
    const cy = y + th / 2;
    tiles.push({
      label: 'wrong font',
      svg: `${tileBox(...pos[7])}${monogram(cx - 48, cy, 26, INK)}${text(cx - 10, cy + 8, 'studio', { cls: 'serif', size: 23, fill: INK })}`,
    });
  }
  tiles.forEach((t, i) => {
    tileSvg += t.svg;
    tileSvg += text(pos[i][0] + 2, pos[i][1] + labelDy, t.label, { size: 12.5, fill: MUTED });
  });

  return svgDoc(
    'right',
    `
  ${tileSvg}
  ${text(L, 730, '03 logo usage', { cls: 'serif', size: 47, fill: INK })}
  ${para(566, 672, 244, [
    'the logo must be used',
    'correctly without',
    'modifications to',
    'maintain brand',
    'cohesiveness',
  ], { size: 18, lh: 22 })}
  ${footer('right')}
  `
  );
}

function signatureLeft() {
  const { L } = margins('left');
  return svgDoc(
    'left',
    `
  <g opacity="0.55">${wavePattern(NIGHT_PAT, 'embD', 245)}</g>
  ${text(L, 606, '04 the signature', { cls: 'serif', size: 47, fill: '#F3F0EA' })}
  ${para(556, 704, 256, [
    'the personal mark. it',
    'is a sign-off, not a',
    'logo: it introduces or',
    'closes and always sits',
    'beside words',
  ], { size: 18, lh: 22, fill: NIGHT_BODY })}
  ${footer('left', true)}
  `,
    NIGHT
  );
}

function signatureRight() {
  const { L } = margins('right');
  const rows = [
    ['01', ['above a headline, or at the end', 'of a note or letter']],
    ['02', ['at least 96px wide on screen,', '25mm in print']],
    ['03', ['one colour. ink on paper, never', 'outlined, never on an image']],
    ['04', ["it doesn't replace the monogram", 'or lock up with it']],
  ];
  const x0 = L;
  const x1 = 570;
  const top = 112;
  const rowH = 58;
  let list = '';
  rows.forEach(([n, lines], i) => {
    const y = top + i * rowH;
    list += line(x0, y, x1, y, NIGHT_LINE, 1.1);
    list += text(x0, y + 25, n, { size: 15.5, fill: NIGHT_MUTED });
    list += para(x0 + 46, y + 11, x1 - x0 - 46, lines, { size: 15.5, lh: 18.5, fill: NIGHT_BODY, justify: false });
  });
  list += line(x0, top + rows.length * rowH, x1, top + rows.length * rowH, NIGHT_LINE, 1.1);

  return svgDoc(
    'right',
    `
  <g opacity="0.55">${wavePattern(NIGHT_PAT, 'embD', 245)}</g>
  ${list}
  <g transform="translate(792 604) rotate(-90) scale(1.72 1)" filter="url(#embD)">
    <text x="0" y="0" class="script" font-size="236" fill="#F4F1EA" text-anchor="middle">bloom</text>
  </g>
  `,
    NIGHT
  );
}

function numerals() {
  return svgDoc(
    'left',
    `
  ${title('left', '05 the numerals')}
  ${para(590, 96, 222, [
    'xxxi-i-mmxxii: is a',
    'date in roman',
    'numerals, set in quiet',
    'serif. it is used as',
    'texture aiming to be',
    'subtle and elegant',
  ], { size: 16.5, lh: 19.5 })}
  ${text(100, 666, 'XXXI-I-MMXXII', { cls: 'serif', size: 50, fill: INK, ls: 0.6 })}
  ${text(652, 678, 'M = 1000', { cls: 'serif', size: 42, fill: INK, ls: 1 })}
  ${text(652, 738, 'X = 10', { cls: 'serif', size: 42, fill: INK, ls: 1 })}
  ${text(652, 798, 'I = 1', { cls: 'serif', size: 42, fill: INK, ls: 1 })}
  ${footer('left')}
  `
  );
}

function colour() {
  const { L } = margins('right');
  const swatches = [
    ['card', '#FBFAF7'],
    ['paper', '#F6F4EF'],
    ['plate', '#EDE8E1'],
    ['card line', '#E2DED6'],
    ['rule', '#D0CBC0'],
    ['muted', '#A9A296'],
    ['ink soft', '#6A665F'],
    ['ink', '#1B1A17'],
  ];
  const top = 720;
  const rowH = 39;
  const tableX1 = 452;
  let table = '';
  swatches.forEach(([name, hex], i) => {
    const y = top + i * rowH;
    table += line(L, y, tableX1, y, LINE, 1);
    table += text(L, y + 25, name, { size: 15.5, fill: '#55534E' });
    table += text(tableX1 - 8, y + 25, hex, { size: 15, fill: BODY, anchor: 'end' });
  });
  table += line(L, top + swatches.length * rowH, tableX1, top + swatches.length * rowH, LINE, 1);

  let sw = '';
  const sx = 478;
  const cellW = 83.5;
  const cellH = 78;
  const sy = top + swatches.length * rowH - 2 * cellH;
  swatches.forEach(([, hex], i) => {
    const row = i < 4 ? 0 : 1;
    const col = i % 4;
    const x = sx + col * cellW;
    const y = sy + row * cellH;
    sw += `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" fill="${hex}" stroke="#D9D5CD" stroke-width="0.7"/>`;
  });

  return svgDoc(
    'right',
    `
  ${scriptWord(330, 205, 240, { fill: EMB_FILL, rot: -9, stretch: 1.3, filter: 'emb' })}
  ${text(L, 444, '06 colour palette', { cls: 'serif', size: 47, fill: INK })}
  ${para(580, 112, 232, [
    'a warm paper and a',
    'soft black, with greys',
    'between; no brand',
    'accent: colour arrives',
    'with the collection',
  ], { size: 17, lh: 21 })}
  ${table}
  ${sw}
  ${footer('right')}
  `
  );
}

function typographyLeft() {
  return svgDoc(
    'left',
    `
  ${title('left', '07 typography')}
  ${para(600, 96, 212, [
    'one serif does almost',
    'everything. a small',
    'sans looks after',
    'labels and numbers.',
    'the serif is the',
    'heading, mono is the',
    'body and labels',
  ], { size: 16.5, lh: 19.5 })}
  <text x="455" y="652" class="serif-big" font-size="448" fill="${EMB_FILL}" text-anchor="middle" filter="url(#emb)" letter-spacing="-14">Aa</text>
  ${text(100, 712, 'quiet serif regular · line height: 118% · spacing: -2%', { size: 12.8, fill: MUTED })}
  ${text(812, 712, 'readings', { size: 12, fill: MUTED, anchor: 'end' })}
  ${para(100, 774, 400, [
    'Aa Bb Cc Dd Ee Ff Gg Hh Ii',
    'Jj Kk Ll Mm Nn Oo Pp Qq Rr',
    'Ss Tt Uu Vv Ww Xx Yy Zz',
    '0123456789',
  ], { size: 20, lh: 26, fill: BODY, justify: false })}
  ${footer('left')}
  `
  );
}

function typographyRight() {
  const { L } = margins('right');
  return svgDoc(
    'right',
    `
  ${title('right', '07 typography')}
  ${para(580, 110, 232, [
    'the same serif at four',
    'sizes: display, title,',
    'body and caption. no',
    'second family, ever.',
  ], { size: 17, lh: 21 })}
  <text x="450" y="680" class="serif-big" font-size="448" fill="${EMB_FILL}" text-anchor="middle" filter="url(#emb)" letter-spacing="-14">Aa</text>
  ${text(L, 742, 'quiet serif regular · line height: 118% · spacing: -2%', { size: 12.8, fill: MUTED })}
  ${para(L, 800, 400, [
    'Aa Bb Cc Dd Ee Ff Gg Hh Ii',
    'Jj Kk Ll Mm Nn Oo Pp Qq Rr',
    'Ss Tt Uu Vv Ww Xx Yy Zz',
    '0123456789',
  ], { size: 20, lh: 26, fill: BODY, justify: false })}
  ${text(812, 742, 'readings', { size: 12, fill: MUTED, anchor: 'end' })}
  ${footer('right')}
  `
  );
}

function backCover() {
  return svgDoc(
    'left',
    `
  <g opacity="0.5">${wavePattern(NIGHT_PAT, 'embD', 250)}</g>
  ${monogram(450, 498, 96, '#F2EFE9', 3.4)}
  ${scriptWord(450, 640, 46, { fill: '#EDEAE3', rot: 0, stretch: 1.18 })}
  `,
    NIGHT
  );
}

export const PAGE_DEFS = {
  cover: { svg: cover, side: 'right' },
  endpaper: { svg: endpaper, side: 'left' },
  contents: { svg: contents, side: 'right' },
  idea: { svg: idea, side: 'left' },
  monogram: { svg: monogramPage, side: 'right' },
  usageLeft: { svg: usageLeft, side: 'left' },
  usageRight: { svg: usageRight, side: 'right' },
  signatureLeft: { svg: signatureLeft, side: 'left' },
  signatureRight: { svg: signatureRight, side: 'right' },
  numerals: { svg: numerals, side: 'left' },
  colour: { svg: colour, side: 'right' },
  typoLeft: { svg: typographyLeft, side: 'left' },
  typoRight: { svg: typographyRight, side: 'right' },
  backCover: { svg: backCover, side: 'left' },
};

export const LEAF_DEFS = [
  ['cover', 'endpaper'],
  ['contents', 'idea'],
  ['monogram', 'usageLeft'],
  ['usageRight', 'signatureLeft'],
  ['signatureRight', 'numerals'],
  ['colour', 'typoLeft'],
  ['typoRight', 'backCover'],
];

export function pageSVG(name) {
  return PAGE_DEFS[name].svg();
}
