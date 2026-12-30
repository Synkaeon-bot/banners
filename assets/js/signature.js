// Original scenes have separate crop anchors. Product lighting is aligned with the
// contact point of the OTA image, including in a 9:16 story.
const BACKDROPS = {
  saturn: 'Ringworld',
  relay: 'Relay',
  plume: 'Supernova',
  foundry: 'Vinyl',
  prism: 'Dichroic',
  drift: 'Comet',
  lunar: 'Penumbra',
  silk: 'Silk',
  sapphire: 'Sapphire',
  silicon: 'Silicon',
  scarlet: 'Scarlet',
  limb: 'Limb',
  stage: 'Ultraviolet',
  fold: 'Brushed titanium',
  alpine: 'Moonrise',
  accretion: 'Singularity',
  glass: 'Optical glass',
  equinox: 'Equinox',
  lava: 'Obsidian',
  polar: 'Polar night',
  vault: 'Spotlight',
  perigee: 'First light',
  quasar: 'Spiral galaxy',
  alloy: 'Liquid alloy',
};
const EDITIONS = {
  Penumbra: ['lunar', 'glass'],
  Phone: ['stage', 'stage', true],
  'Cold forge': ['fold', 'forge'],
  Moonrise: ['alpine', 'editorial'],
  Spotlight: ['vault', 'catalog', true],
  Singularity: ['accretion', 'glass'],
  'Optical glass': ['glass', 'prism'],
  Equinox: ['equinox', 'center'],
  Obsidian: ['lava', 'forge'],
  'Polar night': ['polar', 'editorial'],
  Lightbox: ['glass', 'prism', true],
  'After dark': ['quasar', 'editorial', true],
  'Phone orbit': ['perigee', 'ring', true],
  Carbon: ['fold', 'catalog', true],
  Monolith: ['vault', 'monument', true],
  'Event horizon': ['stage', 'monument'],
  Signal: ['lava', 'prism', true],
  Stardust: ['quasar', 'forge'],
  Echo: ['fold', 'trace'],
  Meridian: ['limb', 'editorial', true],
  Reflection: ['equinox', 'mirror', true],
  Silverline: ['alloy', 'prism'],
  Zenith: ['perigee', 'trace'],
  Northstar: ['polar', 'stage', true],
};
const signatureNames = Object.keys(EDITIONS);
const handsets = signatureNames.filter((k) => EDITIONS[k][2]);
GROUPS.Phone.splice(0, GROUPS.Phone.length, ...new Set([...handsets, ...GROUPS.Phone]));
filters.Signature = signatureNames;
filters.Featured = [
  'Penumbra',
  'Phone',
  'Cold forge',
  'Moonrise',
  'Spotlight',
  'Singularity',
  'Optical glass',
  'Equinox',
  'Obsidian',
  'Polar night',
  'Reflection',
  'Echo',
  'Monolith',
  'Stardust',
  'Phone and highlights',
];
for (const name of signatureNames) LAYOUT[name] = (S) => signature(S, ...EDITIONS[name]);

function usesChrome(d, layout) {
  return (
    d.finish === 'chrome' ||
    (!d.finish && ['hero', 'forge', 'prism', 'trace', 'stage', 'monument'].includes(layout))
  );
}
// The colour that goes with each background
const MATCH = {
  saturn: 'Sky',
  relay: 'Ember',
  plume: 'Ember',
  foundry: 'Graphite',
  prism: 'Magenta',
  drift: 'Aqua',
  limb: 'Coral',
  lunar: 'Violet',
  silk: 'Violet',
  sapphire: 'Sky',
  silicon: 'Azure',
  scarlet: 'Red',
  stage: 'Purple',
  fold: 'Indigo',
  alpine: 'Indigo',
  accretion: 'Ember',
  glass: 'Magenta',
  equinox: 'Grape',
  lava: 'Red',
  polar: 'Mint',
  vault: 'Ink',
  perigee: 'Sunset',
  quasar: 'Rose',
  alloy: 'Violet',
};
function signature(S, key, layout, product = false) {
  const { w, h, u, d, R, wide } = S;
  product ||= !!d.withPhone && layout !== 'center'; // a centred text leaves no room
  if (Object.hasOwn(BACKDROPS, d.scene)) key = d.scene;
  const central = layout === 'center';
  const light = R.light;
  const ink = light ? '#10121a' : '#fafaff',
    accent = light ? R.p[30] : R.p[80],
    base = light ? R.p[98] : '#05060b';
  const chrome = usesChrome(d, layout);
  const heroX = wide && !central ? w * 0.735 : w * 0.5;
  const heroY = wide ? h * 0.5 : h * 0.51;
  const subject =
    { stage: 0.734, vault: 0.74, limb: 0.746, quasar: 0.755, glass: 0.747, alloy: 0.722, equinox: 0.72 }[
      key
    ] || 0.73;
  const imageH = wide ? Math.max(h, w / 2) : Math.min(h * 0.728, w * 0.97);
  const imageW = imageH * 2;
  const imageX =
    imageW >= w ? Math.min(0, Math.max(w - imageW, heroX - imageW * subject)) : heroX - imageW * subject;
  const imageY = heroY - imageH * 0.5 - (wide && key === 'vault' ? (imageH - h) * 0.3 : 0);
  // Measured in the pictures: the podium's top runs from 73.7 to 78.3 %, its centre is at 72.8 % of the width; the floor of
  // the ring starts at 83.6 %. What stands there has its lower edge on these lines.
  const stageY = Math.min(
      imageY + imageH * (key === 'vault' ? 0.769 : 0.858),
      light && !wide ? h * 0.735 : h, // stay inside the card
    ),
    stageX = key === 'vault' ? imageX + imageW * 0.728 : heroX;
  const left = 0.064 * w,
    right = w - left;
  let defs = '',
    s = box(0, 0, w, h, 0, base);
  function paint(stops, vertical = false, radial = false) {
    const [def, ref] = gradient(stops, radial, vertical);
    defs += def;
    return ref;
  }
  const wash = (stops, vertical = false) => {
    const ref = paint(stops, vertical);
    s += box(0, 0, w, h, 0, ref);
  };
  const rule = (x, y, len, c = accent, opacity = 0.5) =>
    box(x, y, len, u * 0.0014, 0, c, `opacity="${opacity}"`);
  const small = { wg: 550, ls: 0.143, wd: 102 };
  const medium = { wg: 610, ls: -0.016 };
  const [title, device] = ['forge', 'trace'].includes(layout) && !clean(d.version) && wide ? ['', ''] : captions(d),
    system = clean(d.tag);
  const caps = (t) => clean(t).toUpperCase();
  const mark = (kind, x, y, size, align = 'middle', solid = ink) => {
    const l = MONO[kind],
      height = lh(kind, size);
    const X = x - (align === 'middle' ? size / 2 : align === 'end' ? size : 0);
    if (chrome) return logo(kind, X, y - height / 2, size, R, S.logo);
    return `<g data-edit="logo"><path transform="translate(${X} ${y - height / 2}) scale(${size / l.w})" fill="${solid}" fill-rule="evenodd" d="${l.path}"/></g>`;
  };
  const silver = paint(
    light
      ? [
          [0, '#252a38'],
          [0.52, '#494f66'],
          [1, '#0f1221'],
        ]
      : [
          [0, '#fff'],
          [0.33, '#e8eaf3'],
          [0.62, '#abadba'],
          [1, '#fafaff'],
        ],
    true,
  );
  const frost = paint(
    light
      ? [
          [0, R.p[20]],
          [0.52, R.p[40]],
          [1, R.p[10]],
        ]
      : [
          [0, '#fff'],
          [0.26, R.p[87]],
          [0.71, R.p[60]],
          [1, R.p[95]],
        ],
    true,
  );
  function number(...a) {
    const v = clean(d.version);
    return `<g data-edit="version"${v ? ` data-text="${esc(v)}"` : ''}>${numberArt(...a)}</g>`;
  }
  function numberArt(x, cy, W, H, mode = 'glass', align = 'middle') {
    const v = clean(d.version);
    if (!v) return headline(S, x, cy, W, H, align, ink);
    mode = d.number || mode;
    if (mode === 'speed')
      return version(S, x, cy, W, H, { ink: silver, accent: frost, a: align });
    const o = {
      wg: mode === 'thin' ? 410 : mode === 'glass' ? 685 : 790,
      wd: mode === 'thin' ? 95 : 107,
      ls: FACE === DEFAULT_FACE ? -0.064 : -0.015,
    };
    const z = Math.min(H / 0.72, (W * 0.96) / measure(v, o));
    const X = x - (align === 'middle' ? measure(v, o) * z * 0.5 : 0) - z * 0.027;
    const baseline = cy + z * 0.348;
    if (mode !== 'glass' || light)
      return T(X, baseline, z, v, mode === 'thin' ? ink : mode === 'color' ? frost : silver, o);
    const sep = v.indexOf('.');
    const front = sep > 0 ? v.slice(0, sep) : '';
    const back = v.slice(front.length);
    const pos = X + measure(front, o) * z;
    const finish = paint(
      [
        [0, R.p[95], 0.96],
        [0.11, R.p[80], 0.86],
        [0.39, R.p[50], 0.8],
        [0.59, R.p[70], 0.84],
        [0.82, R.p[50], 0.86],
        [1, R.p[87], 0.9],
      ],
      true,
    );
    const edge = paint([
      [0, '#ffffff'],
      [0.34, accent],
      [0.53, '#ffffff', 0.38],
      [0.85, '#fff6ec'],
      [1, '#ffffff'],
    ]);
    return (
      T(X, baseline, z, front, ink, o) +
      T(pos, baseline, z, back, finish, {
        ...o,
        x2: `stroke="${edge}" stroke-width="${z * 0.004}" paint-order="stroke"`,
      })
    );
  }
  const plate = `<image data-scene="${key}" href="${SCENES[key]}" x="${imageX}" y="${imageY}" width="${imageW}" height="${imageH}" preserveAspectRatio="none"/>`;
  // A dark picture fading into white leaves a grey band. Tall light banners show it as a card instead.
  const card = light && !wide;
  s += card
    ? clip(box(left * 0.7, h * 0.292, w - left * 1.4, h * 0.456, u * 0.06, '#000'), box(0, 0, w, h, 0, '#05060b') + plate)
    : plate;
  if (card) {
    // nothing to soften
  } else if (!wide) {
    const pad = Math.max(0.23, imageY / h + 0.022);
    wash(
      [
        [0, base],
        [pad, base],
        [0.403, base, 0],
        [0.621, base, 0],
        [1 - pad, base],
        [1, base],
      ],
      true,
    );
  } else if (central) {
    wash(
      [
        [0, base, 0.91],
        [0.32, base, light ? 0.91 : 0.45],
        [0.57, base, light ? 0.72 : 0],
        [0.7, base, light ? 0.72 : 0],
        [0.81, base, light ? 0.87 : 0.67],
        [1, base, 0.96],
      ],
      true,
    );
  } else {
    // In light mode the glass layout sets its text further to the right than the others.
    const far = light && layout === 'glass';
    const edge = Math.max(far ? 0.5 : 0.39, imageX / w + 0.01);
    wash([
      [0, base, light ? 1 : 0.68],
      [edge, base, light ? 0.96 : 0.49],
      [far ? 0.78 : 0.615, base, 0],
    ]);
    if (light)
      wash([
        [0, base, 0.38],
        [0.45, base, 0.38],
        [0.71, base, 0],
      ]);
  }
  if (!light && !central && wide && layout !== 'glass')
    wash(
      [
        [0, base, 0],
        [0.72, base, 0],
        [1, base, 0.5],
      ],
      true,
    );

  if (!wide) {
    s +=
      mark('line', left, h * 0.076, w * 0.392, 'start') +
      label(right, h * 0.076, w * 0.42, u * 0.032, caps(system), ink, { ...small, a: 'end' });
    s += number(
      w / 2,
      h * 0.202,
      w * 0.734,
      h * 0.124,
      layout === 'forge' ? 'speed' : layout === 'editorial' ? 'thin' : 'glass',
    );
    s += center(w / 2, h * 0.81, w * 0.867, u * 0.044, caps(title), ink, small, 1, 0.67);
    s += center(w / 2, h * 0.896, w * 0.874, u * 0.052, device, accent, medium, 2, 0.73);
  } else if (central) {
    s += mark('line', w * 0.5, h * 0.109, u * 0.466);
    s += number(w * 0.5, h * 0.327, w * 0.467, h * 0.238, 'thin');
    s += center(w / 2, h * 0.823, w * 0.85, u * 0.051, caps(title), ink, small);
    s += center(
      w / 2,
      h * 0.921,
      w * 0.85,
      u * 0.04,
      [device, system].filter(Boolean).join('    /    '),
      ink,
      medium,
    );
  } else if (layout === 'glass') {
    const mid = w * (key === 'limb' ? 0.399 : 0.301),
      W = w * (key === 'limb' ? 0.538 : 0.48);
    s += mark('line', left, h * 0.135, u * 0.478, 'start');
    s += number(mid, h * 0.47, W, h * 0.399, 'glass');
    const y = h * 0.738,
      span = W * 0.91,
      corner = u * 0.018;
    for (const dir of [-1, 1])
      s += `<path d="M${mid + dir * span * 0.5} ${y + dir * corner}v${-dir * corner * 2}h${-dir * corner * 2}" fill="none" stroke="${accent}" stroke-width="${u * 0.0019}"/>`;
    s += center(mid, y, span * 0.87, u * 0.045, caps(title), ink, { ...small, ls: 0.225 }, 1, 0.61);
    const [deviceY, systemY] = clean(d.version) || !device ? [0.93, 0.837] : [0.837, 0.93];
    s += center(mid, h * systemY, W, u * 0.037, caps(system), accent, { ...small, ls: 0.25 });
    s += center(mid, h * deviceY, W, u * 0.04, device, ink, regular);
  } else if (layout === 'forge' || layout === 'trace') {
    const W = w * 0.419;
    s += mark('stacked', left, h * 0.227, Math.min(u * 0.593, W), 'start');
    s += number(left, h * 0.545, W, h * 0.268, 'speed', 'start');
    s += label(left, h * 0.764, W, u * 0.043, caps(title), ink, small);
    s +=
      rule(left, h * 0.827, W) +
      label(
        left,
        h * 0.897,
        W,
        u * 0.041,
        [firstDevice(d), system].filter(Boolean).join('   /   '),
        ink,
        medium,
      );
  } else if (layout === 'editorial') {
    const W = w * 0.441;
    s +=
      label(left, h * 0.134, W, u * 0.041, caps(system), ink, small);
    s += mark('line', left, h * 0.328, Math.min(W, u * 0.78), 'start');
    s += number(left, h * 0.572, W, h * 0.238, 'thin', 'start');
    s += label(left, h * 0.791, W, u * 0.059, title, ink, medium, 2, 0.7);
    s += label(left, h * 0.908, W, u * 0.042, device, accent, regular);
  } else if (layout === 'catalog') {
    const W = w * 0.433;
    s += mark('line', left, h * 0.147, u * 0.471, 'start');
    s += label(left, h * 0.418, W, u * 0.128, firstDevice(d), ink, { wg: 730, ls: -0.05 }, 2, 0.64);
    const versioned = clean(d.version);
    s += label(left, h * 0.624, W, u * 0.044, caps(d.title), accent, small);
    if (versioned || system) s += rule(left, h * 0.705, W);
    if (versioned) s += number(left, h * 0.834, W * 0.44, h * 0.132, 'bold', 'start');
    s += versioned
      ? label(left + W, h * 0.837, W * 0.53, u * 0.043, system, ink, { ...regular, a: 'end' })
      : label(left, h * 0.8, W, u * 0.047, system, ink, regular);
  } else {
    const mid = w * 0.276,
      W = w * 0.435;
    s += mark('line', mid, h * 0.176, Math.min(W * 0.88, u * 0.86));
    s += number(
      mid,
      h * 0.461,
      W * 0.94,
      h * 0.321,
      layout === 'prism' ? 'speed' : layout === 'mirror' ? 'thin' : 'color',
    );
    s += center(mid, h * 0.714, W, u * 0.043, caps(title), ink, small, 1, 0.69);
    s += center(mid, h * 0.812, W, u * 0.045, device, ink, medium);
    s += center(mid, h * 0.901, W, u * 0.032, caps(system), accent, small);
  }
  if (layout === 'trace' && !product) {
    const size = wide ? w * 0.392 : u * 0.65,
      L = MONO.mark;
    for (let i = 9; i >= 0; i--)
      s += `<path d="${L.path}" fill="none" stroke="${R.p[95]}" stroke-width="0.92" opacity="${1 - i * 0.096}" transform="translate(${heroX - size * 0.5 + i * size * 0.015} ${heroY - size * 0.287 - i * size * 0.012}) scale(${size / L.w})"/>`;
  }
  if (layout === 'monument' && !product)
    {
      // The slanted S cannot stand: on the podium it floats above the middle, over its own shadow.
      const podium = key === 'vault',
        size = wide ? Math.min(0.34 * w, 0.6 * h) * (podium ? 0.78 : 1) : w * (podium ? 0.42 : 0.54);
      if (podium) {
        const shadow = paint(
          [
            [0, '#000', 0.85],
            [0.5, '#000', 0.45],
            [1, '#000', 0],
          ],
          false,
          true,
        );
        s += `<ellipse cx="${stageX}" cy="${stageY - imageH * 0.005}" rx="${size * 0.42}" ry="${imageH * 0.014}" fill="${shadow}"/>`;
      }
      s += mark(
        'mark',
        podium ? stageX : heroX,
        podium ? stageY - imageH * 0.075 - lh('mark', size) / 2 : heroY,
        size,
        'middle',
        '#fff',
      );
    }
  if (product) {
    const contact = key === 'stage' || key === 'vault';
    const W = wide ? w * 0.367 : w * 0.691;
    const room = wide ? Math.min(h * 0.74, w * 0.369) : Math.min(h * 0.344, w * 0.59);
    const H = contact ? Math.min(room, stageY - h * (wide ? 0.075 : 0.3)) : room;
    // the picture may be limited by its width, so take the height it really gets
    const shot = d.photo?.w > 0 ? d.photo : null;
    const tall = shot ? shot.h * Math.min(H / shot.h, W / shot.w) : H * 0.64;
    const cx = contact ? stageX : heroX,
      cy = contact ? stageY - tall / 2 : heroY;
    const shade = paint(
      [
        [0, '#000', 0.89],
        [0.56, '#000', 0.54],
        [1, '#000', 0],
      ],
      false,
      true,
    );
    const contactShadow = `<ellipse cx="${cx}" cy="${cy + tall * 0.497}" rx="${tall * 0.5}" ry="${tall * 0.03}" fill="${shade}"/>`;
    const ring = (side) =>
      `<path d="M${cx - H * 0.585} ${cy} A${H * 0.585} ${H * 0.132} 0 0 ${side} ${cx + H * 0.585} ${cy}" transform="rotate(-19 ${cx} ${cy})" fill="none" stroke="${accent}" stroke-width="${u * 0.006}"/>`;
    if (layout === 'ring') s += ring(1);
    s += `<g data-edit="phone">${contactShadow}${phone(S, cx, cy, H, W)}</g>`; // the shadow moves along
    if (layout === 'ring') s += ring(0);
  }
  return defs + s;
}
