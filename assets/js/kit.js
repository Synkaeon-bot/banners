// Synkaeon design kit: every picture is one SVG, drawn from {layout, theme, mode, logo, w, h, data}.
const N = (n) => +n.toFixed(2),
  esc = (s) =>
    String(s ?? '')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
      .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let uid = 0;
const roles = (name, mode) => {
  const { p, t } = THEMES[name];
  return mode === 'light'
    ? {
        light: 1,
        bg: p[95],
        bg2: p[90],
        bg3: p[87],
        ink: p[10],
        sub: p[30],
        c1: p[80],
        c2: p[70],
        c3: p[60],
        c4: p[50],
        c5: p[40],
        acc: t[80],
        acc2: t[90],
        accInk: t[20],
        accDeep: t[30],
        on1: p[20],
        on5: '#fff',
        num: p[20],
        p,
        t,
      }
    : {
        bg: p[6],
        bg2: p[12],
        bg3: p[20],
        ink: '#fff',
        sub: p[90],
        c1: p[80],
        c2: p[70],
        c3: p[60],
        c4: p[40],
        c5: p[30],
        acc: t[80],
        acc2: t[90],
        accInk: t[20],
        accDeep: t[30],
        on1: p[20],
        on5: p[90],
        num: '#fff',
        p,
        t,
      };
};
// shapes, 100 x 100
const polar = (f) => {
  let s = '';
  for (let i = 0; i < 120; i++) {
    const a = (2 * Math.PI * i) / 120,
      r = f(a);
    s += (i ? 'L' : 'M') + N(50 + r * Math.sin(a)) + ' ' + N(50 - r * Math.cos(a));
  }
  return s + 'Z';
};
const SHAPE = {
  circle: polar(() => 49),
  cookie12: polar(() => 49),
  cookie9: 'M23 3H77L97 23V77L77 97H23L3 77V23Z',
  cookie7: 'M50 0L95 28V72L50 100L5 72V28Z',
  cookie6: 'M25 6H75L99 50L75 94H25L1 50Z',
  cookie4: 'M26 6H97L74 94H3Z',
  clover8: 'M50 0L100 50L50 100L0 50Z',
  clover4: 'M0 50L46 4H98L52 50L98 96H46Z',
  sunny: polar(() => 48),
  burst: 'M50 0L58 42L100 50L58 58L50 100L42 58L0 50L42 42Z',
  soft: polar((t) => 44 * (Math.abs(Math.sin(t)) ** 4 + Math.abs(Math.cos(t)) ** 4) ** -0.25),
  gem: 'M50 4Q56 4 60 8L90 32Q95 37 93 44L82 84Q80 92 72 92H28Q20 92 18 84L7 44Q5 37 10 32L40 8Q44 4 50 4Z',
};
SHAPE.spark = 'M50 0Q53 46 100 50Q53 54 50 100Q47 54 0 50Q47 46 50 0Z';
const shape = (n, cx, cy, s, c, r = 0, o = 1) =>
  `<path d="${SHAPE[n]}" fill="${c}" transform="translate(${N(cx - s / 2)} ${N(cy - s / 2)}) scale(${N(s) / 100}) rotate(${N(r)} 50 50)"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const circ = (x, y, r, c, x2 = '') =>
    `<circle cx="${N(x)}" cy="${N(y)}" r="${N(r)}" fill="${c}" ${x2}/>`,
  ring = (x, y, r, c, w, x2 = '') =>
    `<circle cx="${N(x)}" cy="${N(y)}" r="${N(r)}" fill="none" stroke="${c}" stroke-width="${N(w)}" ${x2}/>`;
const box = (x, y, w, h, r, c, x2 = '') =>
  `<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" rx="${N(Math.min(r, w / 2, h / 2))}" fill="${c}" ${x2}/>`;
const clip = (d, b) => {
  const i = 'k' + ++uid;
  return `<clipPath id="${i}">${d}</clipPath><g clip-path="url(#${i})">${b}</g>`;
};

// text
// FACE is a key of FONTS. Google Sans Flex has a width axis, the others only get a weight.
// Optical sizing stays off: text is measured once at 100 px, so its width must not change with the size.
const DEFAULT_FACE = 'google-sans-flex';
let FACE = DEFAULT_FACE;
const vs = (wg, wd) => {
  if (FACE === DEFAULT_FACE)
    return `font-family:G,Arial,sans-serif;font-variation-settings:'wght' ${wg},'wdth' ${wd}`;
  const extra = FONTS[FACE].settings;
  return `font-family:'F-${FACE}',G,Arial,sans-serif;font-weight:${wg};font-synthesis:none;font-optical-sizing:none${extra ? ';font-variation-settings:' + extra : ''}`;
};
let probe;
const measures = new Map();
const width = (s, size, wg = 600, wd = 100, ls = 0) => {
  if (!s) return 0;
  const key = FACE + '|' + wg + '|' + wd + '|' + ls + '|' + s;
  if (probe?.isConnected && measures.has(key)) return measures.get(key) * size;
  if (!probe || !probe.isConnected) {
    measures.clear();
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    g.style.cssText = 'position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:visible';
    probe = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    g.append(probe);
    g.setAttribute('aria-hidden', 'true');
    document.body.append(g);
  }
  probe.setAttribute(
    'style',
    vs(wg, wd) + `;font-size:100px;letter-spacing:${ls * 100}px;white-space:pre`,
  );
  probe.textContent = s;
  const unit = probe.getComputedTextLength() / 100;
  if (measures.size >= 3500) measures.clear();
  measures.set(key, unit);
  return unit * size;
};
const T = (x, y, size, s, c, { wg = 600, wd = 100, ls = 0, a = 'start', x2 = '' } = {}) =>
  `<text x="${N(x)}" y="${N(y)}" fill="${c}" text-anchor="${a}" style="${vs(wg, wd)};font-size:${N(size)}px;letter-spacing:${N(ls * size)}px;white-space:pre" ${x2}>${esc(s)}</text>`;

// logo; "theme" colours only its violet half, like the Monet banner in the ROM
const grad = (i, y0, y1, st) =>
  `<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const logo = (k, x, y, w, R, kind = 'theme') => {
  const L = LOGO[k],
    i = 'l' + ++uid,
    v =
      kind === 'original'
        ? ['#e3dfff', '#a79eff', '#5348cd', '#b9b2ff', '#8276f7', '#9b92ff', '#5a50d5']
        : [R.p[95], R.p[80], R.p[40], R.p[87], R.p[70], R.p[70], R.p[50]];
  return `<g data-edit="logo" transform="translate(${N(x)} ${N(y)}) scale(${w / L.w})"><defs>${grad(i + 'r', 0, L.h, [
    [0, '#f6f6fb'],
    [0.5, v[5]],
    [1, v[6]],
  ])}${grad(i + 'c', ...L.gc, [
    [0, '#fff'],
    [0.25, '#e9eaef'],
    [0.44, '#d3d6e0'],
    [0.5, '#7d7f90'],
    [0.56, '#eef0f8'],
    [1, '#b7bac9'],
  ])}${grad(i + 'v', ...L.gv, [
    [0, v[0]],
    [0.44, v[1]],
    [0.5, v[2]],
    [0.56, v[3]],
    [1, v[4]],
  ])}</defs><path d="${L.outer}" fill="url(#${i}r)"/><path d="${L.plate}" fill="#0b0a0f"/><path d="${L.chrome}" fill="url(#${i}c)" fill-rule="evenodd"/><path d="${L.violet}" fill="url(#${i}v)" fill-rule="evenodd"/></g>`;
};
const lh = (k, w) => (w * LOGO[k].h) / LOGO[k].w;
// version number in the shape of the logo's letters
const digits = (v, x, y, h, a, b) => {
  let q = 0,
    A = '',
    B = '',
    dot = 0;
  for (const c of String(v)) {
    const d = DIGIT[c];
    if (!d) continue;
    if (c === '.') dot = 1;
    const s = d[1]
      .map((p) => 'M' + p.map(([X, Y]) => N(q + X - 0.268 * (Y - 50)) + ' ' + Y).join('L') + 'Z')
      .join('');
    q += d[0] + 13;
    dot ? (B += s) : (A += s);
  }
  return {
    w: ((q + 14) * h) / 100,
    svg: `<g transform="translate(${N(x + (14 * h) / 100)} ${N(y)}) scale(${h / 100})" fill-rule="evenodd"><path d="${A}" fill="${a}"/><path d="${B}" fill="${b}"/></g>`,
  };
};
const glyph = (n, cx, cy, size, a, b) => {
  const g = Object.hasOwn(GLYPH, n) ? GLYPH[n] : GLYPH.star,
    P = g.flat(2),
    X = P.map((p) => p[0]),
    Y = P.map((p) => p[1]),
    x0 = Math.min(...X),
    x1 = Math.max(...X),
    y0 = Math.min(...Y),
    y1 = Math.max(...Y),
    s = size / Math.max(x1 - x0, y1 - y0),
    f = (ps) =>
      ps
        .map(
          (p) =>
            'M' +
            p
              .map(([x, y]) => N((x - (x0 + x1) / 2) * s + cx) + ' ' + N((y - (y0 + y1) / 2) * s + cy))
              .join('L') +
            'Z',
        )
        .join('');
  return [
    [g[0], a],
    [g[1], b],
  ]
    .map(
      ([p, c]) =>
        `<path d="${f(p)}" fill="${c}" stroke="${c}" stroke-width="${N(2.2 * s)}" stroke-linejoin="round" fill-rule="evenodd"/>`,
    )
    .join('');
};

// ---- pictures: (S, cx, cy, r)  r is about half the size of the free area
const seedr = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
// Small normalized drawings keep stroke weights and detail consistent across all formats.
const plateAt = (x, y, r, body, angle = 0) =>
  `<g transform="translate(${N(x)} ${N(y)}) scale(${r / 100}) rotate(${angle})">${body}</g>`;
const plane = (path, fill) => `<path d="${path}" fill="${fill}"/>`;
const traceLine = (path, ink, weight = 1, extra = '') =>
  `<path d="${path}" fill="none" stroke="${ink}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ART = {
  orbit(S, x, y, r) {
    const { R } = S,
      k = r / 360,
      b = (c) =>
        `transform="rotate(-20 ${N(x)} ${N(y)})" fill="none" stroke="${c}" stroke-width="${N(22 * k)}" stroke-linecap="round"`,
      a = `M${N(x - 540 * k)} ${N(y)}A${N(540 * k)} ${N(130 * k)} 0 0 `,
      e = ` ${N(x + 540 * k)} ${N(y)}`;
    return (
      `<path d="${a}1${e}" ${b(R.c3)}/>` +
      circ(x, y, 306 * k, R.c2) +
      clip(
        `<circle cx="${N(x)}" cy="${N(y)}" r="${N(306 * k)}"/>`,
        circ(x - 160 * k, y - 120 * k, 430 * k, R.c1) +
          circ(x - 240 * k, y - 180 * k, 330 * k, R.light ? R.bg3 : R.p[87]),
      ) +
      `<path d="${a}0${e}" ${b(R.light ? R.c5 : R.p[95])}/>` +
      shape('sunny', x + 285 * k, y - 300 * k, 150 * k, R.acc, 10) +
      shape('cookie7', x - 505 * k, y + 212 * k, 64 * k, R.light ? R.c4 : R.p[95]) +
      circ(x - 330 * k, y - 330 * k, 13 * k, R.acc) +
      shape('clover4', x - 250 * k, y - 390 * k, 44 * k, R.c3) +
      shape('burst', x + 330 * k, y + 345 * k, 48 * k, R.c1)
    );
  },
  galaxy(S, x, y, r) {
    const { R } = S, rand = seedr(701);
    let body = '';
    // A projected spiral with six irregular dust lanes and a luminous core.
    for (let arm = 0; arm < 6; arm++) {
      let path = '';
      for (let j = 0; j < 86; j++) {
        const t = j / 85, d = 7 + 89 * t, a = arm * Math.PI / 3 + 3.9 * Math.sqrt(t);
        const px = N(d * Math.cos(a)), py = N(d * Math.sin(a) * 0.69);
        path += (j ? 'L' : 'M') + px + ' ' + py;
        if (j % 2) body += circ(px + (rand() - 0.5) * 14, py + (rand() - 0.5) * 11,
          0.28 + rand() * 0.97, j % 7 ? R.c2 : R.acc);
      }
      body += traceLine(path, arm % 2 ? R.c2 : R.ink, arm % 2 ? 0.63 : 1.25);
    }
    body += circ(0, 0, 10, R.acc) + circ(0, 0, 5.6, R.p[98]);
    return plateAt(x, y, r, body, -32);
  },
  halo(S, x, y, r) {
    const { R } = S;
    let body = circ(0, 0, 93, R.p[6]);
    for (let i = 0; i < 16; i++) {
      const radius = 54 + i * 2.35;
      const length = 2 * Math.PI * radius;
      body += ring(0, 0, radius, i < 5 ? R.p[95] : i < 10 ? R.c1 : R.c3, 1.18,
        `stroke-dasharray="${N(length * (0.97 - i * 0.023))} ${N(length)}" transform="rotate(${-44 + i * 10})"`);
    }
    body += ring(0, 0, 96, R.c2, 0.45) + circ(68, -68, 3.2, R.acc);
    return plateAt(x, y, r, body) + markInstead(S, x, y, r * 0.78, r * 0.48);
  },
  system(S, x, y, r) {
    const { R } = S;
    const orbitColor = R.light ? R.p[40] : R.p[80];
    let body = '';
    for (const [dist, angle, radius, color] of [
      [27, 0.4, 2.3, R.c2], [39, 4.1, 4.6, R.acc], [53, 2.75, 5.2, R.c3],
      [69, 5.5, 8.5, R.c1], [88, 1.8, 10.7, R.acc2], [102, 3.57, 4.2, R.c2],
    ]) {
      const a = dist * Math.cos(angle), b = dist * 0.69 * Math.sin(angle);
      body += `<ellipse rx="${dist}" ry="${dist * 0.69}" fill="none" stroke="${orbitColor}" opacity=".64" stroke-width=".64"/>`;
      body += circ(a, b, radius, color) + plane(`M${a} ${b-radius}a${radius} ${radius} 0 0 1 0 ${2*radius}Q${a+radius*0.8} ${b} ${a} ${b-radius}`, R.p[30]);
      if (dist === 88) body += traceLine('M-30 58Q-18 69 0 58', R.c2, 1.45);
    }
    body += ring(0, 0, 16, R.acc, 0.7) + circ(0, 0, 13, R.acc) + circ(-2, -2, 9.8, R.acc2);
    return plateAt(x, y, r, body, -35);
  },
  warp(S, x, y, r) {
    const { R } = S,
      q = seedr(77);
    let s = '';
    for (let i = 0; i < 120; i++) {
      const a = i * 2.39996 + q() * 0.12,
        e = r * (0.52 + 1.25 * q() ** 0.8),
        l = r * (0.06 + 0.26 * q()) * (e / r),
        w = r * (0.01 + 0.024 * q()) * (0.5 + e / r),
        c = [R.c1, R.c2, R.c3, R.c4, R.acc, R.light ? R.c5 : R.p[90]][i % 6];
      const X = x + e * Math.cos(a),
        Y = y + e * Math.sin(a);
      if (!S.keep || !S.keep(X + (l * Math.cos(a)) / 2, Y + (l * Math.sin(a)) / 2, l / 2))
        s += `<line x1="${N(X)}" y1="${N(Y)}" x2="${N(X + l * Math.cos(a))}" y2="${N(Y + l * Math.sin(a))}" stroke="${c}" stroke-width="${N(w)}" stroke-linecap="round"/>`;
    }
    return (
      s +
      shape('burst', x, y, r * 1.0, R.c5, 4) +
      shape('cookie12', x, y, r * 0.74, '#0b0a0f') +
      logo('mark', x - r * 0.28, y - r * 0.161, r * 0.56, R, S.logo)
    );
  },
  horizon(S, x, y, r) {
    const { R, w, h } = S,
      b = S.plain ? h * 0.62 : S.wide ? h * 0.88 : y + r * 0.79;
    let s =
      shape('sunny', x, b - r * 0.42, r * 1.5, R.acc, 5) +
      shape('cookie12', x, b - r * 0.42, r * 1.0, R.acc2, 8);
    const hill = (y0, a, p, c) => {
      let d = `M0 ${h}`;
      for (let i = 0; i <= 24; i++) {
        const X = (w * i) / 24;
        d += `L${N(X)} ${N(y0 + a * Math.sin(p + (i / 24) * 4.6) + a * 0.35 * Math.sin(p * 2 + (i / 24) * 9))}`;
      }
      return `<path d="${d}L${w} ${h}Z" fill="${c}"/>`;
    };
    return (
      s +
      circ(x - r * 0.95, b - r * 1.0, r * 0.05, R.c1) +
      shape('clover4', x + r * 0.86, b - r * 1.02, r * 0.12, R.c3) +
      hill(b, r * 0.1, 1.2, R.c2) +
      hill(b + (h - b) * 0.28, r * 0.09, 3.3, R.c4) +
      hill(b + (h - b) * 0.58, r * 0.08, 5.6, R.light ? R.on1 : R.p[20])
    );
  },
  stars(S, x, y, r) {
    const { R } = S,
      L = LOGO.mark,
      k = (r * 1.75) / L.w,
      P = L.corners.map(([a, b]) => [x + (a - L.w / 2) * k, y + (b - L.h / 2) * k]);
    const q = seedr(5);
    let s = '';
    for (let i = 0; i < 46; i++)
      s += circ(
        x + r * 2.1 * (q() - 0.5) * 1.1,
        y + r * 2.1 * (q() - 0.5),
        r * (0.006 + 0.012 * q()),
        R.light ? R.c1 : R.p[40],
      );
    s += `<path d="M${P.map((p) => p.map(N).join(' ')).join('L')}Z" fill="${R.bg2}" stroke="${R.light ? R.c2 : R.c4}" stroke-width="${N(r * 0.016)}" stroke-linejoin="round"/>`;
    L.parts.forEach((p, j) => {
      const Q = p.map(([a, b]) => [x + (a - L.w / 2) * k, y + (b - L.h / 2) * k]);
      s += `<path d="M${Q.map((p) => p.map(N).join(' ')).join('L')}Z" fill="${j ? (S.logo === 'original' ? '#a79eff' : R.c3) : '#e9eaef'}"/>`;
    });
    P.forEach(
      (p, i) =>
        (s += shape(
          ['sunny', 'circle', 'burst', 'cookie7'][i % 4],
          p[0],
          p[1],
          r * (i % 3 ? 0.055 : 0.115),
          i % 4 === 0 ? R.acc : R.light ? R.c4 : R.c1,
          i * 20,
        )),
    );
    return s;
  },
  eclipse(S, x, y, r) {
    const { R } = S;
    return (
      shape('sunny', x, y, r * 1.98, R.c5, 8) +
      shape('sunny', x, y, r * 1.66, R.c3, -4) +
      circ(x, y, r * 0.66, R.acc2) +
      circ(x + r * 0.1, y + r * 0.05, r * 0.6, R.light ? R.on1 : R.p[6]) +
      shape('circle', x - r * 0.94, y + r * 0.62, r * 0.16, R.acc) +
      shape('cookie6', x + r * 0.95, y - r * 0.72, r * 0.13, R.c1)
    );
  },
};
const rad = Math.PI / 180,
  pline = (P, c) => `<path d="M${P.map((p) => p.map(N).join(' ')).join('L')}Z" fill="${c}"/>`;
const phone = (S, cx, cy, H, maxW = 1e9) => {
  const { R } = S,
    p = S.d.photo;
  if (p?.src && (!p.codename || p.codename === S.d.codename) && p.w > 0 && p.h > 0) {
    const k = Math.min(H / p.h, maxW / p.w),
      w = p.w * k,
      h = p.h * k;
    return `<g data-edit="phone"><image data-handset="1" href="${esc(p.src)}" x="${N(cx - w / 2)}" y="${N(cy - h / 2)}" width="${N(w)}" height="${N(h)}"/></g>`;
  }
  return markInstead(S, cx, cy, Math.min(maxW, H * 0.86), H * 0.64);
};
Object.assign(ART, {
  moons(S, x, y, r) {
    const { R } = S;
    let s = ring(x, y + r * 0.55, r * 1.12, R.light ? R.bg3 : R.p[20], r * 0.02);
    [-68, -34, 0, 34, 68].forEach((a, i) => {
      const X = x + r * 1.12 * Math.sin(a * rad),
        Y = y + r * 0.55 - r * 1.12 * Math.cos(a * rad),
        q = i === 2 ? r * 0.36 : r * 0.19;
      s +=
        circ(X, Y, q, i === 2 ? R.acc2 : R.c1) +
        (i === 2
          ? circ(X - q * 0.3, Y - q * 0.25, q * 0.16, R.acc) +
            circ(X + q * 0.28, Y + q * 0.2, q * 0.24, R.acc) +
            circ(X - q * 0.1, Y + q * 0.55, q * 0.1, R.acc)
          : clip(
              `<circle cx="${N(X)}" cy="${N(Y)}" r="${N(q * 1.02)}"/>`,
              circ(
                X + (i < 2 ? -1 : 1) * q * [0.55, 1.05, 0, 1.05, 0.55][i],
                Y,
                q * 1.02,
                R.light ? R.on1 : R.p[20],
              ),
            ));
    });
    return (
      s +
      shape('cookie12', x, y + r * 0.52, r * 0.86, '#0b0a0f') +
      logo('mark', x - r * 0.32, y + r * 0.52 - r * 0.184, r * 0.64, R, S.logo)
    );
  },
  comet(S, x, y, r) {
    const { R } = S,
      q = seedr(12);
    let s = '';
    for (let i = 0; i < 15; i++) {
      const d = (i - 7) * r * 0.082,
        l = r * (1.9 - Math.abs(i - 7) * 0.17) * (0.72 + 0.4 * q()),
        c = [R.c1, R.c2, R.c3, R.c4, R.acc][i % 5],
        X = x - r * 0.42 + d * 0.7,
        Y = y + r * 0.42 + d * 0.7;
      s += `<line x1="${N(X)}" y1="${N(Y)}" x2="${N(X + l * 0.72)}" y2="${N(Y - l * 0.72)}" stroke="${c}" stroke-width="${N(r * 0.062)}" stroke-linecap="round"/>`;
    }
    return (
      s +
      shape('cookie12', x - r * 0.5, y + r * 0.5, r * 0.96, R.light ? R.on1 : R.p[95], 5) +
      shape('cookie9', x - r * 0.5, y + r * 0.5, r * 0.66, R.acc, 15) +
      shape('burst', x - r * 0.95, y - r * 0.55, r * 0.13, R.c1) +
      shape('clover4', x + r * 0.75, y + r * 0.62, r * 0.15, R.c3) +
      circ(x + r * 0.35, y + r * 0.9, r * 0.04, R.acc)
    );
  },
  hole(S, x, y, r) {
    const { R } = S,
      c = R.light
        ? [R.p[90], R.p[80], R.p[70], R.p[60], R.p[50], R.p[30]]
        : [R.p[17], R.p[30], R.p[40], R.p[60], R.p[80], R.p[95]];
    let s = '';
    c.forEach((k, i) => (s += shape('cookie9', x, y, r * (2.1 - i * 0.24), k, i * 9)));
    return (
      s +
      shape('cookie9', x, y, r * 0.78, '#0b0a0f', 54) +
      logo('mark', x - r * 0.27, y - r * 0.155, r * 0.54, R, S.logo) +
      shape('sunny', x + r * 0.98, y - r * 0.78, r * 0.24, R.acc)
    );
  },
  grid(S, x, y, r) {
    const { R } = S;
    // Modular print studies. Each quadrant explores a different geometric construction.
    let body = box(-92, -92, 184, 184, 12, R.p[10]);
    for (let i = 0; i < 7; i++) {
      body += ring(-45, -45, 5 + i * 4.85, R.c1, 2.4);
      body += traceLine(`M${10 + i * 8} -12l22 -66`, R.acc, 3.5);
      body += box(-78 + i * 9, 12, 5.1, 66 - i * 6.5, 0, R.c3);
      body += plane(`M12 78V${12+i*9}L${78-i*9} 78Z`, i % 2 ? R.p[10] : R.p[95]);
    }
    body += traceLine('M-82 0H82M0 -82V82', R.p[40], 0.64);
    return plateAt(x, y, r, body);
  },
  retro(S, x, y, r) {
    const { R } = S;
    const [sky, dusk] = gradient([[0, R.acc2], [0.44, R.acc], [1, R.c3]], false, true);
    // The horizon and its reflection share the same circular aperture.
    let art = circ(0, 0, 100, dusk) + circ(0, -21, 41, R.p[98]);
    for (let i = 0; i < 6; i++) {
      const top = -20 + i * 7;
      art += box(-43, top, 86, 1 + i * 0.64, 0, dusk);
    }
    art += '<path d="M-102 3 Q-67 -44 -29 0 T42 1 Q72 -38 103 -12 V101 H-102Z" fill="' + R.p[40] + '"/>' +
      '<path d="M-101 -11 Q-74 -4 -54 12 T8 19 Q69 -11 102 3 V101 H-101Z" fill="' + R.p[20] + '"/>' +
      box(-100, 24, 200, 78, 0, R.p[10]);
    for (let i = 0; i < 8; i++) {
      const half = 34 - i * 3.8, top = 26 + i * 6 + i * i * 0.48;
      art += box(-100, top, 200, 1.5 + i * 0.38, 0, R.p[40]) +
        box(-half + 4 * Math.sin(i * 3.8), top, 2 * half, 2 + i * 0.36, 3, i < 4 ? R.acc : R.c2);
    }
    return sky + '<g transform="translate(' + N(x) + ' ' + N(y) + ') scale(' + r / 105 + ')">' +
      ring(0, 0, 103, R.acc, 1.4) + clip(circ(0, 0, 99, '#000'), art) +
      shape('spark', 77, -75, 30, R.ink, 9) + shape('spark', 56, -94, 10, R.ink) + '</g>';
  },
  pulse(S, x, y, r) {
    const { R } = S;
    let body = '';
    for (let i = -24; i <= 24; i++) {
      const a = Math.abs(i);
      const amplitude = 4 + 70 * Math.exp(-((a - 4) ** 2) / 9) + 25 * Math.exp(-((a - 13) ** 2) / 13);
      const mid = 10 * Math.sin(i * 0.48);
      const color = a < 3 ? R.acc : a < 7 ? R.ink : a < 13 ? R.c2 : R.c3;
      body += box(i * 4 - 1.19, mid - amplitude, 2.38, 2 * amplitude, 1.19, color);
    }
    for (const side of [-1, 1])
      for (let i = -12; i <= 12; i++)
        body += box(i * 8 - 0.39, side * 91, 0.78, i % 4 ? 1.6 : 4.3, 0, R.c2);
    return plateAt(x, y, r, body);
  },
  aurora(S, x, y, r) {
    const { R } = S,
      q = seedr(31);
    let s = '';
    const n = 13,
      w = (r * 2.1) / n;
    for (let i = 0; i < n; i++) {
      const X = x - r * 1.05 + i * w,
        m = Math.sin((i / n) * 5.2 + 0.6),
        h = r * (0.92 + 0.28 * m),
        Y = y - r * 0.72 + r * 0.24 * Math.sin((i / n) * 7.1) + r * 0.05 * q();
      s +=
        box(
          X + w * 0.12,
          Y,
          w * 0.76,
          h,
          w,
          [R.c4, R.c3, R.c2, R.c1, R.acc2, R.acc, R.acc, R.acc2, R.c1, R.c2, R.c3, R.c4, R.c5][i],
        ) +
        box(
          X + w * 0.12,
          Y + h * 0.62,
          w * 0.76,
          h * 0.55,
          w,
          [R.c5, R.c4, R.c3, R.c2, R.c1, R.c1, R.c2, R.c3, R.c3, R.c4, R.c4, R.c5, R.c5][i],
        );
    }
    return (
      s +
      shape('burst', x + r * 0.9, y - r * 0.98, r * 0.13, R.c1) +
      circ(x - r * 0.98, y - r * 0.92, r * 0.045, R.acc)
    );
  },
  planets(S, x, y, r) {
    const { R } = S;
    // The far and near halves of the rings pass behind and in front of the sphere.
    const band = (near) => [82, 87, 96, 101].map((size, i) =>
      traceLine(`M-${size} 0A${size} ${size*0.19} 0 0 ${near ? 0 : 1} ${size} 0`,
        i === 1 ? R.acc : R.c1, [1.7, 5.8, 2.2, 0.76][i])).join('');
    let globe = circ(0, 0, 63, R.p[70]);
    for (const [height, width, color] of [[-42, 8, R.p[80]],[-30, 2, R.acc],[-15, 18, R.c1],
      [1, 4, R.p[50]],[12, 9, R.c3],[32, 21, R.p[40]],[50, 4, R.p[30]]])
      globe += traceLine(`M-72 ${height}q72 23 144 0`, color, width);
    globe += plane('M-8 -64C53 -40 48 44 -25 63H65V-64Z', R.p[20]);
    const body = band(false) + clip(circ(0, 0, 63, '#000'), globe) + band(true) +
      circ(-41, -84, 12, R.acc) + circ(67, 63, 4, R.c1);
    return plateAt(x, y, r * 1.065, body, -31);
  },
  rocket(S, x, y, r) {
    const { R } = S;
    // Plan view of a delta-wing orbital vehicle over a cropped planetary limb.
    let art = circ(0, 0, 96, R.p[10]) +
      clip(circ(0, 0, 96, '#000'), circ(0, 218, 186, R.c4) + ring(0, 218, 194, R.c1, 1.4) +
        ring(0, 218, 190, R.c3, 4));
    for (const [a, b, size] of [[-56,-43,1],[39,-68,1.2],[58,-35,0.8],[-42,-67,0.78],[73,4,1.2]])
      art += circ(a, b, size, R.p[95]);
    for (const side of [-1, 1]) {
      art += `<g transform="scale(${side} 1)">` +
        plane('M6 41L11 41L7 95Z', R.acc) +
        plane('M9 -21Q15 5 44 28L46 40L12 34Z', R.c1) +
        plane('M11 -9L45 32L46 40L12 34Z', R.c3) +
        plane('M1 30H13L16 42H2Z', R.p[30]) +
        plane('M0 -81Q11 -65 12 -21L14 33H0Z', side < 0 ? R.p[98] : R.p[80]) +
        traceLine('M5 -12V19L11 26M16 23L36 32', R.p[30], 0.9) + '</g>';
    }
    art += plane('M-7 -36L0 -46L7 -36L6 -31L0 -35L-6 -31Z', R.p[10]) +
      plane('M0 6L4 36L0 45L-4 36Z', R.p[40]) + ring(0, 0, 96, R.c3, 0.58);
    return plateAt(x, y, r, art, 37);
  },
  blocks(S, x, y, r) {
    const { R } = S;
    let body = '';
    // Orthographic block study, back-to-front in increasing depth.
    const elevations = [[3, 2, 1], [2, 1, 2], [1, 2, 3]];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const X = (i - j) * 32, Y = (i + j) * 17 - 15, z = elevations[i][j] * 20;
        const high = i === 1 && j === 1;
        body += `<g transform="translate(${X} ${Y-z})">` +
          plane(`M-30 0L0 16v${z}l-30 -16Z`, high ? R.accDeep : R.p[40]) +
          plane(`M30 0L0 16v${z}l30 -16Z`, high ? R.accInk : R.p[20]) +
          plane('M-30 0L0 -16L30 0L0 16Z', high ? R.acc : i === j ? R.p[95] : R.c1) + '</g>';
      }
    return plateAt(x, y, r, body);
  },
});

const GROUPS = {
  Space: [
    'Orbit',
    'Shape galaxy',
    'Solar system',
    'Horizon',
    'Constellation',
    'Eclipse',
    'Moon phases',
    'Comet',
    'Black hole',
    'Planets',
    'Rocket',
    'Retro sun',
  ],
  Highlights: [
    'List',
    'Highlight cards',
    'Highlight pills',
    'Phone and highlights',
    'Terminal',
    'Tiles',
  ],
  Phone: ['Phone', 'Phone orbit', 'Phone and highlights', 'All devices'],
  Boot: ['Halo', 'Warp', 'Pulse', 'Aurora', 'Dots', 'Glitch', 'Terminal'],
  Bold: ['Big number', 'Poster', 'Type wall', 'Split', 'Buttons', 'Blocks', 'Shape grid', 'Ticket'],
};
// own colour: CIE LCh tones, pulled into sRGB
const lch = (L, C, h) => {
  for (let c = C; ; c -= 2) {
    const a = c * Math.cos(h * rad),
      b = c * Math.sin(h * rad),
      y = (L + 16) / 116,
      f = (t) => (t > 6 / 29 ? t ** 3 : 3 * (6 / 29) ** 2 * (t - 4 / 29)),
      X = 0.95047 * f(y + a / 500),
      Y = f(y),
      Z = 1.08883 * f(y - b / 200),
      q = [
        3.2406 * X - 1.5372 * Y - 0.4986 * Z,
        -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
        0.0557 * X - 0.204 * Y + 1.057 * Z,
      ];
    if (c <= 0 || q.every((v) => v >= -0.002 && v <= 1.002))
      return (
        '#' +
        q
          .map((v) => {
            v = Math.min(1, Math.max(0, v));
            return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))
              .toString(16)
              .padStart(2, '0');
          })
          .join('')
      );
  }
};
const ownTheme = (hex) => {
  const v = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)),
    X = (0.4124 * v[0] + 0.3576 * v[1] + 0.1805 * v[2]) / 0.95047,
    Y = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2],
    Z = (0.0193 * v[0] + 0.1192 * v[1] + 0.9505 * v[2]) / 1.08883,
    f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116),
    a = 500 * (f(X) - f(Y)),
    b = 200 * (f(Y) - f(Z)),
    h = (Math.atan2(b, a) / rad + 360) % 360,
    C = Math.min(68, Math.max(4, Math.hypot(a, b))),
    mk = (h, c) =>
      Object.fromEntries(
        [4, 6, 10, 12, 17, 20, 30, 40, 50, 60, 70, 80, 87, 90, 95, 98].map((t) => [
          t,
          lch(t, t < 60 ? Math.min(c, (14 + t * 0.75) * Math.max(0.2, c / 60)) : c, h),
        ]),
      );
  // a strong colour stays strong; 66 is above what strongTheme itself asks for
  if (Math.hypot(a, b) > 66)
    return strongTheme(h, Math.min(86, Math.max(54, 116 * f(Y) - 16)), (h + 45) % 360);
  return { p: mk(h, C), t: mk((h + 75) % 360, Math.max(C * 0.8, 6)) };
};

// The tonal palettes above are pastel in their light tones: their "red" is pink. These stay strong. `main` is the lightness
// of the leading tone, `hue` and `second` are LCh angles.
const strongTheme = (hue, main, second) => {
  const L = { 40: main * 0.62, 50: main * 0.75, 60: main * 0.88, 70: main * 0.93, 80: main, 87: Math.min(90, main + 11), 90: Math.max(86, main + 6), 95: 94, 98: 98 };
  const p = Object.fromEntries(
    [4, 6, 10, 12, 17, 20, 30, 40, 50, 60, 70, 80, 87, 90, 95, 98].map((t) => [
      t,
      lch(L[t] ?? t, t < 20 ? 12 + t : 120, hue),
    ]),
  );
  return { p, t: ownTheme(lch(75, 60, second)).p };
};
Object.assign(THEMES, {
  Red: strongTheme(37, 56, 75),
  Ember: strongTheme(55, 67, 85),
  Yellow: strongTheme(90, 85, 45),
  Neon: strongTheme(135, 84, 200),
  Aqua: strongTheme(195, 82, 300),
  Azure: strongTheme(285, 58, 200),
  Magenta: strongTheme(345, 60, 290),
  Purple: strongTheme(312, 56, 350),
});

// Measured type. All text lives in a region with a fixed height. A very long
// title wraps first, then loses its tail instead of shrinking to a hairline.
const measure = (s, o = {}) => width(s, 1, o.wg, o.wd, o.ls);
const clean = (s) =>
  String(s ?? '')
    .trim()
    .replace(/\s+/g, ' ');
function shorten(s, room, o) {
  if (measure(s, o) <= room) return s;
  const chars = Array.from(s);
  let l = 0,
    r = chars.length;
  while (l < r) {
    const k = Math.ceil((l + r) / 2);
    if (measure(chars.slice(0, k).join('') + '…', o) <= room) l = k;
    else r = k - 1;
  }
  return chars.slice(0, l).join('').trimEnd() + '…';
}
function typeset(label, z, max, o = {}, limit = 1, min = 0.74) {
  const s = clean(label);
  if (!s || max <= 0 || z <= 0) return { out: [], z: 0, cut: false };
  const room = max * 0.975;
  if (limit === 1) {
    const size = Math.min(z, Math.max(z * min, room / measure(s, o)));
    const t = shorten(s, room / size + 0.0001, o);
    return { out: [t], z: size, cut: t !== s };
  }
  const words = s.split(' ');
  for (let scale = 1; ; scale = Math.max(min, scale - 0.07)) {
    const size = z * scale,
      ems = room / size;
    const out = [];
    let line = '',
      cut = false;
    for (let i = 0; i < words.length; i++) {
      const word = words[i],
        next = line ? line + ' ' + word : word;
      if (line && measure(next, o) > ems) {
        if (out.length === limit - 1) {
          line = shorten(line + ' ' + words.slice(i).join(' '), ems, o);
          cut = true;
          break;
        }
        out.push(line);
        line = '';
      }
      if (measure(word, o) > ems) {
        line = shorten(word, ems, o);
        cut = true;
        if (scale === min) break;
      } else line = line ? line + ' ' + word : word;
    }
    if (line) out.push(line);
    if (!cut || scale === min) return { out, z: size, cut };
  }
}
const heavy = { wg: 830, wd: 104, ls: -0.026 },
  regular = { wg: 540, ls: -0.006 };
function printType(p, x, cy, c, o, leading = 1.13) {
  return p.out
    .map((s, i) =>
      T(x, cy + p.z * (0.345 + (i - (p.out.length - 1) / 2) * leading), p.z, s, c, {
        ...o,
        x2: p.cut && i === p.out.length - 1 ? 'data-truncated="true"' : '',
      }),
    )
    .join('');
}
function label(x, cy, w, z, s, c, o = heavy, lines = 1, min = 0.74) {
  return `<g data-edit="text" data-text="${esc(clean(s))}">${printType(typeset(s, z, w, o, lines, min), x, cy, c, o)}</g>`;
}
const center = (x, cy, w, z, s, c, o = heavy, lines = 1, min = 0.74) =>
  label(x, cy, w, z, s, c, { ...o, a: 'middle' }, lines, min);
function badge(x, cy, max, h, s, bg, ink, { a = 'start', symbol = false } = {}) {
  if (!s) return '';
  const z = h * 0.485,
    pad = h * 0.42,
    inset = symbol ? h * 0.75 : 0,
    o = { wg: 680, ls: -0.01 };
  const w = Math.min(max, measure(s, o) * z + pad * 2 + inset);
  const left = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x;
  return (
    `<g data-edit="text" data-text="${esc(clean(s))}">` +
    box(left, cy - h / 2, w, h, h / 2, bg) +
    (symbol ? android(left + pad + h * 0.26, cy, h * 0.56, ink) : '') +
    center(left + w / 2 + inset / 2, cy, w - 2 * pad - inset, z, s, ink, o, 1, 0.8) +
    '</g>'
  );
}
function android(x, y, size, c) {
  return `<g transform="translate(${N(x)} ${N(y)}) scale(${size / 24})" fill="${c}">
 <path fill-rule="evenodd" d="M-12 7a12 12 0 0 1 24 0ZM-7 2a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0-2.5 0ZM4.5 2a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0-2.5 0Z"/>
 <path d="M-5-3 -8-8M5-3 8-8" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/></g>`;
}
const firstDevice = (d) => clean(d.device || d.codename).split(/\s+\/\s+/)[0];
function version(
  S,
  x,
  cy,
  w,
  h,
  {
    angular = false,
    a = 'start',
    ink = S.R.ink,
    accent = S.R.light ? S.R.c5 : S.R.c1,
    tag = false,
  } = {},
) {
  const v = clean(S.d.version);
  if (!v) return '';
  return `<g data-edit="version" data-text="${esc(v)}">${versionArt(S, x, cy, w, h, v, angular, a, ink, accent, tag)}</g>`;
}
function versionArt(S, x, cy, w, h, v, angular, a, ink, accent, tag) {
  if (angular && /^[0-9.]+$/.test(v)) {
    const ratio = digits(v, 0, 0, 100, '', '').w / 100,
      H = Math.min(h, w / ratio);
    return digits(v, a === 'middle' ? x - (H * ratio) / 2 : x, cy - H / 2, H, ink, accent).svg;
  }
  // set tight only in the default font: in others the dot would disappear between the digits
  const o = { wg: 860, wd: 105, ls: FACE === DEFAULT_FACE ? -0.065 : -0.015, a };
  const z = Math.min(h / 0.725, (w * 0.966) / measure(v, o));
  const length = measure(v, o) * z;
  const mark = tag && w - length > h * 0.44 && z > 0.86 * h;
  return (
    T(x + (a === 'middle' ? -z * 0.012 : -z * 0.035), cy + z * 0.346, z, v, ink, o) +
    (mark ? shape('spark', x + length + h * 0.215, cy - h * 0.31, h * 0.35, S.R.acc, 9) : '')
  );
}
// Posts such as "New device" have no version. The headline then takes its place, and the device moves up to where the
// headline would be. Never fill that place with the S: the name is already on every banner.
const captions = (d) => {
  const device = clean(d.device || d.codename),
    [first, ...other] = device.split(/\s+\/\s+/);
  return clean(d.version) || !clean(d.title) ? [clean(d.title), device] : [first, other.join(' / ')];
};
function headline(S, x, cy, w, h, a = 'start', c = S.R.ink) {
  const text = clean(S.d.title) || firstDevice(S.d) || clean(S.d.tag),
    one = Math.min(h * 0.62, S.u * 0.2, (w * 0.96) / measure(text, heavy));
  // One line if it stays large enough, else two that fit the same height
  return one > h * 0.27
    ? label(x, cy, w, one, text, c, { ...heavy, a })
    : label(x, cy, w, Math.min(h * 0.4, S.u * 0.14), text, c, { ...heavy, a }, 2, 0.45);
}
function wordmark(S, x, cy, w, a = 'start') {
  return logo(
    'line',
    a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x,
    cy - lh('line', w) / 2,
    w,
    S.R,
    S.logo,
  );
}
const special = (S, x, y, r) =>
  shape('spark', x, y, r, S.R.light ? S.R.c5 : S.R.p[95], 6) +
  shape('spark', x + r * 0.4, y - r * 0.42, r * 0.34, S.R.acc, -8);
const highlightItems = (S) => (S.d.items || []).filter((q) => q && clean(q[1])).slice(0, 12);
const section = (x, y, w, h, content) => clip(box(x, y, w, h, 0, '#000'), content);

// Portrait has three independent bands. There is no overlapping stack of
// absolutely positioned labels sharing the bottom of the picture.
function coverText(S, angular = false) {
  const { w, h, R, d, wide } = S;
  if (wide) {
    const x = w * 0.045,
      W = w * 0.445,
      u = Math.min(h, W / 0.83),
      has = d.version;
    const mid = d.title || d.device || d.tag || 'Synkaeon';
    const lw = Math.min(W * 0.81, u * 0.53),
      vH = 0.41 * u;
    const deck = clean(d.device || d.codename);
    let out = wordmark(S, x, 0.115 * h, lw);
    if (has)
      out += version(S, x, h * 0.415, W, vH, { angular, ink: R.light ? R.p[10] : R.p[98] });
    out += label(
      x,
      has ? 0.705 * h : 0.432 * h,
      W,
      has ? u * 0.07 : u * 0.13,
      mid,
      R.ink,
      heavy,
      has ? 2 : 3,
    );
    if (deck && mid !== deck)
      out += label(
        x,
        has ? 0.8 * h : 0.665 * h,
        W,
        u * 0.044,
        deck,
        R.light ? R.p[30] : R.p[80],
        { wg: 580, ls: -0.012 },
        1,
        0.73,
      );
    const tagY = h * (has ? 0.905 : 0.824),
      t = clean(d.tag);
    if (t && t !== mid)
      out += badge(x, tagY, W, u * 0.084, t, R.light ? R.p[30] : R.c1, R.light ? '#fff' : R.p[10], {
        symbol: /^Android/i.test(t),
      });
    return out;
  }
  const sq = h / w < 1.12,
    tall = h / w > 1.5,
    tag = clean(d.tag),
    margin = 0.067 * w;
  const logoW = tag ? w * 0.423 : w * 0.49;
  const y = sq ? 0.105 * h : 0.078 * h;
  let out = wordmark(S, tag ? margin : w / 2, y, logoW, tag ? 'start' : 'middle');
  out += badge(
    w - margin,
    y,
    w * 0.405,
    w * 0.078,
    tag,
    R.light ? R.p[30] : R.c1,
    R.light ? '#fff' : R.p[10],
    { a: 'end', symbol: /^android/i.test(tag) },
  );
  if (sq) {
    const x = margin,
      W = w * 0.394;
    if (d.version) out += version(S, x, h * 0.415, W, h * 0.23, { angular });
    else out += headline(S, x, h * 0.415, W, h * 0.26);
    return (
      out +
      label(x, h * 0.755, w * 0.86, w * 0.087, captions(d)[0], R.ink, heavy, 2) +
      label(
        x,
        h * 0.897,
        w * 0.86,
        w * 0.041,
        captions(d)[1],
        R.light ? R.p[30] : R.p[80],
        regular,
        1,
        0.65,
      )
    );
  }
  const bottom = tall ? 0.842 : 0.845;
  if (d.version)
    out += version(S, w / 2, h * (tall ? 0.207 : 0.206), w * 0.84, h * (tall ? 0.136 : 0.129), {
      angular,
      a: 'middle',
    });
  else out += headline(S, w / 2, h * (tall ? 0.207 : 0.206), w * 0.84, h * (tall ? 0.136 : 0.129), 'middle');
  return (
    out +
    center(w / 2, h * bottom, w * 0.876, w * (tall ? 0.088 : 0.076), captions(d)[0], R.ink, heavy, 2) +
    center(
      w / 2,
      h * 0.934,
      w * 0.87,
      w * (tall ? 0.047 : 0.043),
      captions(d)[1],
      R.light ? R.p[30] : R.p[80],
      regular,
      1,
      0.77,
    )
  );
}
// Styles without a phone that have a place for one, see withPhone
const HOLDS_PHONE = new Set();
function framed(art, { angular = false, factor = 1, offset = 0 } = {}) {
  return (S) => {
    const { w, h, wide, d, R } = S,
      sq = !wide && h / w < 1.12;
    if (S.plain) return art(S, w * 0.5, h * 0.5, Math.min(w, h) * 0.46 * factor);
    let x, y, r, zone;
    if (wide) {
      x = w * (0.748 + offset);
      y = h * 0.5;
      r = Math.min(h * 0.466, w * 0.234) * factor;
      zone = [w * 0.49, 0, w * 0.51, h];
      S.keep = (X, Y, z) => X - z < w * 0.5;
    } else if (sq) {
      x = w * 0.73;
      y = h * 0.413;
      r = w * 0.216 * factor;
      zone = [w * 0.475, h * 0.17, w * 0.525, h * 0.475];
      S.keep = (X, Y, z) => X - z < w * 0.47 || Y - z < h * 0.177 || Y + z > h * 0.65;
    } else {
      const top = h * 0.325,
        end = h * 0.748;
      x = w / 2;
      y = (top + end) / 2;
      r = Math.min((end - top) * 0.486, w * 0.447) * factor;
      zone = [0, top, w, end - top];
      S.keep = (X, Y, z) => Y - z < top || Y + z > end;
    }
    let content = art(S, x, y, r);
    if (d.withPhone) content += phone(S, x, y, r * 1.9, r * 1.75);
    // Horizon has a full-bleed landscape in the wide composition.
    if (art === ART.horizon && wide) {
      const sky = art({ ...S, h: h * 1.08 }, x, y, r * 0.96);
      content = sky;
    } else if ([ART.warp, ART.pulse, ART.system, ART.galaxy, ART.horizon].includes(art)) {
      if (!wide && art === ART.horizon) {
        const [X, Y, W, H] = zone;
        content = clip(box(X, Y, W, H, w * 0.06, '#000'), content);
      } else content = section(...zone, content);
    }
    return content + coverText(S, angular);
  };
}
const PLAIN = {
  Orbit: ART.orbit,
  'Shape galaxy': ART.galaxy,
  Halo: ART.halo,
  'Solar system': ART.system,
  Warp: ART.warp,
  Horizon: ART.horizon,
  Constellation: ART.stars,
  Eclipse: ART.eclipse,
  'Moon phases': ART.moons,
  Comet: ART.comet,
  'Black hole': ART.hole,
  'Shape grid': ART.grid,
  'Retro sun': ART.retro,
  Pulse: ART.pulse,
  Aurora: ART.aurora,
  Planets: ART.planets,
  Rocket: ART.rocket,
  Blocks: ART.blocks,
};
const LAYOUT = {};
for (const [key, fn] of Object.entries(PLAIN)) {
  const factor =
    {
      Orbit: 0.79,
      'Moon phases': 0.84,
      Aurora: 0.91,
      Planets: 0.91,
      'Retro sun': 0.94,
      'Black hole': 0.94,
      'Shape galaxy': 1.08,
    }[key] || 1;
  HOLDS_PHONE.add(key);
  LAYOUT[key] = framed(fn, { factor, angular: ['Warp', 'Halo', 'Blocks', 'Pulse'].includes(key) });
}

// Release summaries and icon tiles
const SHN = ['circle', 'soft', 'gem', 'circle', 'soft', 'gem', 'circle', 'soft'];
// The last row gets an equal share of the entire width, even for odd counts.
function grid(items, x, y, w, h, cols, g, draw) {
  const rows = Math.ceil(items.length / cols);
  if (!rows) return '';
  const H = (h - g * (rows - 1)) / rows;
  return items
    .map((item, i) => {
      const row = Math.floor(i / cols),
        count = Math.min(cols, items.length - row * cols),
        W = (w - g * (count - 1)) / count;
      return draw(item, i, x + (i % cols) * (W + g), y + row * (H + g), W, H);
    })
    .join('');
}
// The display styles have the same vertical budget for the masthead,
// number and caption. A non-release post uses the mark instead of a
// guessed version number.
function displayHeader(S) {
  const { w, h, u, R, d } = S;
  const y = h * 0.117;
  return (
    wordmark(S, w * 0.061, y, Math.min(u * 0.53, w * 0.454)) +
    badge(
      w * 0.94,
      y,
      w * 0.414,
      u * 0.076,
      d.tag,
      R.light ? R.p[30] : R.p[80],
      R.light ? '#fff' : R.p[10],
      { a: 'end', symbol: /^Android/i.test(d.tag) },
    )
  );
}
function displayCaption(S, ink = S.R.ink, sub = S.R.light ? S.R.p[20] : S.R.p[95]) {
  const { w, h, u, d } = S;
  const [title, device] = captions(d);
  return (
    center(w / 2, h * (device ? 0.803 : 0.85), w * 0.86, u * 0.076, title, ink, heavy, 2, 0.68) +
    center(w / 2, h * 0.927, w * 0.86, u * 0.041, device, sub, regular, 1, 0.65)
  );
}
function markInstead(S, x, y, w, h) {
  const size = Math.min(w, (h / LOGO.mark.h) * LOGO.mark.w);
  return logo('mark', x - size / 2, y - lh('mark', size) / 2, size, S.R, S.logo);
}
function display(S, art) {
  const { w, h, u, d, R } = S;
  const cy = h * 0.445;
  const v = clean(d.version),
    W = w * 0.825,
    H = Math.min(h * 0.442, u * 0.58);
  // the artwork only knows digits
  const panel = /^[\d.]+$/.test(v)
    ? art(S, w / 2, cy, W, H)
    : v
      ? version(S, w / 2, cy, W, H, { a: 'middle' })
      : headline(S, w / 2, cy, w * 0.82, h * 0.4, 'middle');
  return panel + displayHeader(S) + displayCaption(S);
}
LAYOUT.Poster = (S) => {
  const { w, h, R, u } = S;
  const bg = R.light ? R.t[95] : R.p[10],
    cy = h * 0.444;
  let out = box(0, 0, w, h, 0, bg);
  const size = Math.min(h * 0.824, w * 1.13);
  out +=
    shape('sunny', w / 2, cy, size, R.light ? R.acc : R.p[30], 8) +
    shape('cookie12', w / 2, cy, size * 0.79, R.light ? R.acc2 : R.p[40], -5);
  for (const sign of [-1, 1])
    out += shape(
      'spark',
      w / 2 + sign * size * 0.527,
      cy + sign * size * 0.24,
      u * 0.127,
      R.light ? R.p[40] : R.acc,
      8,
    );
  return (
    out +
    display(S, (S, x, y, W, H) =>
      version(S, x, y, W, H * 0.89, { a: 'middle', ink: R.light ? R.p[10] : '#fff' }),
    )
  );
};
// Keep the complete legend editable, including release suffixes and title-only announcements.
function graphicLegend(S, W, H, paint) {
  const { w, h, d } = S, x = w / 2, y = h * 0.449;
  const v = clean(d.version), text = v || clean(d.title) || firstDevice(d) || clean(d.tag);
  const o = { ...heavy, wg: 900, a: 'middle' };
  const z = Math.min(H / 0.81, W * 0.95 / Math.max(1, measure(text, o)));
  const p = !v && z < H * 0.39 ? typeset(text, H * 0.41, W, o, 2, 0.44) : { z, out: [text] };
  const content = paint(x, y, p.z, ink => printType(p, x, y, ink, o));
  return `<g data-edit="${v ? 'version' : 'text'}" data-text="${esc(text)}">${content}</g>`;
}
LAYOUT.Glitch = (S) => {
  const { w, h, u, R } = S, W = 0.81 * w, H = Math.min(h * 0.39, u * 0.52);
  const high = R.light ? R.t[30] : R.t[80], low = R.light ? R.p[40] : R.p[80];
  let rails = '';
  for (const sign of [-1, 1]) {
    const y = h * (0.449 + sign * 0.233);
    for (let i = 0; i < 22; i++) {
      const span = (i % 7 === 0 ? 0.036 : i % 3 === 0 ? 0.018 : 0.007) * w;
      rails += box(w * 0.5 + sign * (i - 10.5) * w * 0.04 - span / 2, y,
        span, u * 0.006, 0, i % 7 === 0 ? high : low);
    }
  }
  return rails + graphicLegend(S, W, H, (x, y, z, draw) => {
    const [def, fill] = gradient([[0,R.ink],[0.28,R.ink],[0.28,high],[0.32,high],
      [0.32,R.ink],[0.69,R.ink],[0.69,low],[0.78,low],[0.78,R.ink],[1,R.ink]], false, true);
    // Vector shadows follow the glyph outlines, with no duplicate editable text.
    const id = 'k' + ++uid, dx = N(Math.min(0.015 * u, z * 0.038));
    const echo = (offset, color, i) =>
      `<feOffset in="SourceAlpha" dx="${offset}" result="a${i}"/><feFlood flood-color="${color}"/><feComposite in2="a${i}" operator="in" result="c${i}"/>`;
    return `<defs>${def}<filter id="${id}" color-interpolation-filters="sRGB" x="-20%" width="140%">${echo(-dx,high,0)}${echo(dx,low,1)}<feMerge><feMergeNode in="c0"/><feMergeNode in="c1"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#${id})">${draw(fill)}</g>`;
  }) + displayHeader(S) + displayCaption(S);
};
LAYOUT.Dots = (S) => {
  const { w, h, u, R } = S, W = 0.82 * w, H = Math.min(h * 0.379, u * 0.53);
  const panel = box(w * 0.054, h * 0.199, w * 0.892, h * 0.505, u * 0.092, R.bg);
  return panel + graphicLegend(S, W, H, (x, y, z, draw) => {
    const id = 'k' + ++uid, step = N(Math.min(u / 40, z / 20));
    const ink = R.light ? R.p[20] : R.p[90];
    const tile = `<defs><pattern id="${id}" width="${step}" height="${step}" patternUnits="userSpaceOnUse">${circ(step/2,step/2,step*0.459,ink)}</pattern></defs>`;
    return tile + draw('url(#' + id + ')');
  }) + displayHeader(S) + displayCaption(S);
};
LAYOUT['Big number'] = (S) => {
  const { w, h, u, d, R } = S;
  const bg = R.light ? R.p[90] : R.p[10], ink = R.light ? R.p[10] : R.p[95];
  const accent = R.light ? R.t[30] : R.t[80], y = h * 0.447;
  const v = clean(d.version);
  let body = box(0, 0, w, h, 0, bg);
  const [title, device] = captions(d);
  const left = w * 0.06, foot = h * 0.726;
  const tile = Math.min(u * 0.213, w * 0.254);
  body += box(left, foot, w * 0.88 - tile - u * 0.014, h * 0.218, 0.055 * u, R.light ? R.p[95] : R.p[20]) +
    box(w - left - tile, foot, tile, h * 0.218, u * 0.105, R.acc);
  const tx = w - left - tile / 2;
  body += v
    ? version(S, w / 2, y, w * 0.913, h * 0.415, { a: 'middle', ink, accent })
    : headline(S, w / 2, y, w * 0.84, h * 0.41, 'middle', ink);
  body += shape('sunny', tx, h * 0.835, u * 0.15, R.accInk, 8) + circ(tx, h * 0.835, u * 0.028, R.acc);
  const W = w * 0.88 - tile - u * 0.094;
  body += label(left + u * 0.04, h * (device ? 0.795 : 0.835), W, u * 0.054, title, ink, heavy, 2, 0.62) +
    label(left + u * 0.04, h * 0.89, W, u * 0.038, device, R.sub, regular, 1, 0.64);
  return body + displayHeader(S);
};
LAYOUT.Split = (S) => {
  const { w, h, R, wide } = S;
  const points = wide
    ? [
        [w * 0.587, 0],
        [w, 0],
        [w, h],
        [w * 0.46, h],
      ]
    : [
        [0, h * 0.36],
        [w, h * 0.315],
        [w, h * 0.681],
        [0, h * 0.735],
      ];
  const x = wide ? w * 0.766 : w * 0.5,
    y = wide ? h * 0.5 : h * 0.528;
  const q = wide ? Math.min(h * 0.89, w * 0.4) : Math.min(w * 0.7, h * 0.54);
  let s = pline(points, R.light ? R.p[80] : R.p[40]);
  let stripes = '';
  for (let i = -6; i <= 6; i++) {
    const xx = x + q * i * 0.105;
    stripes += pline([[xx + q * 0.54, y - q], [xx + q * 0.59, y - q],
      [xx - q * 0.49, y + q], [xx - q * 0.54, y + q]],
      i === -6 ? R.acc : R.light ? R.p[70] : R.p[50]);
  }
  s += clip(pline(points, '#000'), stripes);
  s += markInstead(S, x, y, q * 0.82, h * 0.253 + (wide ? h * 0.28 : 0));
  if (!wide && h / w < 1.12)
    return (
      s +
      displayHeader(S) +
      center(w / 2, h * 0.247, w * 0.78, w * 0.12, S.d.version || S.d.title, R.ink) +
      displayCaption(S)
    );
  return s + coverText(S, true);
};
LAYOUT['Type wall'] = (S) => {
  const { w, h, u, R, wide, d } = S,
    o = { wg: 900, wd: 110, ls: -0.042 };
  const v = clean(d.version) || clean(d.title) || 'S',
    z = Math.max(u * 0.108, Math.min(u * 0.223, (w * 0.88) / measure(v, o))),
    delta = measure(v, o) * z + z * 0.32,
    line = z * 0.99;
  let pattern = '';
  for (let row = 0; row <= h / line + 1; row++) {
    for (let i = -1; i < w / delta + 1; i++) {
      const c = row % 3 === 0 ? R.acc : R.c1;
      const opts = row % 3 ? { ...o, x2: `stroke="${c}" stroke-width="${N(z * 0.017)}"` } : o;
      pattern += T(delta * (i + (row % 2 ? 0.43 : 0.12)), line * row - z * 0.12, z, v, row % 3 ? 'none' : c, opts);
    }
  }
  const a = wide ? w * 0.59 : w * 0.88,
    b = wide ? h * 0.75 : Math.min(h * 0.692, w * 0.882),
    x = (w - a) / 2,
    y = (h - b) / 2;
  let card = box(x, y, a, b, u * 0.065, R.light ? '#fff' : R.bg);
  card += wordmark(S, w / 2, y + b * 0.164, Math.min(a * 0.6, u * 0.5), 'middle');
  if (d.version) card += version(S, w / 2, y + b * 0.454, a * 0.81, b * 0.286, { a: 'middle' });
  card += center(
    w / 2,
    y + b * (d.version ? 0.714 : 0.51),
    a * 0.872,
    d.version ? b * 0.078 : b * 0.146,
    d.title,
    R.ink,
    heavy,
    2,
  );
  card += center(
    w / 2,
    y + b * 0.857,
    a * 0.876,
    b * 0.057,
    [firstDevice(d), d.tag].filter(Boolean).join('  ·  '),
    R.light ? R.p[30] : R.p[80],
    regular,
    2,
  );
  return '<g aria-hidden="true" opacity="0.68">' + pattern + '</g>' + card;
};
// Full-width units on tighter canvases avoid type running into the lobes.
LAYOUT.Buttons = (S) => {
  const { u, w, h, R, d, wide } = S;
  const m = u * 0.045,
    g = u * 0.018,
    W = w - m * 2,
    rows = wide ? 3 : 5,
    H = (h - m * 2 - g * (rows - 1)) / rows;
  const unit = (row, x, ww, bg, c, s, size, lines = 1) => {
    const y = m + row * (H + g),
      cx = x + ww / 2,
      cy = y + H / 2;
    let t = '';
    if (s === null) t = wordmark(S, cx, cy, Math.min(ww * 0.8, H * 3.45), 'middle');
    else if (s) t = center(cx, cy, ww - H * 0.36, size * H, s, c, heavy, lines, 0.55);
    else t = markInstead(S, cx, cy, ww * 0.7, H * 0.68);
    return box(x, y, ww, H, H / 2, bg) + t;
  };
  const a = W - (wide ? 2 : 1) * (H + g),
    sun = (row, x, c, n) => {
      const icon = {
        cookie9: 'M-36 0H36M0 -36V36',
        sunny: 'M-31 31L31 -31M-28 -31H31V28',
        gem: 'M-35 -15L0 20L35 -15',
        clover4: 'M-31 -25H31M-31 0H14M-31 25H31',
      }[n];
      const cy = m + row * (H + g) + H / 2;
      return box(x, cy - H / 2, H, H, H * 0.32, c) +
        plateAt(x + H / 2, cy, H / 2, traceLine(icon, R.p[10], 12));
    };
  let s = unit(0, m, a, '#0b0a0f', '#fff', null) + sun(0, m + a + g, R.acc, 'cookie9');
  if (wide) {
    const left = (W - H - g * 2) * 0.47,
      right = W - H - 2 * g - left;
    s += sun(0, m + W - H, R.c3, 'clover4') + sun(1, m, R.c1, 'sunny');
    s +=
      unit(1, m + H + g, left, R.p[95], R.p[20], d.version || d.codename, d.version ? 0.69 : 0.4) +
      unit(1, m + H + left + 2 * g, right, R.p[40], '#fff', d.title, 0.268, 2);
    return (
      s +
      unit(2, m, left, R.p[80], R.p[10], d.tag, 0.287, 2) +
      sun(2, m + left + g, R.acc2, 'gem') +
      unit(
        2,
        m + left + H + 2 * g,
        right,
        R.light ? R.p[30] : R.p[90],
        R.light ? '#fff' : R.p[10],
        firstDevice(d),
        0.302,
        2,
      )
    );
  }
  s += sun(1, m, R.c3, 'sunny') + unit(1, m + H + g, a, R.p[95], R.p[20], d.version || d.codename, d.version ? 0.77 : 0.44);
  s += unit(2, m, W, R.p[40], '#fff', d.title, 0.322, 2);
  s += unit(3, m, a, R.p[80], R.p[10], d.tag, 0.302, 2) + sun(3, m + a + g, R.acc, 'gem');
  return (
    s +
    sun(4, m, R.c2, 'clover4') +
    unit(
      4,
      m + H + g,
      a,
      R.light ? R.p[30] : R.p[90],
      R.light ? '#fff' : R.p[10],
      firstDevice(d),
      0.299,
      2,
    )
  );
};
LAYOUT.Ticket = (S) => {
  const { u, w, h, wide, R, d } = S,
    m = u * 0.067,
    X = w - m,
    Y = h - m,
    W = w - 2 * m,
    H = h - 2 * m;
  const cut = wide ? m + W * 0.656 : m + H * 0.621,
    n = u * 0.036,
    A = wide ? cut - m : W,
    B = wide ? H : cut - m;
  const ink = R.p[10],
    muted = R.p[30],
    paper = R.light ? '#fff' : R.p[90];
  const x = m + u * 0.058,
    y = m + u * 0.06;
  let s =
    shape('cookie9', w * 0.037, h * 0.962, u * 0.78, R.c3, 5) +
    shape('sunny', w * 0.935, h * 0.074, u * 0.397, R.acc, 7);
  s += box(m, m, W, H, u * 0.052, paper);
  const punch = (a, b) => circ(a, b, n, R.bg);
  s += wide ? punch(cut, m) + punch(cut, Y) : punch(m, cut) + punch(X, cut);
  const dash = wide ? [cut, m + n * 1.65, cut, Y - 1.65 * n] : [m + n * 1.65, cut, X - n * 1.65, cut];
  s += `<line x1="${dash[0]}" y1="${dash[1]}" x2="${dash[2]}" y2="${dash[3]}" stroke="${R.c3}" stroke-width="${u * 0.0055}" stroke-dasharray="0 ${u * 0.019}" stroke-linecap="round"/>`;
  const room = A - 2 * (x - m);
  s += wordmark(S, x, m + B * 0.137, Math.min(room * 0.685, u * 0.493));
  const star = Math.min(B * 0.31, A * 0.21);
  s +=
    shape('cookie9', x + room - star / 2, m + B * 0.385, star, R.p[70], 13) +
    glyph('updater', x + room - star / 2, m + B * 0.385, star * 0.49, ink, R.p[40]);
  s += d.version
    ? version(S, x, m + B * 0.38, room - star * 1.21, B * 0.265, { ink })
    : headline(S, x, m + B * 0.42, room - star * 1.21, B * 0.3, 'start', ink);
  s += label(x, m + B * 0.65, room, B * 0.088, d.version ? d.title : '', ink, heavy, 2, 0.76);
  function field(x, cy, max, key, value, z) {
    if (!value) return '';
    return (
      label(x, cy - z * 0.668, max, z * 0.747, key.toUpperCase(), muted, { wg: 680, ls: 0.07 }) +
      label(x, cy + z * 0.657, max, z, value, ink, { wg: 735 })
    );
  }
  const small = Math.min(B * 0.061, room * 0.062);
  s +=
    field(x, m + B * 0.853, room * 0.507, 'Device', firstDevice(d), small) +
    field(x + room * 0.55, m + B * 0.853, room * 0.45, 'System', d.tag, small);
  const stub = wide ? X - cut : Y - cut;
  const L = wide ? cut + 0.05 * u : x,
    F = wide ? stub - 0.103 * u : room * 0.475,
    z = Math.min(u * 0.048, stub * 0.128);
  if (wide) {
    const items = [
      ['Codename', d.codename],
      ['Date', d.date],
      ['Maintainer', d.maintainer],
    ].filter((i) => i[1]);
    items.forEach(([a, b], i) => (s += field(L, m + H * (0.149 + i * 0.175), F, a, b, z)));
    s += markInstead(S, L + F / 2, m + H * (items.length ? 0.781 : 0.5), F * 0.86, H * 0.28);
  } else {
    s +=
      field(L, cut + stub * 0.287, F, 'Codename', d.codename, z) +
      field(L, cut + stub * 0.704, F, 'Date', d.date, z);
    s += field(L + room * 0.525, cut + stub * 0.287, F, 'Maintainer', d.maintainer, z);
    s += markInstead(S, L + room * 0.763, cut + stub * 0.699, F * 0.87, stub * 0.334);
  }
  return s;
};
const collection = {
  Cinema: [
    'First light',
    'Spiral galaxy',
    'Liquid alloy',
    'Supernova',
    'Binary suns',
    'Starlanes',
    'Deep field',
  ],
  Metal: ['Titanium', 'Silver disc', 'Chrome wave', 'Machined', 'Platinum', 'Spectrum'],
  Material: [
    'Crossfade',
    'Ripple',
    'Kaleidoscope',
    'Wavelength',
    'Confetti',
    'Switchboard',
    'Pinwheel',
    'Terraces',
  ],
};
const product = ['Studio glow', 'Stage lights', 'Record', 'Blueprint'];
GROUPS.Phone.unshift(...product);
const filters = { Featured: [], Signature: [], Phone: GROUPS.Phone, ...collection, ...GROUPS };
function gradient(stops, radial = false, vertical = false) {
  const id = 'k' + ++uid,
    tag = radial ? 'radialGradient' : 'linearGradient';
  return [
    `<${tag} id="${id}" ${vertical ? 'x2="0" y2="1"' : ''}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</${tag}>`,
    'url(#' + id + ')',
  ];
}
function scenic(S, name) {
  const { R, w, h, u, wide, d } = S;
  const photo = product.includes(name) || !!S.d.withPhone,
    material = collection.Material.includes(name),
    metal = collection.Metal.includes(name);
  const x = wide ? w * 0.745 : w * 0.5,
    y = wide ? h * 0.5 : h * 0.516,
    r = wide ? Math.min(h * 0.425, w * 0.215) : Math.min(w * 0.406, h * 0.212);
  const base = R.light ? R.p[95] : material ? R.bg : '#070812';
  const ink = R.light ? R.p[10] : '#fff',
    tint = R.light ? R.p[40] : R.p[80];
  let out = S.plate ? '' : box(0, 0, w, h, 0, base);
  const paint = (...args) => {
    const [a, b] = gradient(...args);
    out += a;
    return b;
  };
  const silver = paint(
    [
      [0, '#fff'],
      [0.24, '#daddef'],
      [0.49, '#787e99'],
      [0.51, '#edf0ff'],
      [0.67, '#fff'],
      [1, '#878daa'],
    ],
    false,
    true,
  );
  const shine = paint(
    [
      [0, R.p[95]],
      [0.4, R.p[70]],
      [0.51, R.p[40]],
      [0.54, R.p[87]],
      [1, R.p[60]],
    ],
    false,
    true,
  );
  const glow = (cx, cy, size, c) => {
    const g = paint(
      [
        [0, c, 0.96],
        [0.45, c, 0.39],
        [1, c, 0],
      ],
      true,
    );
    out += circ(cx, cy, size, g);
  };
  const rand = seedr(314);
  const scene = {
    'First light': 'perigee',
    'Spiral galaxy': 'quasar',
    'Liquid alloy': 'alloy',
    'After dark': 'quasar',
  }[name];
  if (scene) {
    const H = wide ? Math.max(h, w * 0.5) : Math.min(w * 0.98, h * 0.595),
      W = H * 2;
    const at = x - W * (scene === 'alloy' ? 0.714 : 0.745);
    const plate = `<image data-scene="${scene}" href="${SCENES[scene]}" x="${wide ? at : Math.min(0, Math.max(w - W, at))}" y="${y - H * 0.5}" width="${W}" height="${H}" preserveAspectRatio="none"/>`;
    // same card as in signature.js
    const card = R.light && !wide;
    out += card
      ? clip(box(w * 0.045, h * 0.292, w * 0.91, h * 0.456, u * 0.06, '#000'), box(0, 0, w, h, 0, '#05060b') + plate)
      : plate;
    const veil = paint(
      wide
        ? [
            [0, base, 1],
            [0.34, base, R.light ? 0.99 : 0.6],
            [0.57, base, 0],
            [1, base, 0],
          ]
        : [
            [0, base],
            [0.296, base],
            [0.407, base, 0],
            [0.62, base, 0],
            [0.75, base],
            [1, base],
          ],
      false,
      !wide,
    );
    if (!card) out += box(0, 0, w, h, 0, veil);
  } else if (material) {
    const i = collection.Material.indexOf(name),
      colors = [R.c1, R.c3, R.acc, R.c5, R.acc2, R.c2];
    if (i === 0) {
      for (let k = 0; k < 10; k++) {
        const dx = x - r * 0.92 + k * r * 0.168;
        const dy = r * (0.3 + 0.6 * Math.sin(((k + 1) * Math.PI) / 11));
        out += pline(
          [
            [dx - r * 0.2, y + dy],
            [dx + r * 0.2, y - dy],
            [dx + r * 0.335, y - dy],
            [dx - r * 0.065, y + dy],
          ],
          colors[Math.floor(k / 2)],
        );
      }
    } else if (i === 2) {
      // Four mirrored prisms form a continuous tessellation across the diagonals.
      const prism = plane('M0 0H88L51 37Z', R.c1) + plane('M0 0L51 37L0 88Z', R.p[40]) +
        plane('M0 88L51 37L88 88Z', R.c3) + plane('M88 0V88L51 37Z', R.acc) +
        plane('M88 0L72 72L51 37Z', R.acc2) + plane('M0 0L51 37L23 65Z', R.p[20]) +
        plane('M0 88L23 65L88 88Z', R.p[80]);
      for (const dx of [-1, 1])
        for (const dy of [-1, 1])
          out += plateAt(x, y, r, `<g transform="scale(${dx} ${dy})">${prism}</g>`);
    } else if (i === 6) {
      for (let j = 0; j < 16; j++) {
        const blade = pline([[x, y], [x, y-r], [x+r*0.385, y-r*0.924]], colors[j % 4]);
        out += `<g transform="rotate(${22.5 * j} ${x} ${y})">${blade}</g>`;
      }
      out += circ(x, y, r * 0.337, R.p[10]) + markInstead(S, x, y, r * 0.52, r * 0.31);
    } else if (i === 1) {
      let surface = '';
      for (let j = 1; j <= 22; j++) {
        const radius = 5 + j * 4.45;
        const width = 0.65 + 2.3 * (0.5 + 0.5 * Math.sin(j * 0.75));
        surface += `<ellipse cy="${25 - j * 1.5}" rx="${radius}" ry="${radius * 0.52}" fill="none" stroke="${j % 6 ? tint : R.acc}" stroke-width="${width}"/>`;
      }
      surface += circ(0, -22, 8, R.acc) + circ(-2, -24, 3, R.acc2);
      out += plateAt(x, y, r, surface, -21);
    } else if (i === 3) {
      for (let j = -10; j <= 10; j++) {
        const t = r * (0.55 + 0.33 * Math.cos(j * 0.69));
        out += box(
          x + r * (j * 0.099 - 0.041),
          y - t,
          r * 0.083,
          t * 2,
          r * 0.05,
          colors[Math.floor((j + 10) / 4)],
        );
      }
    } else if (i === 7) {
      for (let j = 0; j < 8; j++)
        out += box(
          x - r + j * r * 0.12,
          y - r + j * r * 0.193,
          r * (2 - j * 0.24),
          r * (1.92 - j * 0.193),
          r * 0.45,
          colors[j % 6],
        );
    } else
      for (let j = 0; j < 16; j++) {
        const X = x + r * ((j % 4) - 1.5) * 0.5,
          Y = y + r * (Math.floor(j / 4) - 1.5) * 0.5;
        out +=
          i === 4
            ? shape(SHN[j % 8], X, Y, r * (0.26 + rand() * 0.26), colors[j % 6], j * 15)
            : box(X - r * 0.235, Y - r * 0.21, r * 0.47, r * 0.42, r * 0.21, colors[j % 6]) +
              circ(X + (j % 3 ? 0.044 : -0.044) * r, Y, r * 0.163, R.p[10]);
      }
  } else {
    if (!R.light) glow(x, y, r * 1.75, R.p[30]);
    if (!metal && !photo)
      for (let i = 0; i < 240; i++)
        out += circ(rand() * w, rand() * h, rand() * u * 0.002, tint, `opacity="${rand() * 0.55}"`);
    if (
      name === 'Supernova' ||
      name === 'Binary suns' ||
      name === 'Studio glow' ||
      name === 'Stage lights'
    ) {
      glow(x - r * 0.42, y - r * 0.24, r * 1.19, R.c3);
      glow(x + r * 0.49, y + r * 0.28, r * 1.23, R.acc);
      if (!photo) {
        out += circ(x, y, r * 0.683, base) + ring(x, y, r * 0.686, silver, r * 0.011);
        if (name === 'Binary suns') out += circ(x + r * 0.47, y + r * 0.39, r * 0.36, shine);
        else out += shape('spark', x - r * 0.48, y + r * 0.49, r * 0.65, '#fff');
      } else if (name === 'Stage lights')
        for (let i = 0; i < 6; i++)
          out += box(x + r * (i * 0.37 - 1), y - r, r * 0.115, r * 2, r * 0.06, i % 2 ? silver : shine);
    } else if (name === 'Silver disc' || name === 'Record') {
      out += circ(x, y, r, silver);
      for (let i = 0; i < 60; i++)
        out += ring(x, y, r * (0.31 + i * 0.0114), '#101224', r * 0.003, 'opacity=".52"');
      out += circ(x, y, r * 0.31, shine) + circ(x, y, r * 0.1, base);
    } else if (name === 'Chrome wave' || name === 'Spectrum' || name === 'Starlanes') {
      for (let j = 0; j < 17; j++)
        out += `<path transform="translate(${x} ${y}) scale(${r}) rotate(${name === 'Chrome wave' ? j * 5 : -22})" d="M-1 ${-0.69 + j * 0.08} Q-.35 -1 0 0 T1 ${0.69 - j * 0.067}" fill="none" stroke="${name === 'Spectrum' ? (j % 2 ? R.acc : R.c3) : name === 'Starlanes' ? tint : silver}" stroke-width="${name === 'Starlanes' ? 0.006 : 0.048}" stroke-linecap="round"/>`;
    } else if (name === 'Machined' || name === 'Blueprint') {
      for (let j = 0; j < 289; j++)
        out += circ(
          x + r * ((j % 17) - 8) * 0.114,
          y + r * (Math.floor(j / 17) - 8) * 0.114,
          r * 0.029,
          name === 'Machined' ? silver : tint,
        );
      out += markInstead(S, x, y, r * 1.45, r);
    } else {
      for (let i = 0; i < 10; i++)
        out += ring(
          x,
          y,
          r * (1 - i * 0.076),
          i % 2 ? shine : silver,
          r * (name === 'Platinum' ? 0.073 : 0.019),
          `transform="rotate(${i * 15} ${x} ${y}) translate(${r * 0.12} 0)"`,
        );
      if (name === 'Titanium') out += markInstead(S, x, y, r * 1.52, r * 0.85);
      if (name === 'Deep field') out += shape('spark', x, y, r * 0.91, R.acc);
    }
  }
  if (!material && !scene) {
    const fade = paint(
      wide
        ? [
            [0, base, 0.81],
            [0.385, base, 0.64],
            [0.55, base, 0],
          ]
        : [
            [0, base, 0.92],
            [0.268, base, 0.91],
            [0.39, base, 0],
            [0.657, base, 0],
            [0.762, base, 0.97],
            [1, base, 1],
          ],
      false,
      !wide,
    );
    out += box(0, 0, w, h, 0, fade);
  }
  if (photo) out += phone(S, x, y, r * 1.825, r * 1.53);
  if (material && wide) return out + coverText(S);
  const W = wide ? w * 0.443 : w * 0.849,
    mid = wide ? w * 0.277 : w / 2;
  const metallic = metal || scene === 'alloy' || scene === 'perigee';
  const silverType = metallic && !R.light
    ? paint([[0, '#fff'], [1, '#c8cfdf']], false, true)
    : ink;
  out += wordmark(S, mid, h * (wide ? 0.175 : 0.081), Math.min(W * 0.73, u * 0.574), 'middle');
  if (d.version)
    out += version(S, mid, h * (wide ? 0.427 : 0.202), W * 0.94, h * (wide ? 0.304 : 0.111), {
      ink: silverType,
      accent: metallic ? silverType : tint,
      angular: metal || scene === 'alloy',
      a: 'middle',
    });
  else out += headline(S, mid, h * (wide ? 0.427 : 0.202), W * 0.96, h * (wide ? 0.304 : 0.125), 'middle', ink);
  const ty = h * (wide ? 0.674 : 0.805);
  out += center(
    mid,
    ty,
    W,
    u * (wide ? 0.045 : 0.05),
    captions(d)[0].toUpperCase(),
    ink,
    { wg: 655, ls: 0.113 },
    2,
    0.72,
  );
  out += center(mid, h * (wide ? 0.787 : 0.888), W, u * 0.044, captions(d)[1], tint, {
    wg: 560,
    ls: 0.006,
  });
  out += center(mid, h * (wide ? 0.885 : 0.95), W, u * 0.033, clean(d.tag).toUpperCase(), ink, {
    wg: 575,
    ls: 0.16,
  });
  return out;
}
for (const name of [...Object.values(collection).flat(), ...product]) {
  HOLDS_PHONE.add(name);
  LAYOUT[name] = (S) => scenic(S, name);
}

function render({
  layout = 'Orbit',
  theme = 'Violet',
  mode = 'dark',
  logo: lk = 'theme',
  w = 1920,
  h = 1080,
  data = {},
  plain = false,
  face = DEFAULT_FACE,
  prefix = '',
}) {
  uid = 0;
  FACE = Object.hasOwn(FONTS, face) ? face : DEFAULT_FACE;
  const R = roles(theme, mode);
  const S = { w, h, R, d: data, logo: lk, plain, theme, mode, wide: w / h > 1.25, u: Math.min(w, h) };
  const paint = plain && PLAIN[layout] ? framed(PLAIN[layout]) : LAYOUT[layout];
  const body = paint(S);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${box(0, 0, w, h, 0, R.bg)}${section(0, 0, w, h, body)}</svg>`;
  return prefix
    ? svg.replace(/ id="([kl]\d+[a-z]?)"/g, ` id="${prefix}$1"`).replaceAll('url(#', 'url(#' + prefix)
    : svg;
}
