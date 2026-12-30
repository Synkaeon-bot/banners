// The large compositions. Each one is a function of the scene, the look and the canvas:
//   home    orbital artwork with a two-tone device headline
//   titan   device headline beside the landscape or handset
//   window  a framed view of the scene, paired with the device name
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
      // paint adds its gradient to defs before the mask is appended.
      const fade = paint([[0, '#fff', mirror], [1, '#fff', 0]], true);
      defs += `<mask id="${id}"><rect x="${N(x - pw)}" y="${N(y + ph / 2)}" width="${N(pw * 2)}" height="${N(ph * 0.42)}" fill="${fade}"/></mask>`;
      body += `<g mask="url(#${id})"><image href="${esc(p.src)}" x="${N(x - pw / 2)}" y="${N(-(y + ph * 1.5))}" width="${N(pw)}" height="${N(ph)}" transform="scale(1 -1)"/></g>`;
    }
    body += `<ellipse cx="${N(x)}" cy="${N(y + ph / 2)}" rx="${N(pw * 0.6)}" ry="${N(ph * 0.022)}" fill="${paint([[0, '#000', 0.9], [1, '#000', 0]], false, true)}"/>`;
    body += `<image href="${esc(p.src)}" x="${N(x - pw / 2 + ph * 0.02)}" y="${N(y - ph / 2 + ph * 0.03)}" width="${N(pw)}" height="${N(ph)}" opacity=".55" ${filter(`<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/><feGaussianBlur stdDeviation="${N(ph * 0.03)}"/>`)}/>`;
    return s + `<g data-edit="phone">${body}<image data-handset="1" href="${esc(p.src)}" x="${N(f.left)}" y="${N(f.top)}" width="${N(pw)}" height="${N(ph)}"/></g>`;
  };
  const caps = { wg: 600, wd: 108, ls: 0.095 };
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
// On narrow canvases, reserve one row for the wordmark and version, then
// fit the product name in the space above the actual handset or landscape.
function head(K, end, { a = 'middle', x = K.w / 2, W = K.w * .86 } = {}) {
  const { w, h } = K, y = h * .082, lw = w * .455;
  let s = K.mono(w * .07, y, lw);
  s += releaseMark(K, w * .93, y, w * .36, w * .069, 'end');
  const from = y + lh('line', lw) / 2 + h * .02;
  const size = Math.min(w * .121, (end - from) * .88);
  return s + label(x, (from + end) / 2, W, size, firstDevice(K.d), K.ink, { ...heavy, a }, 1, .3);
}
function footer(K, y, bottom, a = 'middle') {
  const x = K.w * (a === 'middle' ? .5 : .07);
  const W = K.w * .86;
  return label(x, K.h*y, W, K.w*.061, K.title, K.main, { wg: 680, a }, 1, .38) +
    label(x, K.h*bottom, W, K.w*.042, clean(K.d.tag), K.soft, { wg: 520, a }, 1, .48);
}

HEROES.titan = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep } = K;
  // Let the comet travel into the headline, and keep the starburst clear of it.
  const flip = wide && !K.hasPhone && ['quasar','plume'].includes(key);
  let s = box(0, 0, w, h, 0, deep) + (flip ? `<g transform="translate(${w} 0) scale(-1 1)">` : '') + K.scene(wide ? (K.hasPhone ? 0.8 : 0.74) : 0.5, 0.5, K.hasPhone ? 1.12 : 1) + (flip ? '</g>' : '') + K.grade(0.45);
  const left = w * 0.045;
  if (wide) {
    const shade = [[0,deep,.92],[.42,deep,.83],[key==='drift' ? .57:.7,deep,0],[1,deep,0]];
    s += K.wash(flip ? shade.reverse().map(([t,c,o])=>[1-t,c,o]) : shade) + K.wash([[0, deep, 0.5], [0.3, deep, 0], [0.7, deep, 0], [1, deep, 0.8]], true);
    let W = w * 0.5;
    if (K.hasPhone) {
      const f = K.frame({ right: w * 0.955, y: h * 0.5, H: h * 0.88, W: w * 0.38 });
      s += K.handset(f);
      W = f.left - left - w * 0.03;
    }
    const X = flip ? w*.53 : left;
    if (flip) W = w*.424;
    if (!K.hasPhone && ['drift','perigee','plume'].includes(key)) {
      const low = key === 'drift';
      const lw = Math.min(W*.55,u*.51);
      s += K.mono(X,h*.14,lw);
      s += releaseMark(K,X+lw+W*.05,h*.14,W*.95-lw,u*.083);
      s += label(X,h*(low ? .55:.405),W,u*.195,firstDevice(K.d),K.ink,heavy,1,.25);
      s += label(X,h*(low ? .727:.59),W,u*.077,K.title,K.main,{wg:660},1,.34);
      s += label(X,h*.86,W,u*.05,clean(K.d.tag),K.soft,{wg:520});
      return K.done(s);
    }
    const inset = key==='alloy' ? .115 : flip ? .09 : .06;
    if (key==='alloy') s += box(X,h*.742,W*.68,u*.003,0,K.paint([[0,K.main],[1,K.main,0]]));
    return K.done(s + launchCopy(K, X, W, h*inset, h*(1-2*inset)));
  }
  s += K.wash([[0, deep, 0.88], [0.3, deep, 0.25], [0.6, deep, 0.05], [0.84, deep, 0.95], [1, deep]], true);
  if (K.hasPhone) {
    const f = K.frame({ x: w / 2, bottom: h * 0.785, H: h * 0.445, W: w * 0.74 });
    s += K.handset(f) + head(K, Math.min(f.top - h * 0.03, h * 0.33));
  } else s += head(K, h * 0.43);
  return K.done(s + footer(K, 0.845, 0.925));
};
// Frame the actual scene in a lens, arch or cut corner. Reposition the subject
// inside the aperture rather than cropping the full-bleed background again.
HEROES.window = (S, key, product) => {
  const K = heroKit(S, key, product);
  if (K.hasPhone) return HEROES.titan(S, key, product);
  const { w, h, wide, deep, main, glow, light } = K;
  const reverse = ['lava', 'polar', 'alloy', 'prism', 'foundry', 'drift'].includes(key);
  const arch = key === 'alpine';
  const r = wide ? Math.min(w * .212, h * .416) : Math.min(w * .42, h * .236);
  const x = wide ? w * (reverse ? .74 : .26) : w / 2, y = h * (wide ? .5 : .292);
  const shape = (a) => {
    if (arch) return `<path d="M${x-a} ${y+a}v${-a}a${a} ${a} 0 0 1 ${2*a} 0v${a}Z"/>`;
    const polygon = points => '<polygon points="' + points.map(([dx,dy])=>[x+a*dx,y+a*dy].join(',')).join(' ') + '"/>';
    if (key === 'lava') return polygon([[-1,.32],[.28,-1],[1,-1],[1,-.27],[-.25,1],[-1,1]]);
    if (key === 'drift') return polygon([[-1,.18],[1,-1],[1,.32],[-.18,1],[-1,1]]);
    if (key === 'prism') return polygon([[0,-1],[1,-.58],[1,.58],[0,1],[-1,.58],[-1,-.58]]);
    if (key === 'polar') return [-1,0,1].map(i=>box(x+r*i*.69-a*.305,y-a*(i===0?1:.79),a*.61,a*(i===0?2:1.58),a*.305,'inherit')).join('');
    if (key === 'fold') return polygon([[-1,-.84],[1,-.84],[1,-.21],[.72,0],[1,.21],[1,.84],[-1,.84]]);
    if (key === 'alloy') return box(x-a,y-a*.81,2*a,1.62*a,a*.81,'inherit');
    if (key === 'plume') return box(x-a,y-a,2*a,2*a,0,'inherit');
    if (key === 'glass') return `<path d="M${x-a} ${y-a*.48}L${x-a*.48} ${y-a}H${x+a}V${y+a*.48}L${x+a*.48} ${y+a}H${x-a}Z"/>`;
    return `<circle cx="${x}" cy="${y}" r="${a}"/>`;
  };
  let s = box(0, 0, w, h, 0, deep) + K.halo(x, y, r * 1.66, glow, light ? .26 : .38);
  const H = r * 2.04;
  s += clip(shape(r), `<image data-scene="${K.key}" href="${SCENES[K.key]}" x="${x-H*1.47}" y="${y-H/2}" width="${2*H}" height="${H}" preserveAspectRatio="none"/>`);
  s += `<g fill="none" stroke="${main}" stroke-width="${r*.004}" opacity=".58">${shape(r*1.045)}</g>`;
  if (key === 'foundry') {
    for (const t of [1.065,1.085,1.105]) s += `<g fill="none" stroke="${main}" opacity=".36">${shape(r*t)}</g>`;
  }
  if (key === 'saturn') {
    s += circ(x + r*.739, y - r*.739, r*.038, main);
    s += circ(x - r*.905, y + r*.5225, r*.022, main);
  }
  // A centred colophon for the record sleeve, lunar arch and print poster.
  if (wide && ['foundry','alpine','plume'].includes(key)) {
    const mid = w*(reverse ? .26 : .74), W = w*.435;
    const z = Math.min(h,W), lw = z*.57;
    s += K.mono(mid,h*.14,lw,'middle');
    s += releaseMark(K,mid,h*.266,W,z*.08,'middle');
    s += label(mid,h*.5,W,z*(key==='plume' ? .25:.18),firstDevice(K.d),K.ink,{...heavy,a:'middle'},1,.25);
    s += label(mid,h*.69,W,z*.083,K.title,main,{wg:650,a:'middle'},1,.35);
    return K.done(s + label(mid,h*.86,W,z*.055,clean(K.d.tag),K.soft,{wg:490,a:'middle'}));
  }
  const inset = ['drift','fold','alloy'].includes(key) ? .12 : .046;
  return K.done(s + (wide ? launchCopy(K, w*(reverse ? .06 : .54), w*.42, h*inset, h*(1-2*inset))
    : launchCopy(K, w*.08, w*.84, h*.555, h*.42)));
};

// A cinematic title strip below the horizon leaves the middle of the image open.
HEROES.panorama = (S, key, product) => {
  const K = heroKit(S, key, product);
  if (K.hasPhone || !K.wide) return HEROES.poster(S, key, product);
  const { w, h, u, deep, ink, main, soft, d } = K;
  const m = w*.052, logoWidth = u*.54;
  let s = box(0, 0, w, h, 0, deep) + K.scene(.7, key==='alpine' ? .5:.4, key==='relay'?1:1.16) +
    K.wash([[0,deep,.86],[.3,deep,.1],[.48,deep,.04],[.78,deep,.91],[1,deep,1]], true);
  if (key === 'polar' || key === 'perigee') {
    // Place the system name in the sky so the reflection stays unobstructed.
    const lw = Math.min(logoWidth,w*.29);
    s += K.mono(m,h*.134,lw);
    s += releaseMark(K,m+lw+u*.044,h*.134,w*.31,u*.079);
    s += label(m,h*.264,w*.48,u*.051,clean(d.tag),soft,{wg:520});
    const centered = key==='polar';
    const x = centered ? w/2 : m, a = centered ? 'middle' : 'start';
    s += label(x,h*.735,w*.84,u*.157,firstDevice(d),ink,{...heavy,a},1,.28);
    return K.done(s + label(x,h*.895,w*.84,u*.066,K.title,main,{wg:650,a},1,.4));
  }
  if (key==='quasar') {
    s += K.wash([[0,deep,.66],[.48,deep,.35],[.68,deep,0]]);
    s += K.mono(m,h*.14,logoWidth);
    s += releaseMark(K,m+logoWidth+u*.045,h*.14,w*.37,u*.08);
    s += label(m,h*.68,w*.68,u*.17,firstDevice(d),ink,heavy,1,.25);
    s += label(m,h*.865,w*.53,u*.073,K.title,main,{wg:660},1,.38);
    return K.done(s + label(w-m,h*.865,w*.33,u*.05,clean(d.tag),soft,{wg:550,a:'end'}));
  }
  if (key==='relay') {
    s += box(m,h*.655,w-2*m,u*.002,0,main,'opacity=".62"');
    s += box(m,h*.651,u*.16,u*.01,0,main);
  }
  s += K.mono(m, h*.138, logoWidth);
  s += releaseMark(K, m + logoWidth + u*.05, h*.138, w*.4, u*.083);
  s += label(m, h*.806, w*.475, u*.164, firstDevice(d), ink, heavy, 1, .28);
  s += label(w-m, h*.755, w*.39, u*.076, K.title, main, { wg:690, a:'end' }, 1, .4);
  s += label(w-m, h*.867, w*.39, u*.054, clean(d.tag), soft, { wg:540, a:'end' }, 1, .45);
  return K.done(s);
};
// The cut follows the scene. Offsets are fractions of the shorter edge,
// measured away from the type area so the same path works in portrait.
function seam(K, key, length, unit, edge) {
  const profiles = {
    alpine: [[0,0],[.32,.07],[.55,-.012],[.68,.026],[1,0]],
    lava: [[0,0],[.42,.045],[.41,-.045],[.68,.03],[.67,-.014],[1,0]],
    fold: [[0,0],[.26,0],[.26,.054],[.74,.054],[.74,0],[1,0]],
    glass: [[0,.08],[.18,0],[.82,0],[1,.08]],
    alloy: [[0,0],[.5,.08],[1,0]],
  };
  const points = profiles[key] || [[0,0],[1,0]];
  const path = offset => 'M'+points.map(([t,d])=>edge(t,(d-offset)*unit)).join('L');
  const color = K.paint([[0,K.glow,.22],[.45,K.main],[1,K.glow,.4]],K.wide);
  const band = (offset,width,fill) =>
    `<path d="${path(offset)}" fill="none" stroke="${fill}" stroke-width="${unit*width}"/>`;
  let trim = band(.012,.007,color);
  if (['drift','perigee','alloy'].includes(key)) {
    for (let i=0;i<4;i++) trim += band(.032+i*.018,.011-i*.002,color);
  } else if (['polar','quasar','plume','accretion'].includes(key)) {
    trim += band(.048,.002,K.main);
    for (const t of [.15,.21,.78]) {
      const [x,y] = edge(t,-.048*unit);
      trim += circ(x,y,unit*(t===.21 ? .006 : .013),K.main);
    }
  } else trim += band(.038,.015,color);
  return {path:path(0),trim};
}

HEROES.slash = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep } = K;
  let s = box(0, 0, w, h, 0, deep);
  if (!wide) {
    const y = h * 0.335,
      H = h * 0.42,
      t = w * 0.075;
    s += K.scene(0.5, 0.5, 1.4, `opacity=".2" ${K.blur(u * 0.03)}`) + K.grade(0.6);
    const cut = seam(K,key,w,u*.53,(p,d)=>[p*w,y+t-2*p*t+d]);
    s += clip(`<path d="${cut.path}V${N(y + H - t)}L0 ${N(y + H + t)}Z"/>`, box(0, 0, w, h, 0, '#04050a') + K.scene(0.5, 0.54, 0.86, 'opacity="1"') + K.grade(0.35));
    s += cut.trim + head(K, h * .245, { a: 'start', x: w * .07, W: w * .7 });
    if (K.hasPhone) s += K.handset(K.frame({ x: w * 0.5, y: h * 0.55, H: h * 0.4, W: w * 0.68 }), { light: 0.3 });
    return K.done(s + footer(K, .863, .936, 'start'));
  }
  s += K.scene(0.3, 0.5, 1.4, `opacity=".16" ${K.blur(u * 0.03)}`) + K.grade(0.6);
  const reverse = !K.hasPhone && ['quasar', 'polar', 'alloy', 'alpine'].includes(key);
  const lean = SLANT * h,
    f = K.hasPhone ? K.frame({ right: w * 0.955, y: h * 0.5, H: h * 0.86, W: w * 0.36 }) : null,
    X = f ? f.left - lean - w * 0.02 : w * 0.56 - lean / 2;
  const cut = seam(K,key,h,u,(p,d)=>[X+lean*(1-p)+d,p*h]);
  s += clip(`<path d="${cut.path}H${w}V0Z"/>`, box(0, 0, w, h, 0, '#04050a') + K.scene(0.8, 0.5, 1.02, 'opacity="1"') + K.grade(0.35));
  s += cut.trim;
  if (reverse) s = `<g transform="translate(${w} 0) scale(-1 1)">${s}</g>`;
  if (f) s += K.handset(f, { light: 0.25 });
  const left = w * .05;
  // Width follows the diagonal at the baseline of each line.
  const room = (y) => X - h * .16 + SLANT * h * (1-y) - left - w * .025;
  const lw = Math.min(u * .56, room(.2) * .76);
  const anchor = reverse ? w - left : left, a = reverse ? 'end' : 'start';
  const compact = ['fold','drift','alpine','accretion','alloy','polar'].includes(key);
  const racing = ['lava','glass','drift','fold'].includes(key);
  const centered = ['quasar','foundry'].includes(key);
  const mid = reverse ? w-left-room(.92)/2 : left+room(.92)/2;
  const tx = centered ? mid : anchor, align = centered ? 'middle' : a;
  const space = y => centered ? room(.92) : room(y);
  const mark = compact ? Math.min(lw,room(.22)*.56) : Math.min(lw,space(.2)*.82);
  s += K.mono(tx, h * .153, mark, align);
  if (compact) {
    const dx = mark + u*.042;
    s += releaseMark(K,anchor+(reverse ? -dx : dx),h*.153,room(.22)-dx,u*.082,a);
  } else s += releaseMark(K,tx,h*.312,space(.37),u*.077,align);
  const base = compact || !K.v ? .435 : .496;
  s += label(tx,h*base,space(base+.12),u*.183,firstDevice(K.d),K.ink,{...heavy,a:align},1,.27);
  s += label(tx,h*(base+.174),space(base+.24),u*.078,K.title,K.main,{wg:650,a:align},1,.3);
  if (racing) {
    s += releaseStamp(K,anchor,h*.837,room(.92),u*.119,a);
  } else {
    const W = space(.92);
    if (centered) s += box(mid-W*.12,h*.766,W*.24,u*.003,1,K.main);
    s += label(tx,h*.861,W,u*.063,clean(K.d.tag),K.soft,{wg:540,a:align},1,.4);
  }
  return K.done(s);
};
HEROES.poster = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep } = K;
  if (K.hasPhone) return HEROES.floor(S, key, product);
  let s = box(0, 0, w, h, 0, deep) + K.scene(wide ? 0.72 : 0.5, 0.5, 1) + K.grade(0.35);
  s += wide
    ? K.wash([[0, deep, 0.7], [0.4, deep, 0.42], [0.72, deep, 0], [1, deep, 0]]) + K.wash([[0, deep, 0.35], [0.4, deep, 0], [0.7, deep, 0.1], [1, deep, 0.8]], true)
    : K.wash([[0, deep, 0.85], [0.34, deep, 0.2], [0.6, deep, 0], [0.8, deep, 0.85], [1, deep]], true);
  if (wide) {
    const x = w*.065, W = w*.43;
    s += K.mono(x,h*.15,u*.49);
    s += releaseMark(K,x+u*.54,h*.15,W-u*.54,u*.08);
    s += label(x,h*.415,W,u*.18,firstDevice(K.d),K.ink,heavy,1,.25);
    s += label(x,h*.575,W,u*.076,K.title,K.main,{wg:540,ls:-.014},1,.3);
    s += box(x,h*.75,W,h*.002,0,K.paint([[0,K.main],[1,K.main,0]]));
    s += label(x,h*.853,W,u*.046,clean(K.d.tag),K.soft,K.caps,1,.3);
    return K.done(s);
  }
  return K.done(s + head(K, h * .34) + footer(K, .83, .913));
};
HEROES.floor = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep, main } = K;
  if (!K.hasPhone) return HEROES.emblem(S, key, product);
  let s = box(0, 0, w, h, 0, deep) + (!wide && key === 'stage' ? lightRing(K) : K.scene(wide ? 0.74 : 0.5, 0.46, 1.1)) + K.grade(0.45);
  const reflection = key === 'equinox';
  const ground = h * (wide ? reflection ? .806 : .87 : .745);
  s += K.wash([[0, deep, 0.4], [0.35, deep, 0], [(ground / h) * 0.95, deep, 0.2], [ground / h + 0.015, deep, 0.86], [1, deep, 0.97]], true);
  if (wide) {
    s += K.wash([[0, deep, 0.88], [0.42, deep, 0.5], [0.7, deep, 0], [1, deep, 0]]);
    const f = K.frame({ x: w * (reflection ? .731 : .755), bottom: ground, H: h * (reflection ? .715 : .74), W: w * 0.37 }),
      left = w * 0.062,
      // the ring of light behind the phone stays free of the digits
      W = Math.min(f.left - left - w * 0.035, ['stage', 'saturn'].includes(K.key) ? w * 0.44 : w);
    s += box(f.left - w * 0.08, ground, f.w + w * 0.13, h * 0.0025, 0, K.paint([[0, main, 0], [0.5, main, 1], [1, main, 0]]));
    s += K.handset(f, { mirror: reflection ? .75 : .24, light: .4 });
    return K.done(s + launchCopy(K, left, W, h * .06, h * .88));
  }
  const f = K.frame({ x: w / 2, bottom: ground, H: h * 0.42, W: w * 0.7 });
  s += box(w * 0.1, ground, w * 0.8, h * 0.002, 0, K.paint([[0, main, 0], [0.5, main, 1], [1, main, 0]]));
  s += K.handset(f, { mirror: 0.3, light: 0.6 });
  s += head(K, Math.min(f.top - h * 0.03, h * 0.32));
  return K.done(s + footer(K, 0.865, 0.94));
};
// The Monolith handset sits inside a vertical slab of reflected light.
HEROES.pedestal = (S, key, product) => {
  const K = heroKit(S, key, product);
  if (K.d.scene) return HEROES.floor(S, key, product);
  const { w, h, wide, deep, main, glow } = K;
  const x = wide ? w*.257 : w*.5, y = h*(wide ? .5 : .29);
  const H = h*(wide ? .86 : .48), W = Math.min(w*(wide ? .398 : .78), H*.88);
  let s = box(0, 0, w, h, 0, deep) + K.halo(x, y, H*.84, glow, .21);
  const rim = K.paint([[0,main,.88],[.21,glow,.2],[.74,main,.36],[1,main,.94]],true);
  const face = K.paint([[0,glow,.1],[.52,main,.18],[1,glow,.85]],true);
  s += box(x-W/2,y-H/2,W,H,W*.07,face,`stroke="${rim}" stroke-width="${W*.004}"`);
  for (const sign of [-1,1]) {
    const edge=x+sign*W*.463;
    s += box(edge-W*.011,y-H*.433,W*.022,H*.866,W*.011,rim);
  }
  if (K.hasPhone) s += K.handset(K.frame({x,y,H:H*.82,W:W*.83}), {light:.18});
  else s += logo('mark',x-W*.32,y-lh('mark',W*.64)/2,W*.64,K.R,S.logo);
  return K.done(s + (wide ? launchCopy(K, w*.52, w*.43, h*.05, h*.9)
    : launchCopy(K, w*.075, w*.85, h*.56, h*.42)));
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
    const f = K.frame({ x: cx, bottom: stand, H: stand - h * 0.092, W: w * 0.38 }),
      left = w * 0.061,
      room = Math.min(f.left, cx - W * 0.212) - left - w * 0.02;
    s += K.wash([[0, deep, 0.9], [0.45, deep, 0.35], [0.62, deep, 0], [1, deep, 0]]);
    s += K.handset(f, { light: 0.35 });
    const mid=left+room/2, size=Math.min(u,room);
    s+=K.mono(mid,h*.196,size*.573,'middle');
    s+=releaseMark(K,mid,h*.326,room,size*.079,'middle');
    s+=center(mid,h*.515,room,size*.212,firstDevice(K.d),K.ink,{wg:715,ls:-.042},1,.25);
    s+=center(mid,h*.677,room,size*.08,K.title,K.main,{wg:550},1,.29);
    s+=center(mid,h*.812,room,size*.061,clean(K.d.tag),K.soft,{wg:490},1,.25);
    return K.done(s);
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
  return K.done(s + footer(K, 0.875, 0.945));
};
HEROES.emblem = (S, key, product) => {
  const K = heroKit(S, key, product),
    { w, h, u, wide, deep, glow } = K;
  if (K.hasPhone) return HEROES.titan(S, key, product);
  const flip = wide && ['fold','quasar','saturn'].includes(key);
  let s = box(0, 0, w, h, 0, deep) + (flip ? `<g transform="translate(${w} 0) scale(-1 1)">` : '') + (!wide && key === 'stage' ? lightRing(K) : K.scene(wide ? 0.735 : 0.5, 0.5, 1)) + K.grade(0.4);
  const size = wide ? Math.min(w*.3,h*({stage:.51,polar:.39,limb:.49,saturn:.435,quasar:.52}[key] || .66)) : w * (key === 'stage' ? 0.44 : h / w < 1.12 ? 0.5 : 0.58),
    cx = wide ? w * (flip ? .265 : .735) : w / 2,
    cy = h * (wide ? ({stage:.456,polar:.34,limb:.406,quasar:.47}[key] || .5) : .53);
  s += wide ? K.wash([[0, deep, 0.9], [0.4, deep, 0.6], [0.66, deep, 0], [1, deep, 0]]) : K.wash([[0, deep, 0.92], [0.3, deep, 0.2], [0.66, deep, 0], [0.84, deep, 0.94], [1, deep]], true);
  if (flip) s += '</g>';
  s += K.halo(cx, cy, size * 0.75, glow, 0.6);
  const M = `<path transform="translate(${N(cx - size / 2)} ${N(cy - lh('mark', size) / 2)}) scale(${size / MONO.mark.w})" d="${MONO.mark.path}" fill="${glow}" fill-rule="evenodd"/>`;
  s += `<g ${K.blur(u * 0.035)} opacity=".9" pointer-events="none">${M}</g>` + logo('mark', cx - size / 2, cy - lh('mark', size) / 2, size, K.R, S.logo);
  if (wide) {
    const left = w * (flip ? .544 : .045),
      W = flip ? w*.41 : Math.min(w*.513,cx - size / 2 - left - w * 0.03);
    if (key==='polar' || key==='limb') {
      s += K.wash([[0,deep,0],[.54,deep,0],[.78,deep,.89],[1,deep,.95]],true);
      s += K.mono(left,h*.13,u*.49);
      s += releaseMark(K,left+u*.54,h*.13,w*.31,u*.084);
      s += label(left,h*.84,w*.475,u*.158,firstDevice(K.d),K.ink,heavy,1,.28);
      s += label(w-left,h*.796,w*.39,u*.072,K.title,K.main,{wg:690,a:'end'},1,.4);
      return K.done(s + label(w-left,h*.902,w*.39,u*.05,clean(K.d.tag),K.soft,{wg:540,a:'end'},1,.45));
    }
    if (key==='lava') s += box(left,h*.281,u*.14,u*.009,0,K.main);
    if (key==='fold') return K.done(s + launchCopy(K,left,W,h*.125,h*.75));
    return K.done(s + launchCopy(K, left, W, h * .06, h * .88));
  }
  return K.done(s + head(K, Math.min(cy - lh('mark', size) / 2 - h * 0.035, h * 0.33)) + footer(K, 0.82, 0.905));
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

// Anchor the actual product to the ledge in the lunar plate. Crop the sky
// first on ultrawide canvases and keep the sunrise outside the phone.
HEROES.lunar = (S, key, product) => {
  const K = heroKit(S, key, product);
  const { w, h, wide, u, light, deep, main, ink, soft, d } = K;
  const square = !wide && h/w < 1.2;
  const ground = h*(wide ? .82 : square ? .53 : .553);
  const H = Math.max(w/2, ground/.81);
  const x = w*(wide ? .688 : .482);
  const X = Math.min(0, Math.max(w-2*H, x-1.34*H));
  let s = box(0, 0, w, h, 0, deep);
  if (K.key === key) {
    s += `<image data-scene="${key}" href="${SCENES[key]}" x="${X}" y="${ground-H*.81}"
      width="${2*H}" height="${H}" preserveAspectRatio="none"/>`;
  } else s += K.scene(x/w, .44, 1, 'opacity="1"');
  if (wide) {
    s += K.wash([[0, deep, 1], [.31, deep, light ? .98 : .48], [.54, deep, 0]]);
    if (light) s += K.wash([[0, deep, 1], [.41, deep, .95], [.57, deep, 0]]);
  } else {
    s += K.wash([[0, deep, 0], [.495, deep, 0], [.634, deep, 1], [1, deep, 1]], true);
  }
  if (K.hasPhone) {
    const f=K.frame({x, bottom:ground, H:h*(wide ? .71:square ? .464 : .488), W:w*(wide ? .305 : .68)});
    s += K.handset(f, {light : .15});
  }
  const left=w*(wide ? .058 : .073), W=w*(wide ? .43 : .854);
  const unit = wide ? Math.min(u, W*1.12) : Math.min(w*.83, h*.48);
  const top = wide ? 0 : h*.595, height = h-top;
  const mark = Math.min(unit*.49, W*.58);
  const by = top+height*.155;
  s += K.mono(left, by, mark);
  const dx=mark+unit*.044;
  s += releaseMark(K, left+dx, by, W-dx, unit*.078);
  const name = firstDevice(d);
  s += label(left, top+height*.438, W, unit*.197, name || K.title, light ? ink : K.paint([[0,ink],[.54,ink],[1,main]],true), {wg : 735, ls:-.037}, 1, .26);
  if (name) s += label(left, top+height*.619, W, unit*.079, K.title, main, {wg : 580, ls:-.018}, 1, .3);
  s += label(left, top+height*.845, W, unit*.062, clean(d.tag), soft, {wg : 520, ls:-.008}, 1, .35);
  return K.done(s);
};

HEROES.home = (S, key, product) => {
  const K = heroKit(S, key, product);
  const { w, h, wide, light, deep } = K;
  const x = w * (wide ? .745 : .5), y = h * (wide ? .5 : .322);
  const r = wide ? Math.min(w * .24, h * .53) : Math.min(w * .455, h * .31);
  let s = box(0, 0, w, h, 0, light ? '#faf9ff' : '#0b0b11');
  if (K.key !== 'stage' || K.d.scene) {
    s += K.scene(x / w, y / h, wide ? 1 : 1.08, `opacity="${light ? .45 : .87}"`);
    s += K.wash(wide ? [[0,deep,.96],[.36,deep,.84],[.75,deep,.03]] :
      [[0,deep,.12],[.35,deep,.13],[.59,deep,.96],[1,deep,1]], !wide);
  }
  if (key === 'stage') {
    const rim=K.paint([[0,K.main,.9],[.39,K.glow,.12],[.74,K.glow,.42],[1,K.main,.96]],true);
    s += K.halo(x,y,r*1.39,K.glow,.48);
    s += circ(x,y,r*.84,K.paint([[0,K.main,.46],[.83,K.glow,.23],[1,K.main,.06]],false,true),
      `stroke="${rim}" stroke-width="${r*.009}"`);
    s += circ(x,y,r*.905,'none',`stroke="${rim}" stroke-width="${r*.003}"`);
  } else s += satellites(K,x,y,r);
  if (K.hasPhone) {
    const f = K.frame({ x, y, H: r * 1.56, W: r * 1.2 });
    s += K.handset(f, { light: .16 });
  } else {
    const size = r * .86;
    s += logo('mark', x - size / 2, y - lh('mark', size) / 2, size, K.R, S.logo);
  }
  return K.done(s + (wide ? launchCopy(K, w*.065, w*.445, h*.06, h*.88)
    : launchCopy(K, w*.075, w*.85, h*.555, h*.425)));
};

// The picture is composed in its own coordinate system, independent of copy length.
// All ornaments are behind the original, uncropped product image.
function studioArt(K, form, X, Y, r) {
  const { main, glow, deep, light } = K;
  const plate = (shape, size, opacity = 1) => clip(shape,
    `<image data-scene="${K.key}" href="${SCENES[K.key]}" x="${-1.47*size}" y="${-size/2}" width="${2*size}" height="${size}" opacity="${opacity}"/>`);

  const circle = (radius, opacity, weight) => circ(0,0,radius,'none',
    `stroke="${main}" stroke-width="${weight}" opacity="${opacity}"`);
  let s = K.halo(0,0,1.55,glow,light ? .19 : .29);
  if (form === 'horizon') {
    const window = box(-1.05,-.63,2.1,1.26,.63,'white');
    s += plate(window,1.99) + circle(.91,.68,.004);
    s += circ(0,-.91,.038,main) + circ(0,.91,.019,main);
  } else if (form === 'glow') {
    const panel = box(-1,-.86,2,1.72,.39,'white');
    s += plate(panel,1.92);
    for (let i=0;i<3;i++) {
      const a=1.026+i*.032;
      s += box(-a,.14-a,2*a,2*a-.28,a-.61,'none',`stroke="${main}" opacity="${.57-i*.17}" stroke-width=".005"`);
    }
  } else if (form === 'arc') {
    s += plate('<circle r=".84"/>',1.7) + circle(.86,.59,.004);
    s += satellites(K,0,0,1.21);
  } else if (form === 'portal') {
    for (let i=3;i>=0;i--) {
      const a=.7+i*.09;
      const shape=`<path d="M${-a} .84V-.14a${a} ${a} 0 0 1 ${2*a} 0V.84Z"/>`;
      s += i ? `<g fill="${i===2 ? glow : main}" opacity="${i===1 ? .85 : .23}">${shape}</g>` : plate(shape,1.72);
    }
  } else {
    // Staggered panes share one continuous photograph.
    let panes='';
    for (let j=-2;j<=2;j++) panes += box(j*.42-.195,-.97+.13*Math.abs(j),.39,1.94-.26*Math.abs(j),.195,'white');
    s += clip(panes,box(-1.1,-1,2.2,2,0,main)+plate(panes,2.1,.87));
    for (const j of [-1,1]) s += circ(j*.84,j*.81,.037,main);
  }
  return `<g transform="translate(${X} ${Y}) scale(${r})">${s}</g>`;
}

HEROES.studio = (S,key,product,name) => {
  const K = heroKit(S,key,product);
  const {w,h,wide,deep,main,ink,soft,d} = K;
  const form = {'Phone orbit':'arc','Studio glow':'glow',Northstar:'portal',Meridian:'horizon'}[name] || 'panes';
  const right = name==='Signal';
  const x = w*(wide ? right ? .748 : .252 : .5), y = h*(wide ? form==='portal' ? .553 : .5 : .515);
  const r = wide ? Math.min(w*.198,h*.438) : Math.min(w*.383,h*.226);
  let s = box(0,0,w,h,0,deep) + studioArt(K,form,x,y,r);
  const cx=x;
  if (K.hasPhone) {
    const height={horizon:1.36,glow:1.56}[form] || 1.47;
    const f=K.frame({x:cx,y,H:r*height,W:r*1.28});
    s += K.handset(f,{light:.12});
  } else {
    const size=r*.9;
    s += logo('mark',cx-size/2,y-lh('mark',size)/2,size,K.R,S.logo);
  }
  if (!wide) return K.done(s+head(K,h*.256)+footer(K,.835,.922));
  const left=w*(right ? .056 : .527), W=w*.42, unit=Math.min(h,W*1.08);
  const center = ['arc','glow'].includes(form);
  const a = center ? 'middle' : 'start', tx = center ? left+W/2 : left;
  const logoWidth=unit*.51, gap=unit*.05;
  const versionWidth=K.v ? Math.min(W-logoWidth-gap,measure(K.v,{wg:640,ls:-.024})*unit*.09) : 0;
  const startX=center ? tx-(logoWidth+(K.v ? gap+versionWidth : 0))/2 : tx;
  s += K.mono(startX,h*.179,logoWidth);
  s += releaseMark(K,startX+logoWidth+gap,h*.179,versionWidth,unit*.085);
  s += label(tx,h*.484,W,unit*.185,firstDevice(d),ink,{...heavy,a},1,.27);
  s += label(tx,h*.646,W,unit*.078,K.title,main,{wg:640,ls:-.02,a},1,.34);
  const tag=clean(d.tag);
  if (tag && ['panes','arc'].includes(form)) {
    const face={wg:580,a:'middle'}, size=unit*.059;
    const width=Math.min(W,measure(tag,face)*size+unit*.14);
    const start=center ? tx-width/2 : tx;
    s += box(start,h*.84-unit*.059,width,unit*.118,unit*.059,main);
    s += label(start+width/2,h*.84,width-unit*.08,size,tag,deep,face,1,.26);
  } else if (tag) {
    const rule=form==='glow';
    const len=unit*.104;
    const offset=rule && !center ? len*1.4 : 0;
    if (rule && center) {
      const span=Math.min(W,measure(tag,{wg:520})*unit*.058);
      if (span+len*3<W) for (const side of [-1,1])
        s+=box(tx+side*(span/2+len)-len/2,h*.84,len,unit*.003,0,main);
    } else if (rule) s+=box(tx,h*.84,len,unit*.003,0,main);
    s+=label(tx+offset,h*.84,W-offset,unit*.058,tag,soft,{wg:520,a},1,.26);
  }
  return K.done(s);
};



// The astronomical plates need two independent anchors. The bright nucleus
// stays opposite the product even when the canvas becomes a story.
HEROES.cosmos = (S,key,product,name) => {
  const K=heroKit(S,key,product);
  const {w,h,wide,light,deep,main,ink,soft,d}=K;
  const comet=name==='Comet phone', rings=name==='Saturn phone';
  const fire=name==='Nebula phone', mirror=fire || rings;
  const H=wide ? Math.max(w*.44,h*.83) : Math.max(w*.54,h*.52);
  const focus=comet ? .573 : rings ? .77 : fire ? .723 : .77;
  const cx=w*(wide ? comet ? .60 : rings ? .798 : fire ? .737 : .72 : .78);
  const Y=h*(wide ? comet ? .36 : rings ? .32 : fire ? .42 : .34 : .285);
  const X=Math.max(w-2*H,cx-focus*2*H), top=Math.min(0,Y-H*(comet ? .57 : .47));
  const plate='<image data-scene="'+K.key+'" href="'+SCENES[K.key]+'" x="'+X+'" y="'+top+'" width="'+2*H+'" height="'+H+'" preserveAspectRatio="none"/>';
  let s=box(0,0,w,h,0,deep);
  const fx=mirror ? 'translate('+w+' 0) scale(-1 1)' : '';
  const edge=Math.max(0,X/w), sky="#04050a";
  s+='<g transform="'+fx+'">'+plate+
    K.wash([[0,sky,1],[edge,sky,1],[edge+.14,sky,0]])+'</g>';
  const end=Math.min(1,(top+H)/h);
  const fade=wide ? (light ? .42 : fire ? .5 : .45) : .385;
  s+=K.wash([[0,deep,0],[fade,deep,0],[Math.min(end,wide ? (light ? .626 : .77) : .65),deep,light ? 1 : .94],[end,deep,1]],true);
  if(wide) s+=K.wash([[0,sky,.85],[.11,sky,.38],[.27,sky,0]],true);
  const x=w*(wide ? mirror ? .802 : .198 : mirror ? .71 : .29);
  if(K.hasPhone){
    const f=K.frame({x,y:h*(wide ? .49 : .325),H:h*(wide ? .764 : .515),W:w*(wide ? .302 : .45)});
    s+=K.halo(x,h*(wide ? .6 : .4),Math.min(w,h)*.43,main,light ? .08 : .16);
    s+=K.handset(f,{light:light ? .12 : .29,mirror:wide ? .19 : 0});
  }
  const left=wide ? (mirror ? .048 : .385)*w : .069*w;
  const W=w*(wide ? .566 : .862);
  const unit=Math.min(W,wide ? h : h*.78);
  const a=wide && mirror ? 'end' : 'start', tx=a==='end' ? left+W : left;
  const mark=Math.min(unit*.43,W*.48);
  const brandY=h*(wide ? .13 : .65);
  // The identity sits on the empty side of the sky above the copy.
  const brandX=wide ? mirror ? w*.614 : left : left;

  s+=K.mono(brandX,brandY,mark,a);
  const dx=mark+unit*.039;
  const brand=wide && light ? {...K,main:K.R.p[90]} : K;
  if(wide && rings) s+=releaseMark(brand,brandX,h*.258,unit*.29,unit*.068,a);
  else s+=releaseMark(brand,brandX+(a==='end'?-dx:dx),brandY,W-dx,unit*.069,a);
  const stacked=wide && !comet && !rings;
  const y=wide ? (stacked ? .687 : .70) : .786;
  const size=unit*(wide ? (rings ? .153 : fire ? .165 : .16) : .134);
  const fill=K.paint([[0,ink],[1,light ? ink : main]],true);
  s+=label(tx,h*y,W,size,firstDevice(d),fill,{a,wg:fire ? 800 : rings ? 540 : 710,ls:-.035},1,.24);
  const row=h*(stacked ? .826 : wide ? .873 : .913);
  s+=label(tx,row,stacked ? W : W*.618,unit*.064,K.title,main,{a,wg:610,ls:-.018},1,.25);
  if(stacked) s+=label(tx,h*.924,W,unit*.046,clean(d.tag),soft,{a,wg:465},1,.25);
  else s+=label(a==='end'?left:left+W,row,W*.35,unit*.055,clean(d.tag),soft,{a:a==='end'?'start':'end',wg:515},1,.25);
  return K.done(s);
};

// Full-bleed product photographs. Coordinates are measured on each plate.
// Flip only the architecture; the device and its printed lettering stay intact.
const STUDIO_SET = {
  Record:         {anchor:.75, floor:.837, height:.71, mirror:.33, weight:550, tracking:-.004},
  'Stage lights': {anchor:.629, floor:.859, height:.75, mirror:.24, weight:850, tracking:-.027},
  Blueprint:      {anchor:.746, floor:.838, height:.719, mirror:0, weight:680, tracking:-.018},
  Reflection:     {anchor:.548, floor:.748, height:.661, mirror:.55, weight:510, tracking:.003, flip:true},
  Carbon:         {anchor:.75, floor:.884, height:.768, mirror:0, weight:790, tracking:.008},
};
HEROES.set = (S,key,product,name) => {
  const K=heroKit(S,key,product);
  const {w,h,wide,light,deep,main,ink,soft,d}=K;
  const set=STUDIO_SET[name], flip=set.flip && wide;
  const stage=name==='Stage lights', chip=name==='Blueprint', metal=name==='Carbon';
  const H=wide ? Math.max(h,w/2) : Math.max(h*.63,w*.515);
  const ground=h*(wide ? set.floor : .53);
  const x=w*(wide ? stage ? .629 : set.flip ? .325 : .75 : .5);
  const X=(flip?w-x:x)-H*2*set.anchor;
  const edge=chip && !wide ? w/2 : X+2*H;
  const Y=Math.min(0,ground-H*set.floor);
  const transform=flip ? 'translate('+w+' 0) scale(-1 1)' : '';
  let s=box(0,0,w,h,0,deep);
  s+='<g transform="'+transform+'"><image data-scene="'+K.key+'" href="'+SCENES[K.key]+'" x="'+X+'" y="'+Y+'" width="'+2*H+'" height="'+H+'" preserveAspectRatio="none"/>';
  // Continue the outermost strip at the edge on square and narrow crops.
  if(edge<w) s+=clip(box(edge-1,0,w-edge+1,h,0,'white'),'<image data-scene="'+K.key+'" href="'+SCENES[K.key]+'" transform="translate('+(2*edge-1)+' 0) scale(-1 1)" x="'+X+'" y="'+Y+'" width="'+2*H+'" height="'+H+'" preserveAspectRatio="none"/>');
  if(wide){
    s+=K.wash([[0,deep,1],[.297,deep,light ? 1 : .52],[stage ? .454:.51,deep,light ? .9:.05],[.595,deep,0]]);
  }
  s+='</g>';
  if(!wide) s+=K.wash([[0,deep,0],[.46,deep,0],[.604,deep,1]],true);
  if(K.hasPhone){
    const f=K.frame({x,bottom:ground,H:h*(wide ? set.height : .462),W:w*(wide ? stage ? .293 : .327 : .69)});
    s+=K.handset(f,{mirror:wide ? set.mirror : 0,light:chip ? 0 : .125});
  }
  const a=flip?'end':metal?'middle':'start';
  const W=w*(wide ? stage ? .387 : flip ? .409 : .426 : .86);
  const tx=flip?w*.944:metal?(wide?w*.26:w*.5):wide?w*.054:w*.07;
  const unit=Math.min(W*1.09,wide?h:h*.478);
  const pos=y=>wide ? y*h : h*(.564+y*.421);
  const logoW=unit*(metal ? .55:chip ? .42:.49);
  const logoY=pos(stage ? .185:.146);
  s+=K.mono(tx,logoY,logoW,a);
  const gap=unit*.049, delta=logoW+gap;
  if(metal || flip){
    s+=releaseMark(K,tx,pos(.298),W,unit*.072,a);
  }else if(chip){
    s+=releaseMark(K,tx+W,pos(.852),W*.36,unit*.063,'end');
  }else{
    s+=releaseMark(K,tx+(flip?-delta:delta),logoY,W-delta,unit*.073,a);
  }
  const finish=metal || flip ? K.paint([[0,ink],[.6,light?ink:soft],[1,main]],true) : ink;
  s+=label(tx,pos(metal||flip ? .505:stage ? .521:chip ? .462:.443),W,unit*(stage ? .217:chip ? .184:metal ? .205:.195),
    firstDevice(d),finish,{wg:set.weight,ls:set.tracking,a},1,.25);
  const tone=stage&&!light ? K.R.p[85] || main : main;
  s+=label(tx,pos(metal||flip||stage ? .682:chip ? .626:.646),W,unit*.077,K.title,tone,{wg:580,ls:-.018,a},1,.27);
  s+=label(tx,pos(stage ? .866:metal||flip||chip ? .852:.817),chip ? W*.60 : W,unit*.061,clean(d.tag),soft,{wg:510,ls:chip ? .05:0,a},1,.25);
  return K.done(s);
};

// GROUPS.Phone determines which scenes use a handset.
const CAST = `
Penumbra lunar lunar | Phone home stage | Cold forge slash fold | Moonrise panorama alpine | Spotlight podium vault
Singularity titan accretion | Optical glass window glass | Equinox poster equinox | Obsidian window lava | Polar night panorama polar
Lightbox slash glass | After dark cosmos quasar | Phone orbit studio perigee | Carbon set fold | Monolith pedestal vault
Event horizon emblem stage | Signal studio lava | Stardust titan quasar | Echo emblem fold | Meridian studio limb
Reflection set equinox | Silverline titan alloy | Zenith slash perigee | Northstar studio polar
Orbit emblem saturn | Horizon panorama perigee | Eclipse emblem limb | Comet titan drift | Black hole window accretion
Aurora window polar | Poster window plume | First light titan perigee | Spiral galaxy panorama quasar | Liquid alloy window alloy
Supernova titan plume | Starlanes slash drift | Deep field panorama relay | Titanium window fold | Silver disc slash foundry
Studio glow studio polar | Stage lights set scarlet | Record set sapphire | Blueprint set silicon
Comet core window drift | Prism core window prism | Disc core window foundry | Moon core window alpine | Ring core window saturn
Galaxy slash slash quasar | Lava slash slash lava | Polar slash slash polar | Nebula slash slash plume | Gravity slash slash accretion
Alloy slash slash alloy | Summit slash slash alpine | Polar mark emblem polar | Galaxy mark emblem quasar | Lava mark emblem lava
Nebula phone cosmos plume | Comet phone cosmos drift | Saturn phone cosmos saturn | Alloy phone slash alloy
`
  .trim()
  .split(/\n| \| /)
  .map((line) => line.trim().match(/^(.+) (\w+) (\w+)$/).slice(1));
for (const [name, form, key] of CAST) {
  const shows = GROUPS.Phone.includes(name);
  EDITIONS[name] = [key, 'hero', shows];
  LAYOUT[name] = (S) => HEROES[form](S, key, shows, name);
}
