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
const wave = (a, k, r, p = 0) => polar((t) => r + a * Math.cos(k * t + p)),
  tri = (x) => (2 / Math.PI) * Math.asin(Math.sin(x + Math.PI / 2));
const SHAPE = {
  circle: polar(() => 49),
  cookie12: wave(2.6, 12, 46),
  cookie9: wave(3.2, 9, 45.5),
  cookie7: wave(3.6, 7, 45),
  cookie6: wave(4, 6, 45),
  cookie4: wave(5.6, 4, 43),
  flower: wave(8, 8, 41),
  clover8: wave(5.5, 8, 43.5),
  clover4: wave(9.5, 4, 39.5, Math.PI),
  sunny: polar((t) => 41 + 8 * tri(8 * t)),
  burst: polar((t) => 36 + 13 * tri(12 * t)),
  soft: polar((t) => 44 * (Math.abs(Math.sin(t)) ** 4 + Math.abs(Math.cos(t)) ** 4) ** -0.25),
  gem: 'M50 4Q56 4 60 8L90 32Q95 37 93 44L82 84Q80 92 72 92H28Q20 92 18 84L7 44Q5 37 10 32L40 8Q44 4 50 4Z',
};
SHAPE.spark = 'M50 0Q53 46 100 50Q53 54 50 100Q47 54 0 50Q47 46 50 0Z';
const shape = (n, cx, cy, s, c, r = 0, o = 1) =>
  `<path d="${SHAPE[n]}" fill="${c}" transform="translate(${N(cx - s / 2)} ${N(cy - s / 2)}) scale(${N(s) / 100}) rotate(${N(r)} 50 50)"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const circ = (x, y, r, c, x2 = '') => `<circle cx="${N(x)}" cy="${N(y)}" r="${N(r)}" fill="${c}" ${x2}/>`,
  ring = (x, y, r, c, w, x2 = '') =>
    `<circle cx="${N(x)}" cy="${N(y)}" r="${N(r)}" fill="none" stroke="${c}" stroke-width="${N(w)}" ${x2}/>`;
const box = (x, y, w, h, r, c, x2 = '') =>
  `<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" rx="${N(Math.min(r, w / 2, h / 2))}" fill="${c}" ${x2}/>`;
const clip = (d, b) => {
  const i = 'k' + ++uid;
  return `<clipPath id="${i}">${d}</clipPath><g clip-path="url(#${i})">${b}</g>`;
};

// text
const vs = (wg, wd) => `font-family:G,Arial,sans-serif;font-variation-settings:'wght' ${wg},'wdth' ${wd}`;
let probe;
const measures = new Map();
const width = (s, size, wg = 600, wd = 100, ls = 0) => {
  if (!s) return 0;
  const key = wg + '|' + wd + '|' + ls + '|' + s;
  if (measures.has(key)) return measures.get(key) * size;
  if (!probe) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    g.style.cssText = 'position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:visible';
    probe = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    g.append(probe);
    g.setAttribute('aria-hidden', 'true');
    document.body.append(g);
  }
  probe.setAttribute('style', vs(wg, wd) + `;font-size:100px;letter-spacing:${ls * 100}px;white-space:pre`);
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
  return `<g transform="translate(${N(x)} ${N(y)}) scale(${w / L.w})"><defs>${grad(i + 'r', 0, L.h, [
    [0, '#f6f6fb'],
    [0.5, '#9b92ff'],
    [1, '#5a50d5'],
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
    const { R } = S,
      nm = [
        'cookie9',
        'circle',
        'sunny',
        'clover4',
        'flower',
        'cookie4',
        'soft',
        'cookie7',
        'gem',
        'clover8',
        'burst',
      ],
      m = r / 450;
    let s = '',
      k = 0;
    for (let q = 0; q < 4; q++) {
      const M = q % 2 === 0;
      let a = 0;
      while (a < 4.7) {
        const u = a / 4.7,
          e = ((M ? 176 : 214) + u ** 1.15 * (M ? 560 : 520)) * m,
          z =
            (M
              ? 24 + 50 * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)) ** 1.2
              : 9 + 17 * Math.sin(Math.PI * Math.min(1, u + 0.05))) * m,
          b = a + (q * Math.PI) / 2 + 0.3,
          X = x + e * Math.cos(b),
          Y = y + e * Math.sin(b) * 0.9,
          c = M
            ? q === 0
              ? R.light
                ? [R.c5, R.on1, R.c4]
                : [R.p[95], '#fff', R.p[90]]
              : [R.c2, R.c3, R.c1, R.acc]
            : [R.c4, R.c3, R.light ? R.c1 : R.c5];
        if (!S.keep || !S.keep(X, Y, z / 2))
          s += shape(M ? nm[(k * 7 + q) % 11] : 'circle', X, Y, z, c[k % c.length], k * 31);
        k++;
        a += (z * (M ? 1.22 : 1.9)) / e;
      }
    }
    return (
      s +
      shape('cookie12', x, y, 270 * m, '#0b0a0f') +
      logo('mark', x - 106 * m, y - 61 * m, 212 * m, R, S.logo)
    );
  },
  halo(S, x, y, r) {
    const { R } = S;
    let s = circ(x, y, r * 0.98, R.bg2) + ring(x, y, r * 0.8, R.bg3, r * 0.03);
    const C = 2 * Math.PI * r * 0.8;
    s += ring(
      x,
      y,
      r * 0.8,
      R.light ? R.c4 : R.c1,
      r * 0.05,
      `stroke-dasharray="${N(C * 0.62)} ${N(C)}" stroke-linecap="round" transform="rotate(-150 ${N(x)} ${N(y)})"`,
    );
    const a = ((-150 + 0.62 * 360) * Math.PI) / 180;
    return (
      s +
      shape('cookie9', x + r * 0.8 * Math.cos(a), y + r * 0.8 * Math.sin(a), r * 0.24, R.acc, 12) +
      circ(x + r * 0.8 * Math.cos(2.62), y + r * 0.8 * Math.sin(2.62) * -1, 0, R.acc) +
      shape('cookie12', x, y, r * 1.16, '#0b0a0f') +
      logo('mark', x - r * 0.42, y - r * 0.42 * 0.575, r * 0.84, R, S.logo)
    );
  },
  system(S, x, y, r) {
    const { R } = S,
      X = x + r * 0.42,
      Y = y + r * 0.5;
    let s = '';
    [1.62, 1.3, 1, 0.72].forEach((q, i) => (s += ring(X, Y, r * q, R.light ? R.bg3 : R.p[20], r * 0.02)));
    s += shape('cookie12', X, Y, r * 0.9, R.c2, 4) + shape('cookie12', X, Y, r * 0.62, R.c1, 18);
    [
      [1.62, 212, 'cookie6', 0.26, R.c3],
      [1.62, 258, 'circle', 0.13, R.acc],
      [1.3, 190, 'circle', 0.34, R.light ? R.c5 : R.p[90]],
      [1.3, 238, 'clover4', 0.15, R.c1],
      [1, 222, 'sunny', 0.27, R.acc],
      [1, 170, 'circle', 0.1, R.c3],
      [0.72, 256, 'soft', 0.15, R.light ? R.c4 : R.p[95]],
      [0.72, 196, 'circle', 0.12, R.c4],
    ].forEach(([q, a, n, z, c]) => {
      const A = X + r * q * Math.cos((a * Math.PI) / 180),
        B = Y + r * q * Math.sin((a * Math.PI) / 180);
      if (!S.keep || !S.keep(A, B, (r * z) / 2)) s += shape(n, A, B, r * z, c, a);
    });
    return s;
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
    return `<image href="${esc(p.src)}" x="${N(cx - w / 2)}" y="${N(cy - h / 2)}" width="${N(w)}" height="${N(h)}"/>`;
  }
  return markInstead(S, cx, cy, Math.min(maxW, H * 0.86), H * 0.64);
};
Object.assign(ART, {
  phone(S, x, y, r) {
    const { R } = S;
    return (
      shape('cookie12', x, y, r * 2.05, R.c5, 6) +
      shape('cookie12', x, y, r * 1.62, R.c3, -6) +
      phone(S, x, y, r * 1.86, r * 1.7)
    );
  },
  phoneorbit(S, x, y, r) {
    const { R } = S,
      b = (c) =>
        `transform="rotate(-18 ${N(x)} ${N(y + r * 0.12)})" fill="none" stroke="${c}" stroke-width="${N(r * 0.055)}" stroke-linecap="round"`,
      A = `M${N(x - r * 1.12)} ${N(y + r * 0.12)}A${N(r * 1.12)} ${N(r * 0.3)} 0 0 `,
      e = ` ${N(x + r * 1.12)} ${N(y + r * 0.12)}`;
    return (
      circ(x, y, r * 0.84, R.c4) +
      clip(
        `<circle cx="${N(x)}" cy="${N(y)}" r="${N(r * 0.84)}"/>`,
        circ(x - r * 0.4, y - r * 0.35, r * 0.95, R.c3),
      ) +
      `<path d="${A}1${e}" ${b(R.c1)}/>` +
      phone(S, x, y, r * 1.74, r * 1.5) +
      `<path d="${A}0${e}" ${b(R.light ? R.c5 : R.p[95])}/>` +
      shape('cookie7', x - r * 1.06, y + r * 0.47, r * 0.17, R.acc2)
    );
  },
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
    const { R } = S,
      n = Object.keys(SHAPE),
      g = (r * 1.96) / 5,
      c = [R.c1, R.c3, R.c2, R.c4, R.acc, R.c5];
    let s = '';
    for (let i = 0; i < 25; i++) {
      const X = x + ((i % 5) - 2) * g,
        Y = y + (Math.floor(i / 5) - 2) * g;
      s +=
        i === 12
          ? ''
          : shape(n[(i * 5 + 3) % n.length], X, Y, g * 0.84, c[(i * 7 + Math.floor(i / 5)) % 6], i * 13);
    }
    return (
      s + shape('soft', x, y, g * 1.42, '#0b0a0f') + logo('mark', x - g * 0.5, y - g * 0.288, g, R, S.logo)
    );
  },
  retro(S, x, y, r) {
    const { R } = S;
    let b = '';
    for (let i = 0; i < 8; i++)
      b += box(
        x - r,
        y - r + i * r * 0.25,
        r * 2,
        r * 0.25 * (1 - i * 0.085),
        0,
        [R.acc2, R.acc, R.acc, R.c1, R.c1, R.c2, R.c3, R.c4][i],
      );
    return (
      circ(x, y, r * 1.0, R.bg2) +
      clip(`<circle cx="${N(x)}" cy="${N(y)}" r="${N(r * 0.9)}"/>`, b) +
      shape('burst', x - r * 0.95, y - r * 0.8, r * 0.16, R.c1) +
      circ(x + r * 0.98, y - r * 0.62, r * 0.05, R.acc)
    );
  },
  pulse(S, x, y, r) {
    const { R } = S,
      c = R.light
        ? [R.p[90], R.p[87], R.p[80], R.p[70], R.p[60]]
        : [R.p[12], R.p[20], R.p[30], R.p[40], R.p[60]];
    let s = '';
    c.forEach((k, i) => (s += circ(x, y, r * (1.35 - i * 0.22), k)));
    return (
      s +
      shape('cookie12', x, y, r * 0.8, '#0b0a0f') +
      logo('mark', x - r * 0.29, y - r * 0.167, r * 0.58, R, S.logo) +
      [20, 95, 170, 235, 310]
        .map((a, i) =>
          shape(
            ['circle', 'cookie7', 'sunny', 'circle', 'clover4'][i],
            x + r * (i % 2 ? 0.91 : 1.13) * Math.cos(a * rad),
            y + r * (i % 2 ? 0.91 : 1.13) * Math.sin(a * rad),
            r * (i % 2 ? 0.15 : 0.1),
            i % 2 ? R.acc : R.light ? R.c5 : R.p[95],
          ),
        )
        .join('')
    );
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
    const { R } = S,
      pl = (a, b, q, c1, c2, c3) =>
        circ(a, b, q, c1) +
        clip(
          `<circle cx="${N(a)}" cy="${N(b)}" r="${N(q)}"/>`,
          `<g transform="rotate(-18 ${N(a)} ${N(b)})">` +
            box(a - q * 1.2, b - q * 0.42, q * 2.4, q * 0.3, q, c2) +
            box(a - q * 0.5, b + q * 0.1, q * 2, q * 0.22, q, c3) +
            box(a - q * 1.4, b + q * 0.5, q * 1.8, q * 0.26, q, c2) +
            '</g>',
        );
    return (
      pl(x + r * 0.12, y + r * 0.1, r * 0.78, R.c2, R.c1, R.c3) +
      pl(x - r * 0.72, y - r * 0.62, r * 0.34, R.acc, R.acc2, R.accDeep) +
      pl(x + r * 0.86, y - r * 0.74, r * 0.2, R.c4, R.c3, R.c5) +
      shape('sunny', x - r * 0.86, y + r * 0.66, r * 0.22, R.acc2) +
      shape('burst', x + r * 0.98, y + r * 0.68, r * 0.13, R.c1)
    );
  },
  rocket(S, x, y, r) {
    const { R } = S,
      P = (d) => `<path d="${d}"`;
    let s =
      circ(x - r * 0.1, y + r * 0.12, r * 0.92, R.bg2) +
      shape('cookie9', x + r * 0.72, y - r * 0.62, r * 0.42, R.c4) +
      shape('burst', x - r * 0.92, y - r * 0.55, r * 0.13, R.c1) +
      circ(x + r * 0.95, y + r * 0.35, r * 0.05, R.acc);
    s +=
      `<g transform="translate(${N(x)} ${N(y)}) rotate(38) scale(${N(r / 100)})">` +
      P('M-20 62Q-16 84 0 104Q16 84 20 62Z') +
      ` fill="${R.acc}"/>` +
      P('M-10 62Q-8 76 0 88Q8 76 10 62Z') +
      ` fill="${R.acc2}"/>` +
      P('M-30 22L-52 52V68L-26 58ZM30 22L52 52V68L26 58Z') +
      ` fill="${R.c3}"/>` +
      P('M0 -88C30 -62 38 -20 30 40Q28 58 20 62H-20Q-28 58 -30 40C-38 -20 -30 -62 0 -88Z') +
      ` fill="${R.light ? R.on1 : R.p[95]}"/>` +
      P('M0 -88C16 -74 26 -56 30.500 -36H-30.500C-26 -56 -16 -74 0 -88Z') +
      ` fill="${R.c3}"/><circle cy="-6" r="16" fill="${R.c1}"/><circle cy="-6" r="10" fill="#0b0a0f"/></g>`;
    return s;
  },
  blocks(S, x, y, r) {
    const { R } = S,
      g = (r * 1.92) / 4,
      c = [R.c1, R.c3, R.acc, R.c4, R.light ? R.on1 : R.p[95], R.c2, R.acc2, R.c5];
    let s = '';
    for (let i = 0; i < 16; i++) {
      const X = x + ((i % 4) - 2) * g,
        Y = y + (Math.floor(i / 4) - 2) * g,
        a = c[(i * 3 + 1) % 8],
        b = c[(i * 5 + 4) % 8],
        k = (i * 7) % 5,
        q = (i * 3) % 4;
      s +=
        box(X, Y, g + 0.5, g + 0.5, 0, a) +
        (k < 2
          ? `<path d="M0 0H${N(g)}A${N(g)} ${N(g)} 0 0 1 0 ${N(g)}Z" fill="${b}" transform="translate(${N(X + g / 2)} ${N(Y + g / 2)}) rotate(${q * 90}) translate(${N(-g / 2)} ${N(-g / 2)})"/>`
          : k === 2
            ? circ(X + g / 2, Y + g / 2, g * 0.34, b)
            : k === 3
              ? `<path d="M0 0H${N(g)}L0 ${N(g)}Z" fill="${b}" transform="translate(${N(X + g / 2)} ${N(Y + g / 2)}) rotate(${q * 90}) translate(${N(-g / 2)} ${N(-g / 2)})"/>`
              : shape('cookie9', X + g / 2, Y + g / 2, g * 0.8, b));
    }
    return clip(
      `<rect x="${N(x - g * 2)}" y="${N(y - g * 2)}" width="${N(g * 4)}" height="${N(g * 4)}" rx="${N(r * 0.16)}"/>`,
      s,
    );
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
  Highlights: ['List', 'Highlight cards', 'Highlight pills', 'Phone and highlights', 'Terminal', 'Tiles'],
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
  return { p: mk(h, C), t: mk((h + 75) % 360, Math.max(C * 0.8, 6)) };
};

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
  return printType(typeset(s, z, w, o, lines, min), x, cy, c, o);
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
    box(left, cy - h / 2, w, h, h / 2, bg) +
    (symbol ? android(left + pad + h * 0.26, cy, h * 0.56, ink) : '') +
    center(left + w / 2 + inset / 2, cy, w - 2 * pad - inset, z, s, ink, o, 1, 0.8)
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
  { angular = false, a = 'start', ink = S.R.ink, accent = S.R.light ? S.R.c5 : S.R.c1, tag = false } = {},
) {
  const v = clean(S.d.version);
  if (!v) return '';
  if (angular && /^[0-9.]+$/.test(v)) {
    const ratio = digits(v, 0, 0, 100, '', '').w / 100,
      H = Math.min(h, w / ratio);
    return digits(v, a === 'middle' ? x - (H * ratio) / 2 : x, cy - H / 2, H, ink, accent).svg;
  }
  const o = { wg: 860, wd: 105, ls: -0.065, a };
  const z = Math.min(h / 0.725, (w * 0.966) / measure(v, o));
  const length = measure(v, o) * z;
  const mark = tag && w - length > h * 0.44 && z > 0.86 * h;
  return (
    T(x + (a === 'middle' ? -z * 0.012 : -z * 0.035), cy + z * 0.346, z, v, ink, o) +
    (mark ? shape('spark', x + length + h * 0.215, cy - h * 0.31, h * 0.35, S.R.acc, 9) : '')
  );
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

// Keep all ornament behind the device. The second arc of Phone orbit is
// the only foreground element crossing a handset.
function handset(S, x, y, r, orbit = false) {
  const { R } = S;
  let art = '';
  if (orbit) {
    art +=
      ring(x, y, r * 0.96, R.bg3, r * 0.009) +
      shape('spark', x + r * 0.82, y - r * 0.54, r * 0.17, R.acc) +
      shape('sunny', x - r * 0.87, y - r * 0.69, r * 0.28, R.acc, 12) +
      circ(x - r * 0.76, y - r * 0.86, r * 0.03, R.c2);
    return art + ART.phoneorbit(S, x, y, r);
  }
  const fill = R.light ? R.p[80] : R.p[40];
  art += circ(x + r * 0.53, y + r * 0.36, r * 1.43, fill);
  art += shape('cookie9', x + r * 0.29, y + r * 0.05, r * 2.68, R.light ? R.p[70] : R.c3, 20);
  art += shape('cookie9', x + r * 0.29, y + r * 0.05, r * 2.15, R.light ? R.p[60] : R.c2, 4);
  for (let i = 0; i < 3; i++) {
    art += `<ellipse cx="${x}" cy="${y}" rx="${r * (1.33 + i * 0.065)}" ry="${r * (0.52 + i * 0.05)}" transform="rotate(-35 ${x} ${y})" fill="none" stroke="${R.light ? R.p[40] : R.p[90]}" stroke-width="${r * 0.005}" opacity=".72"/>`;
  }
  art +=
    shape('sunny', x + r * 0.91, y - r * 0.54, r * 0.47, R.acc, 15) +
    circ(x + r * 0.91, y - r * 0.54, r * 0.095, R.accDeep);
  art +=
    special(S, x - r * 0.83, y - r * 0.61, r * 0.3) +
    shape('spark', x + r * 0.85, y + r * 0.63, r * 0.31, R.p[95], 10) +
    shape('flower', x - r * 0.8, y + r * 0.72, r * 0.3, R.acc, -10) +
    circ(x - r * 0.8, y + r * 0.72, r * 0.053, R.accInk);
  const angle = S.wide ? 7 : 5;
  return art + `<g transform="rotate(${angle} ${x} ${y})">` + phone(S, x, y, r * 1.78, r * 1.45) + '</g>';
}
// Portrait has three independent bands. There is no overlapping stack of
// absolutely positioned labels sharing the bottom of the picture.
function coverText(S, angular = false) {
  const { w, h, R, d, wide } = S;
  if (wide) {
    const x = w * 0.055,
      W = w * 0.425,
      u = Math.min(h, W / 0.83),
      has = d.version;
    const mid = d.title || d.device || d.tag || 'Synkaeon';
    const lw = Math.min(W * 0.81, u * 0.53),
      vH = 0.31 * u;
    const deck = clean(d.device || d.codename);
    let out = wordmark(S, x, 0.144 * h, lw);
    if (has)
      out += version(S, x, h * 0.406, W, vH, { angular, tag: true, ink: R.light ? R.p[10] : R.p[98] });
    out += label(
      x,
      has ? 0.65 * h : 0.432 * h,
      W,
      has ? u * 0.067 : u * 0.116,
      mid,
      R.ink,
      heavy,
      has ? 2 : 3,
    );
    if (deck && mid !== deck)
      out += label(
        x,
        has ? 0.771 * h : 0.665 * h,
        W,
        u * 0.044,
        deck,
        R.light ? R.p[30] : R.p[80],
        { wg: 580, ls: -0.012 },
        1,
        0.73,
      );
    const tagY = h * (has ? 0.89 : 0.824),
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
    else out += logo('mark', x, h * 0.313, w * 0.344, R, S.logo);
    return (
      out +
      label(x, h * 0.755, w * 0.86, w * 0.087, d.title, R.ink, heavy, 2) +
      label(
        x,
        h * 0.897,
        w * 0.86,
        w * 0.041,
        d.device || d.codename,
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
  return (
    out +
    center(w / 2, h * bottom, w * 0.876, w * (tall ? 0.088 : 0.076), d.title, R.ink, heavy, 2) +
    center(
      w / 2,
      h * 0.934,
      w * 0.87,
      w * (tall ? 0.047 : 0.043),
      d.device || d.codename,
      R.light ? R.p[30] : R.p[80],
      regular,
      1,
      0.77,
    )
  );
}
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
      const top = h * (d.version ? 0.325 : 0.153),
        end = h * 0.748;
      x = w / 2;
      y = (top + end) / 2;
      r = Math.min((end - top) * 0.486, w * 0.447) * factor;
      zone = [0, top, w, end - top];
      S.keep = (X, Y, z) => Y - z < top || Y + z > end;
    }
    let content = art(S, x, y, r);
    // Horizon has a full-bleed landscape in the wide composition.
    if (art === ART.horizon && wide) {
      const sky = art({ ...S, h: h * 1.08 }, x, y, r * 0.96);
      content = sky;
    } else if (art === ART.phone) {
      const a = wide ? 1.025 : sq ? 1.04 : 1.0;
      content = handset(S, x, y, r * a);
      if (!wide) {
        const m = sq ? w * 0.24 : Math.min(w * 0.45, r * 1.35);
        content = clip(box(x - m, y - r * 1.055, 2 * m, r * 2.11, r * 0.54, '#000'), content);
      }
    } else if (art === ART.phoneorbit) content = handset(S, x, y, r, true);
    else if ([ART.warp, ART.pulse, ART.system, ART.galaxy, ART.horizon].includes(art)) {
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
  LAYOUT[key] = framed(fn, { factor, angular: ['Warp', 'Halo', 'Blocks', 'Pulse'].includes(key) });
}
LAYOUT.Phone = framed(ART.phone);
LAYOUT['Phone orbit'] = framed(ART.phoneorbit, { factor: 0.922 });

// Release summaries and icon tiles
const SHN = ['cookie9', 'circle', 'clover4', 'sunny', 'soft', 'cookie7', 'flower', 'cookie12'];
function tone(R, i) {
  const { p, t } = R;
  return [
    [p[80], p[10], p[20], p[95], p[20], p[50]],
    [t[90], t[10], t[30], t[80], t[20], t[40]],
    [p[30], '#fff', p[90], p[80], p[20], p[40]],
    [p[90], p[10], p[30], p[80], p[20], p[40]],
    [t[80], t[10], t[20], t[95], t[20], t[40]],
    [p[40], '#fff', p[95], p[90], p[20], p[50]],
    [p[70], p[10], p[17], p[87], p[20], p[50]],
  ][i % 7];
}
function icon(i, key, x, y, z, colors) {
  return shape(SHN[i % 8], x, y, z, colors[3], i * 7) + glyph(key, x, y, z * 0.47, colors[4], colors[5]);
}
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
function feature(S, q, i, x, y, w, h, kind) {
  const { R, u } = S,
    colors = tone(R, i),
    pill = kind === 'pills',
    card = kind === 'cards',
    list = kind === 'list',
    free = kind === 'plain';
  const [bg, ink, sub] =
    card || pill ? colors : [R.light ? '#fff' : R.bg2, R.ink, R.light ? R.p[30] : R.p[80]];
  const vertical = (card || list || free) && h > w * 0.63;
  const m = Math.min(h * (pill ? 0.09 : 0.14), w * 0.066),
    r = pill ? h / 2 : Math.min(u * 0.034, h * 0.26, w * 0.15);
  const z = vertical
    ? Math.min(h * 0.35, w * 0.54)
    : Math.min(h * (pill ? 0.81 : free ? 0.8 : 0.705), w * 0.253);
  const col = free ? 0 : m;
  const tx = x + col + (vertical ? 0 : z + Math.min(h * 0.21, w * 0.05));
  const tw = w - (tx - x) - (pill ? Math.min(h * 0.36, w * 0.11) : col);
  const icX = vertical ? x + w / 2 : x + col + z / 2;
  const icY = vertical ? y + m + z * 0.5 : y + h / 2;
  const shapeColors =
    card || pill ? colors : [0, 0, 0, ...tone(R, [0, 4, 3, 6, 1][i % 5]).slice(0, 1), R.p[10], R.p[40]];
  let out = free ? '' : box(x, y, w, h, r, bg);
  out += icon(i, q[0], icX, icY, z, shapeColors);
  const areaH = vertical ? h - z - m * 2.5 : h * 0.86;
  const cy = vertical ? y + h - m - areaH / 2 : y + h / 2;
  const align = vertical ? 'middle' : 'start',
    X = vertical ? x + w / 2 : tx;
  const A = { wg: 750, ls: -0.014, a: align },
    B = { wg: 480, a: align };
  const maxZ = Math.min(u * 0.078, tw * 0.117),
    titleSize = Math.min(maxZ, areaH * 0.465);
  const bodySize = Math.min(titleSize * 0.745, areaH * 0.32);
  const showBody = !!q[2] && bodySize >= u * 0.021;
  // Prefer a complete headline before showing secondary copy.
  const title = typeset(q[1], titleSize, tw, A, 1, 0.78);
  let b = showBody ? typeset(q[2], bodySize, tw, B, 1, 0.83) : null;
  const canWrap = areaH >= titleSize * 2.28;
  if (title.cut || !b) {
    const n = typeset(
      q[1],
      Math.min(maxZ, areaH * 0.409),
      tw,
      A,
      canWrap && areaH > titleSize * 3.4 ? 3 : 2,
      0.79,
    );
    if (n.out.length > 1 || !b) {
      if (!b || n.z * n.out.length * 1.13 + bodySize * 1.27 > areaH)
        return out + printType(n, X, cy, ink, A);
      Object.assign(title, n);
    }
  }
  if (b?.cut && areaH > title.out.length * title.z * 1.13 + bodySize * 2.55)
    b = typeset(q[2], bodySize, tw, B, 2, 0.83);
  if (!b) return out + printType(title, X, cy, ink, A);
  const ah = title.out.length * title.z * 1.13,
    bh = b.out.length * b.z * 1.13,
    gap = Math.min(title.z * 0.15, (areaH - ah - bh) / 2);
  return (
    out + printType(title, X, cy - (bh + gap) / 2, ink, A) + printType(b, X, cy + (ah + gap) / 2, sub, B)
  );
}
function featureGrid(S, it, kind, x, y, W, H) {
  const { u } = S,
    n = it.length;
  let cols = 1;
  if (kind === 'cards') cols = Math.min(n, Math.max(1, Math.round(Math.sqrt(((n * W) / H) * 0.83))));
  else if (kind === 'list') cols = Math.min(n, Math.max(1, Math.round(Math.sqrt((n * W) / H / 5.2))));
  else if ((n > 8 && W > H * 0.96) || (n > 5 && W > H * 1.65)) cols = 2;
  if (n === 1) cols = 1;
  if (kind === 'pills' && n <= 2 && H / n > W * 0.46) {
    return featureGrid(S, it, 'cards', x, y, W, H);
  }
  const rows = Math.ceil(n / cols);
  const gap = Math.min(u * (kind === 'plain' ? 0.006 : kind === 'list' ? 0.011 : 0.017), (H / rows) * 0.13);
  return grid(it, x, y, W, H, cols, gap, (q, i, X, Y, w, h) => feature(S, q, i, X, Y, w, h, kind));
}
// Two-row masthead, shared with the horizontal changelog styles.
function heading(S, x, y, W, H) {
  const { R, d } = S;
  const big = W > H * 2.25;
  const logoW = Math.min(W * 0.49, H * 1.29);
  let s = wordmark(S, x, y + H * 0.13, logoW);
  if (d.tag)
    s += badge(
      x + W,
      y + H * 0.13,
      W * 0.455,
      Math.min(H * 0.255, W * 0.087),
      d.tag,
      R.light ? R.p[30] : R.p[80],
      R.light ? '#fff' : R.p[10],
      { a: 'end', symbol: big && /^Android/i.test(d.tag) },
    );
  const num = d.version ? Math.min(W * 0.36, H * 0.98) : 0;
  if (num) s += version(S, x, y + H * 0.646, num, H * 0.55);
  const left = x + (num ? num + W * 0.04 : 0),
    available = x + W - left;
  const device = clean(d.device || d.codename);
  s += label(
    left,
    y + H * (device ? 0.529 : 0.62),
    available,
    Math.min(H * 0.235, W * 0.068),
    d.title,
    R.ink,
    heavy,
    2,
    0.72,
  );
  if (device)
    s += label(
      left,
      y + H * 0.852,
      available,
      Math.min(H * 0.17, W * 0.046),
      device,
      R.light ? R.p[30] : R.p[80],
      regular,
      1,
      0.7,
    );
  return s;
}
function simpleHeader(S, title, m) {
  const { w, u, R } = S,
    lw = Math.min(w * 0.34, u * 0.43),
    y = m + u * 0.059;
  return (
    label(m, y, w - 2 * m - lw - u * 0.036, u * 0.092, title, R.ink, heavy, 1, 0.58) +
    wordmark(S, w - m, y, lw, 'end')
  );
}
function highlights(S, kind) {
  const { w, h, wide, d, R, u } = S,
    it = highlightItems(S),
    m = u * 0.052,
    n = it.length;
  if (!n) return kind === 'plain' ? LAYOUT.Phone(S) : LAYOUT.Orbit(S);
  if (kind === 'list') {
    const top = m + u * 0.164;
    return (
      simpleHeader(S, d.listTitle || d.title, m) + featureGrid(S, it, kind, m, top, w - 2 * m, h - m - top)
    );
  }
  if (kind === 'plain') {
    const x = wide ? w * 0.417 : m,
      side = Math.min(0.405 * w, h * 0.78),
      W = wide ? w - m - x : w * 0.535;
    const H = wide ? h * 0.252 : Math.min(h * 0.3, w * 0.36);
    const r = wide ? Math.min(w * 0.204, h * 0.431) : Math.min(H * 0.63, w * 0.205);
    const cx = wide ? w * 0.207 : w * 0.783,
      cy = wide ? h * 0.5 : m + H * 0.53;
    let s =
      shape('cookie9', cx, cy, r * 2.1, R.light ? R.p[80] : R.p[40], 7) +
      shape('cookie9', cx, cy, r * 1.83, R.light ? R.p[70] : R.p[60], -7) +
      special(S, cx - r * 0.72, cy - r * 0.76, r * 0.26) +
      shape('flower', cx + r * 0.72, cy + r * 0.63, r * 0.32, R.acc);
    s += phone(S, cx, cy, r * 1.74, r * 1.5);
    const top = m + H + u * 0.035;
    s += heading(S, x, m, W, H);
    const right = wide ? W : w - 2 * m;
    return s + featureGrid(S, it, kind, x, top, right, h - top - m);
  }
  const pad = kind === 'cards' ? u * 0.027 : m;
  const top = wide ? pad : pad + Math.min(h * 0.243, u * 0.315) + u * 0.035;
  const left = wide ? w * (kind === 'cards' ? 0.338 : 0.445) : pad;
  const W = w - left - pad;
  let s = '';
  if (wide) {
    const lw = left - pad - u * 0.034;
    const inset = kind === 'cards' ? u * 0.035 : 0;
    const x = pad + inset,
      L = lw - 2 * inset;
    if (kind === 'cards') s += box(pad, pad, lw, h - 2 * pad, u * 0.038, R.light ? '#fff' : R.bg2);
    const has = d.version;
    s += wordmark(S, x, h * 0.153, Math.min(L * 0.92, h * 0.48));
    if (has) s += version(S, x, h * 0.369, L, h * 0.244, { tag: true });
    s += label(
      x,
      h * (has ? 0.6 : 0.414),
      L,
      u * (has ? 0.063 : 0.085),
      d.title,
      R.ink,
      heavy,
      has ? 2 : 3,
    );
    s += label(
      x,
      h * 0.746,
      L,
      u * 0.041,
      d.device || d.codename,
      R.light ? R.p[30] : R.p[80],
      regular,
      2,
      0.75,
    );
    s += badge(x, h * 0.87, L, u * 0.081, d.tag, R.light ? R.p[30] : R.p[80], R.light ? '#fff' : R.p[10], {
      symbol: /^Android/i.test(d.tag),
    });
  } else s += heading(S, pad + u * 0.02, pad + u * 0.014, W - u * 0.04, top - pad - u * 0.052);
  return s + featureGrid(S, it, kind, left, top, W, h - top - pad);
}
for (const [layout, kind] of Object.entries({
  List: 'list',
  'Highlight cards': 'cards',
  'Highlight pills': 'pills',
  'Phone and highlights': 'plain',
}))
  LAYOUT[layout] = (S) => highlights(S, kind);
LAYOUT['All devices'] = (S) => {
  const { w, h, R, u, wide, d } = S,
    D = d.devices || [],
    n = D.length;
  if (!n) return LAYOUT.Phone(S);
  const m = u * 0.05,
    top = m + u * 0.16,
    W = w - 2 * m,
    H = h - top - m;
  let cols = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * W) / H / (n > 8 ? 2.14 : 1.34)))));
  if (n <= 2) cols = wide ? n : 1;
  const rows = Math.ceil(n / cols),
    gap = Math.min(u * 0.019, (H / rows) * 0.078);
  const s = simpleHeader(S, 'Official devices', m);
  return (
    s +
    grid(D, m, top, W, H, cols, gap, (q, i, x, y, cw, ch) => {
      const [bg, ink, sub, dec] = tone(R, i),
        side = cw > ch * 1.18,
        compact = n > 8 || ch < u * 0.19;
      const pad = Math.min(cw * 0.074, ch * 0.114);
      const phW = side ? Math.min(ch * 0.695, cw * 0.39) : cw * 0.76,
        phH = side ? ch * 0.82 : ch * 0.53;
      const cx = side ? x + cw - pad - phW / 2 : x + cw / 2,
        cy = side ? y + ch / 2 : y + ch * 0.323;
      const tw = side ? cw - 2 * pad - phW - pad * 0.65 : cw - pad * 2;
      const lines = String(q.device || q.codename).split(/\s+\/\s+/);
      const z = Math.min(u * 0.063, ch * (side ? 0.209 : 0.108), tw * 0.165);
      const X = side ? x + pad : x + cw / 2;
      const a = side ? 'start' : 'middle',
        mid = side ? y + ch * 0.5 : y + ch * 0.786;
      let c = box(x, y, cw, ch, Math.min(ch * 0.21, u * 0.036), bg);
      if (!compact) c += shape('cookie9', cx, cy, Math.min(phW * 1.26, phH * 1.06), dec, 11 * i);
      c += phone({ ...S, d: { photo: q.photo, codename: q.codename } }, cx, cy, phH, phW);
      const alt = !compact && lines[1],
        meta = [q.codename, !compact && q.version].filter(Boolean).join('   /   ');
      const title = typeset(lines[0], z, tw, heavy, compact || !alt ? 2 : 1, 0.77);
      const small = z * (compact ? 0.76 : 0.66),
        titleH = title.z * title.out.length * 1.13;
      const blockH = titleH + (alt ? 2 : 1) * small * 1.35;
      const y0 = mid - blockH / 2;
      c += printType(title, X, y0 + titleH / 2, ink, { ...heavy, a });
      if (alt) c += label(X, y0 + titleH + small * 0.72, tw, small, alt, sub, { ...regular, a });
      return c + label(X, y0 + blockH - small * 0.55, tw, small, meta, sub, { wg: 640, a });
    })
  );
};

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
function displayCaption(S, ink = S.R.ink, sub = S.R.light ? S.R.p[30] : S.R.p[80]) {
  const { w, h, u, d } = S;
  const title = clean(d.title),
    device = clean(d.device || d.codename);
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
  const panel = clean(d.version)
    ? art(S, w / 2, cy, w * 0.825, Math.min(h * 0.442, u * 0.58))
    : markInstead(S, w / 2, cy, w * 0.6, h * 0.35);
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
LAYOUT.Glitch = (S) =>
  display(S, (S, x, y, W, H) => {
    const { R, u } = S,
      v = S.d.version,
      ratio = digits(v, 0, 0, 100, '', '').w / 100;
    const height = Math.min(H, W / ratio),
      ww = ratio * height,
      X = x - ww / 2,
      Y = y - height / 2;
    const stripes = [
      [0, 0.11, 0],
      [0.11, 0.235, -0.055],
      [0.235, 0.283, 0.128],
      [0.283, 0.5, 0],
      [0.5, 0.579, -0.155],
      [0.579, 0.665, 0.064],
      [0.665, 0.825, 0],
      [0.825, 0.885, 0.093],
      [0.885, 1, 0],
    ];
    let out = '';
    for (const [start, end, shift] of stripes) {
      const draw = (dx, a, b = a) => digits(v, X + (shift + dx) * height, Y, height, a, b).svg;
      out += section(
        0,
        Y + height * start,
        S.w,
        height * (end - start) + 0.6,
        draw(-0.036, R.acc) +
          draw(0.035, R.c3) +
          draw(0, R.light ? R.p[20] : '#fff', R.light ? R.p[40] : R.p[80]),
      );
    }
    const rand = seedr(41);
    for (let i = 0; i < 10; i++)
      out += box(
        X + ww * rand() * 0.94,
        Y + height * rand(),
        u * (0.02 + 0.086 * rand()),
        u * 0.008,
        0,
        [R.acc, R.c2, R.c4][i % 3],
      );
    return out;
  });
function dotted(S, x, y, W, H) {
  const { R, d, u } = S;
  const ratio = digits(d.version, 0, 0, 100, '', '').w / 100;
  const h = Math.min(H, W / ratio),
    w = ratio * h;
  const step = h / 20,
    cols = Math.ceil(w / step);
  // Rasterize the digit outlines on a tiny, supersampled mask, independent of export resolution.
  const cv = document.createElement('canvas');
  cv.width = cols * 4;
  cv.height = 80;
  const g = cv.getContext('2d', { willReadFrequently: true });
  let p = 14;
  for (const ch of d.version) {
    const digit = DIGIT[ch];
    if (!digit) continue;
    g.beginPath();
    for (const poly of digit[1])
      poly.forEach(([a, b], i) => {
        const X = (p + a - 0.268 * (b - 50)) * 0.8,
          Y = b * 0.8;
        if (i) g.lineTo(X, Y);
        else g.moveTo(X, Y);
      });
    g.fill('evenodd');
    p += digit[0] + 13;
  }
  const pixels = g.getImageData(0, 0, cv.width, cv.height).data;
  let out = '';
  for (let row = 0; row < 20; row++)
    for (let col = 0; col < cols; col++) {
      let a = 0;
      for (let i = 0; i < 16; i++)
        a += pixels[4 * ((row * 4 + (i >> 2)) * cv.width + col * 4 + (i & 3)) + 3];
      const active = a > 16 * 255 * 0.45;
      const ink = col < 14 ? R.ink : (row * 9 + col * 7) % 31 === 0 ? R.acc : R.light ? R.p[40] : R.p[70];
      out += circ(
        x + (col + 0.5 - cols / 2) * step,
        y + (row - 9.5) * step,
        step * (active ? 0.445 : 0.088),
        active ? ink : R.bg3,
      );
    }
  return out;
}
LAYOUT.Dots = (S) => display(S, dotted);
LAYOUT['Big number'] = (S) => {
  const { w, h, u, d, R, wide } = S;
  const x = w * 0.06,
    bg = R.light ? R.p[80] : R.p[30],
    ink = R.light ? R.p[10] : '#fff';
  const cy = h * 0.446;
  let out =
    box(0, 0, w, h, 0, bg) +
    shape('cookie12', w * 0.21, h * 0.25, u * 1.38, R.light ? R.p[87] : R.p[40], 10);
  out +=
    shape('sunny', w * 0.911, h * 0.32, u * 0.21, R.acc, 9) +
    circ(w * 0.911, h * 0.32, u * 0.054, R.accInk);
  const vw = w * 0.76;
  out += d.version
    ? version(S, x, cy, vw, h * 0.42, { angular: true, ink, accent: R.light ? R.p[30] : R.p[80] })
    : markInstead(S, w * 0.43, cy, w * 0.52, h * 0.32);
  const panel = wide ? u * 0.52 : w * 0.27;
  out +=
    box(w - panel, h * 0.7, panel + u * 0.1, h * 0.42, u * 0.07, '#0b0a0f') +
    markInstead(S, w - panel / 2, h * 0.85, panel * 0.76, h * 0.21);
  const W = w - panel - x - w * 0.04;
  out +=
    label(x, h * 0.79, W, u * 0.073, d.title, ink, heavy, 2, 0.68) +
    label(x, h * 0.92, W, u * 0.044, d.device || d.codename, ink, regular, 2);
  return out + displayHeader(S);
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
  s += clip(
    pline(points, '#000'),
    shape('cookie12', x + q * 0.165, y - q * 0.12, q * 1.16, R.light ? R.p[70] : R.p[50], 11) +
      shape('sunny', x + q * 0.452, y + q * 0.301, q * 0.31, R.acc, 11),
  );
  s += markInstead(S, x, y, q * 0.82, h * 0.253 + (wide ? h * 0.28 : 0));
  if (!wide && h / w < 1.12)
    return (
      s +
      displayHeader(S) +
      center(w / 2, h * 0.247, w * 0.78, w * 0.12, S.d.version, R.ink) +
      displayCaption(S)
    );
  return s + coverText(S, true);
};
LAYOUT['Type wall'] = (S) => {
  const { w, h, u, R, wide, d } = S,
    o = { wg: 900, wd: 110, ls: -0.042 };
  const v = d.version || 'S',
    z = u * 0.269,
    delta = measure(v, o) * z + z * 0.15,
    line = z * 0.79;
  let pattern = '';
  for (let row = 0; row <= h / line + 1; row++) {
    for (let i = -1; i < w / delta + 1; i++) {
      const c = (i + row * 3 + 8) % 7 === 0 ? R.acc : (row + i) % 2 ? R.c2 : R.light ? R.c1 : R.c5;
      pattern += T(delta * (i + (row % 2 ? 0.42 : 0)), line * row - z * 0.046, z, v, c, o);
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
  return '<g aria-hidden="true">' + pattern + '</g>' + card;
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
    sun = (row, x, c, n) => shape(n, x + H / 2, m + row * (H + g) + H / 2, H, c, 10);
  let s = unit(0, m, a, '#0b0a0f', '#fff', null) + sun(0, m + a + g, R.acc, 'cookie9');
  if (wide) {
    const left = (W - H - g * 2) * 0.47,
      right = W - H - 2 * g - left;
    s += sun(0, m + W - H, R.c3, 'clover4') + sun(1, m, R.c1, 'sunny');
    s +=
      unit(1, m + H + g, left, R.p[95], R.p[20], d.version, 0.69) +
      unit(1, m + H + left + 2 * g, right, R.p[40], '#fff', d.title, 0.268, 2);
    return (
      s +
      unit(2, m, left, R.p[80], R.p[10], d.tag, 0.287, 2) +
      sun(2, m + left + g, R.acc2, 'flower') +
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
  s += sun(1, m, R.c3, 'sunny') + unit(1, m + H + g, a, R.p[95], R.p[20], d.version, 0.77);
  s += unit(2, m, W, R.p[40], '#fff', d.title, 0.322, 2);
  s += unit(3, m, a, R.p[80], R.p[10], d.tag, 0.302, 2) + sun(3, m + a + g, R.acc, 'flower');
  return (
    s +
    sun(4, m, R.c2, 'clover4') +
    unit(4, m + H + g, a, R.light ? R.p[30] : R.p[90], R.light ? '#fff' : R.p[10], firstDevice(d), 0.299, 2)
  );
};
LAYOUT.Tiles = (S) => {
  const { w, h, u, wide, R, d } = S,
    items = highlightItems(S),
    m = 0.025 * u,
    g = 0.017 * u,
    r = 0.042 * u;
  const W = w - 2 * m,
    H = h - 2 * m,
    fraction = wide ? 0.566 : 1;
  const A = wide ? (W - g) * fraction : W,
    B = wide ? W - g - A : W;
  const top = wide ? H : (H - g) * 0.418,
    big = (top - g) * 0.702;
  let s =
    box(m, m, A, big, r, R.p[80]) +
    clip(
      box(m, m, A, big, r, '#000'),
      shape('cookie12', m + A * 0.74, m + big * 0.57, big * 1.55, R.p[87], 8),
    );
  const cx = m + A / 2,
    cy = m + big / 2;
  s += d.version
    ? version(S, cx, cy, A * 0.883, big * 0.565, { a: 'middle', ink: R.p[20] })
    : markInstead(S, cx, cy, A * 0.56, big * 0.56);
  s +=
    box(m, m + big + g, A, top - big - g, r, '#0b0a0f') +
    wordmark(S, cx, m + (top + big + g) / 2, Math.min(A * 0.78, (top - big - g) * 3.58), 'middle');
  const x = wide ? m + A + g : m,
    y = wide ? m : m + top + g,
    L = wide ? H : H - top - g;
  const b = (B - g) / 2,
    T = (L - g * 2) * 0.393,
    D = (L - g * 2) * 0.286,
    F = L - T - D - 2 * g;
  const tag = d.tag || d.codename;
  s += box(x, y, b, T, r, R.acc) + box(x + b + g, y, b, T, r, R.p[30]);
  const q = Math.min(T * 0.51, b * 0.62);
  s +=
    shape('sunny', x + b / 2, y + T * 0.369, q, R.accInk, 5) +
    glyph(
      tag && tag.includes('Android') ? 'layers' : 'star',
      x + b / 2,
      y + T * 0.369,
      q * 0.466,
      R.t[90],
      R.p[80],
    );
  s += center(x + b / 2, y + T * 0.793, b * 0.85, T * 0.151, tag, R.t[10], heavy, 2);
  s += center(
    x + b * 1.5 + g,
    y + T / 2,
    b * 0.84,
    Math.min(T * 0.236, b * 0.155),
    d.title,
    '#fff',
    heavy,
    3,
    0.69,
  );
  const devY = y + T + g;
  s +=
    box(x, devY, B, D, r, R.p[90]) + shape('flower', x + B - D * 0.53, devY + D / 2, D * 0.727, R.p[70], 4);
  const [main, alt] = clean(d.device || d.codename).split(/\s+\/\s+/),
    tw = B - D - B * 0.09;
  s += label(
    x + B * 0.06,
    devY + D * (alt ? 0.37 : 0.5),
    tw,
    D * 0.29,
    main,
    R.p[10],
    heavy,
    alt ? 1 : 2,
    0.68,
  );
  s += label(x + B * 0.06, devY + D * 0.739, tw, D * 0.196, alt, R.p[30], regular);
  const picks = items.length ? [items[0], items[1]].filter(Boolean) : [['star', d.codename || d.title, '']];
  return (
    s +
    grid(picks, x, devY + D + g, B, F, picks.length, g, ([ico, title], i, X, Y, ww, hh) => {
      const t = tone(R, i ? 2 : 1),
        z = Math.min(ww * 0.264, hh * 0.62);
      return (
        box(X, Y, ww, hh, r, t[0]) +
        icon(i, ico, X + ww * 0.08 + z / 2, Y + hh / 2, z, t) +
        label(
          X + ww * 0.137 + z,
          Y + hh / 2,
          ww * 0.801 - z,
          Math.min(hh * 0.23, ww * 0.109),
          title,
          t[1],
          heavy,
          3,
          0.74,
        )
      );
    })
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
    : markInstead(S, x + room * 0.248, m + B * 0.38, room * 0.478, B * 0.236);
  s += label(x, m + B * 0.65, room, B * 0.088, d.title, ink, heavy, 2, 0.76);
  function field(x, cy, max, key, value, z) {
    if (!value) return '';
    return (
      label(x, cy - z * 0.668, max, z * 0.747, key.toUpperCase(), muted, { wg: 680, ls: 0.07 }) +
      label(x, cy + z * 0.657, max, z, value, ink, { wg: 735 })
    );
  }
  s +=
    field(x, m + B * 0.853, room * 0.507, 'Device', firstDevice(d), B * 0.061) +
    field(x + room * 0.55, m + B * 0.853, room * 0.45, 'System', d.tag, B * 0.061);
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
LAYOUT.Terminal = (S) => {
  const { w, h, R, d, u } = S,
    items = highlightItems(S);
  const m = u * 0.058,
    x = m + u * 0.05,
    W = w - 2 * m,
    H = h - 2 * m,
    ink = '#fff',
    bar = u * 0.079;
  const dark = '#10101b';
  let s =
    shape('cookie9', w, h * 0.06, u * 0.62, R.c3) +
    shape('sunny', m, h - m, u * 0.29, R.acc) +
    box(m, m, W, H, u * 0.043, dark);
  s += box(m, m, W, bar, bar / 2, R.p[20]) + box(m, m + bar / 2, W, bar / 2, 0, R.p[20]);
  for (let i = 0; i < 3; i++) s += circ(x + u * 0.037 * i, m + bar / 2, u * 0.011, [R.acc, R.c1, R.c3][i]);
  s += center(
    w / 2,
    m + bar / 2,
    W * 0.54,
    u * 0.032,
    (d.codename || 'synkaeon') + '  /  update',
    R.p[90],
    { wg: 580 },
  );
  const top = m + bar + H * 0.207,
    end = h - m - H * 0.058;
  s += wordmark(S, x, m + bar + H * 0.108, Math.min(W * 0.57, u * 0.494));
  const commands = [
    ['$', ['synkaeon --update', d.version].filter(Boolean).join(' ')],
    ['[ok]', [d.tag, firstDevice(d)].filter(Boolean).join('  /  ')],
    ...items.map((q) => ['[ok]', q[1], q[2]]),
    ['>', d.title || 'Ready'],
  ].filter((c) => c[1]);
  const step = (end - top) / commands.length;
  const z = Math.min(u * 0.052, step * 0.617),
    pad = z * 2.23,
    room = w - 2 * x - pad;
  for (const [i, [prefix, title, detail]] of commands.entries()) {
    const cy = top + step * (i + 0.5);
    const o = { wg: prefix === '[ok]' ? 530 : 730, ls: -0.012 };
    const full = detail ? title + '  ·  ' + detail : title;
    const t = measure(full, o) * z <= room ? full : title;
    const wrapped = step >= 2.52 * z;
    s +=
      label(x, cy, pad * 0.919, z, prefix, prefix === '[ok]' ? R.p[70] : R.acc, { wg: 720 }) +
      label(x + pad, cy, room, z, t, prefix === '[ok]' ? R.p[90] : ink, o, wrapped ? 2 : 1, 0.76);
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
    'Bloom',
    'Ripple',
    'Kaleidoscope',
    'Wavelength',
    'Confetti',
    'Switchboard',
    'Pinwheel',
    'Terraces',
  ],
};
const product = ['Studio glow', 'Stage lights', 'Record', 'Petals', 'After dark', 'Blueprint'];
GROUPS.Phone.unshift(...product);
const curated = [
  'First light',
  'Studio glow',
  'Liquid alloy',
  'Bloom',
  'Spiral galaxy',
  'Titanium',
  'Stage lights',
  'Wavelength',
  'Phone and highlights',
  'Phone orbit',
  'Highlight cards',
  'Chrome wave',
];
const filters = { Featured: curated, Phone: GROUPS.Phone, ...collection, ...GROUPS };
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
  const photo = product.includes(name),
    material = collection.Material.includes(name),
    metal = collection.Metal.includes(name);
  const x = wide ? w * 0.745 : w * 0.5,
    y = wide ? h * 0.5 : h * 0.516,
    r = wide ? Math.min(h * 0.425, w * 0.215) : Math.min(w * 0.406, h * 0.212);
  const base = R.light ? R.p[95] : material ? R.bg : '#070812';
  const ink = R.light ? R.p[10] : '#fff',
    tint = R.light ? R.p[40] : R.p[80];
  let out = box(0, 0, w, h, 0, base);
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
    out += `<image data-scene="${scene}" href="${SCENES[scene]}" x="${x - W * (scene === 'alloy' ? 0.714 : 0.745)}" y="${y - H * 0.5}" width="${W}" height="${H}" preserveAspectRatio="none"/>`;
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
    out += box(0, 0, w, h, 0, veil);
  } else if (material) {
    const i = collection.Material.indexOf(name),
      colors = [R.c1, R.c3, R.acc, R.c5, R.acc2, R.c2];
    if (i === 0 || i === 2 || i === 6) {
      const count = [12, 0, 8, 0, 0, 0, 16][i];
      for (let j = 0; j < count; j++) {
        const p =
          i === 0
            ? box(x - r * 0.19, y - r, r * 0.38, r * 0.92, r * 0.19, colors[j % 3])
            : i === 2
              ? shape('clover4', x, y - r * 0.6, r * 0.77, colors[j % 4], 27)
              : pline(
                  [
                    [x, y],
                    [x, y - r],
                    [x + r * 0.385, y - r * 0.924],
                  ],
                  colors[j % 4],
                );
        out += `<g transform="rotate(${(360 * j) / count} ${x} ${y})">${p}</g>`;
      }
      out += circ(x, y, r * 0.337, R.p[10]) + markInstead(S, x, y, r * 0.52, r * 0.31);
    } else if (i === 1) {
      for (let j = 0; j < 10; j++)
        out += shape('cookie7', x, y, r * (2.16 - j * 0.2), colors[j % 6], j * 7);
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
    } else if (name === 'Petals')
      out += shape('flower', x, y, r * 2.45, R.c3) + shape('flower', x, y, r * 2.14, R.acc, 23);
    else if (name === 'Machined' || name === 'Blueprint') {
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
  out += wordmark(S, mid, h * (wide ? 0.175 : 0.081), Math.min(W * 0.73, u * 0.574), 'middle');
  if (d.version)
    out += version(S, mid, h * (wide ? 0.427 : 0.202), W * 0.94, h * (wide ? 0.304 : 0.111), {
      ink: metallic && !R.light ? silver : ink,
      accent: metallic && !R.light ? shine : tint,
      angular: metal || scene === 'alloy',
      a: 'middle',
    });
  else out += markInstead(S, mid, h * (wide ? 0.427 : 0.202), W * 0.53, h * (wide ? 0.243 : 0.105));
  const ty = h * (wide ? 0.674 : 0.805);
  out += center(
    mid,
    ty,
    W,
    u * (wide ? 0.045 : 0.05),
    clean(d.title).toUpperCase(),
    ink,
    { wg: 655, ls: 0.113 },
    2,
    0.72,
  );
  out += center(mid, h * (wide ? 0.787 : 0.888), W, u * 0.044, d.device || d.codename, tint, {
    wg: 560,
    ls: 0.006,
  });
  out += center(mid, h * (wide ? 0.885 : 0.95), W, u * 0.033, clean(d.tag).toUpperCase(), ink, {
    wg: 575,
    ls: 0.16,
  });
  return out;
}
for (const name of [...Object.values(collection).flat(), ...product]) LAYOUT[name] = (S) => scenic(S, name);

function render({
  layout = 'Orbit',
  theme = 'Violet',
  mode = 'dark',
  logo: lk = 'theme',
  w = 1920,
  h = 1080,
  data = {},
  plain = false,
  font = true,
  prefix = '',
}) {
  uid = 0;
  const R = roles(theme, mode);
  const S = { w, h, R, d: data, logo: lk, plain, theme, mode, wide: w / h > 1.25, u: Math.min(w, h) };
  const paint = plain && PLAIN[layout] ? framed(PLAIN[layout]) : LAYOUT[layout];
  const body = paint(S);
  const face = font ? `<style>@font-face{font-family:G;src:url(${FONT}) format('woff2')}</style>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${face}${box(0, 0, w, h, 0, R.bg)}${section(0, 0, w, h, body)}</svg>`;
  return prefix
    ? svg.replace(/ id="([kl]\d+[a-z]?)"/g, ` id="${prefix}$1"`).replaceAll('url(#', 'url(#' + prefix)
    : svg;
}
