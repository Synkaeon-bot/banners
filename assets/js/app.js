const $ = (i) => document.getElementById(i),
  face = document.createElement('style');
face.textContent = `@font-face{font-family:G;font-weight:100 1000;src:url(${new URL(FONTS[DEFAULT_FACE].files[0][0], document.baseURI)})}`;
document.head.append(face);
const SIZES = {
  'Telegram and X, 1600 x 800': [1600, 800],
  'Wide 16:9, 1920 x 1080': [1920, 1080],
  'Square, 1080 x 1080': [1080, 1080],
  'Portrait 4:5, 1080 x 1350': [1080, 1350],
  'Story 9:16, 1080 x 1920': [1080, 1920],
  'Header 3:1, 1500 x 500': [1500, 500],
  'GitHub, 1280 x 640': [1280, 640],
  'YouTube, 2560 x 1440': [2560, 1440],
  '4K, 3840 x 2160': [3840, 2160],
};
const POSTS = {
  Release: {},
  'Security update': { version: '', title: 'Security update' },
  'New device': { version: '', title: 'Now official' },
  'Coming soon': { version: '', title: 'Coming soon' },
  'Testers wanted': { version: '', title: 'Testers wanted' },
};
const st = {
  style: 'Penumbra',
  scene: '',
  finish: '',
  font: DEFAULT_FACE,
  color: 'Violet',
  mode: 'dark',
  logo: 'theme',
  size: Object.keys(SIZES)[0],
  post: 'Release',
  group: 'Featured',
  version: '',
  title: '',
  tag: '',
  device: '',
  codename: '',
  items: [],
  photo: null,
  devices: [],
};
let devices = [],
  own = '#7c6ef5';
const photos = Object.create(null); // by codename, and codename-colour
let mine = null; // the visitor's own picture
const deviceOf = (code) => devices.find((d) => d.codename === code);
const hasPicture = (d) => d.hasPhoto || Object.hasOwn(PHOTOS, d.codename) || d.pictures?.length;
const loadPhoto = async (d, variant = '') =>
  (photos[d.codename + (variant && '-' + variant)] ??= await fetchPhoto(d, variant));
const theme = () => {
  if (st.color.startsWith('#')) THEMES.Own = ownTheme(st.color);
  return st.color.startsWith('#') ? 'Own' : st.color;
};
const data = () => ({
  scene: st.scene,
  finish: st.finish,
  version: st.version,
  title: st.title,
  tag: st.tag,
  device: st.device,
  codename: st.codename,
  date: st.date,
  maintainer: st.maintainer,
  heading: st.heading,
  photo: st.photo,
  devices: st.devices,
  listTitle: st.version ? `Highlights of ${st.version}` : 'Highlights',
  items: st.items
    .filter((i) => i.on && i.title)
    .slice(0, 12)
    .map((i) => [i.icon, i.title, i.text]),
});
const opts = (o = {}) => ({
  layout: st.style,
  theme: theme(),
  mode: st.mode,
  logo: st.logo,
  w: SIZES[st.size][0],
  h: SIZES[st.size][1],
  face: st.font,
  data: data(),
  ...o,
});
function fields() {
  $('version').value = st.version;
  $('title').value = st.title;
  $('tag').value = st.tag;
  $('dname').value = st.device;
  $('post').value = st.post;
  $('items').innerHTML = '';
  st.items.forEach((q, i) => {
    const d = document.createElement('div'),
      mk = (t, c, l) => {
        const e = document.createElement('input');
        e.type = t;
        e.className = c;
        e.setAttribute('aria-label', l);
        return e;
      };
    d.className = 'it';
    const c = mk('checkbox', '', 'Show highlight ' + (i + 1)),
      a = mk('text', 't', 'Highlight ' + (i + 1)),
      b = mk('text', 'x', 'Explanation ' + (i + 1));
    c.checked = q.on;
    a.value = q.title;
    b.value = q.text;
    b.placeholder = 'Explanation (optional)';
    const f = () => d.classList.toggle('off', !q.on);
    f();
    c.onchange = () => {
      q.on = c.checked;
      f();
      both();
    };
    a.oninput = () => {
      q.title = a.value;
      q.icon = iconFor(a.value + ' ' + q.text);
      both();
    };
    b.oninput = () => {
      q.text = b.value;
      q.icon = iconFor(q.title + ' ' + q.text);
      both();
    };
    const del = document.createElement('button');
    del.textContent = '×';
    del.setAttribute('aria-label', 'Remove highlight ' + (i + 1));
    del.onclick = () => {
      st.items.splice(i, 1);
      fields();
      both();
      $('add').focus();
    };
    d.append(c, a, b, del);
    $('items').append(d);
  });
}
async function pick(code) {
  const D = deviceOf(code);
  mine = null;
  st.variant = '';
  if (D) D.photo = photos[D.codename] || null;
  const p = POSTS[st.post] || {};
  if (!D) {
    Object.assign(st, {
      codename: '',
      photo: null,
      version: p.version ?? '',
      title: p.title || 'New release',
      tag: '',
      device: '',
      date: '',
      maintainer: '',
      heading: '',
      items: [],
    });
  } else
    Object.assign(st, {
      codename: D.codename,
      device: D.device || D.codename,
      version: p.version ?? (D.version || ''),
      title: p.title || D.title || (D.ready ? 'New release' : 'Coming soon'),
      tag: D.android || '',
      date: D.date || '',
      maintainer: D.maintainer || '',
      heading: D.ready ? '' : D.heading || '',
      items: (D.items || []).map((i) => ({ ...i })),
      photo: photos[D.codename] || null,
    });
  $('note').textContent =
    D && !D.ready
      ? (D.planned ? 'Planned. ' : '') + 'No build is published for this device yet.'
      : offline || D?.error
        ? 'Using saved release data. Details may be out of date.'
        : '';
  fields();
  pictureList(D);
  $('finder').hidden = !!D;
  if (!D) {
    $('copy').open = true;
    fillCatalog();
  }
  both();
  if (D && hasPicture(D) && !photos[D.codename]) {
    const picture = await loadPhoto(D);
    if (st.codename === D.codename && !mine && !st.variant && st.device === (D.device || D.codename)) {
      st.photo = D.photo = picture;
      both();
    }
  }
  if (rosterNames.includes(st.style))
    await mapLimited(
      devices.filter((d) => d.ready && hasPicture(d)),
      async (d) => (d.photo ||= await loadPhoto(d)),
    ).then(() => {
      st.devices = devices.filter((d) => d.ready);
      if (rosterNames.includes(st.style) || st.group === 'Phone') both();
    });
}
// ---- phone picture: the maker's colours, or a file of the visitor
function pictureList(D) {
  const s = $('photo'),
    colours = (D && Object.hasOwn(PHOTOS, D.codename) && PHOTOS[D.codename]) || { '': 'Standard' };
  s.replaceChildren(...Object.entries(colours).map(([key, label]) => new Option(label, key)));
  if (mine) s.add(new Option('My own picture', 'own'));
  s.value = mine ? 'own' : st.variant;
  s.disabled = s.options.length < 2;
}
async function usePicture(key) {
  const D = deviceOf(st.codename);
  if (key === 'own') st.photo = mine;
  else {
    st.variant = key;
    const code = st.codename,
      picture = D ? await loadPhoto(D, key) : null;
    if (st.codename !== code || st.variant !== key) return;
    st.photo = picture;
  }
  if (D) D.photo = st.photo;
  $('photo').value = key;
  both();
}
$('photo').onchange = (e) => usePicture(e.target.value);
$('photoFile').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    mine = await ownPhoto(f, st.codename);
  } catch {
    return notifyUser('This picture could not be read.');
  }
  pictureList(deviceOf(st.codename));
  await usePicture('own');
  if (!phoneStyle()) notifyUser('Added. Choose a style from Phone to see it.');
};
// ---- any other device, from the catalogue
async function fillCatalog() {
  if ($('catalog').children.length) return;
  const list = await loadCatalog();
  $('catalog').replaceChildren(...Object.entries(list).map(([code, [name]]) => new Option(name, code)));
  $('find').placeholder = `Search ${Object.keys(list).length} devices`;
}
$('find').onchange = async (e) => {
  const q = e.target.value.trim().toLowerCase(),
    list = await loadCatalog();
  if (!q) return;
  const code =
    Object.keys(list).find((c) => c.toLowerCase() === q) ||
    Object.keys(list).find((c) => list[c][0].toLowerCase() === q) ||
    Object.keys(list).find((c) => list[c][0].toLowerCase().includes(q));
  if (!code) return notifyUser('Not found. Fill in the release details yourself.');
  e.target.value = '';
  if (!deviceOf(code)) devices.push(await describe({ codename: code }));
  deviceList(code);
  await pick(code);
};
function deviceList(code) {
  const s = $('device');
  s.innerHTML = '';
  const g = (t, L, f) => {
    if (!L.length) return;
    const o = document.createElement('optgroup');
    o.label = t;
    for (const d of L) o.append(new Option(f(d), d.codename));
    s.append(o);
  };
  g(
    'Official',
    devices.filter((d) => d.ready),
    (d) => `${d.device} (${d.codename}), ${d.version}`,
  );
  g(
    'Planned',
    devices.filter((d) => !d.ready && d.planned),
    (d) => `${d.device} (${d.codename})`,
  );
  g(
    'No build yet',
    devices.filter((d) => !d.ready && !d.planned),
    (d) => (d.device ? `${d.device} (${d.codename})` : d.codename),
  );
  s.append(new Option('Another device…', ''));
  s.value = devices.some((d) => d.codename === code)
    ? code
    : (devices.find((d) => d.ready)?.codename ?? '');
  s.onchange = () => pick(s.value);
  st.devices = devices.filter((d) => d.ready);
}
const blob = async () => {
  const o = opts(),
    svg = await portable(o);
  return new Promise((ok, no) => {
    const i = new Image(),
      u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    i.onload = async () => {
      const c = document.createElement('canvas');
      c.width = o.w;
      c.height = o.h;
      const g = c.getContext('2d');
      g.drawImage(i, 0, 0);
      await new Promise((r) => setTimeout(r, 250));
      g.clearRect(0, 0, o.w, o.h);
      g.drawImage(i, 0, 0);
      URL.revokeObjectURL(u);
      c.toBlob((b) => (b ? ok(b) : no(new Error('empty'))), 'image/png');
    };
    i.onerror = () => {
      URL.revokeObjectURL(u);
      no(new Error('picture'));
    };
    i.src = u;
  });
};
const file = (x) =>
    ['Synkaeon', st.version, st.codename, st.style, SIZES[st.size].join('x')]
      .filter(Boolean)
      .join(' ')
      .replace(/[\\/:*?"<>|]+/g, ' ') +
    '.' +
    x,
  down = (b, n) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = n;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  };
const inApp = () =>
  !!window.TelegramWebviewProxy ||
  /tgWebApp/.test(location.hash) ||
  /Telegram|Instagram|FBAN/i.test(navigator.userAgent);
let offline = false,
  tm;
const queue = new Map();
function fetchPhoto(d, variant = '') {
  const key = d.codename + '|' + variant;
  if (!queue.has(key)) queue.set(key, photoOf(d, variant));
  return queue.get(key);
}
const icons = {
  shuffle: 'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  down: 'M6 9l6 6 6-6',
  code: 'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  image: 'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M16 8h1v1h-1z',
  expand: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  phone: 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2',
  size: 'M2 8V4h4m12 0h4v4M2 16v4h4m12 0h4v-4M6 8h12v8H6z',
  moon: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  edit: 'M4 20l1-5L17 3l4 4L9 19zM14 6l4 4',
  list: 'M4 6h1m4 0h12M4 12h1m4 0h12M4 18h1m4 0h12',
  plus: 'M12 4v16M4 12h16',
  out: 'M6 18 18 6M7 6h11v11',
  close: 'M5 5l14 14M5 19 19 5',
};
for (const i of document.querySelectorAll('[data-icon]'))
  i.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i.dataset.icon]}"/></svg>`;
document.documentElement.style.setProperty(
  '--tick',
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M3 10l5 5 9-10' fill='none' stroke='%23171128' stroke-width='2.6'/%3E%3C/svg%3E")`,
);
$('brand').innerHTML =
  `<svg viewBox="0 0 200 ${lh('line', 200)}">${logo('line', 0, 0, 200, roles('Violet', 'dark'), 'original')}</svg>`
    .replaceAll('id="l1', 'id="brand1')
    .replaceAll('url(#l1', 'url(#brand1');
function mark(id, val) {
  for (const b of $(id).children) {
    const on = b.dataset.v === val;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  }
}
const slug = (v) => v.toLowerCase().replaceAll(' ', '-');
const textOf = (id, s) => ($(id).textContent = s);
const phoneStyle = () => [...GROUPS.Phone].includes(st.style);

function syncArt() {
  const recipe = EDITIONS[st.style];
  $('art').hidden = !recipe;
  $('logo').parentElement.hidden = !!recipe && !usesChrome(st, recipe[1]);
  if (!recipe) return;
  const selected = st.scene || recipe[0];
  // The first entry says what the style brings along, instead of only "default"
  $('background').options[0].textContent = BACKDROPS[recipe[0]] + ' (default)';
  for (const o of $('background').options) o.hidden = o.value === recipe[0];
  const chrome = usesChrome({ ...st, finish: '' }, recipe[1]);
  $('finish').options[0].textContent = (chrome ? 'Chrome' : 'One colour') + ' (default)';
  for (const o of $('finish').options) o.hidden = o.value === (chrome ? 'chrome' : 'mono');
  $('match').hidden = st.color === MATCH[selected];
  $('match').textContent = 'Match the background: ' + MATCH[selected];
  $('background').value = st.scene;
  $('sample').src = SCENES[selected];
  $('backgroundName').textContent = BACKDROPS[selected];
  $('finish').value = st.finish;
}
$('match').onclick = () => {
  st.color = MATCH[st.scene || EDITIONS[st.style][0]];
  both();
};
$('background').add(new Option('', ''));
for (const [key, title] of Object.entries(BACKDROPS)) $('background').add(new Option(title, key));
$('background').onchange = (e) => {
  st.scene = e.target.value;
  draw();
};
$('finish').onchange = (e) => {
  st.finish = e.target.value;
  draw();
};
$('browseArt').onclick = () => {
  const chosen = st.scene || EDITIONS[st.style][0];
  const grid = $('plates');
  if (!grid.children.length) {
    for (const [key, title] of Object.entries(BACKDROPS)) {
      const button = document.createElement('button');
      const img = new Image();
      img.loading = 'lazy';
      img.src = SCENES[key];
      img.alt = '';
      button.append(img, title);
      button.dataset.scene = key;
      button.onclick = () => {
        st.scene = key;
        $('gallery').close();
        draw();
      };
      grid.append(button);
    }
  }
  for (const button of grid.children)
    button.setAttribute('aria-pressed', String(button.dataset.scene === chosen));
  $('gallery').showModal();
  grid.querySelector('[aria-pressed=true]').focus();
};
$('exitArt').onclick = () => $('gallery').close();
function draw() {
  syncArt();
  const o = opts(),
    v = $('v');
  v.style.setProperty('--aspect', o.w / o.h);
  v.innerHTML = render(o);
  v.setAttribute(
    'aria-label',
    [
      st.style,
      st.device,
      st.version,
      st.title,
      st.tag,
      ...Array.from(v.querySelectorAll('text:not([aria-hidden])'), (t) => t.textContent),
    ]
      .filter(Boolean)
      .filter((t, i, a) => i === a.indexOf(t))
      .join('. '),
  );
  mark('lay', st.style);
  mark('groups', st.group);
  mark('sw', st.color);
  mark('mode', st.mode);
  $('logo').checked = st.logo === 'theme';
  const isHex = st.color.startsWith('#'),
    hex = isHex ? st.color : THEMES[st.color].p[60];
  $('own').value = hex;
  if (document.activeElement !== $('hex')) $('hex').value = hex.toUpperCase();
  $('own').parentElement.classList.toggle('on', isHex);
  textOf('colourName', isHex ? 'Custom' : st.color);
  textOf('current', st.style);
  textOf('dims', o.w + ' × ' + o.h);
  textOf('sizeName', st.size.split(',')[0]);
  textOf('pixels', o.w + ' × ' + o.h + ' px');
  const gcd = (a, b) => (b ? gcd(b, a % b) : a),
    g = gcd(o.w, o.h);
  textOf('ratio', o.w / g + ':' + o.h / g);
  textOf('deviceName', st.device || st.codename || 'Custom device');
  textOf(
    'deviceInfo',
    [st.codename, st.version && 'v' + st.version, st.tag].filter(Boolean).join('  ·  '),
  );
  const source = deviceOf(st.codename);
  textOf(
    'status',
    !source ? 'Custom' : source.ready ? (offline ? 'Snapshot' : 'OTA') : source.planned ? 'Planned' : 'No build',
  );
  $('status').dataset.live = String(!offline && !!source?.ready);
  textOf('count', o.data.items.length);
  const uses = GROUPS.Highlights.includes(st.style);
  $('useList').hidden = uses;
  textOf(
    'usage',
    uses
      ? 'Choose up to 12. Long explanations may be shortened or omitted.'
      : 'This style has no highlight list.',
  );
  const missing = rosterNames.includes(st.style)
    ? st.devices.some((d) => !d.photo)
    : phoneStyle() && !st.photo;
  const note = missing
    ? 'No matching photo · using the Synkaeon mark'
    : uses && !o.data.items.length
      ? 'No highlights selected'
      : v.querySelector('[data-truncated]')
        ? 'Some text was shortened to fit'
        : '';
  textOf('fitNote', note);
  $('fitNote').hidden = !note;
  const q = new URLSearchParams({
    device: st.codename,
    style: slug(st.style),
    color: slug(st.color.replace('#', '')),
    mode: st.mode,
    logo: st.logo,
    size: SIZES[st.size].join('x'),
    post: slug(st.post),
    ...(st.scene ? { scene: st.scene } : {}),
    ...(st.finish ? { finish: st.finish } : {}),
    ...(st.variant ? { photo: st.variant } : {}),
    ...(st.font !== DEFAULT_FACE && st.font !== 'own' ? { font: st.font } : {}),
  });
  try {
    history.replaceState(null, '', '?' + q + location.hash);
  } catch {}
}
function thumbs() {
  clearTimeout(tm);
  tm = setTimeout(() => {
    const box = $('lay').getBoundingClientRect();
    [...$('lay').children].forEach((b, i) => {
      const rect = b.getBoundingClientRect();
      if (rect.left > box.right + 160 || rect.right < box.left - 160) {
        b.firstChild.replaceChildren();
        return;
      }
      const config = opts({ layout: b.dataset.v, w: 640, h: 360, prefix: 't' + i + '_' });
      config.data.scene = '';
      config.data.finish = '';
      b.firstChild.innerHTML = render(config);
    });
  }, 85);
}
function both() {
  draw();
  thumbs();
}
function scrollButtons() {
  const l = $('lay');
  $('prev').disabled = l.scrollLeft < 2;
  $('next').disabled = l.scrollLeft + l.clientWidth >= l.scrollWidth - 2;
}
function choose(name) {
  st.scene = '';
  st.finish = '';
  st.style = name;
  if (rosterNames.includes(name))
    mapLimited(st.devices, async (d) => {
      if (hasPicture(d)) d.photo ||= await loadPhoto(d);
    }).then(both);
  both();
}
function button(id, v, fn) {
  const b = document.createElement('button');
  b.dataset.v = v;
  b.textContent = v;
  b.onclick = fn;
  $(id).append(b);
  return b;
}
function styles() {
  $('lay').replaceChildren();
  for (const name of filters[st.group]) {
    const b = button('lay', name, () => choose(name));
    b.innerHTML = '<div aria-hidden="true"></div><span>' + name + '</span>';
  }
  $('lay').scrollLeft = 0;
  scrollButtons();
  thumbs();
}
$('lay').onscroll = window.onresize = () => {
  scrollButtons();
  thumbs();
};
for (const id of ['prev', 'next'])
  $(id).onclick = () =>
    $('lay').scrollBy({ left: (id === 'next' ? 1 : -1) * $('lay').clientWidth * 0.82 });
filters['No phone'] = Object.keys(LAYOUT).filter((k) => !GROUPS.Phone.includes(k));
for (const group of [
  'Featured',
  'Highlights',
  'Devices',
  'Signature',
  'Phone',
  'No phone',
  ...Object.keys(filters).filter((g) => !['Phone', 'Highlights', 'Devices', 'Signature', 'Featured', 'No phone'].includes(g)),
])
  button('groups', group, () => {
    st.group = group;
    styles();
    draw();
  });
for (const name in THEMES) {
  const b = button('sw', name, () => {
    st.color = name;
    both();
  });
  b.textContent = '';
  b.title = name;
  b.setAttribute('aria-label', name);
  b.style.setProperty('--tone', THEMES[name].p[70]);
  b.style.setProperty('--accent', THEMES[name].t[80]);
}
$('hex').oninput = $('own').oninput = (e) => {
  const v = e.target.value.replace('#', '');
  if (/^[\da-f]{6}$/i.test(v)) {
    st.color = '#' + v.toLowerCase();
    both();
  }
};
const faces = new Map();
function loadFace(key) {
  if (key === DEFAULT_FACE) return Promise.resolve();
  if (!faces.has(key)) {
    const job = Promise.all(
      FONTS[key].files.map(async ([url, weight]) => {
        const f = new FontFace('F-' + key, `url("${new URL(url, document.baseURI)}")`, { weight });
        document.fonts.add(await f.load());
        return f;
      }),
    );
    faces.set(key, job);
    job.catch(() => faces.delete(key));
  }
  return faces.get(key);
}
let wanted = DEFAULT_FACE;
async function useFace(key) {
  wanted = key;
  try {
    await loadFace(key);
    if (wanted === key) st.font = key;
  } catch {
    notifyUser('This font could not be loaded.');
  }
  $('font').value = st.font;
  both();
}
for (const [key, f] of Object.entries(FONTS)) $('font').add(new Option(f.name, key));
$('font').onchange = (e) => useFace(e.target.value);
$('fontFile').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const url = await new Promise((r) => {
    const reader = new FileReader();
    reader.onload = () => r(reader.result);
    reader.readAsDataURL(f);
  });
  const before = FONTS.own,
    loaded = faces.get('own');
  FONTS.own = {
    name: f.name.replace(/\.\w+$/, ''),
    files: [[url.replace(/^data:[^;,]*/, 'data:font/ttf'), '100 1000']],
  };
  faces.delete('own');
  try {
    await loadFace('own');
    for (const old of (await loaded) || []) document.fonts.delete(old);
  } catch {
    if (before) FONTS.own = before;
    else delete FONTS.own;
    if (loaded) faces.set('own', loaded);
    return notifyUser('This file is not a font the browser can read.');
  }
  measures.clear();
  const option = [...$('font').options].find((o) => o.value === 'own') || new Option('', 'own');
  option.textContent = FONTS.own.name + ' (your file)';
  $('font').add(option);
  useFace('own');
};
$('hex').onblur = () => setTimeout(draw);
$('logo').onchange = (e) => {
  st.logo = e.target.checked ? 'theme' : 'original';
  both();
};
for (const b of $('mode').children)
  b.onclick = () => {
    st.mode = b.dataset.v;
    both();
  };
for (const s in SIZES) $('size').add(new Option(s));
$('size').onchange = (e) => {
  st.size = e.target.value;
  draw();
};
for (const p in POSTS) $('post').add(new Option(p));
$('post').onchange = (e) => {
  st.post = e.target.value;
  const d = devices.find((d) => d.codename === st.codename);
  st.version = POSTS[st.post].version ?? d?.version ?? '';
  st.title = POSTS[st.post].title || d?.title || 'New release';
  fields();
  both();
};
for (const [id, k] of [
  ['version', 'version'],
  ['title', 'title'],
  ['tag', 'tag'],
  ['dname', 'device'],
])
  $(id).oninput = (e) => {
    if (id === 'dname')
      st.photo =
        e.target.value === devices.find((q) => q.codename === st.codename)?.device
          ? mine || photos[st.codename + (st.variant && '-' + st.variant)] || null
          : mine;
    st[k] = id === 'version' ? e.target.value.replace(/[^\d.]/g, '') : e.target.value;
    both();
  };
$('useList').onclick = () => {
  st.group = 'Highlights';
  styles();
  choose('List');
};
$('add').onclick = () => {
  if (st.items.length >= 12) return notifyUser('Up to 12 highlights');
  st.items.push({ on: true, icon: 'star', title: '', text: '' });
  fields();
  $('items').lastChild.children[1].focus();
};
$('lucky').onclick = () => {
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  st.color = rand(Object.keys(THEMES).filter((t) => t !== 'Own'));
  st.group = ['Phone', 'No phone'].includes(st.group) ? st.group : rand(Object.keys(filters));
  styles();
  choose(rand(filters[st.group]));
};
let toastTimer;
function notifyUser(s) {
  clearTimeout(toastTimer);
  textOf('toast', s);
  toastTimer = setTimeout(() => textOf('toast', ''), 3500);
}
function menu(open) {
  $('exportMenu').hidden = !open;
  $('more').setAttribute('aria-expanded', open);
}
$('more').onclick = () => menu($('exportMenu').hidden);
document.addEventListener('click', (e) => {
  if (!e.target.closest('.save')) menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('exportMenu').hidden) {
    menu(false);
    $('more').focus();
  }
});
function show(b, name, preview = false) {
  const f = new File([b], name, { type: b.type });
  $('big').src = URL.createObjectURL(b);
  $('saveFile').href = $('big').src;
  $('saveFile').download = name;
  textOf(
    'help',
    preview
      ? st.style
      : b.type === 'image/png'
        ? 'Press and hold to save the image'
        : 'Save the SVG file',
  );
  $('share').hidden = !navigator.canShare?.({ files: [f] });
  $('share').onclick = () => navigator.share({ files: [f] }).catch(() => {});
  $('dlg').showModal();
}
$('dlg').onclose = () => URL.revokeObjectURL($('big').src);
$('close').onclick = () => $('dlg').close();
const vector = async () => new Blob([await portable(opts())], { type: 'image/svg+xml' });
const failed = () => notifyUser('Export failed. Check the connection and try again.');
$('expand').onclick = () =>
  vector()
    .then((b) => show(b, file('svg'), true))
    .catch(failed);
$('svg').onclick = () => {
  menu(false);
  const name = file('svg');
  vector()
    .then((b) => (inApp() ? show : down)(b, name))
    .catch(failed);
};
$('png').onclick = $('openImage').onclick = async (e) => {
  menu(false);
  const name = file('png'),
    open = e.currentTarget.id === 'openImage' || inApp() || matchMedia('(pointer:coarse)').matches;
  $('png').disabled = true;
  try {
    const b = await blob();
    (open ? show : down)(b, name);
  } catch {
    notifyUser('PNG export failed. Try a smaller size or save SVG.');
  } finally {
    $('png').disabled = false;
  }
};
$('link').onclick = async () => {
  const url = location.href.split('#')[0];
  const msg = 'Link includes the preset, without manual text edits.';
  try {
    await navigator.clipboard.writeText(url);
    notifyUser('Copied. ' + msg);
  } catch {
    $('address').value = url;
    textOf('copyHelp', msg);
    $('copyDialog').showModal();
    $('address').select();
  }
};
$('done').onclick = () => $('copyDialog').close();
(async () => {
  const q = new URLSearchParams(location.search),
    v = (k) => q.get(k) || '';
  const low = (o, x) =>
    Object.keys(o).find((k) => k.toLowerCase() === x.toLowerCase().replace(/[-_+]/g, ' '));
  const legacy = { petals: 'Phone', bloom: 'Crossfade' };
  st.style =
    low(LAYOUT, v('style')) ||
    (Object.hasOwn(legacy, v('style').toLowerCase()) ? legacy[v('style').toLowerCase()] : null) ||
    st.style;
  if (EDITIONS[st.style]) {
    if (Object.hasOwn(BACKDROPS, v('scene'))) st.scene = v('scene');
    if (['chrome', 'mono'].includes(v('finish'))) st.finish = v('finish');
  }
  st.color =
    low(THEMES, v('color')) ||
    (/^[0-9a-f]{6}$/i.test(v('color')) ? '#' + v('color').toLowerCase() : st.color);
  if (['dark', 'light'].includes(v('mode'))) st.mode = v('mode');
  if (v('logo') === 'original') st.logo = 'original';
  st.size = Object.keys(SIZES).find((s) => SIZES[s].join('x') === v('size')) || st.size;
  $('size').value = st.size;
  st.post = low(POSTS, v('post')) || st.post;
  st.group = Object.keys(filters).find((g) => filters[g].includes(st.style));
  await document.fonts.load('20px G').catch(() => {});
  if (Object.hasOwn(FONTS, v('font'))) await useFace(v('font')).catch(() => {});
  $('v').style.setProperty('--aspect', SIZES[st.size][0] / SIZES[st.size][1]);
  $('v').innerHTML = render(opts({ data: { title: 'Synkaeon' } }));
  try {
    devices = await loadDevices();
    if (!devices.length || devices.every((d) => d.error)) throw Error();
  } catch {
    devices = structuredClone(SNAPSHOT);
    offline = true;
  }
  await allDevices(devices);
  devices.sort(
    (a, b) =>
      (b.ready | 0) - (a.ready | 0) || (a.device || a.codename).localeCompare(b.device || b.codename),
  );
  let code = v('device');
  const known = devices.find((d) => d.codename.toLowerCase() === code.toLowerCase());
  if (known) code = known.codename;
  else if (code && /^[\w.-]+$/.test(code)) {
    const list = await loadCatalog();
    code = Object.keys(list).find((c) => c.toLowerCase() === code.toLowerCase()) || code;
    devices.push(await describe({ codename: code }));
  }
  deviceList(code);
  if (q.has('device') && !code) $('device').value = '';
  styles();
  await pick($('device').value);
  if (v('photo') && PHOTOS[st.codename]?.[v('photo')]) await usePicture(v('photo'));
  $('device').disabled = $('png').disabled = $('more').disabled = false;
  document.body.dataset.ready = 1;
  $('lay').querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (location.protocol === 'https:' && 'serviceWorker' in navigator)
    navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
