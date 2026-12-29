// Shared art direction for release sheets. Every export owns its gradients and scene.
const sheets = {
  List: ['perigee', 'ledger'],
  'Highlight cards': ['quasar', 'cards'],
  'Highlight pills': ['polar', 'pills'],
  'Phone and highlights': ['stage', 'handset'],
  Terminal: ['relay', 'console'],
  Tiles: ['prism', 'tiles'],
  'Launch log': ['saturn', 'index'],
  Transmission: ['drift', 'wave'],
  'All devices': ['perigee', 'lineup'],
  Showroom: ['equinox', 'showroom'],
  'Device atlas': ['quasar', 'atlas'],
  'Device index': ['fold', 'directory'],
};
const rosterNames = Object.keys(sheets).slice(-4);
GROUPS.Phone.push(...rosterNames.slice(1));
GROUPS.Highlights.push('Launch log', 'Transmission');
filters.Devices = rosterNames;
filters.Featured.splice(
  2,
  0,
  'List',
  'All devices',
  'Highlight cards',
  'Phone and highlights',
  'Device atlas',
  'Launch log',
);
const capsType = { wg: 640, ls: 0.135 };
const titleType = { wg: 710, ls: -0.033 };
function sheetArt(S, key, style) {
  const { w, h, u, d, R } = S,
    light = R.light;
  const ink = light ? '#101423' : '#fcfcff',
    base = light ? R.p[98] : style === 'console' ? '#090c0a' : R.p[4],
    accent = light ? R.p[30] : R.p[80],
    sub = light ? R.p[20] : R.p[90];
  if (Object.hasOwn(BACKDROPS, d.scene)) key = d.scene;
  const paint = (stops, vertical = false, radial = false) => {
    const [def, id] = gradient(stops, radial, vertical);
    defs += def;
    return id;
  };
  let defs = '';
  const metal = paint(
    [
      [0, ink],
      [0.45, light ? R.p[30] : '#e4eaff'],
      [0.76, light ? R.p[20] : '#a4abc6'],
      [1, ink],
    ],
    true,
  );
  // Different surfaces, not the same navy gradient under every feature.
  const surface = {
    cards: light ? R.p[90] : R.p[17],
    pills: light ? R.p[87] : R.p[20],
    tiles: light ? R.t[90] : R.t[17],
    console: light ? '#f1f5ef' : '#111712',
    atlas: light ? R.p[95] : R.p[12],
    directory: light ? R.p[90] : R.p[12],
  }[style] || (light ? R.p[95] : R.p[10]);
  const glass = surface;
  const shade = paint(
    [
      [0, '#010310', 0.88],
      [1, '#010310', 0],
    ],
    false,
    true,
  );
  const line = (x, y, W, alpha = 0.32) => box(x, y, W, u * 0.0015, 0, sub, `opacity="${alpha}"`);
  const panel = (x, y, W, H, r = 0) =>
    box(x, y, W, H, r, glass, `stroke="${ink}" stroke-opacity=".19" stroke-width="${u * 0.0013}"`);
  const brand = (x, y, W) => {
    if (d.finish !== 'mono') return wordmark(S, x, y, W);
    const l = MONO.line;
    return `<g data-edit="logo"><path transform="translate(${x} ${y - lh('line', W) / 2}) scale(${W / l.w})" fill="${ink}" fill-rule="evenodd" d="${l.path}"/></g>`;
  };
  function wallpaper(X, Y, size, opacity, mirror = false) {
    const H = Math.max(size, w * 0.5),
      W = H * 2;
    const dx = Math.min(0, Math.max(w - W, (mirror ? w - X : X) - W * 0.733));
    const dy = Math.min(0, Math.max(h - H, Y - H * 0.5));
    return (
      box(0, 0, w, h, 0, base) +
      `<image data-scene="${key}" href="${SCENES[key]}" x="${dx}" y="${dy}" width="${W}" height="${H}" opacity="${opacity}" preserveAspectRatio="none" ${mirror ? 'transform="translate(' + w + ' 0) scale(-1 1)"' : ''}/>`
    );
  }
  function wash(stops, vertical = false) {
    return box(
      0,
      0,
      w,
      h,
      0,
      paint(
        stops.map(([o, a]) => [o, base, a]),
        vertical,
      ),
    );
  }
  function device(q, x, y, W, H) {
    return (
      `<ellipse cx="${x}" cy="${y + H * 0.49}" rx="${Math.min(W, H) * 0.64}" ry="${H * 0.055}" fill="${shade}"/>` +
      phone({ ...S, d: q }, x, y, H, W)
    );
  }
  return {
    ink,
    base,
    sub,
    accent,
    metal,
    glass,
    line,
    panel,
    brand,
    wallpaper,
    wash,
    device,
    finish: (body) => defs + body,
  };
}
function releaseSheet(S, key, style) {
  const { w, h, u, d, wide } = S,
    items = highlightItems(S),
    n = items.length;
  const handset = style === 'handset',
    table = style === 'console',
    tiles = style === 'tiles',
    index = style === 'index',
    cards = style === 'cards',
    pills = style === 'pills',
    wave = style === 'wave';
  if (!n) return signature(S, key, handset ? 'stage' : 'editorial', handset);
  const { ink, base, accent, sub, metal, line, panel, brand, wallpaper, wash, device, finish } =
    sheetArt(S, key, style);
  const margin = u * 0.057,
    side = wide && !(cards || tiles || table || pills || index || (style === "ledger" && n > 4)),
    split = side ? w * (n > 8 ? 0.32 : 0.38) : 0;
  const top = side ? margin : h * (wide ? 0.25 : handset ? 0.34 : 0.275);
  const reverse = side && wave;
  const left = side && !reverse ? split : margin,
    W = side ? w - split - margin : w - 2 * margin,
    H = h - top - margin;
  const heading = d.version ? d.version : clean(d.heading) || 'Highlights';
  const byline = [firstDevice(d), d.tag].filter(Boolean).join('   /   ');
  let out = wallpaper(
    side ? (reverse ? w - split * 0.46 : split * 0.46) : w * 0.72,
    side ? h * 0.52 : h * 0.15,
    h,
    S.R.light ? 0.78 : 1,
    side && !reverse,
  );
  if (side) {
    out += wash(reverse ? [[0,0.98],[1-split/w,0.9],[1-split/w*0.5,0.22],[1,0.14]] : [
      [0, 0.14],
      [(split / w) * 0.5, 0.22],
      [split / w, 0.9],
      [1, 0.98],
    ]);
    out += wash(
      [
        [0, 0.95],
        [0.25, 0.46],
        [0.51, 0.04],
        [0.72, 0.33],
        [1, 0.98],
      ],
      true,
    );
    const textW = split - 2 * margin, hx = reverse ? w-split+margin : margin;
    out += brand(hx, h * 0.107, Math.min(textW, u * 0.49));
    if (handset) {
      out += device(d, split * 0.5, h * 0.463, textW * 0.95, h * 0.485);
      out += label(hx, h * 0.79, textW, u * 0.071, heading, ink, titleType);
    } else {
      out += label(
        hx,
        h * 0.24,
        textW,
        u * 0.037,
        d.heading ? d.heading.toUpperCase() : wave ? 'RELEASE  /  HIGHLIGHTS' : 'HIGHLIGHTS',
        ink,
        capsType,
      );
      if (d.version)
        out += version(S, hx, h * 0.39, textW, h * 0.17, { angular: wave, ink: metal, accent });
      else out += headline(S, hx, h * 0.4, textW, h * 0.24, 'start', ink);
      if (index || wave) {
        for (let i = 0; i < 64; i++) {
          const a = (0.5 + 0.5 * Math.sin(i * 0.415)) * Math.sin((i * Math.PI) / 64);
          const size = u * (wave ? 0.012 + 0.08 * a : i % 8 === 0 ? 0.031 : 0.012);
          out += box(hx + (textW * i) / 64, h * 0.715 - size / 2, textW * 0.006, size, 0, ink);
        }
      }
      if (d.version) out += label(hx, h * 0.812, textW, u * 0.055, d.title, ink, titleType, 1, 0.65);
    }
    out += label(hx, h * 0.905, textW, u * 0.036, byline, sub, regular, 2, 0.82);
  } else {
    out += wash([
      [0, 0.92],
      [0.36, 0.76],
      [0.72, 0.12],
      [1, 0.58],
    ]);
    out += wash(
      [
        [0, 0.1],
        [(top / h) * 0.68, 0.13],
        [top / h + 0.09, 0.65],
        [1, 0.94],
      ],
      true,
    );
    const B = wide ? w * 0.28 : handset ? w * 0.61 : w * 0.765;
    out += brand(margin, top * (wide ? 0.48 : 0.235), Math.min(u * 0.435, B * 0.69));
    out += label(
      wide ? w * 0.352 : margin,
      top * (wide ? 0.45 : 0.55),
      wide ? w * 0.59 : B,
      u * (wide ? 0.112 : 0.09),
      table ? '> ' + heading : heading,
      ink,
      titleType,
    );
    out += label(
      wide ? w * 0.353 : margin,
      top * (wide ? 0.79 : 0.82),
      wide ? w * 0.59 : B,
      u * 0.04,
      'HIGHLIGHTS  /  ' + byline,
      sub,
      regular,
    );
    if (handset) out += device(d, w * 0.817, top * 0.52, w * 0.237, top * 0.8);
    if (index) out += box(margin,top-margin*.1,w-2*margin,u*.005,0,accent);
    if(style==='ledger') out += line(margin,top-margin*.12,w-2*margin,.62);
  }
  const cols = Math.min(
    n,
    side
      ? n > 7 || (n > 4 && w/h >= 2.6)
        ? 2
        : 1
      : wide
        ? tiles && n > 4 ? 3 : n > 8
          ? 3
          : n > 2
            ? 2
            : 1
        : (n > 8 && h / w < 1.4) || (tiles && n > 3 && h / w < 1.5)
          ? 2
          : 1,
  );
  const gap = Math.min(u * (cards || tiles ? 0.02 : 0.012), (H / Math.ceil(n / cols)) * 0.102);
  if (table) out += panel(left, top, W, H, u * 0.024);
  const drawItem = ([symbol, title, desc], i, x, y, cw, ch) => {
    if(cards && wide && n>=4 && n<=8 && i===0) {
      const bg = S.R.light ? S.R.p[87] : S.R.p[30], fg = S.R.light ? S.R.p[10] : '#fff';
      const z = Math.min(ch*.11,cw*.12), cx=x+cw/2;
      let feature = box(x,y,cw,ch,Math.min(u*.035,ch*.06),bg) +
        circ(cx,y+ch*.29,Math.min(cw*.22,ch*.19),accent,'opacity=".25"') +
        glyph(symbol,cx,y+ch*.29,Math.min(cw*.26,ch*.24),fg,fg);
      feature += center(cx,y+ch*.59,cw*.84,z,title,fg,titleType,2,.65);
      feature += center(cx,y+ch*.79,cw*.84,z*.74,desc,fg,regular,2,.65);
      return `<g data-edit="item" data-text="${esc(clean(title))}"><g data-feature="${i}" data-cell="${N(x)} ${N(y)} ${N(cw)} ${N(ch)}">${feature}</g></g>`;
    }
    const cy = y + ch / 2,
      pad = Math.min(ch * 0.19, u * 0.029, cw * 0.052);
    const z = Math.min(ch * 0.45, cw * 0.12, u * (n <= 3 ? 0.099 : 0.059));
    let s = '';
    if (cards || pills || tiles) {
      const tone = cards ? (i % 3 === 0 ? (S.R.light ? S.R.p[90] : S.R.p[20]) : (S.R.light ? S.R.p[95] : S.R.p[12])) :
        pills ? (i % 2 ? (S.R.light ? S.R.t[90] : S.R.t[20]) : (S.R.light ? S.R.p[87] : S.R.p[20])) :
        (i % 3 === 0 ? (S.R.light ? S.R.t[90] : S.R.t[30]) : (S.R.light ? S.R.p[95] : S.R.p[12]));
      s += box(x,y,cw,ch,pills ? ch/2 : Math.min(u*0.021,ch*0.16),tone);
      if(cards) s += box(x+pad,y+ch*0.19,Math.min(u*0.007,pad*0.3),ch*0.62,u*0.003,accent);
    }
    else if (i >= cols) s += line(x, y - gap * 0.5, cw, index ? 0.44 : 0.22);
    const cx = x + pad + z * 0.52;
    if (index || table) {
      if(index) s += circ(cx,cy,z*0.58,accent,'opacity=".15"');
      if(table) s += box(x,y+ch*0.15,u*0.004,ch*0.7,0,accent,'opacity=".7"');
      s += center(cx, cy, z * 1.15, z * 0.57, String(i + 1).padStart(2, '0'), accent, {
        wg: 490,
        ls: 0.05,
      });
    } else {
      if (tiles) s += box(cx - z * 0.58, cy - z * 0.58, z * 1.16, z * 1.16, z * 0.27, accent);
      else if (wave) {
        s += circ(cx,cy,z*.56,'none',`stroke="${accent}" stroke-width="${z*.055}"`);
        s += circ(cx,cy,z*.38,accent,'opacity=".14"');
      } else if (!pills) s += circ(cx, cy, z * 0.54, accent, 'opacity=".17"');
      s += glyph(symbol, cx, cy, z * (pills ? 0.85 : 0.62), tiles ? base : accent, tiles ? base : ink);
    }
    const tx = cx + z * 0.57 + pad,
      tw = x + cw - pad - tx;
    const size = Math.min(
      ch * (desc ? 0.39 : 0.48),
      u * (n <= 3 ? 0.085 : n <= 7 ? 0.072 : 0.059),
      tw * 0.16,
    );
    const multi = ch >= size * 3.1;
    const main = typeset(title, size, tw, titleType, multi || !desc ? 2 : 1, 0.58);
    // Account for actual ascenders/descenders and line spacing even when a
    // two-line title has no description. Fit the complete text block in its cell.
    const lineEm = (p) => p.out.length ? .94 + 1.13 * (p.out.length - 1) : 0;
    main.z = Math.min(main.z, ch * .88 / lineEm(main));
    const a = main.z * lineEm(main), space = size * 0.15;
    const room = Math.max(0, ch * .90 - a - space);
    let explanation = null;
    if (desc && room > size * .45) {
      const lines = room >= size * 1.12 ? 2 : 1;
      const z = Math.min(size * .79, room / .94);
      explanation = typeset(desc,z,tw,regular,lines,.62);
      explanation.z = Math.min(explanation.z,room/lineEm(explanation));
      if (explanation.z < size * .44) explanation = null;
    }
    const b = explanation ? explanation.z * lineEm(explanation) : 0;
    const show = b > 0;
    s += printType(main, tx, cy - (show ? (b + space) / 2 : 0) - main.z*.075, ink, titleType);
    if (show) s += printType(explanation, tx, cy + (a + space) / 2 - explanation.z*.075, sub, regular);
    return `<g data-edit="item" data-text="${esc(clean(title))}"><g data-feature="${i}" data-cell="${N(x)} ${N(y)} ${N(cw)} ${N(ch)}">${s}</g></g>`;
  };
  if(cards && wide && n>=4 && n<=8){
    const focus = W*.31;
    out += drawItem(items[0],0,left,top,focus,H);
    out += grid(items.slice(1),left+focus+gap,top,W-focus-gap,H,Math.min(2,n-1),gap,(q,i,x,y,cw,ch)=>drawItem(q,i+1,x,y,cw,ch));
  } else out += grid(items,left,top,W,H,cols,gap,drawItem);
  return finish(out);
}

function roster(S, key, style) {
  const { w, h, u, d, wide } = S,
    devices = d.devices || [],
    n = devices.length;
  const { ink, accent, sub, line, panel, brand, wallpaper, wash, device, finish } = sheetArt(
    S,
    key,
    style,
  );
  const m = u * 0.058,
    atlas = style === 'atlas',
    directory = style === 'directory',
    studio = style === 'showroom';
  const side = atlas && wide && n <= 8,
    compact = n > 8;
  const left = side ? w * 0.33 : m,
    top = side ? m : wide ? h * 0.213 : h * 0.184;
  const W = w - left - m,
    H = h - top - m;
  let s = wallpaper(side ? w * 0.164 : w * 0.71, h * 0.5, h, 1, side);
  if (side) {
    s += wash([
      [0, 0.05],
      [0.22, 0.29],
      [0.4, 0.92],
      [1, 0.94],
    ]);
    s += wash(
      [
        [0, 0.88],
        [0.5, 0.02],
        [1, 0.91],
      ],
      true,
    );
    s += brand(m, h * 0.11, Math.min(u * 0.43, left - m * 2));
    s += label(m, h * 0.765, left - 2 * m, u * 0.083, 'Device atlas', ink, titleType);
    s += label(
      m,
      h * 0.87,
      left - 2 * m,
      u * 0.038,
      n + ' OFFICIAL ' + (n === 1 ? 'BUILD' : 'BUILDS'),
      accent,
      capsType,
    );
  } else {
    s += wash(
      [
        [0, 0.96],
        [0.23, S.R.light ? 0.82 : 0.5],
        [0.45, S.R.light ? 0.76 : compact ? 0.7 : 0.09],
        [0.68, S.R.light ? 0.8 : compact ? 0.81 : 0.21],
        [0.84, 0.88],
        [1, 0.99],
      ],
      true,
    );
    const title = directory ? 'Device index' : atlas ? 'Device atlas' : studio ? 'Showroom' : 'Official devices';
    s += brand(m, top * (wide ? 0.46 : 0.29), Math.min(w * 0.41, u * 0.485));
    s += label(
      wide ? w - m : m,
      top * (wide ? 0.46 : 0.714),
      wide ? w * 0.5 - m : w - 2 * m,
      Math.min(u * 0.075, top * 0.32),
      title,
      ink,
      { ...titleType, a: wide ? 'end' : 'start' },
    );
    s += line(m, top * 0.968, w - 2 * m);
  }
  if (!n) return finish(s + center(w * 0.5, h * 0.54, w * 0.75, u * 0.064, 'No published builds', ink));
  let cols = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * W) / H / (compact ? 2.32 : 0.84)))));
  if (!compact && n <= 3) cols = wide ? n : h / w > 1.5 ? 1 : Math.min(n, 2);
  if (directory && n <= 4) cols = wide ? n : Math.min(n, h/w > 1.5 ? 1 : 2);
  const gap = Math.min(u * 0.021, (H / Math.ceil(n / cols)) * 0.095);
  s += grid(devices, left, top, W, H, cols, gap, (q, i, x, y, cw, ch) => {
    const row = compact || (cw > ch * 2.0 && !wide),
      pad = Math.min(cw * 0.06, ch * 0.09);
    const labelW = row ? cw - Math.min(cw * 0.35, ch * 0.76) - 3 * pad : cw * 0.92;
    const photoW = row ? Math.min(cw * 0.35, ch * 0.76) : cw * 0.91;
    const cx = row ? x + pad + photoW * 0.5 : x + cw / 2,
      cy = y + ch * (row ? 0.5 : 0.355);
    let body = '';
    if (directory) {
      body += panel(x,y,cw,ch,Math.min(u*.015,ch*.12));
      body += box(x+pad,y+pad,cw-2*pad,Math.min(u*.006,ch*.025),0,accent);
    } else if (row || atlas || !wide) body += panel(x, y, cw, ch, Math.min(u * 0.027, ch * 0.2));
    else if (i % cols)
      body += box(x - gap / 2, y + ch * 0.16, u * 0.001, ch * 0.7, 0, ink, 'opacity=".24"');
    if (!row && wide && studio) {
      body += box(cx-cw*.42,y+ch*.06,cw*.84,ch*.64,Math.min(u*.025,ch*.05),S.R.light?S.R.p[90]:S.R.p[12]);
      body += box(cx-cw*.38,y+ch*.677,cw*.76,ch*.004,0,accent,'opacity=".68"');
    } else if(!row && wide && !atlas && !directory) {
      body += box(cx-cw*.39,y+ch*.70,cw*.78,ch*.005,0,accent,'opacity=".6"');
    }
    body += device(q, cx, cy, photoW, ch * (row ? 0.86 : 0.63));
    const parts = clean(q.device || q.codename).split(/\s+\/\s+/);
    const align = row ? 'start' : 'middle',
      X = row ? x + photoW + 2 * pad : cx;
    const z = Math.min(u * 0.080, ch * (row ? 0.216 : 0.102), labelW * 0.137);
    const alt = !compact && parts.length > 1;
    const mid = row ? y + ch * 0.5 : y + ch * 0.852;
    const meta = [q.codename, q.version && 'v' + q.version].filter(Boolean).join('   /   ');
    body += label(
      X,
      mid - z * (alt ? 0.895 : 0.54),
      labelW,
      z,
      parts[0],
      ink,
      { ...titleType, a: align },
      1,
      0.7,
    );
    if (alt)
      body += label(X, mid + z * 0.116, labelW, z * 0.62, parts.slice(1).join(' / '), sub, {
        ...regular,
        a: align,
      });
    body += label(X, mid + z * (alt ? 1.03 : 0.59), labelW, z * 0.65, meta, accent, {
      wg: 600,
      ls: 0.052,
      a: align,
    });
    return `<g data-device="${i}" data-cell="${N(x)} ${N(y)} ${N(cw)} ${N(ch)}">${body}</g>`;
  });
  return finish(s);
}
for (const [name, [key, style]] of Object.entries(sheets)) {
  EDITIONS[name] = [key, 'stage'];
  LAYOUT[name] = (S) =>
    rosterNames.includes(name) ? roster(S, key, style) : releaseSheet(S, key, style);
}
// Preserve the individual vector motifs and type treatments. Match the surrounding
// light to a photographic plate and leave the original geometry fully scalable.
const plates = {
  'First light': 'perigee',
  'Spiral galaxy': 'quasar',
  'Liquid alloy': 'alloy',
  Supernova: 'plume',
  'Binary suns': 'limb',
  Starlanes: 'drift',
  'Deep field': 'relay',
  Titanium: 'fold',
  'Silver disc': 'foundry',
  'Chrome wave': 'alloy',
  Machined: 'fold',
  Platinum: 'vault',
  Spectrum: 'glass',
  Crossfade: 'glass',
  Ripple: 'stage',
  Kaleidoscope: 'prism',
  Wavelength: 'polar',
  Confetti: 'quasar',
  Switchboard: 'fold',
  Pinwheel: 'foundry',
  Terraces: 'alpine',
  'Studio glow': 'polar',
  'Stage lights': 'equinox',
  Record: 'foundry',
  Blueprint: 'relay',
  Orbit: 'saturn',
  'Shape galaxy': 'quasar',
  'Solar system': 'saturn',
  Horizon: 'perigee',
  Constellation: 'relay',
  Eclipse: 'limb',
  'Moon phases': 'perigee',
  Comet: 'drift',
  'Black hole': 'accretion',
  Planets: 'saturn',
  Rocket: 'relay',
  'Retro sun': 'alpine',
  Halo: 'stage',
  Warp: 'drift',
  Pulse: 'glass',
  Aurora: 'polar',
  Dots: 'foundry',
  Glitch: 'plume',
  'Big number': 'lava',
  Poster: 'plume',
  'Type wall': 'fold',
  Split: 'glass',
  Buttons: 'prism',
  Blocks: 'fold',
  'Shape grid': 'prism',
  Ticket: 'alpine',
};
const fullBleed = {
  Orbit: 'trace',
  'Black hole': 'editorial',
  Comet: 'glass',
  Horizon: 'center',
  Eclipse: 'forge',
  'Studio glow': 'catalog',
  'Stage lights': 'stage',
  Record: 'editorial',
  Blueprint: 'prism',
  Supernova: 'editorial',
  Starlanes: 'prism',
  'Deep field': 'forge',
  'Silver disc': 'glass',
  Titanium: 'monument',
  Poster: 'center',
  Aurora: 'trace',
};
for (const [name, key] of Object.entries(plates)) {
  const draw = LAYOUT[name],
    layout = fullBleed[name];
  if (layout) {
    EDITIONS[name] = [key, layout];
    LAYOUT[name] = (S) => signature(S, key, layout, product.includes(name));
  } else if (!['First light', 'Spiral galaxy', 'Liquid alloy'].includes(name)) {
    LAYOUT[name] = (S) => {
      const { w, h, R, wide } = S;
      // a calm ground in the colours of the style: a photo behind flat shapes makes them look like clip art
      let defs = '';
      const spot = (x, y, r, c, o) => {
        const [def, ref] = gradient([[0, c, o], [0.5, c, o * 0.36], [1, c, 0]], true);
        defs += def;
        return circ(x, y, r, ref);
      };
      const big = Math.max(w, h),
        art =
          box(0, 0, w, h, 0, R.light ? R.p[95] : R.p[4]) +
          spot(w * (wide ? 0.78 : 0.5), h * 0.45, big * 0.52, R.light ? R.p[80] : R.p[30], 0.95) +
          spot(w * 0.98, h * 1.02, big * 0.42, R.light ? R.t[80] : R.t[30], 0.75) +
          spot(0, h * 0.02, big * 0.36, R.light ? R.p[87] : R.p[20], 0.9);
      return defs + art + draw({ ...S, plate: true });
    };
  }
}
