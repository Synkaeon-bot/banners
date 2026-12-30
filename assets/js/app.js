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
// Edits made on the banner to texts that come from the release details
function setDetail(kind, original, value, feature) {
  const same = (a) => clean(a).toLowerCase() === clean(original).toLowerCase() && clean(original) !== '';
  if (kind === 'version' && st.version) {
    if (!value.trim()) return true; // an empty version would turn the style into one without
    st.version = value.replace(/\n/g, ' ').slice(0, 18);
  } else if (kind === 'item') {
    const item = st.items.filter((i) => i.on && i.title)[feature];
    if (!item || !value.trim()) return true;
    item.title = value;
  } else {
    const key = ['title', 'tag', 'device'].find((k) => same(st[k]));
    if (!key || !value.trim() || value.includes('\n')) return false;
    st[key] = value;
  }
  fields();
  both();
  return true;
}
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
  withPhone: st.withPhone && !!st.photo && !phoneStyle(),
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
  edits: Editor.current(),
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
  Editor.forgetContent();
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
$('withPhone').onchange = (e) => {
  st.withPhone = e.target.checked;
  both();
};
const canHold = () => SIGNATURE_STYLES.includes(st.style) ? phoneStyle() :
  (EDITIONS[st.style] && !['center'].includes(EDITIONS[st.style][1]) && !GROUPS.Highlights.includes(st.style)) ||
  HOLDS_PHONE.has(st.style);
const readPicture = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return null;
  try {
    return await ownPhoto(f, st.codename);
  } catch {
    notifyUser('This picture could not be read.');
    return null;
  }
};
$('addPicture').onchange = async (e) => {
  const p = await readPicture(e);
  $('library').close();
  if (p) Editor.addPicture(p);
};
$('replaceFile').onchange = async (e) => {
  const p = await readPicture(e);
  if (!p) return;
  if (Editor.selectedKind() === 'phone' && !rosterNames.includes(st.style)) {
    mine = p;
    pictureList(deviceOf(st.codename));
    usePicture('own');
  } else Editor.replacePicture(p);
};
// A background of the visitor becomes one more scene, cut to the 2:1 of the others
$('backgroundFile').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const i = await decoded(await readData(f, f.type || 'image/png')),
      c = document.createElement('canvas'),
      k = Math.max(1774 / i.naturalWidth, 887 / i.naturalHeight);
    c.width = 1774;
    c.height = 887;
    c.getContext('2d').drawImage(
      i,
      (1774 - i.naturalWidth * k) / 2,
      (887 - i.naturalHeight * k) / 2,
      i.naturalWidth * k,
      i.naturalHeight * k,
    );
    SCENES.own = c.toDataURL('image/webp', 0.92);
  } catch {
    return notifyUser('This picture could not be read.');
  }
  offerOwnBackground();
  st.scene = 'own';
  both();
};
function offerOwnBackground() {
  if (!BACKDROPS.own) $('background').add(new Option('My own background', 'own'));
  BACKDROPS.own = 'My own background';
  $('plates').replaceChildren();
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
  if (!phoneStyle() && !st.withPhone) notifyUser('Added. Choose a style from Phone to see it.');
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
const blobOnce = async (o = opts()) => {
  const svg = await portable(o);
  return new Promise((ok, no) => {
    const i = new Image(),
      u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    i.onload = async () => {
      try {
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
      } catch (e) {
        no(e);
      }
    };
    i.onerror = () => {
      URL.revokeObjectURL(u);
      no(new Error('picture'));
    };
    i.src = u;
  });
};
// a busy phone sometimes needs a second try
const blob = () => blobOnce().catch(() => new Promise((r) => setTimeout(r, 600)).then(blobOnce));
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
  layers: 'M12 3 2 9l10 6 10-6zM3 14l9 6 9-6',
  copy: 'M9 9h11v11H9zM15 9V4H4v11h5',
  eye: 'M2 12q10-14 20 0-10 14-20 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  eyeoff: 'M2 12q10-14 20 0-10 14-20 0M4 20 20 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5',
  alignL: 'M4 3v18M8 7h12v3H8zM8 14h7v3H8z',
  alignC: 'M12 3v18M5 7h14v3H5zM8 14h8v3H8z',
  alignR: 'M20 3v18M4 7h12v3H4zM9 14h7v3H9z',
  alignT: 'M3 4h18M7 8v12h3V8zM14 8v7h3V8z',
  alignM: 'M3 12h18M7 5v14h3V5zM14 8v8h3V8z',
  alignB: 'M3 20h18M7 4v12h3V4zM14 9v7h3V9z',
  front: 'M12 3 3 8l9 5 9-5zM12 21v-5m-3 2 3-3 3 3',
  back: 'M12 11l-9 5 9 5 9-5zM12 3v6m-3-3 3 3 3-3',
  text: 'M5 6V4h14v2M12 4v16M9 20h6',
  mark: 'M4 20h11l5-5V9L9 9 14 4h6',
  number: 'M5 7l4-3v16M14 8q0-4 3-4t3 4v8q0 4-3 4t-3-4z',
  shapes: 'M4 4h8v8H4zM16 12a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
  shade: 'M4 4h16v16H4zM4 20 20 4M10 20l10-10M4 14 14 4',
};
const iconMarkup = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`;
for (const i of document.querySelectorAll('[data-icon]')) i.innerHTML = iconMarkup(i.dataset.icon);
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
  $('background').options[0].textContent = (BACKDROPS[recipe[0]] || 'Signature') + ' (default)';
  for (const o of $('background').options) o.hidden = !!recipe[0] && o.value === recipe[0];
  const chrome = usesChrome({ ...st, finish: '' }, recipe[1]);
  $('finish').options[0].textContent = (chrome ? 'Chrome' : 'One colour') + ' (default)';
  for (const o of $('finish').options) o.hidden = o.value === (chrome ? 'chrome' : 'mono');
  $('match').hidden = !MATCH[selected] || st.color === MATCH[selected];
  $('match').textContent = 'Match the background: ' + MATCH[selected];
  $('background').value = st.scene;
  $('sample').hidden = !SCENES[selected];
  if (SCENES[selected]) $('sample').src = SCENES[selected];
  $('backgroundName').textContent = BACKDROPS[selected] || 'Signature';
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
  (grid.querySelector('[aria-pressed=true]') || grid.firstElementChild)?.focus();
};
$('exitArt').onclick = () => $('gallery').close();
function draw() {
  syncArt();
  const o = opts(),
    v = $('v');
  v.style.setProperty('--aspect', o.w / o.h);
  v.innerHTML = render(o);
  Editor.show(applyEdits(v.firstChild, o.edits, o, true));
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
  textOf('current', displayStyle(st.style));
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
  $('withPhone').checked = phoneStyle() || (st.withPhone && canHold());
  $('withPhone').disabled = phoneStyle() || !canHold() || !st.photo;
  textOf(
    'phoneHint',
    phoneStyle()
      ? 'This style always shows the phone.'
      : canHold()
        ? 'Puts the phone into this style.'
        : 'This style has no fixed place for the phone. Use Add to put it anywhere.',
  );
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
    : (phoneStyle() || st.withPhone) && !st.photo;
  const note = missing
    ? 'No picture of this phone yet · add your own'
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
    ...(st.scene && st.scene !== 'own' ? { scene: st.scene } : {}),
    ...(st.finish ? { finish: st.finish } : {}),
    ...(st.variant ? { photo: st.variant } : {}),
    ...(st.withPhone ? { phone: 1 } : phoneDefault(st.style) ? { phone: 0 } : {}),
    ...(st.font !== PRESETS[st.style].font && st.font !== 'own' ? { font: st.font } : {}),
  });
  // while the devices are still loading, the link must keep the one it came with
  if (!document.body.dataset.ready) return;
  try {
    if (location.search !== '?' + q) history.replaceState(null, '', '?' + q + location.hash);
  } catch {}
}
function thumbs() {
  if (tm) return;
  tm = setTimeout(() => {
    tm = null;
    const box = $('lay').getBoundingClientRect();
    [...$('lay').children].forEach((b, i) => {
      const rect = b.getBoundingClientRect();
      if (rect.left > box.right + 160 || rect.right < box.left - 160) {
        b.firstChild.replaceChildren();
        b.renderId = null;
        return;
      }
      // the other styles show their own look, the current one what was made of it
      const name = b.dataset.v,
        look = PRESETS[name],
        config = opts({ layout: name, w: 640, h: 320, prefix: 't' + i + '_' });
      if (name !== st.style) {
        Object.assign(config, { theme: look.color, face: look.font, mode: 'dark', logo: 'theme' });
        Object.assign(config.data, { scene: '', finish: '', withPhone: phoneDefault(name) });
      }
      const id = b.renderId = Symbol();
      const scene = EDITIONS[name]?.[0];
      if (scene && SCENES[scene]) b.firstChild.style.backgroundImage = 'url(' + SCENES[scene] + ')';
      loadFace(config.face)
        .catch(() => {})
        .then(() => {
          if (b.isConnected && id === b.renderId) b.firstChild.innerHTML = render(config);
        });
    });
  }, 32);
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
// What belongs to a style, as opposed to what the banner says
const LOOK = ['style', 'color', 'font', 'mode', 'logo', 'scene', 'finish', 'withPhone'];
// Unlike mandatory handset layouts, Penumbra can still be switched to the emblem.
const phoneDefault = (name) => name === 'Penumbra';
const lookOf = (name) => ({
  ...PRESETS[name],
  style: name,
  mode: 'dark',
  logo: 'theme',
  scene: '',
  finish: '',
  withPhone: phoneDefault(name),
});
const isOwnLook = () => Object.entries(lookOf(st.style)).some(([k, value]) => st[k] !== value);
let choosing = '';
async function choose(name) {
  choosing = name;
  await loadFace(PRESETS[name].font).catch(() => {});
  if (choosing !== name) return;
  Editor.enter(() => Object.assign(st, lookOf(name)), name);
  document.dispatchEvent(new CustomEvent("stylechosen",{detail:name}));
  $('font').value = st.font;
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
// Keep the original project and URL key.
const displayStyle = name => name === 'Record' ? 'Sapphire' : name;
function styles() {
  $('lay').replaceChildren();
  for (const name of gallery[st.group]) {
    const b = button('lay', name, () => choose(name));
    b.innerHTML = '<div aria-hidden="true"></div><span>' + displayStyle(name) + '</span>';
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
// The renderer retains old names for bot links and saved projects. Only
// these art-directed selections appear in the picker and Shuffle.
const gallery = {
  Featured: ['Penumbra','Genesis','Duality','Spotlight','Moonrise','Phone and highlights','All devices',
    'Spiral galaxy','Reflection','Launch log','Record','Singularity'],
  Signature: SIGNATURE_STYLES,
  Phone: ['Penumbra','Spotlight','Reflection','Carbon','After dark','Nebula phone',
    'Stage lights','Record','Blueprint','Comet phone','Saturn phone','Phone and highlights'],
  'No phone': ['Moonrise','Spiral galaxy','Singularity','Polar night','First light',
    'Deep field','Aurora','Silverline','Obsidian','Horizon','Liquid alloy','Starlanes'],
  Highlights: ['Phone and highlights','Launch log','Tiles','Terminal','Transmission'],
  Devices: ['All devices','Showroom','Device atlas'],
};
const galleryGroup = name => Object.keys(gallery).find(g => gallery[g].includes(name)) || 'Featured';
for (const group of Object.keys(gallery))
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
    st[k] = e.target.value;
    both();
  };
$('useList').onclick = () => {
  st.group = 'Highlights';
  styles();
  choose('Launch log');
};
$('add').onclick = () => {
  if (st.items.length >= 12) return notifyUser('Up to 12 highlights');
  st.items.push({ on: true, icon: 'star', title: '', text: '' });
  fields();
  $('items').lastChild.children[1].focus();
};
$('lucky').onclick = () => {
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  st.group = ['Phone', 'No phone'].includes(st.group) ? st.group : rand(Object.keys(gallery));
  styles();
  choose(rand(gallery[st.group]));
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
const DETAILS = ['version', 'title', 'tag', 'device', 'items', 'size', ...LOOK];
Editor.start({
  refresh: draw,
  context: () => st.style + '|' + SIZES[st.size].join('x'),
  setDetail,
  palette: () => {
    const { p, t } = THEMES[theme()];
    return ['#ffffff', p[90], p[80], p[60], p[40], t[80], '#101218'];
  },
  icon: iconMarkup,
  details: () => Object.fromEntries(DETAILS.map((k) => [k, st[k]])),
  restore: async (saved) => {
    await loadFace(saved.font).catch(() => {});
    Object.assign(st, saved);
    if (!gallery[st.group].includes(st.style)) st.group = galleryGroup(st.style);
    $('font').value = st.font;
    $('size').value = st.size;
    fields();
    styles();
    both();
  },
  ownLook: isOwnLook,
  // back to the look of the style
  plain: () => {
    Object.assign(st, lookOf(st.style));
    $('font').value = st.font;
    loadFace(st.font)
      .catch(() => {})
      .then(both);
  },
  notify: notifyUser,
});
// ---- the library
const LIBRARY = {
  Logos: [
    ...['line', 'stacked', 'mark'].flatMap((name) =>
      ['theme', 'original', 'mono'].map((finish) => ({ what: 'logo', name, finish, label: 'Logo' })),
    ),
  ],
  Shapes: [...Object.keys(FORMS), 'ring'].map((name) => ({ what: 'shape', name, label: 'Shape' })),
  Symbols: Object.keys(GLYPH).map((name) => ({ what: 'symbol', name, label: 'Symbol' })),
  'Phone and label': [
    { what: 'phone', label: 'Phone' },
    { what: 'badge', label: 'Label' },
  ],
};
$('openLibrary').onclick = () => {
  const o = opts();
  $('shelves').replaceChildren(
    ...Object.entries(LIBRARY).map(([title, items]) => {
      const part = document.createElement('section'),
        head = document.createElement('h3'),
        grid = document.createElement('div');
      head.textContent = title;
      grid.className = 'shelf';
      for (const item of items) {
        if (item.what === 'phone' && !st.photo) continue;
        const b = document.createElement('button');
        b.setAttribute('aria-label', [item.label, item.name, item.finish].filter(Boolean).join(' '));
        const wide = item.what === 'logo' && item.name !== 'mark';
        b.innerHTML = `<svg viewBox="0 0 100 ${wide ? 44 : 70}">${stock({ ...item, x: 50, y: wide ? 22 : 35, w: { logo: wide ? 84 : 60, phone: 48, badge: 74 }[item.what] || 46 }, o)}</svg>`;
        b.innerHTML = b.innerHTML.replace(/id="([kl]\d+[a-z]?)"/g, 'id="lib$1"').replaceAll('url(#', 'url(#lib');
        b.onclick = () => {
          $('library').close();
          Editor.addStock(item);
        };
        grid.append(b);
      }
      part.append(head, grid);
      return part;
    }),
  );
  $('library').showModal();
};
$('closeLibrary').onclick = () => $('library').close();
$('addText').onclick = () => {
  $('library').close();
  Editor.addText();
};
// ---- a project file: everything needed to go on later
$('saveProject').onclick = () => {
  menu(false);
  const { devices: _, photo, ...state } = st;
  const project = {
    synkaeon: 1,
    state,
    mine,
    background: st.scene === 'own' ? SCENES.own : null,
    font: st.font === 'own' ? FONTS.own : null,
    edits: Editor.current(),
  };
  down(new Blob([JSON.stringify(project)], { type: 'application/json' }), file('synkaeon.json'));
};
$('projectFile').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  menu(false);
  if (!f) return;
  try {
    const p = JSON.parse(await f.text());
    if (p.synkaeon !== 1 || !LAYOUT[p.state.style] || !SIZES[p.state.size]) throw new Error('not a project');
    if (p.state.codename && !deviceOf(p.state.codename)) devices.push(await describe({ codename: p.state.codename }));
    deviceList(p.state.codename);
    await pick($('device').value);
    if (p.font) {
      FONTS.own = p.font;
      faces.delete('own');
    }
    await loadFace(p.state.font).catch(() => (p.state.font = DEFAULT_FACE));
    if (p.background) {
      SCENES.own = p.background;
      offerOwnBackground();
    }
    const allowed = Object.fromEntries(Object.entries(p.state).filter(([k]) => k in st));
    Object.assign(st, allowed, { group: galleryGroup(p.state.style) });
    mine = p.mine || null;
    if (mine) st.photo = mine;
    else if (st.variant) st.photo = await loadPhoto(deviceOf(st.codename), st.variant);
    Editor.load(p.edits);
    pictureList(deviceOf(st.codename));
    $('size').value = st.size;
    fields();
    styles();
    both();
    notifyUser('Project opened.');
  } catch {
    notifyUser('This file is not a banner project.');
  }
};
(async () => {
  const q = new URLSearchParams(location.search),
    v = (k) => q.get(k) || '';
  const low = (o, x) =>
    Object.keys(o).find((k) => k.toLowerCase() === x.toLowerCase().replace(/[-_+]/g, ' '));
  // links to styles that no longer exist lead to a close one
  const legacy = {
    sapphire: 'Record', petals: 'Phone', bloom: 'Ripple', 'shape-galaxy': 'Galaxy mark', 'solar-system': 'Orbit', warp: 'Comet', constellation: 'Stardust',
    'moon-phases': 'Moonrise', 'binary-suns': 'Eclipse', 'chrome-wave': 'Silverline', machined: 'Titanium', kaleidoscope: 'Prism core',
    blocks: 'Prism core', 'type-wall': 'Poster', 'big-number': 'Obsidian', glitch: 'Optical glass', dots: 'Titanium', ticket: 'Poster',
  };
  st.style =
    low(LAYOUT, v('style')) ||
    (Object.hasOwn(legacy, v('style').toLowerCase()) ? legacy[v('style').toLowerCase()] : null) ||
    st.style;
  Object.assign(st, lookOf(st.style));
  if (EDITIONS[st.style]) {
    if (v('scene') !== 'own' && Object.hasOwn(BACKDROPS, v('scene'))) st.scene = v('scene');
    if (['chrome', 'mono'].includes(v('finish'))) st.finish = v('finish');
  }
  st.color =
    low(THEMES, v('color')) ||
    (/^[0-9a-f]{6}$/i.test(v('color')) ? '#' + v('color').toLowerCase() : st.color);
  if (['dark', 'light'].includes(v('mode'))) st.mode = v('mode');
  if (v('logo') === 'original') st.logo = 'original';
  if (['0', '1'].includes(v('phone'))) st.withPhone = v('phone') === '1';
  st.size = Object.keys(SIZES).find((s) => SIZES[s].join('x') === v('size')) || st.size;
  $('size').value = st.size;
  st.post = low(POSTS, v('post')) || st.post;
  st.group = galleryGroup(st.style);
  await document.fonts.load('20px G').catch(() => {});
  await useFace(Object.hasOwn(FONTS, v('font')) ? v('font') : st.font).catch(() => {});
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
  // the small pictures of the device styles show every official phone
  Promise.all(st.devices.map(async (d) => hasPicture(d) && (d.photo ||= await loadPhoto(d)))).then(thumbs, () => {});
  draw();
  $('lay').querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (location.protocol === 'https:' && 'serviceWorker' in navigator)
    navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
