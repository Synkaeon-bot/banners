// The large compositions. Each one is a function of the scene, the look and the canvas:
//   titan   the version fills the banner, the phone stands in front of it
//   window  the version is a window into the scene
//   slash   the scene in slanted fields, in the angle of the logo
//   poster  the scene alone, wide lettering above and below
//   floor   the phone on a mirror, the version glowing beside it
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
  const v = clean(d.version),
    numeric = /^[\d.]+$/.test(v);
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
  const thin = d.number === 'thin',
    face = { wg: thin ? 330 : 840, wd: thin ? 100 : 106, ls: FACE === DEFAULT_FACE ? -0.055 : -0.012 };
  // the version at a given height or width, as { x, w, h, body(fill), text }
  const numeral = (text, x, cy, maxW, maxH, a = 'start') => {
    if (/^[\d.]+$/.test(text) && (!d.number || d.number === 'speed')) {
      const { path, ratio } = shapeOf(text),
        H = Math.min(maxH, maxW / ratio),
        W = H * ratio,
        X = a === 'middle' ? x - W / 2 : a === 'end' ? x - W : x;
      return { x: X, w: W, h: H, body: (fill, more = '') => `<path transform="translate(${N(X)} ${N(cy - H / 2)}) scale(${H / 100})" d="${path}" fill="${fill}" fill-rule="evenodd" ${more}/>` };
    }
    const z = Math.min(maxH / 0.74, (maxW * 0.97) / measure(text, face)),
      W = measure(text, face) * z,
      X = a === 'middle' ? x - W / 2 : a === 'end' ? x - W : x;
    return { x: X, w: W, h: z * 0.72, body: (fill, more = '') => T(X, cy + z * 0.355, z, text, fill, { ...face, x2: more }) };
  };
  const steel = () => paint(light ? [[0, R.p[30]], [0.5, R.p[50]], [1, R.p[20]]] : [[0, '#ffffff'], [0.48, '#ffffff'], [1, R.p[87]]], true);
  const flame = () => paint(light ? [[0, R.p[50]], [1, R.p[30]]] : [[0, R.p[95]], [0.35, R.p[80]], [1, R.p[60]]], true);
  const look = () =>
    d.number === 'color' ? flame() : d.number === 'glass' ? paint([[0, ink], [1, main]], true) : thin ? ink : steel();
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
  const caps = { wg: 640, wd: 104, ls: 0.105 };
  // the main lettering in a field: the version, or the headline on up to two lines when there is none
  const bigText = (x, cy, W, H, a = 'start') => {
    if (!v) return label(x, cy, W, Math.min(H * 0.42, u * 0.2), clean(d.title) || firstDevice(d), ink, { ...heavy, a }, 2, 0.4);
    const n = numeral(v, x, cy, W, H, a);
    return asVersion(n.body(look()));
  };
  // a line of facts with small headings
  const facts = (x, y, W, size, a = 'start', most = 2) => {
    const items = [
      ['Device', firstDevice(d)],
      ['System', clean(d.tag)],
      ['Codename', clean(d.codename)],
      ['Maintainer', clean(d.maintainer)],
    ].filter((i) => i[1]);
    const n = Math.min(items.length, most, 2),
      gap = size * 1.3,
      parts = items.slice(0, n).map(([k, t]) => {
        const width = Math.max(measure(t, { wg: 700 }) * size, measure(k.toUpperCase(), caps) * size * 0.61);
        return [k, t, width];
      });
    const total = parts.reduce((s, p) => s + p[2], 0) + gap * 2 * (n - 1),
      f = Math.min(1, W / total);
    let X = a === 'middle' ? x - (total * f) / 2 : a === 'end' ? x - total * f : x,
      s = '';
    parts.forEach(([k, t, width], i) => {
      if (i) s += box(X - gap * f, y - size * 1.02 * f, size * 0.055, size * 2.05 * f, 0, soft, 'opacity=".4"');
      s += label(X, y - size * 0.62 * f, width * f * 1.04 + 2, size * 0.61 * f, k.toUpperCase(), main, caps);
      s += label(X, y + size * 0.42 * f, width * f * 1.04 + 2, size * f, t, ink, { wg: 700, ls: -0.005 });
      X += (width + gap * 2) * f;
    });
    return s;
  };
  const stripes = (x, y, H, n, c, o = 0.9) =>
    Array.from({ length: n }, (_, i) => {
      const t = H * 0.028 * (n - i),
        X = x + i * H * 0.075;
      return `<path d="M${N(X + SLANT * H)} ${N(y)}h${N(t)}L${N(X + t)} ${N(y + H)}h${N(-t)}Z" fill="${c}" opacity="${N(o * (1 - i * 0.22))}"/>`;
    }).join('');
  return { key, logoDigits: numeric && (!d.number || d.number === 'speed'), w, h, u, d, R, wide, light, deep, ink, soft, main, glow, v, numeric, title: clean(d.title), hasPhone: (product || d.withPhone) && d.photo?.w > 0 && (!d.photo.codename || d.photo.codename === d.codename), paint, filter, blur, scene, wash, grade, vignette, halo, numeral, shapeOf, steel, flame, asVersion, mono, handset, frame, facts, caps, stripes, bigText, done: (s) => defs + s };
}

// ---- compositions
// Under the big lettering: headline, then the facts
const under = (K, x, y1, y2, W, a = 'start', most) =>
  (K.v ? label(x, y1, W, K.u * 0.066, K.title, K.ink, { ...K.caps, a }, 1, 0.5) : '') + K.facts(x, y2, W, K.u * 0.056, a, most);

HEROES.titan = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep } = K;
  let s = box(0, 0, w, h, 0, deep) + K.scene(wide ? (K.hasPhone ? 0.8 : 0.74) : 0.5, 0.5, K.hasPhone ? 1.12 : 1) + K.grade(0.45);
  const left = w * 0.045;
  if (wide) {
    s += K.wash([[0, deep, 0.9], [0.42, deep, 0.67], [K.hasPhone ? 0.67 : 0.55, deep, 0.52], [0.76, deep, 0.03], [1, deep, 0]]) + K.wash([[0, deep, 0.5], [0.3, deep, 0], [0.7, deep, 0], [1, deep, 0.8]], true);
    let W = w * 0.5;
    if (K.hasPhone) {
      const f = K.frame({ right: w * 0.955, y: h * 0.5, H: h * 0.88, W: w * 0.38 });
      s += K.handset(f);
      W = f.left - left - w * 0.03;
    }
    s += K.mono(left, h * 0.115, Math.min(u * 0.54, W * 0.8));
    s += K.bigText(left, h * 0.485, W, h * 0.5);
    return K.done(s + under(K, left, h * 0.805, h * 0.92, W));
  }
  s += K.wash([[0, deep, 0.88], [0.3, deep, 0.25], [0.6, deep, 0.05], [0.84, deep, 0.95], [1, deep]], true);
  s += K.mono(w / 2, h * 0.07, w * 0.5, 'middle');
  s += K.bigText(w / 2, h * (K.hasPhone ? 0.215 : 0.29), w * 0.86, h * (K.hasPhone ? 0.19 : 0.28), 'middle');
  if (K.hasPhone) s += K.handset(K.frame({ x: w / 2, bottom: h * 0.79, H: h * 0.445, W: w * 0.74 }));
  return K.done(s + under(K, w / 2, h * 0.845, h * 0.925, w * 0.86, 'middle'));
};
HEROES.window = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep, v, light } = K;
  if (K.hasPhone || !v) return HEROES.titan(S, key, product);
  let s = box(0, 0, w, h, 0, deep) + K.scene(0.72, 0.5) + K.grade(0.16);
  // Leave the original texture intact between the three bands of type.
  s += K.wash([[0, deep, 0.48], [0.21, deep, 0.04], [0.37, deep, 0.54],
    [0.59, deep, 0.58], [0.71, deep, 0.19], [0.79, deep, 0.66], [1, deep, 0.93]], true);
  const n = K.numeral(v, w / 2, h * (wide ? 0.485 : 0.42), w * 0.88, h * (wide ? 0.47 : 0.36), 'middle');
  // One continuous lighting field; never tile the image in individual glyphs.
  const pane = K.paint(light ? [[0, K.R.p[20]], [1, K.R.p[40]]] : [[0, '#fff'], [0.55, K.R.p[95]], [1, K.R.p[70]]], true);
  s += K.asVersion(n.body(pane));
  s += K.mono(w / 2, h * (wide ? 0.115 : 0.1), u * (wide ? 0.52 : 0.6), 'middle');
  return K.done(s + under(K, w / 2, h * (wide ? 0.803 : 0.72), h * (wide ? 0.92 : 0.84), w * 0.84, 'middle'));
};
HEROES.slash = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep } = K;
  let s = box(0, 0, w, h, 0, deep);
  if (!wide) {
    const y = h * 0.335,
      H = h * 0.42,
      t = w * 0.075;
    s += K.scene(0.5, 0.5, 1.4, 'opacity=".12"') + K.grade(0.6);
    s += clip(`<path d="M0 ${N(y + t)}L${w} ${N(y - t)}V${N(y + H - t)}L0 ${N(y + H + t)}Z"/>`, box(0, 0, w, h, 0, '#04050a') + K.scene(0.5, 0.54, 0.86, 'opacity="1"') + K.grade(0.35));
    [K.main, K.glow].forEach((c, i) => {
      const o = w * 0.02 * (i + 1);
      s += `<path d="M0 ${N(y + t - o)}L${w} ${N(y - t - o)}v${N(w * 0.008)}L0 ${N(y + t - o + w * 0.008)}Z" fill="${c}"/>`;
    });
    s += K.mono(w * 0.07, h * 0.075, w * 0.48);
    s += K.bigText(w * 0.07, h * 0.195, w * 0.8, h * 0.14);
    if (K.hasPhone) s += K.handset(K.frame({ x: w * 0.5, y: h * 0.55, H: h * 0.4, W: w * 0.68 }), { light: 0.3 });
    return K.done(s + under(K, w * 0.07, h * 0.86, h * 0.935, w * 0.86));
  }
  s += K.scene(0.3, 0.5, 1.4, 'opacity=".12"') + K.grade(0.6);
  const lean = SLANT * h,
    f = K.hasPhone ? K.frame({ right: w * 0.955, y: h * 0.5, H: h * 0.86, W: w * 0.36 }) : null,
    X = f ? f.left - lean - w * 0.02 : w * 0.56 - lean / 2;
  s += clip(`<path d="M${N(X + lean)} 0H${w}V${h}H${N(X)}Z"/>`, box(0, 0, w, h, 0, '#04050a') + K.scene(0.8, 0.5, 1.02, 'opacity="1"') + K.grade(0.35));
  s += K.stripes(X - h * 0.19, 0, h, 3, K.main);
  if (f) s += K.handset(f, { light: 0.25 });
  const left = w * 0.045,
    // the stripes lean: the lower the line, the less room it has
    room = (y) => X - h * 0.2 + SLANT * (h - y) - left - w * 0.01;
  s += K.mono(left, h * 0.125, u * 0.54);
  s += K.bigText(left, h * 0.455, room(h * 0.7), h * 0.42);
  return K.done(s + (K.v ? label(left, h * 0.765, room(h * 0.8), u * 0.064, K.title.toUpperCase(), K.ink, K.caps, 1, 0.45) : '') + K.facts(left, h * 0.9, room(h * 0.94), u * 0.056, 'start', 3));
};
HEROES.poster = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep, ink, soft, v, title } = K;
  if (K.hasPhone) return HEROES.floor(S, key, product);
  let s = box(0, 0, w, h, 0, deep) + K.scene(0.5, 0.5, 1.1) + K.grade(0.4);
  s += K.wash(wide ? [[0, deep, 0.72], [0.36, deep, 0.05], [0.58, deep, 0], [0.8, deep, 0.7], [1, deep, 0.97]] : [[0, deep, 0.9], [0.32, deep, 0.05], [0.58, deep, 0], [0.8, deep, 0.92], [1, deep]], true);
  s += K.mono(w / 2, h * (wide ? 0.125 : 0.1), Math.min(w * 0.54, u * 0.66), 'middle');
  s += K.wash([[0, deep, 0], [0.22, deep, 0], [0.42, deep, 0.56], [0.64, deep, 0.62], [0.8, deep, 0]], true);
  s += K.bigText(w / 2, h * 0.50, w * 0.86, h * (wide ? 0.42 : 0.28), 'middle');
  return K.done(s + under(K, w / 2, h * 0.795, h * 0.92, w * 0.84, 'middle'));

};
HEROES.floor = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep, main } = K;
  if (!K.hasPhone) return HEROES.titan(S, key, product);
  let s = box(0, 0, w, h, 0, deep) + K.scene(wide ? 0.74 : 0.5, 0.46, 1.1) + K.grade(0.45);
  const ground = h * (wide ? 0.87 : 0.745);
  s += K.wash([[0, deep, 0.4], [0.35, deep, 0], [(ground / h) * 0.95, deep, 0.2], [ground / h + 0.015, deep, 0.86], [1, deep, 0.97]], true);
  if (wide) {
    s += K.wash([[0, deep, 0.88], [0.44, deep, 0.68], [0.66, deep, 0.6], [0.78, deep, 0], [1, deep, 0]]);
    const f = K.frame({ right: w * 0.945, bottom: ground, H: h * 0.79, W: w * 0.37 }),
      left = w * 0.045,
      W = f.left - left - w * 0.035;
    s += box(f.left - w * 0.08, ground, f.w + w * 0.13, h * 0.0025, 0, K.paint([[0, main, 0], [0.5, main, 1], [1, main, 0]]));
    s += K.handset(f, { mirror: 0.4, light: 0.6 });
    s += K.mono(left, h * 0.125, Math.min(u * 0.54, W));
    s += K.bigText(left, h * 0.47, W, h * 0.48, 'start');
    return K.done(s + under(K, left, h * 0.8, h * 0.92, W));
  }
  const f = K.frame({ x: w / 2, bottom: ground, H: h * 0.42, W: w * 0.7 });
  s += box(w * 0.1, ground, w * 0.8, h * 0.002, 0, K.paint([[0, main, 0], [0.5, main, 1], [1, main, 0]]));
  s += K.handset(f, { mirror: 0.3, light: 0.6 });
  s += K.mono(w / 2, h * 0.07, w * 0.5, 'middle');
  s += K.bigText(w / 2, h * 0.205, w * 0.84, h * 0.165, 'middle');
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
    s += K.mono(left, h * 0.125, Math.min(u * 0.54, room));
    s += K.bigText(left, h * 0.46, room, h * 0.46, 'start');
    return K.done(s + under(K, left, h * 0.785, h * 0.91, room, 'start', 3));
  }
  s += K.wash([[0, deep], [(y / h) * 1.02, deep], [0.46, deep, 0], [0.76, deep, 0], [0.84, deep, 0.95], [1, deep]], true);
  s += K.handset(K.frame({ x: cx, bottom: stand, H: stand - h * 0.32, W: w * 0.72 }), { light: 0.35 });
  s += K.mono(w / 2, h * 0.07, w * 0.5, 'middle') + K.bigText(w / 2, h * 0.2, w * 0.84, h * 0.17, 'middle');
  return K.done(s + under(K, w / 2, h * 0.875, h * 0.945, w * 0.86, 'middle'));
};
HEROES.emblem = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep, glow } = K;
  if (K.hasPhone) return HEROES.titan(S, key, product);
  let s = box(0, 0, w, h, 0, deep) + K.scene(wide ? 0.735 : 0.5, 0.5, 1) + K.grade(0.4);
  const size = wide ? Math.min(w * 0.36, h * 0.8) : w * 0.62,
    cx = wide ? w * 0.735 : w / 2,
    cy = h * (wide ? 0.5 : 0.53);
  s += wide ? K.wash([[0, deep, 0.9], [0.5, deep, 0.68], [0.64, deep, 0], [1, deep, 0]]) : K.wash([[0, deep, 0.92], [0.3, deep, 0.2], [0.66, deep, 0], [0.84, deep, 0.94], [1, deep]], true);
  s += K.halo(cx, cy, size * 0.75, glow, 0.6);
  const M = `<path transform="translate(${N(cx - size / 2)} ${N(cy - lh('mark', size) / 2)}) scale(${size / MONO.mark.w})" d="${MONO.mark.path}" fill="${glow}" fill-rule="evenodd"/>`;
  s += `<g ${K.blur(u * 0.035)} opacity=".9" pointer-events="none">${M}</g>` + logo('mark', cx - size / 2, cy - lh('mark', size) / 2, size, K.R, S.logo);
  if (wide) {
    const left = w * 0.045,
      W = cx - size / 2 - left - w * 0.03;
    return K.done(s + K.mono(left, h * 0.125, Math.min(u * 0.54, W)) + K.bigText(left, h * 0.48, W, h * 0.45) + under(K, left, h * 0.79, h * 0.91, W));
  }
  return K.done(s + K.mono(w / 2, h * 0.07, w * 0.5, 'middle') + K.bigText(w / 2, h * 0.21, w * 0.84, h * 0.17, 'middle') + under(K, w / 2, h * 0.82, h * 0.905, w * 0.86, 'middle'));
};

// A product editorial: keep the device in a distinct gallery on the left, with
// the brand and large release type composing the other side.
HEROES.gallery = (S, key, product) => {
  const K = heroKit(S, key, product), {w,h,u,wide,deep,main} = K;
  if (!wide) return HEROES.floor(S,key,product);
  const edge = w * 0.44, left = edge + u * 0.07, W = w - left - u * 0.07;
  let s = box(0,0,w,h,0,deep) + clip(box(0,0,edge,h,0,'#fff'), K.scene(0.77,0.5,1.08,'opacity="1" transform="translate('+w+' 0) scale(-1 1)"'));
  s += box(edge,0,w-edge,h,0,deep) + box(edge,0,u*0.008,h,0,main);
  if(K.hasPhone) s += K.handset(K.frame({x:edge*0.5,y:h*0.5,H:h*0.84,W:edge*0.83}),{light:0.18});
  s += K.mono(left, h * 0.15, Math.min(W, u * 0.65));
  if (K.v) s += label(left, h * 0.345, W, u * 0.062, K.title, main, K.caps, 1, 0.45);
  s += K.bigText(left, h * (K.v ? 0.545 : 0.485), W, h * (K.v ? 0.24 : 0.38));
  s += box(left, h * 0.752, W, u * 0.0025, 0, main, 'opacity=".45"');
  return K.done(s + K.facts(left, h * 0.867, W, u * 0.062));
};

// The header and footer frame a panoramic view with an uninterrupted skyline.
HEROES.panorama = (S, key, product) => {
  const K = heroKit(S, key, product);
  const { w, h, u, deep, ink, v } = K;
  if (!K.wide || K.hasPhone) return HEROES.titan(S, key, product);
  const x = w * 0.046;
  let s = box(0, 0, w, h, 0, deep) + K.scene(0.73, 0.46) + K.grade(0.32);
  s += K.wash([[0, deep, 0.86], [0.36, deep, 0.57], [0.59, deep, 0.52], [0.7, deep, 0]]);
  s += K.wash([[0, deep, 0.88], [0.18, deep, 0.57], [0.33, deep, 0], [0.65, deep, 0], [0.81, deep, 0.79], [1, deep, 0.96]], true);
  s += K.mono(x, h * 0.145, u * 0.68);
  if (v) s += label(w - x, h * 0.145, w * 0.46, u * 0.066, K.title, ink, { ...K.caps, a: 'end' });
  s += K.bigText(x, h * 0.625, w * 0.575, h * 0.38);
  return K.done(s + K.facts(w - x, h * 0.861, w * 0.35, u * 0.066, 'end'));
};

// Keep the product centred and the release details on opposite sides.
HEROES.triptych = (S, key, product) => {
  const K = heroKit(S, key, product);
  const { w, h, u, deep, ink } = K;
  if (!K.wide || w < h * 2.35 || !K.hasPhone) return HEROES.floor(S, key, product);
  const f = K.frame({ x: w / 2, y: h / 2, H: h * 0.84, W: w * 0.31 });
  const x = w * 0.042, W = f.left - x - u * 0.07;
  let s = box(0, 0, w, h, 0, deep) + K.scene(0.5, 0.5, 1.9) + K.grade(0.45);
  s += K.wash([[0, deep, 0.97], [0.25, deep, 0.76], [0.5, deep, 0.13], [0.75, deep, 0.77], [1, deep, 0.96]]);
  s += K.handset(f, { light: 0.48 });
  s += K.mono(x, h * 0.324, Math.min(W, u * 0.76));
  s += K.bigText(x, h * 0.61, W, h * 0.31);
  if (K.v) s += label(w - x, h * 0.384, W, u * 0.086, K.title, ink, { wg: 680, a: 'end' }, 2, 0.52);
  return K.done(s + K.facts(w - x, h * (K.v ? 0.64 : 0.5), W, u * 0.062, 'end'));
};

// ---- which style uses which. The phone stands in those of GROUPS.Phone.
const CAST = `
Penumbra titan limb | Phone gallery stage | Cold forge slash fold | Moonrise panorama alpine | Spotlight podium vault
Singularity titan accretion | Optical glass window glass | Equinox poster equinox | Obsidian window lava | Polar night poster polar
Lightbox slash glass | After dark triptych quasar | Phone orbit floor perigee | Carbon slash fold | Monolith podium vault
Event horizon emblem stage | Signal titan lava | Stardust panorama quasar | Echo emblem fold | Meridian gallery limb
Reflection floor equinox | Silverline gallery alloy | Zenith slash perigee | Northstar gallery polar
Orbit emblem saturn | Horizon poster perigee | Eclipse poster limb | Comet titan drift | Black hole poster accretion
Aurora window polar | Poster poster plume | First light panorama perigee | Spiral galaxy window quasar | Liquid alloy window alloy
Supernova titan plume | Starlanes slash drift | Deep field panorama relay | Titanium emblem fold | Silver disc slash foundry
Studio glow triptych polar | Stage lights triptych equinox | Record slash foundry | Blueprint titan relay
`
  .trim()
  .split(/\n| \| /)
  .map((line) => line.trim().match(/^(.+) (\w+) (\w+)$/).slice(1));
for (const [name, form, key] of CAST) {
  const shows = GROUPS.Phone.includes(name);
  EDITIONS[name] = [key, 'hero', shows];
  LAYOUT[name] = (S) => HEROES[form](S, key, shows);
}
