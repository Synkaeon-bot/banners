// The large compositions. Each one is a function of the scene, the look and the canvas:
//   home    orbital artwork with a two-tone device headline
//   titan   device headline beside the landscape or handset
//   window  the version is a window into the scene
//   slash   the scene in slanted fields, in the angle of the logo
//   poster  the scene alone, wide lettering above and below
//   floor   the phone on a mirror beside the release details
//   podium  the phone on the podium of the picture
//   emblem  the S as a light in the scene
// Nothing may lie over or under the phone: every composition measures the phone first (frame) and gives the rest what is left.
const SLANT = 0.268;
const HEROES = {};

// ---- parts
function heroKit(S, key, product) {
  const { w, h, d, R, wide } = S,
    u = Math.min(h, w / (wide ? 1.9 : 1.1)),
    light = R.light,
    deep = light ? R.p[98] : '#04050a',
    ink = light ? '#0d0f16' : '#ffffff',
    soft = light ? '#3a4152' : '#c9cfdf',
    main = light ? R.p[40] : R.p[80],
    glow = R.p[60];
  let defs = '';
  const paint = (stops, vertical = false, radial = false) => {
    const [def, ref] = gradient(stops, radial, vertical);
    defs += def;
    return ref;
  };
  const filter = (body, pad = 0.4) => {
    const id = 'k' + ++uid;
    defs += `<filter id="${id}" x="${-pad}" y="${-pad}" width="${1 + 2 * pad}" height="${1 + 2 * pad}" color-interpolation-filters="sRGB">${body}</filter>`;
    return `filter="url(#${id})"`;
  };
  const blur = (r) => filter(`<feGaussianBlur stdDeviation="${N(r)}"/>`, 0.6);
  // the scene, covering the canvas, its subject (at 73 % of the picture) brought to fx, fy
  if (Object.hasOwn(BACKDROPS, d.scene)) key = d.scene;
  const scene = (fx, fy = 0.5, zoom = 1, extra = '') => {
    const H = Math.max(h, w / 2) * zoom,
      W = H * 2,
      x = Math.min(0, Math.max(w - W, w * fx - W * 0.735)),
      y = Math.min(0, Math.max(h - H, h * fy - H * 0.5));
    // a dark picture under light text turns grey, so light banners only keep a breath of it
    const more = extra || (light ? 'opacity=".34"' : '');
    return `<image data-scene="${key}" href="${SCENES[key]}" x="${N(x)}" y="${N(y)}" width="${N(W)}" height="${N(H)}" preserveAspectRatio="none" ${more}/>`;
  };
  const wash = (stops, vertical = false) => box(0, 0, w, h, 0, paint(stops, vertical));
  // brings the picture into the colour of the style
  const grade = (amount = 0.55) =>
    `<rect width="${w}" height="${h}" fill="${R.p[50]}" opacity="${amount}" style="mix-blend-mode:soft-light"/>`;
  const vignette = (amount = 0.75) =>
    box(0, 0, w, h, 0, paint([[0, deep, 0], [0.62, deep, 0], [1, deep, amount]], false, true));
  const halo = (x, y, r, c = glow, o = 0.6) => circ(x, y, r, paint([[0, c, o], [0.45, c, o * 0.35], [1, c, 0]], false, true));
  // digits in the shape of the logo; anything else in the font of the style
  const v = clean(d.version);

  const shapeOf = (text) => {
    let q = 14,
      path = '';
    for (const c of text) {
      const g = DIGIT[c];
      path += g[1].map((p) => 'M' + p.map(([X, Y]) => N(q + X - SLANT * (Y - 50)) + ' ' + Y).join('L') + 'Z').join('');
      q += g[0] + 13;
    }
    return { path, ratio: q / 100 };
  };
  const inFlex = inDefaultFace;
  // the version at a given height or width: digits of the logo, then words such as "Beta 3" smaller beside them
  const wordType = { wg: 800, wd: 104, ls: 0.01 };
  const digits = (text, x, cy, maxW, maxH, a = 'start') => {
    const m = /^([\d.]*\d)\s*(.*)$/.exec(text);
    if (!m) return null;
    const { path, ratio } = shapeOf(m[1]),
      word = m[2].toUpperCase(),
      z = 0.32,
      extra = word ? inFlex(() => measure(word, wordType)) * z + 0.12 : 0,
      H = Math.min(maxH, h * .21, maxW / (ratio + extra)),
      k = H / 100,
      W = H * (ratio + extra),
      [near, far] = digitSpan(m[1]),
      X = a === 'middle' ? x - ((near + (word ? ratio + extra : far)) / 2) * H : a === 'end' ? x - W : x - digitInset(m[1][0]) * H,
      at = `transform="translate(${N(X)} ${N(cy - H / 2)}) scale(${k})"`,
      base = cy + H / 2;
    return {
      x: X, w: W, h: H, digits: m[1], at,
      body: (fill, more = '') => `<path ${at} d="${path}" fill="${fill}" fill-rule="evenodd" ${more}/>`,
      each: (draw) => {
        let q = 14;
        return [...m[1]]
          .map((c) => {
            const g = DIGIT[c],
              one = g[1].map((p) => 'M' + p.map(([X, Y]) => N(q + X - SLANT * (Y - 50)) + ' ' + Y).join('L') + 'Z').join(''),
              out = draw(`<path ${at} d="${one}" clip-rule="evenodd"/>`, X + (q + g[0] / 2) * k);
            q += g[0] + 13;
            return out;
          })
          .join('');
      },
      suffix: (fill) =>
        word ? `<g style="font-style:italic">${inFlex(() => T(X + H * (ratio + 0.03), base, H * z, word, fill, wordType))}</g>` : '',
    };
  };
  const asVersion = (body) => `<g data-edit="version"${v ? ` data-text="${esc(v)}"` : ''}>${body}</g>`;
  const mono = (x, y, W, a = 'start') => {
    const H = lh('line', W),
      X = a === 'middle' ? x - W / 2 : a === 'end' ? x - W : x;
    if (d.finish !== 'mono') return logo('line', X, y - H / 2, W, R, S.logo);
    return `<g data-edit="logo"><path transform="translate(${X} ${y - H / 2}) scale(${W / MONO.line.w})" fill="${ink}" fill-rule="evenodd" d="${MONO.line.path}"/></g>`;
  };
  // the place a phone takes: centre x or right edge, lower or middle line
  const frame = ({ x, right, y, bottom, H, W = 1e9 }) => {
    const p = d.photo?.w > 0 ? d.photo : { w: 0.8, h: 1 },
      k = Math.min(H / p.h, W / p.w),
      pw = p.w * k,
      ph = p.h * k,
      cx = right != null ? right - pw / 2 : x,
      cy = bottom != null ? bottom - ph / 2 : y;
    return { x: cx, y: cy, w: pw, h: ph, left: cx - pw / 2, right: cx + pw / 2, top: cy - ph / 2, bottom: cy + ph / 2 };
  };
  // a phone with light behind it, a shadow, and a reflection when it stands on something
  const handset = (f, { mirror = 0, light: lit = 0.5 } = {}) => {
    const { x, y, w: pw, h: ph } = f,
      p = d.photo;
    let s = lit ? halo(x, y, ph * 0.86, glow, lit) : '';
    let body = '';
    if (mirror) {
      const id = 'k' + ++uid;
      defs += `<mask id="${id}"><rect x="${N(x - pw)}" y="${N(y + ph / 2)}" width="${N(pw * 2)}" height="${N(ph * 0.42)}" fill="${paint([[0, '#fff', mirror], [1, '#fff', 0]], true)}"/></mask>`;
      body += `<g mask="url(#${id})"><image href="${esc(p.src)}" x="${N(x - pw / 2)}" y="${N(-(y + ph * 1.5))}" width="${N(pw)}" height="${N(ph)}" transform="scale(1 -1)"/></g>`;
    }
    body += `<ellipse cx="${N(x)}" cy="${N(y + ph / 2)}" rx="${N(pw * 0.6)}" ry="${N(ph * 0.022)}" fill="${paint([[0, '#000', 0.9], [1, '#000', 0]], false, true)}"/>`;
    body += `<image href="${esc(p.src)}" x="${N(x - pw / 2 + ph * 0.02)}" y="${N(y - ph / 2 + ph * 0.03)}" width="${N(pw)}" height="${N(ph)}" opacity=".55" ${filter(`<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/><feGaussianBlur stdDeviation="${N(ph * 0.03)}"/>`)}/>`;
    return s + `<g data-edit="phone">${body}<image data-handset="1" href="${esc(p.src)}" x="${N(f.left)}" y="${N(f.top)}" width="${N(pw)}" height="${N(ph)}"/></g>`;
  };
  const caps = { wg: 600, wd: 108, ls: 0.24 };
  const metal = (x1, y1, x2, y2) => {
    const id = 'k' + ++uid,
      stops = metalStops(R);
    defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${N(x1)}" y1="${N(y1)}" x2="${N(x2)}" y2="${N(y2)}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    return `url(#${id})`;
  };
  // The version: the first digit bright, the rest in the metal of the style, lit from the right.
  const lettering = (text, x, cy, W, H, a = 'start') => {
    const n = digits(text, x, cy, W, H, a);
    if (!n) return label(x, cy, W, Math.min(H * 0.5, u * 0.24), text, ink, { ...heavy, a }, 2, 0.35);
    const dot = n.digits.indexOf('.'),
      head = shapeOf(dot > 0 ? n.digits.slice(0, dot) : n.digits),
      tail = dot > 0 ? shapeOf(n.digits.slice(dot)) : null,
      shift = ((head.ratio * 100 - 14) * n.h) / 100;
    let body = `<path ${n.at} fill-rule="evenodd" d="${head.path}" fill="${paint(brightStops(R), true)}"/>`;
    if (tail)
      body += `<path transform="translate(${N(n.x + shift)} ${N(cy - n.h / 2)}) scale(${n.h / 100})" fill-rule="evenodd" d="${tail.path}" fill="${metal(0, 100, tail.ratio * 100, 0)}"/>`;
    return asVersion(`<g ${blur(u * 0.018)} opacity="${light ? 0.12 : 0.6}">${n.body('#000')}</g><g data-frame="1">${body}${n.suffix(light ? R.p[30] : R.p[87])}</g>`);
  };
  // the main lettering in a field: the version, or the headline on up to two lines when there is none
  const bigText = (x, cy, W, H, a = 'start') =>
    v ? lettering(v, x, cy, W, H, a) : label(x, cy, W, Math.min(H * 0.42, u * 0.2), clean(d.title) || firstDevice(d), ink, { ...heavy, a }, 2, 0.4);
  // a line of facts with small headings
  const facts = (x, y, W, size, a = 'start', most = 3) => {
    const items = [
      ['Device', firstDevice(d)],
      ['System', clean(d.tag)],
      ['Codename', clean(d.codename)],
      ['Maintainer', clean(d.maintainer)],
    ].filter((i) => i[1]);
    const gap = size * 1.3,
      all = items.slice(0, most).map(([k, t]) => {
        const width = Math.max(measure(t, { wg: 700 }) * size, measure(k.toUpperCase(), caps) * size * 0.5);
        return [k, t, width];
      }),
      fit = (n) => Math.min(1, W / (all.slice(0, n).reduce((s, p) => s + p[2], 0) + gap * 2 * (n - 1)));
    // rather fewer facts than tiny ones
    let n = all.length;
    while (n > 1 && fit(n) < (n > 2 ? 0.74 : 0.5)) n--;
    const parts = all.slice(0, n),
      total = parts.reduce((s, p) => s + p[2], 0) + gap * 2 * (n - 1),
      f = fit(n);
    let X = a === 'middle' ? x - (total * f) / 2 : a === 'end' ? x - total * f : x,
      s = '';
    parts.forEach(([k, t, width], i) => {
      if (i) s += box(X - gap * f, y - size * 1.02 * f, size * 0.055, size * 2.05 * f, 0, soft, 'opacity=".4"');
      s += label(X, y - size * 0.66 * f, width * f * 1.04 + 2, size * 0.5 * f, k.toUpperCase(), main, caps);
      s += label(X, y + size * 0.42 * f, width * f * 1.04 + 2, size * f, t, ink, { wg: 700, ls: -0.005 });
      X += (width + gap * 2) * f;
    });
    return s;
  };
  const stripes = (x, y, H, n, c, o = 0.9) =>
    Array.from({ length: n }, (_, i) => {
      const t = H * 0.02 * (n - i),
        X = x + i * H * 0.07;
      return `<path d="M${N(X + SLANT * H)} ${N(y)}h${N(t)}L${N(X + t)} ${N(y + H)}h${N(-t)}Z" fill="${c}" opacity="${N(o * (1 - i * 0.22))}"/>`;
    }).join('');
  return { key, w, h, u, d, R, wide, light, deep, ink, soft, main, glow, v, title: clean(d.title), hasPhone: (product || d.withPhone) && d.photo?.w > 0 && (!d.photo.codename || d.photo.codename === d.codename), paint, filter, blur, scene, wash, grade, vignette, halo, digits, shapeOf, asVersion, mono, handset, frame, facts, caps, stripes, bigText, lettering, done: (s) => defs + s };
}

// ---- compositions
// Under the big lettering: headline, then the facts
// the headline never comes closer to the facts than its brackets need
const under = (K, x, y1, y2, W, a = 'start', most) => bracketed(K, x, Math.min(y1, y2 - K.u * 0.094), W, a) + K.facts(x, y2, W, K.u * 0.047, a, most || (a === 'middle' ? 2 : 3));
function bracketed(K, x, y, W, a, single = false) {
  if (!K.v || !K.title) return '';
  const text = K.title.toUpperCase(),
    c = K.u * 0.026,
    z = Math.min(K.u * 0.044, (W - (a === 'middle' ? c * 5 : 0)) / measure(text, K.caps)),
    line = label(x, y, W, z, text, K.ink, { ...K.caps, a }, 1, 0.45);
  // a long headline reads better on two lines than in tiny capitals
  if (z < K.u * 0.031) {
    const o = { wg: 620, a },
      one = (W * 0.97) / measure(K.title, o);
    if (single || one > K.u * 0.036) return label(x, y, W, Math.min(one, K.u * 0.044), K.title, K.ink, o, 1, 0.5);
    // lines of about equal length, so that no word stands alone on the second one
    const half = Math.min(W, (measure(K.title, o) * K.u * 0.044 * 0.62) / 0.975);
    return label(x, y, typeset(K.title, K.u * 0.044, half, o, 2, 1).cut ? W : half, K.u * 0.044, K.title, K.ink, o, 2, 0.5);
  }
  if (a !== 'middle') return line;
  const half = (measure(text, K.caps) * z) / 2 + c * 1.5,
    t = K.u * 0.0028;
  return (
    line +
    [-1, 1]
      .map((s) => `<path d="M${N(x + s * (half - c * 0.9))} ${N(y + c * 1.25)}H${N(x + s * half)}V${N(y - c * 0.1)}" fill="none" stroke="${K.main}" stroke-width="${N(t)}" opacity=".85"/>`)
      .join('')
  );
}

// the ring of light on narrow banners: low enough to pass below the logo
const lightRing = (K) => K.scene(0.5, 0.6, K.h / K.w < 1.12 ? 1.12 : 1);
// Narrow banners: the logo, then the version down to the line `end`, always with a gap between them
function head(K, end, { a = 'middle', x = K.w / 2, W = K.w * 0.84 } = {}) {
  const { w, h } = K,
    lw = w * (h / w < 1.12 ? 0.42 : 0.5),
    LH = lh('line', lw),
    top = h * 0.036,
    from = top + LH + h * 0.028;
  return K.mono(x, top + LH / 2, lw, a) + K.bigText(x, (from + end) / 2, W, end - from, a);
}

HEROES.titan = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep } = K;
  let s = box(0, 0, w, h, 0, deep) + K.scene(wide ? (K.hasPhone ? 0.8 : 0.74) : 0.5, 0.5, K.hasPhone ? 1.12 : 1) + K.grade(0.45);
  const left = w * 0.045;
  if (wide) {
    s += K.wash([[0, deep, 0.9], [0.42, deep, 0.6], [0.72, deep, 0.05], [1, deep, 0]]) + K.wash([[0, deep, 0.5], [0.3, deep, 0], [0.7, deep, 0], [1, deep, 0.8]], true);
    let W = w * 0.5;
    if (K.hasPhone) {
      const f = K.frame({ right: w * 0.955, y: h * 0.5, H: h * 0.88, W: w * 0.38 });
      s += K.handset(f);
      W = f.left - left - w * 0.03;
    }
    return K.done(s + launchCopy(K, left, W, h * .06, h * .88));
  }
  s += K.wash([[0, deep, 0.88], [0.3, deep, 0.25], [0.6, deep, 0.05], [0.84, deep, 0.95], [1, deep]], true);
  if (K.hasPhone) {
    const f = K.frame({ x: w / 2, bottom: h * 0.785, H: h * 0.445, W: w * 0.74 });
    s += K.handset(f) + head(K, Math.min(f.top - h * 0.03, h * 0.33));
  } else s += head(K, h * 0.43);
  return K.done(s + under(K, w / 2, h * 0.845, h * 0.925, w * 0.86, 'middle'));
};
HEROES.window = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep, v, light } = K;
  if (K.hasPhone || !v) return HEROES.titan(S, key, product);
  let s = box(0, 0, w, h, 0, deep) + (light ? K.halo(w / 2, h * 0.48, w * 0.6, K.R.p[80], 0.7) : K.scene(0.5, 0.5, 1.4, `opacity=".3" ${K.blur(u * 0.03)}`) + K.grade(0.6) + K.vignette(0.9));
  const cy = h * (wide ? 0.46 : 0.42),
    n = K.digits(v, w / 2, cy, w * 0.88, h * (wide ? 0.49 : 0.36), 'middle'),
    ground = K.paint(light ? [[0, K.R.p[50]], [1, K.R.p[30]]] : [[0, K.R.p[50]], [0.6, K.R.p[30]], [1, K.R.p[50]]], true);
  if (!n) return HEROES.poster(S, key, product);
  // every digit gets the scene with its subject in the middle, or half of the number would stay dark
  const panes = n.each((path, cx) => {
    const H = n.h * (K.key === 'accretion' ? 1.3 : 1.9),
      W = H * 2;
    return clip(path, box(0, 0, w, h, 0, ground) + `<image href="${SCENES[K.key]}" x="${N(cx - W * 0.735)}" y="${N(cy - H / 2)}" width="${N(W)}" height="${N(H)}" preserveAspectRatio="none"${light ? ' opacity=".8"' : ''} style="mix-blend-mode:screen"/>`);
  });
  s += K.asVersion(
    `<g ${K.blur(u * 0.055)} opacity="${light ? 0.3 : 0.5}">${n.body(K.glow)}</g>` + panes + n.body('none', `data-frame="1" stroke="${K.R.p[light ? 30 : 90]}" stroke-width="${light ? 0.9 : 0.5}"`) + n.suffix(K.R.p[light ? 30 : 90]),
  );
  s += K.mono(w / 2, h * (wide ? 0.115 : 0.1), u * (wide ? 0.52 : 0.6), 'middle');
  return K.done(s + under(K, w / 2, h * (wide ? 0.795 : 0.72), h * (wide ? 0.905 : 0.84), w * 0.84, 'middle'));
};
HEROES.slash = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep } = K;
  let s = box(0, 0, w, h, 0, deep);
  if (!wide) {
    const y = h * 0.335,
      H = h * 0.42,
      t = w * 0.075;
    s += K.scene(0.5, 0.5, 1.4, `opacity=".2" ${K.blur(u * 0.03)}`) + K.grade(0.6);
    s += clip(`<path d="M0 ${N(y + t)}L${w} ${N(y - t)}V${N(y + H - t)}L0 ${N(y + H + t)}Z"/>`, box(0, 0, w, h, 0, '#04050a') + K.scene(0.5, 0.54, 0.86, 'opacity="1"') + K.grade(0.35));
    [K.main, K.glow].forEach((c, i) => {
      const o = w * 0.02 * (i + 1);
      s += `<path d="M0 ${N(y + t - o)}L${w} ${N(y - t - o)}v${N(w * 0.008)}L0 ${N(y + t - o + w * 0.008)}Z" fill="${c}"/>`;
    });
    s += head(K, h * 0.28, { a: 'start', x: w * 0.07, W: w * (h / w < 1.12 ? 0.5 : 0.6) });
    if (K.hasPhone) s += K.handset(K.frame({ x: w * 0.5, y: h * 0.55, H: h * 0.4, W: w * 0.68 }), { light: 0.3 });
    return K.done(s + under(K, w * 0.07, h * 0.86, h * 0.935, w * 0.86));
  }
  s += K.scene(0.3, 0.5, 1.4, `opacity=".16" ${K.blur(u * 0.03)}`) + K.grade(0.6);
  const lean = SLANT * h,
    f = K.hasPhone ? K.frame({ right: w * 0.955, y: h * 0.5, H: h * 0.86, W: w * 0.36 }) : null,
    X = f ? f.left - lean - w * 0.02 : w * 0.56 - lean / 2;
  s += clip(`<path d="M${N(X + lean)} 0H${w}V${h}H${N(X)}Z"/>`, box(0, 0, w, h, 0, '#04050a') + K.scene(0.8, 0.5, 1.02, 'opacity="1"') + K.grade(0.35));
  s += K.stripes(X - h * 0.157, 0, h, 3, K.main);
  if (f) s += K.handset(f, { light: 0.25 });
  const left = w * 0.045,
    // the stripes lean: the lower the line, the less room it has
    room = (y) => X - h * 0.17 + SLANT * (h - y) - left - w * 0.015;
  s += K.mono(left, h * 0.125, u * 0.54);
  s += K.bigText(left, h * 0.45, /^[\d.]+$/.test(K.v) ? room(h * 0.26) : room(h * 0.7), h * 0.44);
  return K.done(s + bracketed(K, left, h * 0.765, room(h * 0.8), 'start') + K.facts(left, h * 0.9, room(h * 0.94), u * 0.047, 'start', 2));
};
HEROES.poster = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep } = K;
  if (K.hasPhone) return HEROES.floor(S, key, product);
  let s = box(0, 0, w, h, 0, deep) + K.scene(wide ? 0.72 : 0.5, 0.5, 1) + K.grade(0.35);
  const x = wide ? w * 0.36 : w / 2;
  s += wide
    ? K.wash([[0, deep, 0.7], [0.4, deep, 0.42], [0.72, deep, 0], [1, deep, 0]]) + K.wash([[0, deep, 0.35], [0.4, deep, 0], [0.7, deep, 0.1], [1, deep, 0.8]], true)
    : K.wash([[0, deep, 0.85], [0.34, deep, 0.2], [0.6, deep, 0], [0.8, deep, 0.85], [1, deep]], true);
  if (wide) return K.done(s + launchCopy(K, w * .065, w * .48, h * .055, h * .89));
  s += K.mono(x, h * (wide ? 0.15 : 0.1), u * (wide ? 0.5 : 0.62), 'middle');
  s += K.bigText(x, h * (wide ? 0.47 : 0.33), wide ? w * 0.6 : w * 0.84, h * (wide ? 0.42 : 0.24), 'middle');
  return K.done(s + under(K, x, h * (wide ? 0.765 : 0.8), h * (wide ? 0.9 : 0.9), wide ? w * 0.6 : w * 0.86, 'middle'));
};
HEROES.floor = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep, main } = K;
  if (!K.hasPhone) return HEROES.titan(S, key, product);
  let s = box(0, 0, w, h, 0, deep) + (!wide && key === 'stage' ? lightRing(K) : K.scene(wide ? 0.74 : 0.5, 0.46, 1.1)) + K.grade(0.45);
  const ground = h * (wide ? 0.87 : 0.745);
  s += K.wash([[0, deep, 0.4], [0.35, deep, 0], [(ground / h) * 0.95, deep, 0.2], [ground / h + 0.015, deep, 0.86], [1, deep, 0.97]], true);
  if (wide) {
    s += K.wash([[0, deep, 0.88], [0.42, deep, 0.5], [0.7, deep, 0], [1, deep, 0]]);
    const f = K.frame({ right: w * 0.945, bottom: ground, H: h * 0.79, W: w * 0.37 }),
      left = w * 0.045,
      // the ring of light behind the phone stays free of the digits
      W = Math.min(f.left - left - w * 0.035, ['stage', 'saturn'].includes(K.key) ? w * 0.44 : w);
    s += box(f.left - w * 0.08, ground, f.w + w * 0.13, h * 0.0025, 0, K.paint([[0, main, 0], [0.5, main, 1], [1, main, 0]]));
    s += K.handset(f, { mirror: 0.4, light: 0.6 });
    return K.done(s + launchCopy(K, left, W, h * .06, h * .88));
  }
  const f = K.frame({ x: w / 2, bottom: ground, H: h * 0.42, W: w * 0.7 });
  s += box(w * 0.1, ground, w * 0.8, h * 0.002, 0, K.paint([[0, main, 0], [0.5, main, 1], [1, main, 0]]));
  s += K.handset(f, { mirror: 0.3, light: 0.6 });
  s += head(K, Math.min(f.top - h * 0.03, h * 0.32));
  return K.done(s + under(K, w / 2, h * 0.865, h * 0.94, w * 0.86, 'middle'));
};
HEROES.podium = (S, key, product) => {
  const K = heroKit(S, 'vault', product),
    { w, h, u, wide, deep } = K;
  if (!K.hasPhone || K.d.scene) return HEROES.floor(S, key, product);
  // measured in the picture: centre of the podium at 72.8 %, its surface at 76.9 %
  const H = wide ? Math.max(h, w / 2) : h * 0.62,
    W = H * 2,
    x = wide ? w - W : w / 2 - W * 0.728,
    y = wide ? (h - H) / 2 : h * 0.295,
    stand = y + H * 0.769,
    cx = x + W * 0.728;
  let s = box(0, 0, w, h, 0, deep) + `<image data-scene="vault" href="${SCENES.vault}" x="${N(x)}" y="${N(y)}" width="${N(W)}" height="${N(H)}" preserveAspectRatio="none"${K.light ? ' opacity=".5"' : ''}/>` + K.grade(0.3);
  if (wide) {
    const f = K.frame({ x: cx, bottom: stand, H: stand - h * 0.05, W: w * 0.38 }),
      left = w * 0.045,
      room = Math.min(f.left, cx - W * 0.212) - left - w * 0.02;
    s += K.wash([[0, deep, 0.9], [0.45, deep, 0.35], [0.62, deep, 0], [1, deep, 0]]);
    s += K.handset(f, { light: 0.35 });
    return K.done(s + launchCopy(K, left, room, h * .06, h * .88));
  }
  // on narrow banners the picture ends before the edge: let it fade out instead
  const end = (x + W) / w;
  // on light ground the dark picture would stand there as a grey block: only the light around the podium stays
  if (K.light)
    s += box(-w, y - h * 0.02, w * 3, H + h * 0.04, 0, deep, 'opacity=".25"') + box(-w * 0.12, y - h * 0.02, w * 1.24, H + h * 0.04, 0, K.paint([[0, deep, 0], [0.45, deep, 0.1], [0.8, deep, 0.75], [1, deep, 1]], false, true));
  if (end < 1) s += K.wash([[0, deep, 0], [end - 0.34, deep, 0], [end - 0.02, deep, 1], [1, deep, 1]]);
  s += K.wash([[0, deep], [(y / h) * 1.02, deep], [0.46, deep, 0], [0.76, deep, 0], [0.84, deep, 0.95], [1, deep]], true);
  const f = K.frame({ x: cx, bottom: stand, H: stand - h * 0.32, W: w * 0.72 });
  s += K.handset(f, { light: 0.35 }) + head(K, Math.min(f.top - h * 0.03, h * 0.32));
  return K.done(s + under(K, w / 2, h * 0.875, h * 0.945, w * 0.86, 'middle'));
};
HEROES.emblem = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep, glow } = K;
  if (K.hasPhone) return HEROES.titan(S, key, product);
  let s = box(0, 0, w, h, 0, deep) + (!wide && key === 'stage' ? lightRing(K) : K.scene(wide ? 0.735 : 0.5, 0.5, 1)) + K.grade(0.4);
  const size = wide ? Math.min(w * 0.3, h * 0.66) : w * (key === 'stage' ? 0.44 : h / w < 1.12 ? 0.5 : 0.58),
    cx = wide ? w * 0.735 : w / 2,
    cy = h * (wide ? 0.5 : 0.53);
  s += wide ? K.wash([[0, deep, 0.9], [0.4, deep, 0.6], [0.66, deep, 0], [1, deep, 0]]) : K.wash([[0, deep, 0.92], [0.3, deep, 0.2], [0.66, deep, 0], [0.84, deep, 0.94], [1, deep]], true);
  s += K.halo(cx, cy, size * 0.75, glow, 0.6);
  const M = `<path transform="translate(${N(cx - size / 2)} ${N(cy - lh('mark', size) / 2)}) scale(${size / MONO.mark.w})" d="${MONO.mark.path}" fill="${glow}" fill-rule="evenodd"/>`;
  s += `<g ${K.blur(u * 0.035)} opacity=".9" pointer-events="none">${M}</g>` + logo('mark', cx - size / 2, cy - lh('mark', size) / 2, size, K.R, S.logo);
  if (wide) {
    const left = w * 0.045,
      W = cx - size / 2 - left - w * 0.03;
    return K.done(s + K.mono(left, h * 0.125, Math.min(u * 0.54, W)) + K.bigText(left, h * 0.48, W, h * 0.45) + under(K, left, h * 0.79, h * 0.91, W));
  }
  return K.done(s + head(K, Math.min(cy - lh('mark', size) / 2 - h * 0.035, h * 0.33)) + under(K, w / 2, h * 0.82, h * 0.905, w * 0.86, 'middle'));
};

function releaseMark(K, x, y, room, size, a = 'start') {
  if (!K.v) return '';
  const face = { wg: 640, ls: -.024, a };
  const z = Math.min(size, room * .96 / measure(K.v, face));
  return K.asVersion(T(x, y + z * .345, z, K.v, K.main, face));
}

// Official site masthead. A short release number stays attached to the wordmark.
// The two lines below follow the same hierarchy as the homepage's two-tone headline.
function launchCopy(K, x, W, top, H) {
  const { title, ink, main, soft, d } = K;
  const unit = Math.min(W / 1.04, H);
  const width = Math.min(unit * .50, W * .56);
  const y = top + H * .12;
  let s = K.mono(x, y, width);
  const start = x + width + unit * .054;
  s += releaseMark(K, start, y, W - start + x, unit * .092);
  const name = firstDevice(d), tag = clean(d.tag);
  const primary = name || title;
  const secondary = name && title ? title : tag;
  s += label(x, top + H * .45, W, unit * .185, primary, ink, { wg: 720, ls: -.042 }, 1, .25);
  s += label(x, top + H * .64, W, unit * .092, secondary, main, { wg: 640, ls: -.025 }, 1, .34);
  if (tag && secondary !== tag) s += label(x, top + H * .865, W, unit * .063, tag, soft, { wg: 490, ls: -.012 });
  return s;
}

// Elliptical tracks and four-point stars from the site's Synk Lab visual language.
function satellites(K, x, y, r) {
  let s = K.halo(x, y, r * 1.42, K.glow, K.light ? .19 : .22);
  for (const angle of [-36, -24, -12]) {
    s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .54}" transform="rotate(${angle} ${x} ${y})" fill="none" stroke="${K.main}" stroke-width="${r * .003}" opacity=".21"/>`;
  }
  for (const [dx, dy, size] of [[-.75,-.44,.053],[.66,-.72,.035],[.88,.34,.052],[-.32,.72,.027]]) {
    const a = size * r;
    s += `<path transform="translate(${x + r*dx} ${y + r*dy}) scale(${a})" fill="${K.main}" d="M0 -1 Q.08 -.08 1 0 Q.08 .08 0 1 Q-.08 .08 -1 0 Q-.08 -.08 0 -1"/>`;
  }
  return s;
}

HEROES.home = (S, key, product) => {
  const K = heroKit(S, key, product);
  const { w, h, wide, light, deep } = K;
  const x = w * (wide ? .745 : .5), y = h * (wide ? .5 : .322);
  const r = wide ? Math.min(w * .24, h * .53) : Math.min(w * .455, h * .31);
  let s = box(0, 0, w, h, 0, light ? '#faf9ff' : '#0b0b11');
  if (K.key !== 'stage' || K.d.scene) {
    s += K.scene(x / w, y / h, wide ? 1 : 1.08, `opacity="${light ? .24 : .87}"`);
    s += K.wash(wide ? [[0,deep,.96],[.36,deep,.84],[.75,deep,.03]] :
      [[0,deep,.12],[.35,deep,.13],[.59,deep,.96],[1,deep,1]], !wide);
  }
  s += satellites(K, x, y, r);
  if (K.hasPhone) {
    const f = K.frame({ x, y, H: r * 1.48, W: r * 1.2 });
    s += K.handset(f, { light: .16 });
  } else if (product || K.d.withPhone) {
    const size = r * .96;
    s += logo('mark', x - size / 2, y - lh('mark', size) / 2, size, K.R, S.logo);
  }
  return K.done(s + (wide ? launchCopy(K, w*.065, w*.445, h*.06, h*.88)
    : launchCopy(K, w*.075, w*.85, h*.555, h*.425)));
};

// GROUPS.Phone determines which scenes use a handset.
const CAST = `
Penumbra home limb | Phone home stage | Cold forge slash fold | Moonrise poster alpine | Spotlight podium vault
Singularity titan accretion | Optical glass window glass | Equinox poster equinox | Obsidian window lava | Polar night poster polar
Lightbox slash glass | After dark titan quasar | Phone orbit floor perigee | Carbon slash fold | Monolith podium vault
Event horizon emblem stage | Signal titan lava | Stardust titan quasar | Echo emblem fold | Meridian floor limb
Reflection floor equinox | Silverline titan alloy | Zenith slash perigee | Northstar floor polar
Orbit emblem saturn | Horizon window perigee | Eclipse emblem limb | Comet titan drift | Black hole window accretion
Aurora window polar | Poster window plume | First light titan perigee | Spiral galaxy window quasar | Liquid alloy window alloy
Supernova titan plume | Starlanes slash drift | Deep field poster relay | Titanium window fold | Silver disc slash foundry
Studio glow titan polar | Stage lights titan equinox | Record slash foundry | Blueprint titan relay
Comet core window drift | Prism core window prism | Disc core window foundry | Moon core window alpine | Ring core window saturn
Galaxy slash slash quasar | Lava slash slash lava | Polar slash slash polar | Nebula slash slash plume | Gravity slash slash accretion
Alloy slash slash alloy | Summit slash slash alpine | Polar mark emblem polar | Galaxy mark emblem quasar | Lava mark emblem lava
Nebula phone floor plume | Comet phone floor drift | Saturn phone floor saturn | Alloy phone slash alloy
`
  .trim()
  .split(/\n| \| /)
  .map((line) => line.trim().match(/^(.+) (\w+) (\w+)$/).slice(1));
for (const [name, form, key] of CAST) {
  const shows = GROUPS.Phone.includes(name);
  EDITIONS[name] = [key, 'hero', shows];
  LAYOUT[name] = (S) => HEROES[form](S, key, shows);
}
