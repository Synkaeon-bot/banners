// Editing on the banner. kit.js marks logos, texts, phones and highlights with data-edit; everything else (background,
// shades, shapes) is found in the finished drawing. Changes are kept per style and size as
//   changes: { "<kind>:<number>": { dx, dy, s, r, cx, cy, o, z, text, fill, hide, src } }
//   extra:   what the visitor added, with the same fields plus its own
// and are applied to the finished drawing, both in the preview and in the saved file.
const NS = 'http://www.w3.org/2000/svg';
const EMPTY = () => ({ changes: {}, extra: [] });
const isEdited = (e) => !!e && (Object.keys(e.changes).length > 0 || e.extra.length > 0);
const NAMES = {
  logo: 'Logo',
  text: 'Text',
  version: 'Version',
  phone: 'Phone',
  item: 'Highlight',
  background: 'Background',
  shade: 'Shade',
  shape: 'Shape',
  art: 'Artwork',
  added: 'Text',
  picture: 'Picture',
  stock: 'Element',
  copy: 'Copy',
};
const ICON = {
  logo: 'mark',
  text: 'text',
  added: 'text',
  version: 'number',
  phone: 'phone',
  item: 'list',
  background: 'image',
  picture: 'image',
  shade: 'shade',
};
const DEFINITIONS = /^(defs|clipPath|linearGradient|radialGradient|style|title)$/;
const transformOf = ({ dx = 0, dy = 0, s = 1, r = 0, cx = 0, cy = 0 }) =>
  `translate(${N(dx + cx)} ${N(dy + cy)}) rotate(${N(r)}) scale(${+s.toFixed(4)}) translate(${N(-cx)} ${N(-cy)})`;
const markupIn = (doc, markup) => {
  const parsed = new DOMParser().parseFromString(`<svg xmlns="${NS}">${markup}</svg>`, 'image/svg+xml');
  return [...parsed.documentElement.childNodes].map((n) => doc.importNode(n, true));
};

function setText(e, value) {
  const lines = [...e.querySelectorAll('text')],
    first = lines[0];
  if (!first) return;
  const y = lines.reduce((sum, l) => sum + +l.getAttribute('y'), 0) / lines.length,
    step = parseFloat(first.style.fontSize) * 1.13,
    parts = value.split('\n');
  for (const l of lines.slice(1)) l.remove();
  let last = first;
  parts.forEach((part, i) => {
    const l = i ? first.cloneNode(true) : first;
    l.textContent = part;
    l.setAttribute('y', N(y + (i - (parts.length - 1) / 2) * step));
    if (i) last.after(l);
    last = l;
  });
}
function setPaint(e, kind, colour) {
  const words = ['text', 'version', 'added'].includes(kind) && e.querySelector('text');
  for (const t of e.querySelectorAll(words ? 'text' : 'text,path,rect,circle,ellipse,polygon,line')) {
    if (t.closest('defs,clipPath')) continue;
    if (t.getAttribute('fill') === 'none' || t.tagName === 'line') t.setAttribute('stroke', colour);
    else t.setAttribute('fill', colour);
  }
}
// Extra shapes of the library, on a field of 100 x 100
const wavy = (n, deep, base = 44) => {
  const P = Array.from({ length: 180 }, (_, i) => {
    const a = (i / 180) * 2 * Math.PI,
      r = base + deep * Math.cos(n * a);
    return N(50 + r * Math.sin(a)) + ' ' + N(50 - r * Math.cos(a));
  });
  return 'M' + P.join('L') + 'Z';
};
const star = (n, inner) =>
  'M' +
  Array.from({ length: 2 * n }, (_, i) => {
    const a = (i / n) * Math.PI,
      r = i % 2 ? inner : 49;
    return N(50 + r * Math.sin(a)) + ' ' + N(50 - r * Math.cos(a));
  }).join('L') +
  'Z';
const FORMS = {
  circle: 'M50 1a49 49 0 1 0 0 98a49 49 0 1 0 0-98Z',
  square: 'M4 4H96V96H4Z',
  rounded: 'M26 3H74A23 23 0 0 1 97 26V74A23 23 0 0 1 74 97H26A23 23 0 0 1 3 74V26A23 23 0 0 1 26 3Z',
  panel: 'M8 20H92A6 6 0 0 1 98 26V74A6 6 0 0 1 92 80H8A6 6 0 0 1 2 74V26A6 6 0 0 1 8 20Z',
  pill: 'M27 27H73A23 23 0 0 1 73 73H27A23 23 0 0 1 27 27Z',
  line: 'M0 48.6H100V51.4H0Z',
  slanted: 'M30 14H98L70 86H2Z',
  triangle: 'M50 6L98 92H2Z',
  hexagon: 'M26 7H74L99 50L74 93H26L1 50Z',
  diamond: 'M50 2L98 50L50 98L2 50Z',
  star5: star(5, 21),
  spark: star(4, 14),
  burst: star(12, 36),
  cookie: wavy(12, 3.4),
  flower: wavy(6, 7, 41),
  clover: wavy(4, 9, 39),
  heart: 'M50 91C20 68 3 50 3 30A24 24 0 0 1 50 22A24 24 0 0 1 97 30C97 50 80 68 50 91Z',
  arrow: 'M2 36H58V12L98 50L58 88V64H2Z',
  moon: 'M66 4A48 48 0 1 0 96 66A40 40 0 0 1 66 4Z',
  bubble: 'M20 10H80A16 16 0 0 1 96 26V58A16 16 0 0 1 80 74H46L24 94V74H20A16 16 0 0 1 4 58V26A16 16 0 0 1 20 10Z',
};
// What the library offers, drawn in the colours of the banner
function stock(x, o) {
  const R = roles(o.theme, o.mode),
    { what, name, x: cx, y: cy, w } = x,
    main = x.fill || R.c1;
  if (what === 'logo') {
    const height = lh(name, w);
    if (x.finish !== 'mono') return logo(name, cx - w / 2, cy - height / 2, w, R, x.finish);
    return `<g transform="translate(${N(cx - w / 2)} ${N(cy - height / 2)}) scale(${w / MONO[name].w})"><path fill="${x.fill || (R.light ? '#10121a' : '#fff')}" fill-rule="evenodd" d="${MONO[name].path}"/></g>`;
  }
  if (what === 'symbol') return glyph(name, cx, cy, w, main, x.fill ? '#0009' : R.light ? '#fff' : R.p[20]);
  if (what === 'badge')
    return badge(cx, cy, w * 3, w * 0.24, x.text ?? 'Android 17', R.light ? R.p[30] : R.c1, R.light ? '#fff' : R.p[10], {
      a: 'middle',
      symbol: true,
    });
  if (what === 'phone') return phone({ R, d: o.data, logo: o.logo }, cx, cy, w * 1.3, w);
  if (name === 'ring') return ring(cx, cy, w * 0.46, main, w * 0.05);
  return `<path d="${FORMS[name]}" fill="${main}" transform="translate(${N(cx - w / 2)} ${N(cy - w / 2)}) scale(${w / 100})"/>`;
}

// Wraps every element of the drawing into <g data-key>. With `keep`, removed elements stay in the tree, invisible.
function applyEdits(svg, edits, o, keep = false) {
  const doc = svg.ownerDocument,
    { width: W, height: H } = svg.viewBox?.baseVal ?? { width: o.w, height: o.h },
    count = {},
    units = [];
  const full = (e) =>
    e.tagName === 'rect' && +e.getAttribute('width') >= W * 0.98 && +e.getAttribute('height') >= H * 0.98;
  const walk = (parent) => {
    let run = [];
    const flush = () => {
      if (run.length > 24) units.push(['art', run]);
      else for (const e of run) units.push([e.tagName === 'g' ? 'art' : 'shape', [e]]);
      run = [];
    };
    for (const e of [...parent.children]) {
      if (DEFINITIONS.test(e.tagName)) continue;
      const kind = e.getAttribute('data-edit');
      if (kind) {
        flush();
        if (e.childElementCount) units.push([kind, [e]]);
      } else if (e.hasAttribute('data-scene')) {
        flush();
        units.push(['background', [e]]);
      } else if (full(e)) {
        flush();
        units.push(['shade', [e]]);
      } else if (e.tagName === 'g' && !e.hasAttribute('aria-hidden') && e.querySelector('[data-edit],[data-scene]')) {
        flush();
        walk(e);
      } else run.push(e);
    }
    flush();
  };
  walk(svg);
  const layers = [];
  const finish = (holder, kind, key, c, name) => {
    holder.setAttribute('data-key', key);
    holder.setAttribute('data-kind', kind);
    if (c) {
      holder.setAttribute('transform', transformOf(c));
      if (c.o != null) holder.setAttribute('opacity', c.o);
      if (c.text != null) setText(holder, c.text);
      if (c.fill && !(c.type === 'stock' && c.what !== 'badge')) setPaint(holder, kind, c.fill);
      if (c.src) for (const t of holder.querySelectorAll('image')) t.setAttribute('href', c.src);
      if (c.hide) {
        if (keep) holder.setAttribute('display', 'none');
        else return holder.remove();
      }
    }
    layers.push({ key, kind, name, holder, z: c?.z ?? 0, hide: !!c?.hide });
  };
  for (const [kind, elements] of units) {
    const key = kind + ':' + (count[kind] = (count[kind] ?? -1) + 1),
      holder = doc.createElementNS(NS, 'g'),
      words = elements[0].getAttribute('data-text');
    elements[0].before(holder);
    holder.append(...elements);
    finish(holder, kind, key, edits?.changes[key], words || NAMES[kind]);
  }
  for (const x of edits?.extra ?? []) {
    const holder = doc.createElementNS(NS, 'g');
    svg.append(holder);
    if (x.type === 'added')
      holder.append(
        ...markupIn(
          doc,
          `<text x="${N(x.x)}" y="${N(x.y)}" fill="${R0(o).ink}" text-anchor="middle" style="${vs(720, 104)};font-size:${N(x.size)}px;white-space:pre"> </text>`,
        ),
      );
    else if (x.type === 'picture')
      holder.append(...markupIn(doc, `<image href="${esc(x.src)}" x="${N(x.x)}" y="${N(x.y)}" width="${N(x.w)}" height="${N(x.h)}"/>`));
    else holder.append(...markupIn(doc, x.type === 'copy' ? x.markup : stock(x, o)));
    finish(holder, x.kind || x.type, 'extra:' + x.id, x.type === 'picture' ? { ...x, src: null } : x, x.text || x.label || NAMES[x.type]);
  }
  // front and back
  const moved = layers.filter((l) => l.z).sort((a, b) => a.z - b.z),
    ground = layers.filter((l) => !l.z && ['background', 'shade'].includes(l.kind)).pop()?.holder;
  for (const l of moved.filter((l) => l.z > 0)) svg.append(l.holder);
  let after = ground;
  for (const l of moved.filter((l) => l.z < 0)) {
    if (after) after.after(l.holder);
    else svg.prepend(l.holder);
    after = l.holder;
  }
  return layers;
}
const R0 = (o) => ({ ink: o.mode === 'light' ? '#10121a' : '#ffffff' });
// The same for the text of an SVG file
function editedSource(source, edits, o) {
  if (!isEdited(edits)) return source;
  const doc = new DOMParser().parseFromString(source, 'image/svg+xml');
  applyEdits(doc.documentElement, edits, o);
  return new XMLSerializer().serializeToString(doc);
}

// ---- the tool
const Editor = (() => {
  let store = {},
    selected = null,
    past = [],
    pressed = null,
    layers = [],
    running = '', // the field whose changes belong to one undo step
    page = {};
  const el = (id) => document.getElementById(id);
  const here = () => page.context();
  const place = () => (store[here()] ??= EMPTY());
  const current = () => store[here()];
  const node = (key = selected) => key && el('v').querySelector(`[data-key="${CSS.escape(key)}"]`);
  const extraOf = (key) => key?.startsWith('extra:') && place().extra.find((x) => 'extra:' + x.id === key);
  const change = (key = selected) => extraOf(key) || (place().changes[key] ??= {});
  const peek = (key = selected) => extraOf(key) || current()?.changes[key] || {};
  const save = () => {
    try {
      sessionStorage.setItem('synkaeon-edits', JSON.stringify(store));
    } catch {}
  };
  const snapshot = () => JSON.stringify([here(), current() ?? EMPTY(), page.details()]);
  const remember = (state = snapshot()) => {
    past.push(state);
    if (past.length > 80) past.shift();
  };
  const done = () => {
    save();
    page.refresh();
  };
  function undo() {
    const last = past.pop();
    if (!last) return;
    running = '';
    const [key, value, details, cleared] = JSON.parse(last);
    store[key] = value;
    Object.assign(store, cleared);
    save();
    page.restore(details);
  }
  function reset() {
    remember();
    store[here()] = EMPTY();
    selected = null;
    save();
    page.plain();
  }
  // A style is entered fresh. One undo leads back to the style before and brings back what was cleared.
  function enter(change, name) {
    const state = JSON.parse(snapshot()),
      cleared = {};
    for (const key of Object.keys(store))
      if (key.startsWith(name + '|')) {
        if (isEdited(store[key])) cleared[key] = store[key];
        delete store[key];
      }
    remember(JSON.stringify([...state, cleared]));
    selected = null;
    change();
    save();
    if (Object.keys(cleared).length) page.notify('The style is back to its own look. Undo brings your changes back.');
  }
  // Text typed for one device makes no sense on the next. Positions stay.
  function forgetContent() {
    for (const e of Object.values(store))
      for (const [key, c] of Object.entries(e.changes)) {
        delete c.text;
        delete c.src;
        if (!Object.keys(c).length) delete e.changes[key];
      }
    save();
  }
  // The frame of a phone leaves out its shadow
  const inner = (n) => n.querySelector(n.dataset.kind === 'phone' ? '[data-handset]' : '[data-frame]') || n;
  const outline = (n) => inner(n).getBoundingClientRect();
  const wordsOf = (n) => {
    const c = peek(n.dataset.key);
    if (c.text != null) return c.text;
    const e = n.querySelector('[data-text]');
    return e ? e.dataset.text : [...n.querySelectorAll('text')].map((t) => t.textContent).join('');
  };
  const grow = () => {
    const t = el('etext');
    t.style.height = 'auto';
    t.style.height = Math.min(220, t.scrollHeight + 2) + 'px';
  };
  function show(list = layers) {
    layers = list;
    const n = node(),
      frame = el('frame');
    if (!n) selected = null;
    el('undo').disabled = !past.length;
    el('reset').hidden = !isEdited(current()) && !page.ownLook();
    el('editbar').hidden = !selected;
    const hidden = !selected || peek().hide;
    frame.hidden = hidden;
    listLayers();
    if (!selected) return;
    if (!hidden) {
      const r = outline(n),
        p = frame.parentElement.getBoundingClientRect();
      Object.assign(frame.style, {
        left: r.left - p.left - 5 + 'px',
        top: r.top - p.top - 5 + 'px',
        width: r.width + 10 + 'px',
        height: r.height + 10 + 'px',
      });
    }
    const kind = n.dataset.kind,
      c = peek(),
      words = !!n.querySelector('text') || kind === 'version';
    el('ename').textContent = c.label || NAMES[kind] || 'Element';
    el('etext').hidden = !words;
    if (words && document.activeElement !== el('etext')) el('etext').value = wordsOf(n);
    if (words) grow();
    const chrome = kind === 'logo' && n.querySelectorAll('path').length > 1,
      picture = !!n.querySelector('image');
    el('ecolourRow').hidden = chrome || picture;
    const painted = n.querySelector(words ? 'text' : 'path,rect,circle,ellipse,polygon'),
      paint = c.fill || painted?.getAttribute('fill') || '';
    el('ecolour').value = /^#[\da-f]{6}$/i.test(paint) ? paint : '#ffffff';
    el('ereplace').hidden = !picture;
    for (const [id, value] of [
      ['esize', (c.s ?? 1) * 100],
      ['eturn', c.r ?? 0],
      ['eopacity', (c.o ?? 1) * 100],
    ]) {
      if (document.activeElement !== el(id)) el(id).value = Math.round(value);
      el(id + 'Slide').value = value;
    }
    el('eicon').innerHTML = page.icon(ICON[kind] || 'shapes');
    el('ehide').innerHTML = page.icon(c.hide ? 'eyeoff' : 'eye');
    el('ehide').title = c.hide ? 'Show' : 'Hide';
    el('eauto').classList.toggle('on', !c.fill);
    el('ecolour').parentElement.classList.toggle('on', !!c.fill && !page.palette().includes(c.fill));
    el('epalette').replaceChildren(
      ...page.palette().map((colour) => {
        const b = document.createElement('button');
        b.style.background = colour;
        b.className = c.fill === colour ? 'on' : '';
        b.setAttribute('aria-label', 'Colour ' + colour);
        b.onclick = () => {
          remember();
          change().fill = colour;
          done();
        };
        return b;
      }),
    );
  }
  function listLayers() {
    const box = el('layerlist');
    el('layercount').textContent = layers.length;
    if (!el('layers').open) return;
    const order = [...el('v').querySelectorAll('[data-key]')],
      rows = [...layers].sort((a, b) => order.indexOf(b.holder) - order.indexOf(a.holder));
    box.replaceChildren(
      ...rows.map((l) => {
        const row = document.createElement('div'),
          name = document.createElement('button'),
          eye = document.createElement('button');
        row.className = 'layer' + (l.key === selected ? ' on' : '') + (l.hide ? ' off' : '');
        name.innerHTML = page.icon(ICON[l.kind] || 'shapes');
        name.append(l.name);
        name.title = NAMES[l.kind] || '';
        name.onclick = () => select(l.key);
        eye.innerHTML = page.icon(l.hide ? 'eyeoff' : 'eye');
        eye.setAttribute('aria-label', (l.hide ? 'Show ' : 'Hide ') + l.name);
        eye.onclick = () => toggle(l.key);
        row.append(name, eye);
        return row;
      }),
    );
  }
  function select(key) {
    running = '';
    selected = key;
    show();
  }
  function toggle(key) {
    remember();
    const c = change(key);
    if (c.hide) delete c.hide;
    else c.hide = true;
    done();
  }
  // Turning and resizing happen around the middle. Moving that middle must not move the element.
  function centre(n, c) {
    const b = inner(n).getBBox(),
      cx = b.x + b.width / 2,
      cy = b.y + b.height / 2,
      { s = 1, r = 0 } = c,
      a = (r * Math.PI) / 180,
      x = cx - (c.cx ?? 0),
      y = cy - (c.cy ?? 0);
    c.dx = (c.dx ?? 0) + s * (x * Math.cos(a) - y * Math.sin(a)) - x;
    c.dy = (c.dy ?? 0) + s * (x * Math.sin(a) + y * Math.cos(a)) - y;
    c.cx = cx;
    c.cy = cy;
  }
  function adjust(field, value) {
    const n = node();
    if (!n || !Number.isFinite(value)) return;
    const c = change();
    centre(n, c);
    c[field] = value;
    done();
  }
  // To an edge of the banner, with the margin of the styles, or to its middle
  function align(x, y) {
    const n = node();
    if (!n) return;
    remember();
    const b = outline(n),
      v = el('v').getBoundingClientRect(),
      m = n.parentElement.getScreenCTM(),
      margin = Math.min(v.width, v.height) * 0.07,
      c = change();
    if (x != null) c.dx = (c.dx ?? 0) + (v.left + margin + (v.width - 2 * margin - b.width) * x - b.left) / m.a;
    if (y != null) c.dy = (c.dy ?? 0) + (v.top + margin + (v.height - 2 * margin - b.height) * y - b.top) / m.d;
    done();
  }
  function setValue(value) {
    const n = node();
    if (!n) return;
    const kind = n.dataset.kind,
      original = n.querySelector('[data-text]')?.dataset.text ?? '';
    // Text from the release details is changed there, so that it fits itself and holds for every style
    if (!extraOf(selected) && peek().text == null) {
      const feature = n.querySelector('[data-feature]')?.dataset.feature;
      if (page.setDetail(kind, original, value, feature)) return;
    }
    change().text = value;
    done();
  }
  const point = (e, n) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(n.parentElement.getScreenCTM().inverse());
  function press(e) {
    if (e.button) return;
    const grip = e.target.closest('#frame i'),
      hit = grip ? node() : e.target.closest('#v [data-key]');
    if (!hit) {
      if (e.target.closest('.canvas')) select(null);
      return;
    }
    e.preventDefault();
    document.activeElement?.blur?.();
    const again = hit.dataset.key === selected;
    if (!grip) select(hit.dataset.key);
    // the background moves only once it is selected, or every miss would shift it
    if (hit.dataset.kind === 'background' && !again) return;
    const n = node(),
      r = outline(n),
      middle = [r.left + r.width / 2, r.top + r.height / 2];
    pressed = {
      grip: grip ? (grip.className === 'turn' ? 'turn' : 'size') : '',
      n,
      from: point(e, n),
      id: e.pointerId,
      start: { ...peek() },
      state: snapshot(),
      middle,
      reach: Math.max(8, Math.hypot(e.clientX - middle[0], e.clientY - middle[1])),
      angle: Math.atan2(e.clientY - middle[1], e.clientX - middle[0]),
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  }
  function drag(e) {
    if (!pressed || e.pointerId !== pressed.id) return;
    const { n, start, middle } = pressed,
      p = point(e, n);
    if (!pressed.moved) {
      if (Math.hypot(p.x - pressed.from.x, p.y - pressed.from.y) < 3) return;
      remember(pressed.state);
      pressed.moved = true;
      if (pressed.grip) centre(n, change());
    }
    const c = change();
    if (pressed.grip === 'size')
      c.s = Math.min(
        12,
        Math.max(0.05, ((start.s ?? 1) * Math.hypot(e.clientX - middle[0], e.clientY - middle[1])) / pressed.reach),
      );
    else if (pressed.grip === 'turn') {
      let r = (start.r ?? 0) + ((Math.atan2(e.clientY - middle[1], e.clientX - middle[0]) - pressed.angle) * 180) / Math.PI;
      r = ((((r + 180) % 360) + 360) % 360) - 180;
      const step = Math.round(r / 45) * 45;
      c.r = Math.abs(r - step) < 4 ? step : r;
    } else {
      c.dx = (start.dx ?? 0) + p.x - pressed.from.x;
      c.dy = (start.dy ?? 0) + p.y - pressed.from.y;
      n.setAttribute('transform', transformOf(c));
      if (!e.altKey) snap(n, c);
    }
    n.setAttribute('transform', transformOf(c));
    show();
  }
  // Catches on the middle of the banner; hold Alt to move freely
  function snap(n, c) {
    const r = outline(n),
      v = el('v').getBoundingClientRect(),
      m = n.parentElement.getScreenCTM(),
      x = v.left + v.width / 2 - (r.left + r.width / 2),
      y = v.top + v.height / 2 - (r.top + r.height / 2);
    el('guideX').hidden = Math.abs(x) > 6;
    el('guideY').hidden = Math.abs(y) > 6;
    if (Math.abs(x) <= 6) c.dx += x / m.a;
    if (Math.abs(y) <= 6) c.dy += y / m.d;
  }
  function release() {
    if (!pressed) return;
    el('guideX').hidden = el('guideY').hidden = true;
    const { moved } = pressed;
    pressed = null;
    if (moved) done();
  }
  function nudge(x, y) {
    remember();
    const c = change();
    c.dx = (c.dx ?? 0) + x;
    c.dy = (c.dy ?? 0) + y;
    done();
  }
  function remove() {
    if (!selected) return;
    remember();
    const x = extraOf(selected);
    if (x) place().extra = place().extra.filter((q) => q !== x);
    else change().hide = true;
    selected = null;
    done();
  }
  function order(to) {
    remember();
    const all = [...Object.values(place().changes), ...place().extra].map((c) => c.z ?? 0);
    change().z = to > 0 ? Math.max(0, ...all) + 1 : Math.min(0, ...all) - 1;
    done();
  }
  const canvas = () => el('v').querySelector('svg').viewBox.baseVal;
  function add(item, state = snapshot()) {
    remember(state);
    const id = Math.max(0, ...place().extra.map((x) => x.id)) + 1;
    place().extra.push({ ...item, id });
    selected = 'extra:' + id;
    done();
  }
  function duplicate() {
    const n = node();
    if (!n) return;
    const x = extraOf(selected),
      off = Math.min(canvas().width, canvas().height) * 0.04,
      c = structuredClone(x || peek());
    Object.assign(c, { dx: (c.dx ?? 0) + off, dy: (c.dy ?? 0) + off });
    delete c.hide;
    delete c.z;
    if (x) return add(c);
    const markup = [...n.childNodes].map((e) => new XMLSerializer().serializeToString(e)).join('');
    add({ ...c, type: 'copy', kind: n.dataset.kind, markup, label: NAMES[n.dataset.kind] });
  }
  function addText() {
    const { width: w, height: h } = canvas();
    add({ type: 'added', text: 'Your text', x: w / 2, y: h / 2, size: Math.min(w, h) * 0.08 });
    el('etext').focus();
    el('etext').select();
  }
  function addStock(item) {
    const { width: w, height: h } = canvas(),
      part = { logo: 0.6, phone: 0.5, badge: 0.3 }[item.what] || 0.25;
    add({ type: 'stock', x: w / 2, y: h / 2, w: Math.min(w, h) * part, ...item });
  }
  function addPicture(p) {
    const { width: w, height: h } = canvas(),
      k = Math.min((w * 0.4) / p.w, (h * 0.5) / p.h);
    add({ type: 'picture', src: p.src, x: (w - p.w * k) / 2, y: (h - p.h * k) / 2, w: p.w * k, h: p.h * k });
  }
  function replacePicture(p) {
    remember();
    const x = extraOf(selected);
    if (x?.type === 'picture') {
      const k = Math.min(x.w / p.w, x.h / p.h),
        [cx, cy] = [x.x + x.w / 2, x.y + x.h / 2];
      Object.assign(x, { src: p.src, w: p.w * k, h: p.h * k, x: cx - (p.w * k) / 2, y: cy - (p.h * k) / 2 });
    } else change().src = p.src;
    done();
  }
  // An empty banner to build on: only the background stays
  function clear() {
    remember();
    for (const l of layers) if (!['background', 'shade'].includes(l.kind) && !l.key.startsWith('extra:')) change(l.key).hide = true;
    place().extra = [];
    selected = null;
    done();
  }
  function start(options) {
    page = options;
    try {
      store = JSON.parse(sessionStorage.getItem('synkaeon-edits')) || {};
    } catch {}
    const area = el('v').parentElement;
    area.addEventListener('pointerdown', press);
    area.addEventListener('pointermove', drag);
    area.addEventListener('pointerup', release);
    area.addEventListener('pointercancel', release);
    area.addEventListener('dblclick', () => {
      if (!selected || el('etext').hidden) return;
      el('etext').focus();
      el('etext').select();
    });
    // one undo step for a whole run of typing or sliding
    const during = (id, event, act) => {
      for (const stop of ['focus', 'change']) el(id).addEventListener(stop, () => (running = ''));
      el(id).addEventListener(event, (e) => {
        if (running !== id) remember();
        running = id;
        act(e.target.value);
      });
    };
    during('etext', 'input', setValue);
    during('ecolour', 'input', (v) => {
      change().fill = v;
      done();
    });
    for (const end of ['', 'Slide']) {
      during('eopacity' + end, 'input', (v) => v !== '' && adjust('o', Math.min(100, Math.max(0, v)) / 100));
      during('eturn' + end, 'input', (v) => adjust('r', Number.parseFloat(v)));
      during('esize' + end, 'input', (v) => v >= 5 && adjust('s', v / 100));
    }
    const click = {
      alL: () => align(0),
      alC: () => align(0.5),
      alR: () => align(1),
      alT: () => align(null, 0),
      alM: () => align(null, 0.5),
      alB: () => align(null, 1),
      eauto: () => {
        if (!peek().fill) return;
        remember();
        delete change().fill;
        done();
      },
      front: () => order(1),
      back: () => order(-1),
      duplicate,
      ehide: () => toggle(selected),
      eremove: remove,
      edone: () => select(null),
      undo,
      reset,
      clear,
    };
    for (const [id, act] of Object.entries(click)) el(id).onclick = act;
    el('layers').ontoggle = () => show();
    document.addEventListener('keydown', (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
      const key = e.key.toLowerCase(),
        ctrl = e.ctrlKey || e.metaKey;
      const step = e.shiftKey ? 20 : 4,
        move = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] }[key];
      if (ctrl && key === 'z') undo();
      else if (!selected) return;
      else if (ctrl && key === 'd') duplicate();
      else if (move && !ctrl) nudge(...move);
      else if (key === 'delete' || key === 'backspace') remove();
      else if (key === 'escape') select(null);
      else return;
      e.preventDefault();
    });
    addEventListener('resize', () => show());
  }
  return {
    start,
    enter,
    show,
    current,
    forSize: key => store[key],
    forgetContent,
    addText,
    addStock,
    addPicture,
    replacePicture,
    selectedKind: () => node()?.dataset.kind,
    load(edits) {
      store[here()] = edits || EMPTY();
      selected = null;
      past = [];
      save();
    },
  };
})();
