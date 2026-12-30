// Devices, versions and highlights come live from Synkaeon/OTA. SNAPSHOT is only the reserve when GitHub cannot be reached.
const OTA = 'https://raw.githubusercontent.com/Synkaeon/OTA/cnb/';
const get = async (u, as = 'json') => {
  const ctrl = new AbortController(),
    timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const r = await fetch(u, { signal: ctrl.signal });
    if (!r.ok) throw new Error(r.status + ' ' + u);
    return await r[as]();
  } finally {
    clearTimeout(timer);
  }
};
const ICONS = [
  [/bubble|freeform|window|multi.?task/i, 'freeform'],
  [/synk ?lab|customi[sz]/i, 'synklab'],
  [/secur|patch|encrypt|safety/i, 'shield'],
  [/kernel|linux|susfs|root/i, 'platform'],
  [/look|logo|theme|monet|wallpaper|boot ?anim|icon|colou?r/i, 'themestore'],
  [/android \d/i, 'layers'],
  [/game/i, 'gamespace'],
  [/camera|photo/i, 'camera'],
  [/batter|charg/i, 'battery'],
  [/perform|fast|smooth|speed|fps|refresh/i, 'bolt'],
  [/bluetooth|headphone|earbud/i, 'bthelper'],
  [/audio|sound|music|dolby/i, 'music'],
  [/\bface\b/i, 'faceunlock'],
  [/\b(clock|time|date)/i, 'clocks'],
  [/lock ?screen|fingerprint|privacy|app lock/i, 'lock'],
  [/launcher|home ?screen/i, 'home'],
  [/wi-?fi|hotspot|network|signal|5g|\bsim\b/i, 'hotspot'],
  [/bright|display|screen|hdr/i, 'sun'],
  [/notif/i, 'bell'],
  [/update|changelog|\bota\b|build/i, 'updater'],
  [/chat|message|call|dial/i, 'chat'],
  [/setting|option|toggle/i, 'lineageparts'],
  [/fix|bug|stab/i, 'quicktap'],
  [/new|add/i, 'setupwizard'],
];
const iconFor = (s) => (ICONS.find(([r]) => r.test(s)) || [0, 'star'])[1],
  cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// "Bubble notifications: open apps in a bubble" -> title and explanation
const split = (l) => {
  l = l.trim().replace(/\.$/, '');
  const c = l.search(/:\s+/);
  if (c > 0 && c <= 66) return [l.slice(0, c), cap(l.slice(c + 1).trim())];
  const comma = l.indexOf(', ');
  if (comma > 1 && comma <= 46) return [l.slice(0, comma), cap(l.slice(comma + 2))];
  const m = [...l.matchAll(/, | (?=(?:with|in|for|from|on|based on) )/g)].find(
    (m) => m.index >= 8 && m.index <= 34 && l.slice(0, m.index).trim().includes(' '),
  );
  return m && l.length > 30 ? [l.slice(0, m.index), cap(l.slice(m.index + m[0].length).trim())] : [l, ''];
};
const parse = (txt) => {
  const L = txt
      .replace(/\r/g, '')
      .replace(/^[ \t#*]*(notes?|installation|warnings?|known issues)\b[^\n]*[\s\S]*/im, '')
      .split('\n'),
    head = (L.find((l) => l.trim()) || '').trim(),
    i = L.findIndex((l) => /^#*\s*\**highlights?\**\s*(?::|$)/i.test(l.trim()));
  let out = [];
  for (const l of i < 0 ? [] : L.slice(i + 1)) {
    if (/^[A-Za-z][\w ]*:\s*$/.test(l.trim())) break;
    const m = l.match(/^\s*[-*•]\s+(.*)/);
    if (m) out.push(m[1]);
  }
  return {
    title: cap((head.split(/,\s*/).slice(1).join(', ') || 'New release').trim()),
    android: (L.join(' ').match(/Android \d+(?: QPR\d+)?/) || [''])[0],
    items: out.map((l) => {
      const [a, b] = split(l);
      return { on: true, icon: iconFor(l), title: a, text: b };
    }),
  };
};
const nice = (s) => String(s || '').replace(/\bPoco\b/g, 'POCO');
// Cut-out phones often keep white specks of their old background along the edge: removes near-white pixels that touch the
// outside and have something dark right behind them, then softens the edge. Silver frames stay.
const cleanEdge = (i) => {
  const w = i.naturalWidth,
    h = i.naturalHeight,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(i, 0, 0);
  const I = g.getImageData(0, 0, w, h),
    p = I.data,
    W = w + 2,
    H = h + 2,
    out = new Uint8Array(W * H).fill(1),
    white = new Uint8Array(W * H),
    dark = new Uint8Array(W * H);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = 4 * (y * w + x),
        j = (y + 1) * W + x + 1,
        a = Math.min(p[k], p[k + 1], p[k + 2]),
        b = Math.max(p[k], p[k + 1], p[k + 2]);
      out[j] = p[k + 3] < 40 ? 1 : 0;
      white[j] = !out[j] && a > 176 && b - a < 34 ? 1 : 0;
      dark[j] = !out[j] && a < 95 ? 1 : 0;
    }
  const gone = out.slice();
  let edge = [];
  for (let j = 0; j < W * H; j++) if (out[j]) edge.push(j);
  for (let n = 0; n < 5; n++) {
    const next = [];
    for (const j of edge)
      for (const d of [1, -1, W, -W]) {
        const q = j + d;
        if (q >= 0 && q < W * H && white[q] && !gone[q]) {
          gone[q] = 1;
          next.push(q);
        }
      }
    edge = next;
  }
  const cut = new Uint8Array(W * H);
  for (let y = 1; y <= h; y++)
    for (let x = 1; x <= w; x++) {
      const j = y * W + x;
      if (out[j]) cut[j] = 1;
      else if (gone[j]) {
        let near = 0;
        for (let a = Math.max(0, y - 4); a <= Math.min(H - 1, y + 4) && !near; a++)
          for (let b = Math.max(0, x - 4); b <= Math.min(W - 1, x + 4); b++)
            if (dark[a * W + b]) {
              near = 1;
              break;
            }
        cut[j] = near;
      }
    }
  for (let y = 1; y <= h; y++)
    for (let x = 1; x <= w; x++) {
      const j = y * W + x,
        k = 4 * ((y - 1) * w + x - 1) + 3;
      if (cut[j]) {
        p[k] = 0;
        continue;
      }
      let s = 0;
      for (const d of [-W - 1, -W, -W + 1, -1, 0, 1, W - 1, W, W + 1]) {
        const q = j + d,
          X = q % W,
          Y = (q - X) / W;
        s += X < 1 || Y < 1 || X > w || Y > h || cut[q] ? 0 : 1;
      }
      p[k] *= Math.max(0, Math.min(1, (s / 9) * 1.6 - 0.35));
    }
  g.putImageData(I, 0, 0);
  return c.toDataURL('image/webp', 0.95);
};
// Pictures: assets/images/devices first (listed in photos.json), then Synkaeon/OTA, then other ROM projects.
const PROJECTS = {
  e: 'https://raw.githubusercontent.com/Evolution-X/www_gitres/main/devices/images/',
  c: 'https://raw.githubusercontent.com/crdroidandroid/crdroid.net/live/img/devices/',
  wiki: 'https://raw.githubusercontent.com/LineageOS/lineage_wiki/main/images/devices/',
};
let PHOTOS = {},
  catalog = null;
const loadCatalog = () =>
  (catalog ??= get('assets/data/catalog.json').catch(() => {
    catalog = null;
    return {};
  }));
const readData = (blob, type) =>
  new Promise((ok, no) => {
    const f = new FileReader();
    f.onload = () => ok(f.result.replace(/^data:[^;]*/, 'data:' + type));
    f.onerror = no;
    f.readAsDataURL(blob);
  });
const decoded = async (src) => {
  const i = new Image();
  i.src = src;
  await i.decode();
  return i;
};
async function photoOf(D, variant = '') {
  const c = D.codename,
    own = Object.hasOwn(PHOTOS, c) ? `assets/images/devices/${c}${variant && '-' + variant}.webp` : '';
  const sources = [
    own && [own, !variant],
    !variant && D.hasPhoto && [OTA + 'images/' + c + '.webp', true],
    ...(variant ? [] : (D.pictures || []).map((url) => [url, true])),
  ].filter(Boolean);
  for (const [url, clean] of sources)
    try {
      const b = await get(url, 'blob');
      if (!/^image\//.test(b.type) && b.type !== 'application/octet-stream') continue;
      const src = await readData(b, /\.png$/.test(url) ? 'image/png' : 'image/webp'),
        i = await decoded(src);
      let out = src;
      try {
        if (clean) out = cleanEdge(i);
      } catch {}
      return { codename: c, src: out, w: i.naturalWidth, h: i.naturalHeight };
    } catch {}
  return null;
}
// A picture from the visitor's own disk. Without transparency, a plain background is cut away from the outside in.
async function ownPhoto(file, codename) {
  const i = await decoded(await readData(file, file.type || 'image/png')),
    k = Math.min(1, 1200 / Math.max(i.naturalWidth, i.naturalHeight)),
    w = Math.round(i.naturalWidth * k),
    h = Math.round(i.naturalHeight * k),
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(i, 0, 0, w, h);
  const I = g.getImageData(0, 0, w, h),
    p = I.data;
  let clear = false;
  for (let q = 3; q < p.length; q += 4) if (p[q] < 200) clear = true;
  if (!clear) {
    const corner = [p[0], p[1], p[2]],
      flat = (n) => corner.every((v, z) => Math.abs(p[4 * n + z] - v) < 14),
      seen = new Uint8Array(w * h),
      todo = [];
    const add = (n) => {
      if (!seen[n] && flat(n)) {
        seen[n] = 1;
        todo.push(n);
      }
    };
    for (let x = 0; x < w; x++) (add(x), add((h - 1) * w + x));
    for (let y = 0; y < h; y++) (add(y * w), add(y * w + w - 1));
    while (todo.length) {
      const n = todo.pop(),
        x = n % w;
      p[4 * n + 3] = 0;
      if (x) add(n - 1);
      if (x < w - 1) add(n + 1);
      if (n >= w) add(n - w);
      if (n < w * (h - 1)) add(n + w);
    }
    g.putImageData(I, 0, 0);
  }
  let x0 = w,
    y0 = h,
    x1 = 0,
    y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (p[4 * (y * w + x) + 3] > 40) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  if (x1 - x0 < 20 || y1 - y0 < 20) throw new Error('empty');
  const t = document.createElement('canvas');
  t.width = x1 - x0 + 1;
  t.height = y1 - y0 + 1;
  t.getContext('2d').drawImage(c, -x0, -y0);
  return { codename, src: t.toDataURL('image/webp', 0.95), w: t.width, h: t.height };
}
// Technical details, shown like highlights for a device that has no build yet
const details = ({ chip, screen, hz, battery, year }) =>
  [
    chip && ['platform', chip, 'Chip'],
    screen && ['sun', screen + '-inch display', hz ? hz + ' Hz' : ''],
    battery && ['battery', battery + ' mAh', 'Battery'],
    year && ['setupwizard', 'Released in ' + year, ''],
  ]
    .filter(Boolean)
    .map(([icon, title, text]) => ({ on: true, icon, title, text }));
async function describe(D) {
  const list = await loadCatalog();
  const key = Object.keys(list).find((k) => k.toLowerCase() === D.codename.toLowerCase());
  if (!key) return D;
  const [device, chip, screen, hz, battery, year, image, others, name = key] = list[key];
  const pictures = [...others].map((o) => PROJECTS[o] + name + '.webp');
  if (image) pictures.push(PROJECTS.wiki + image);
  return Object.assign(D, { device: D.device || device, pictures, known: true, items: details({ chip, screen, hz, battery, year }), heading: 'Device details' });
}
// Published manifests can omit the model. Fill only the name, never replace
// the live changelog with the catalogue's hardware specifications.
function modelName(d, planned, catalog) {
  const code = d.codename.toLowerCase();
  const usable = name => name?.trim() && name.trim().toLowerCase() !== code;
  const candidates = [d.device, SNAPSHOT.find(s => s.codename.toLowerCase() === code)?.device,
    planned.find(p => p.codename.toLowerCase() === code)?.device];
  const known = candidates.find(usable);
  if (known) return nice(known.trim());
  const key = Object.keys(catalog).find(k => k.toLowerCase() === code);
  return key ? nice(catalog[key][0]) : d.codename;
}

// Everything the page offers: Synkaeon/OTA plus assets/data/planned.json. A build in OTA always wins.
async function allDevices(list) {
  const planned = await get('assets/data/planned.json').catch(() => []);
  PHOTOS = await get('assets/data/photos.json').catch(() => ({}));
  for (const d of list) {
    if (!d.ready) continue;
    d.device = modelName(d, planned, {});
    if (d.device === d.codename) d.device = modelName(d, planned, await loadCatalog());
  }
  for (const { codename, device, ...info } of planned) {
    let D = list.find((d) => d.codename.toLowerCase() === codename.toLowerCase());
    if (D?.ready) continue;
    if (!D) list.push((D = { codename }));
    Object.assign(D, { planned: true, device, items: details(info), heading: 'Device details' });
  }
  await Promise.all(list.filter((d) => !d.ready && !d.device).map(describe));
  return list;
}
async function names() {
  const key = 'synkaeon-files-v1';
  try {
    const cache = JSON.parse(localStorage.getItem(key));
    if (cache?.until > Date.now() && Array.isArray(cache.paths)) return cache.paths;
  } catch {}
  const paths = await discover();
  if (!paths.some((p) => p.startsWith('builds/'))) throw Error('Empty tree');
  try {
    localStorage.setItem(key, JSON.stringify({ until: Date.now() + 120000, paths }));
  } catch {}
  return paths;
}
async function discover() {
  try {
    const t = await get('https://api.github.com/repos/Synkaeon/OTA/git/trees/cnb?recursive=1');
    if (t.truncated || !t.tree.length) throw Error();
    return t.tree.map((f) => f.path);
  } catch {
    const t = await get('https://data.jsdelivr.com/v1/packages/gh/Synkaeon/OTA@cnb?structure=flat');
    return t.files.map((f) => f.name.slice(1));
  }
}
async function loadDevices() {
  const files = await names(),
    codes = files.map((f) => (f.match(/^builds\/([\w.-]+)\.json$/) || [])[1]).filter(Boolean);
  return mapLimited(codes, async (c) => {
    const D = { codename: c, hasPhoto: files.includes(`images/${c}.webp`) };
    try {
      const b = ((await get(OTA + `builds/${c}.json`)).response || [])[0];
      if (b) {
        const x = files.includes(`changelogs/${c}.txt`)
          ? parse(await get(OTA + `changelogs/${c}.txt`, 'text').catch(() => ''))
          : { title: 'New release', android: '', items: [] };
        Object.assign(D, {
          ready: true,
          device: nice(b.device),
          version: String(b.version || ''),
          maintainer: b.maintainer || '',
          date: b.timestamp
            ? new Date(b.timestamp * 1000).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                timeZone: 'UTC',
              })
            : '',
          ...x,
          android:
            x.android ||
            ((b.filename || '').match(/-(\d+)(\.\d+)?-/)?.[1]
              ? 'Android ' + b.filename.split('-')[1].split('.')[0]
              : ''),
        });
      }
    } catch (e) {
      Object.assign(
        D,
        SNAPSHOT.find((s) => s.codename === c),
        { error: true },
      );
    }
    return D;
  });
}

async function mapLimited(items, work) {
  const out = [];
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const i = cursor++;
      out[i] = await work(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(items.length, 5) }, worker));
  return out;
}
