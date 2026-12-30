// Highlight and device styles. One rule for all of them: every title on a banner has the same size, every description
// too, and the cells share one grid, so nothing looks shrunk or stretched next to its neighbour.
const nameType = { wg: 720, wd: 102, ls: -0.012 };
const noteType = { wg: 480, wd: 100, ls: 0 };

// n things in rows of at most `most`, as even as possible: 7 of 4 is 4 + 3, never 4 + 2 + 1
const evenRows = (n, most) => {
  const rows = Math.ceil(n / most);
  return Array.from({ length: rows }, (_, i) => Math.floor(n / rows) + (i < n % rows ? 1 : 0));
};
// rows that fill the width; every row has cells of one width, or widths after `weigh`
function rowCells(items, x, y, W, H, most, gap, weigh) {
  const rows = evenRows(items.length, most),
    ch = (H - gap * (rows.length - 1)) / rows.length,
    cells = [];
  let i = 0;
  rows.forEach((count, r) => {
    const part = items.slice(i, i + count),
      weights = part.map((q) => (weigh ? weigh(q) : 1)),
      sum = weights.reduce((a, b) => a + b, 0),
      room = W - gap * (count - 1);
    let X = x;
    part.forEach((q, j) => {
      const cw = (room * weights[j]) / sum;
      cells.push({ q, i: i + j, x: X, y: y + r * (ch + gap), w: cw, h: ch });
      X += cw + gap;
    });
    i += count;
  });
  return cells;
}
// columns read from top to bottom; a shorter last column keeps the row height of the others
function columnCells(items, x, y, W, H, cols, gapX, gapY) {
  const rows = Math.ceil(items.length / cols),
    cw = (W - gapX * (cols - 1)) / cols,
    ch = (H - gapY * (rows - 1)) / rows;
  return items.map((q, i) => ({ q, i, x: x + Math.floor(i / rows) * (cw + gapX), y: y + (i % rows) * (ch + gapY), w: cw, h: ch, first: i % rows === 0 }));
}
// The largest size at which every title and description fits its place whole; below `least` texts are shortened.
// `area(cell, z)` gives the width and height left for the text.
function fitTexts(cells, z, least, area, noteLines = 2, oneLine = false) {
  const at = (size, min, notes, nameLines = 2) =>
    cells.map((c) => {
      const a = area(c, size),
        name = typeset(c.q[1], size, a.w, nameType, nameLines, min),
        note = notes && clean(c.q[2]) ? typeset(c.q[2], size * 0.74, a.w, noteType, noteLines, min) : { out: [], z: 0 },
        tall = name.out.length * size * 1.13,
        low = note.out.length * size * 0.74 * 1.2;
      return { name, note, tall, low, gap: note.out.length ? size * 0.16 : 0, ok: !name.cut && !note.cut && tall + low + size * 0.16 <= a.h, high: tall + low + size * 0.16 <= a.h };
    });
  const largest = (nameLines, min) => {
    for (let size = z; size > min; size *= 0.96) {
      const t = at(size, 1, true, nameLines);
      if (t.every((q) => q.ok)) return { z: size, t };
    }
  };
  // a title on one line looks calmer, as long as it does not cost much size
  const two = largest(2, least * 0.72),
    one = oneLine && largest(1, least);
  if (one && one.z > (two?.z || 0) * 0.82) return one;
  if (two) return two;
  for (const notes of [true, false])
    for (let size = least; size > least * (notes ? 0.72 : 0.3); size *= 0.95) {
      const t = at(size, 1, notes);
      if (t.every((q) => q.high)) return { z: size, t };
    }
  return { z: least * 0.3, t: at(least * 0.3, 1, false) };
}
// title and description as one block around the line cy
function textBlock(t, x, cy, ink, soft, a = 'start') {
  const all = t.tall + t.gap + t.low,
    top = cy - all / 2;
  return (
    printType(t.name, x, top + t.tall / 2, ink, { ...nameType, a }) +
    (t.note.out.length ? printType(t.note, x, top + t.tall + t.gap + t.low / 2, soft, { ...noteType, a }, 1.2) : '')
  );
}
const feature = (c, body) =>
  `<g data-edit="item" data-text="${esc(clean(c.q[1]))}"><g data-feature="${c.i}" data-cell="${N(c.x)} ${N(c.y)} ${N(c.w)} ${N(c.h)}">${body}</g></g>`;

// Keep the release text on the same quiet surfaces as the download catalogue.
// Explicit scenes still get the full image and the regular contrast washes.
function sheetGround(K, flip, studio = false) {
  const { w, h, light, glow } = K;
  if (K.d.scene || studio) {
    const picture = K.scene(.74, K.wide ? .5 : .3);
    return (flip ? `<g transform="translate(${w} 0) scale(-1 1)">${picture}</g>` : picture) + K.grade(.38);
  }
  return K.halo(w * (flip ? .18 : .83), h * .35, Math.max(w, h) * .61, glow, light ? .24 : .35);
}
function sheetColors(K) {
  return K.light
    ? { deep: '#faf9ff', ink: '#1a1920', soft: '#534f60', tone: '#f0eff6' }
    : { deep: '#0b0a10', ink: '#f6f5fc', soft: '#bdbbc9', tone: '#1a1921' };
}

function highlightSheet(S, key, style) {
  const items = highlightItems(S),
    n = items.length,
    withPhone = style === 'handset';
  if (!n) return HEROES[withPhone ? 'floor' : 'titan'](S, key, withPhone);
  const K = heroKit(S, key, withPhone),
    { w, h, u, R, wide, light, main } = K,
    square = !wide && h / w < 1.2,
    side = wide && ['ledger', 'handset', 'wave'].includes(style),
    right = style === 'wave',
    m = wide ? h * 0.075 : w * 0.06,
    // without a version the device already is the large line above
    facts = [K.v || K.title ? firstDevice(K.d) : '', clean(K.d.tag)].filter(Boolean).join('   ·   '),
    byline = [K.v ? K.title : '', firstDevice(K.d), clean(K.d.tag)].filter(Boolean).join('   ·   ');
  const { deep, ink, soft, tone } = sheetColors(K),
    tone2 = light ? R.p[90] : R.p[17],
    edge = `stroke="${main}" stroke-opacity=".15" stroke-width="${N(u * 0.0016)}"`;
  let s = box(0, 0, w, h, 0, deep);
  s += sheetGround(K, side && !right);

  // ---- heading, and the field that is left for the highlights
  let X = m,
    Y,
    W = w - 2 * m,
    H;
  if (side) {
    const split = w * (w / h > 2.6 ? 0.34 : 0.39),
      x = right ? w - split + m * 0.4 : m,
      room = split - m * 1.4;
    s += K.wash(
      right
        ? [[0, deep, 0.97], [1 - split / w, deep, 0.94], [1 - (split / w) * 0.45, deep, 0.5], [1, deep, 0.3]]
        : [[0, deep, 0.3], [(split / w) * 0.55, deep, 0.5], [split / w, deep, 0.94], [1, deep, 0.97]],
    );
    s += K.wash([[0, deep, 0.6], [0.3, deep, 0.1], [0.6, deep, 0.2], [1, deep, 0.85]], true);
    if (withPhone && K.hasPhone) {
      const f = K.frame({ x: x + room / 2, bottom: h * 0.7, H: h * 0.6, W: room * 0.9 });
      s += K.handset(f, { light: 0.6 });
      s += center(x + room / 2, h * .805, room, u * .082, firstDevice(K.d), ink, nameType, 1, .32);
      s += center(x + room / 2, h * 0.895, room, u * 0.036, [K.v && K.title, clean(K.d.tag)].filter(Boolean).join(" · "), soft, noteType, 1, 0.5);
    } else {
      s += K.mono(x, h * 0.135, Math.min(room * 0.9, u * 0.52));
      const heading = right ? 'Transmission' : 'Highlights';
      if (right) {
        // A signal trace in the free band between the mark and headline.
        const step = room / 76;
        for (let i = 0; i < 76; i++) {
          const peak = Math.sin(i * .17) ** 8 * Math.abs(Math.cos(i * 1.19));
          const bar = h * (.005 + .072 * peak);
          s += box(x + i * step, h * .244 - bar / 2, step * .5, bar, step / 4, main, 'opacity=".8"');
        }
      }
      s += label(x, h * .365, room, u * .093, heading, ink, nameType, 1, .42);
      s += releaseMark(K, x, h * .51, room, u * (right ? .122 : .078));
      s += label(x, h * .67, room, u * .053, K.title, main, { wg: 610 }, 2, .52);
      s += label(x, h * .815, room, u * .062, firstDevice(K.d), ink, nameType, 1, .48);
      s += label(x, h * .9, room, u * .046, clean(K.d.tag), soft, noteType, 1, .5);
    }
    X = right ? m : split + m * 0.35;
    W = w - split - m * 1.35;
    Y = m;
    H = h - 2 * m;
    if (withPhone && K.hasPhone) {
      s += K.mono(X, h * 0.135, Math.min(W * 0.55, u * 0.5));
      if (K.v) s += releaseMark(K, X + W, h * .135, W * .42, u * .074, 'end');
      else s += label(X + W, h * .135, W * .42, u * .042, K.title, ink, { ...nameType, a: 'end' }, 1, .5);
      Y = h * 0.225;
      H = h - m - Y;
    }
  } else if (wide) {
    if (style === 'tiles' || style === 'console')
      s += K.wash([[0, deep, 0], [.76, deep, 0], [.92, deep, .74], [1, deep, .9]]);
    s += K.wash([[0, deep, 0.6], [0.2, deep, 0.45], [0.34, deep, 0.78], [1, deep, 0.92]], true);
    if (style === 'pills' && K.v) {
      s += K.mono(w / 2, h * .117, Math.min(w * .36, u * .58), 'middle');
      s += center(w / 2, h * .227, W, u * .038, byline, soft, noteType, 1, .5);
    } else {
      s += K.mono(m, h * 0.128, Math.min(w * 0.4, u * 0.56));
      s += label(m, h * 0.227, w * 0.6, u * 0.038, byline, soft, noteType, 1, 0.5);
    }
    if (style === 'index' && K.v) s += center(w * .5, h * .128, w * .16, u * .048, 'LAUNCH LOG', main, {wg:680, ls:.08}, 1, .5);
    if (K.v && style === 'pills') s += releaseMark(K, w - m, h * .117, w * .23, u * .065, 'end');
    else if (K.v) s += releaseMark(K, w - m, h * .128, w * (style === 'index' ? .28 : .32), u * .09, 'end');
    else s += label(w - m, h * 0.165, w * 0.34, u * 0.08, K.title, ink, { ...nameType, a: 'end' }, 2, 0.4);
    Y = h * 0.3;
    H = h - m - Y;
  } else {
    s += K.wash([[0, deep, 0.55], [0.25, deep, 0.35], [square ? 0.32 : 0.36, deep, 0.85], [1, deep, 0.94]], true);
    if (withPhone && K.hasPhone) {
      const top = 0.36,
        f = K.frame({ right: w - m, y: h * (0.03 + top / 2), H: h * (top - 0.04), W: w * 0.4 }),
        room = f.left - m - w * 0.04;
      s += K.handset(f, { light: 0.5 });
      s += K.mono(m, h * 0.078, Math.min(room, w * 0.42));
      s += K.v ? releaseMark(K, m, h * .194, room, u * .086) : K.bigText(m, h * .194, room, h * .1);
      s += K.v ? label(m, h * 0.278, room, w * 0.042, K.title, ink, nameType, 1, 0.5) : '';
      s += label(m, h * 0.322, room, w * 0.034, facts, soft, noteType, 1, 0.5);
      Y = h * (top + 0.045);
    } else if (square) {
      s += K.mono(m, h * 0.095, w * 0.44);
      if (K.v) s += releaseMark(K, w - m, h * .095, w * .36, u * .074, 'end');
      s += label(m, h * 0.178, w * 0.48, w * 0.036, K.title, ink, nameType, 1, 0.5);
      s += label(m, h * 0.226, K.v ? w * 0.48 : W, w * 0.031, facts, soft, noteType, 1, 0.5);
      Y = h * 0.285;
    } else {
      s += K.mono(w / 2, h * 0.062, w * 0.44, 'middle');
      s += K.v ? releaseMark(K, w / 2, h * .163, W, u * .095, 'middle') : K.bigText(w / 2, h * .163, W, h * .105, 'middle');
      s += bracketed(K, w / 2, h * 0.248, W, 'middle', true) + K.facts(w / 2, h * 0.322, W, w * 0.036, 'middle', 2);
      Y = h * 0.375;
    }
    H = h - m - Y;
  }

  // ---- the highlights
  const flat = w / h > 2.6,
    gap = Math.min(u * 0.022, H * 0.035);
  // Give Material Symbols the same clear space as the numbered and console markers.
  const symbolColor = (i) => {
    if (style !== 'tiles' || !i) return main;
    return i % 2 ? (light ? '#186855' : '#8fe1c6') : (light ? '#244e88' : '#a4c9ff');
  };
  const rowOf = (cells, { marker = 'icon', pad = 0.2, z = u * (wide ? 0.062 : 0.05) } = {}) => {
    const ch = Math.min(...cells.map((c) => c.h)),
      inset = Math.min(ch * pad, u * 0.034),
      size = Math.min(ch * 0.58, u * (marker === 'icon' ? .067 : .105), Math.min(...cells.map((c) => c.w)) * 0.155),
      from = inset + size + Math.min(size * 0.42, u * 0.032),
      fit = fitTexts(cells, z, u * 0.03, (c) => ({ w: c.w - from - (style === 'pills' ? Math.max(inset * 1.2, Math.min(c.h * .25, u * .065)) : inset * 1.2), h: c.h * (style === 'pills' ? 0.78 : 0.92) }), 2, true);
    return cells.map((c, i) => {
      const cy = c.y + c.h / 2,
        cx = c.x + inset + size / 2;
      let b = '';
      if (marker === 'number') b += center(cx, cy, size * 1.25, size * .5, String(c.i + 1).padStart(2, '0'), main, { wg: 640, wd: 110, ls: -0.02 }, 1, 0.5);
      else if (marker === 'plus') b += center(cx, cy, size, size * .56, '+', main, { wg: 700 }, 1, 0.5);
      else b += glyph(c.q[0], cx, cy, size, symbolColor(c.i));
      return feature(c, `<g data-symbol="1">${b}</g>` + textBlock(fit.t[i], c.x + from, cy, ink, soft));
    });
  };
  const shades = light ? ['#ebe6ff', '#dff4ee', '#e0ebff'] : ['#29233e', '#163330', '#1a2c49'];
  // the symbol above the text
  const stackOf = (cells, centred) => {
    const ch = Math.min(...cells.map((c) => c.h)),
      cw = Math.min(...cells.map((c) => c.w)),
      pad = Math.min(ch * 0.12, cw * 0.075, u * 0.034),
      size = Math.min(ch * 0.3, cw * 0.3, u * (cells.length === 1 ? .215 : .12)),
      fit = fitTexts(cells, u * 0.06, u * 0.028, (c) => ({ w: c.w - 1.7 * pad, h: c.h - 2.5 * pad - size }), 3);
    // symbol and text stand in the middle of the cell, all titles of a row on one line
    const lift = new Map();
    cells.forEach((c, i) => {
      const t = fit.t[i];
      lift.set(c.y, Math.min(lift.get(c.y) ?? 1e9, Math.max(pad, (c.h - size - pad * 0.55 - t.tall - t.gap - t.low) / 2)));
    });
    return cells.map((c, i) => {
      const t = fit.t[i],
        x = centred ? c.x + c.w / 2 : c.x + pad,
        cx = centred ? x : x + size / 2,
        top = c.y + lift.get(c.y),
        cy = top + size + pad * 0.55 + (t.tall + t.gap + t.low) / 2;
      const base = box(c.x, c.y, c.w, c.h, Math.min(u * 0.045, ch * 0.16), shades[i % 3], edge);
      const b = glyph(c.q[0], cx, top + size / 2, size, symbolColor(c.i));
      return feature(c, base + `<g data-symbol="1">${b}</g>` + textBlock(t, x, cy, ink, soft, centred ? 'middle' : 'start'));
    });
  };
  const line = (x, y, W) => box(x, y, W, Math.max(1, u * 0.0016), 0, main, 'opacity=".28"');
  const listCols = side ? (n > 7 || (flat && n > 4) ? 2 : 1) : wide ? (n > 8 ? 3 : n > 3 ? 2 : 1) : n > 8 || (square && n > 5) ? 2 : 1;

  if (style === 'tiles' && wide && [5,7,9].includes(n)) {
    // Give the opening highlight a full-height feature panel. The rest
    // occupy paired rows, with no orphan stretching across the bottom.
    const lead = W * (flat ? .245 : .285);
    s += stackOf([{x:X,y:Y,w:lead,h:H,q:items[0],i:0}],true).join('');
    const cells = rowCells(items.slice(1), X+lead+gap, Y, W-lead-gap, H, 2, gap);
    for (const c of cells) {
      c.i++;
      s += box(c.x,c.y,c.w,c.h,Math.min(u*.04,c.h*.22),shades[1+(c.i-1)%2],edge);
    }
    s += rowOf(cells,{pad:.16,z:u*.042}).join('');
  } else if (style === 'cards' || style === 'tiles') {
    const most = wide ? (n > 8 ? 4 : style === 'tiles' && !flat ? 2 : 3) : n > 8 ? 3 : 2,
      rows = evenRows(n, most).length;
    const cells = rowCells(items, X, Y, W, H, most, gap);
    // cells that are much wider than high look better with the symbol beside the text
    const lying = !wide && n === 1 ? false : cells[0].w > cells[0].h * 2.3 || H / rows < u * 0.17;
    if (lying) {
      s += cells.map((c) => box(c.x, c.y, c.w, c.h, Math.min(u * 0.045, c.h * 0.2), style === 'tiles' ? shades[c.i % 3] : tone, edge)).join('');
      s += rowOf(cells, { pad: 0.18 }).join('');
    } else s += stackOf(cells, style === 'tiles').join('');
  } else if (style === 'pills') {
    const most = wide ? (n > 9 ? 4 : n > 4 ? 3 : 2) : n > 8 ? 2 : 1;
    const width = (q) => Math.max(measure(clean(q[1]), nameType), measure(clean(q[2]), noteType) * 0.6) + 5;
    const mean = items.reduce((a, q) => a + width(q), 0) / n,
      weigh = (q) => Math.min(mean * 1.25, Math.max(mean * 0.8, width(q)));
    const cells = rowCells(items, X, Y, W, H, most, gap, weigh);
    s += cells.map((c) => box(c.x, c.y, c.w, c.h, Math.min(c.h / 2, u * 0.12), tone2, `stroke="${main}" stroke-opacity=".24" stroke-width="${N(u*.002)}"`)).join('');
    s += rowOf(cells).join('');
  } else if (style === 'console') {
    const bar = Math.min(H * 0.1, u * 0.06),
      round = u * 0.025;
    s += box(X, Y, W, H, round, K.paint([[0, tone2, .88], [bar / H, tone2, .88], [bar / H, deep, .77], [1, deep, .93]], true), edge);
    s += box(X, Y + bar, W, Math.max(1, u * 0.0016), 0, main, 'opacity=".3"');
    for (let i = 0; i < 3; i++) s += circ(X + bar * (0.6 + i * 0.55), Y + bar / 2, bar * 0.15, main, `opacity="${1 - i * 0.3}"`);
    s += center(X + W / 2, Y + bar / 2, W * .5, bar * .48, 'changelog.txt', soft, noteType, 1, .5);
    s += rowOf(columnCells(items, X + round * 0.6, Y + bar + round * 0.5, W - round * 1.2, H - bar - round, listCols, gap, gap * 0.3), { marker: 'plus', pad: 0.1 }).join('');
  } else {
    const cells = columnCells(items, X, Y, W, H, listCols, gap * 2, gap * 0.5);
    if (style === 'index') {
      for (const c of cells) {
        const cy = c.y + c.h / 2;
        if (!c.first) s += box(c.x, cy - c.h - gap * .5, u * .002, c.h + gap * .5, 0, main, 'opacity=".25"');
        s += circ(c.x + u * .001, cy, Math.min(c.h * .06, u * .007), main);
      }
    } else if (style !== 'wave') for (const c of cells) if (!c.first) s += line(c.x, c.y - gap * 0.25, c.w);
    s += rowOf(cells, { marker: style === 'index' ? 'number' : 'icon', pad: 0.1 }).join('');
  }
  return K.done(s);
}

// ---- devices
function deviceSheet(S, key, style) {
  const K = heroKit(S, key, false),
    { w, h, u, R, wide, light, main, glow } = K,
    devices = K.d.devices || [],
    n = devices.length,
    m = wide ? h * 0.075 : w * 0.06,
    rows = style === 'directory' || n > (wide ? (w / h > 2.6 ? 6 : 5) : 4),
    side = style === 'atlas' && wide,
    name = { lineup: 'Official devices', showroom: 'Showroom', atlas: 'Device atlas', directory: 'Device index' }[style],
    count = n + (n === 1 ? ' device' : ' devices');
  const { deep, ink, soft, tone } = sheetColors(K),
    edge = `stroke="${main}" stroke-opacity=".15" stroke-width="${N(u * 0.0016)}"`;
  let s = box(0, 0, w, h, 0, deep);
  s += sheetGround(K, side, style === 'showroom');
  let X = m,
    Y,
    W = w - 2 * m;
  if (side) {
    const split = w * 0.33;
    s += K.wash([[0, deep, 0.25], [(split / w) * 0.6, deep, 0.45], [split / w, deep, 0.92], [1, deep, 0.96]]);
    s += K.wash([[0, deep, 0.6], [0.3, deep, 0.05], [0.6, deep, 0.15], [1, deep, 0.9]], true);
    s += K.mono(m, h * 0.135, Math.min(split - m * 1.4, u * 0.52));
    const titleWidth = split - m * 1.4;
    s += label(m, h * .48, titleWidth, u * .15, 'Device', ink, nameType, 1, .4);
    s += label(m, h * .64, titleWidth, u * .15, 'atlas', main, nameType, 1, .4);
    s += label(m, h * .81, titleWidth, u * .045, count, soft, noteType, 1, 0.5);
    X = split + m * 0.2;
    W = w - X - m;
    Y = m;
  } else {
    s += K.wash([[0, deep, 0.8], [0.22, deep, 0.52], [0.56, deep, 0.23], [.77, deep, .78], [1, deep, 0.96]], true);
    if (rows) s += box(0, 0, w, h, 0, deep, 'opacity=".45"');
    if (wide) {
      s += K.mono(m, h * 0.125, Math.min(w * 0.4, u * 0.5));
      s += label(w - m, h * 0.105, w * 0.45, u * 0.07, name, ink, { ...nameType, a: 'end' }, 1, 0.5);
      s += label(w - m, h * 0.172, w * 0.45, u * 0.034, count, main, { ...noteType, a: 'end' }, 1, 0.5);
      Y = h * 0.235;
    } else {
      const lw = w * (h / w < 1.12 ? 0.42 : 0.5),
        LH = lh('line', lw),
        ty = h * 0.036 + LH + h * 0.028 + w * 0.035;
      s += K.mono(w / 2, h * 0.036 + LH / 2, lw, 'middle');
      s += center(w / 2, ty, W, w * 0.07, name, ink, nameType, 1, 0.5);
      Y = ty + w * 0.035 + h * 0.035;
    }
  }
  const H = h - m - Y;
  if (!n) return K.done(s + center(X + W / 2, Y + H / 2, W, u * 0.06, 'No published builds', ink, nameType));

  const info = devices.map((q) => {
    const parts = clean(q.device || q.codename).split(/\s+\/\s+/);
    return { q, first: parts[0], also: parts.slice(1).join(' / '), meta: [clean(q.codename), clean(q.version)].filter(Boolean).join('   ·   ') };
  });
  // one size for all names; what is still too long at 60 % is shortened
  const sizeFor = (z, room) => Math.max(z * 0.6, Math.min(z, ...info.map((i) => (room * 0.97) / measure(i.first, nameType))));
  const put = (q, cx, bottom, H, W) => {
    const p = q.photo?.w > 0 ? q.photo : { w: 0.8, h: 1 },
      k = Math.min(H / p.h, W / p.w),
      ph = p.h * k;
    return phone({ ...S, d: q }, cx, bottom - ph / 2, ph, p.w * k * 1.001);
  };
  const cell = (c, body) => `<g data-device="${c.i}" data-cell="${N(c.x)} ${N(c.y)} ${N(c.w)} ${N(c.h)}">${body}</g>`;

  if (rows) {
    const gap = Math.min(u * (style === 'directory' ? .007 : .02), H * .03),
      cols = wide ? (n > 15 ? 4 : n > 8 ? 3 : n > 1 && (style !== 'directory' || n > 3) ? 2 : 1) : n > 8 ? 2 : 1,
      cells = columnCells(info, X, Y, W, H, cols, gap, gap),
      ch = Math.min(cells[0].h, u * (wide ? 0.32 : 0.3)),
      top = Y + (H - (ch + gap) * Math.ceil(n / cols) + gap) / 2;
    const cw = cells[0].w,
      pw = Math.min(ch * 0.8, cw * 0.32),
      pad = Math.min(ch * 0.1, u * 0.025),
      tx = pad * 2.2 + pw,
      big = cw > ch * 3.6 && info.every((i) => /^[\d.]+$/.test(clean(i.q.version))),
      room = cw - tx - pad * 1.5 - (big ? cw * 0.22 + pad * 2 : 0),
      z = sizeFor(Math.min(ch * 0.27, u * 0.075), room);
    cells.forEach((c, i) => {
      c.y = top + (i % Math.ceil(n / cols)) * (ch + gap);
      c.h = ch;
      const q = c.q,
        cy = c.y + ch / 2,
        three = q.also && ch > z * 3.4;
      let b = style === 'directory'
        ? box(c.x, c.y, cw, u * .002, 0, main, 'opacity=".36"')
        : box(c.x, c.y, cw, ch, Math.min(u * 0.035, ch * 0.18), tone, edge);
      if (style === 'directory' && big) b += box(c.x + cw * .78 - pad * 2.75, c.y + ch * .2, u * .002, ch * .6, 0, main, 'opacity=".36"');
      b += put(q.q, c.x + pad + pw / 2, c.y + ch * 0.93, ch * 0.86, pw);
      b += label(c.x + tx, cy - z * (three ? 0.88 : 0.48), room, z, q.first, ink, nameType, 1, 1);
      if (three) b += label(c.x + tx, cy + z * 0.12, room, z * 0.62, q.also, soft, noteType, 1, 0.7);
      if (big) b += label(c.x + cw - pad * 2.5, cy, cw * .2, Math.min(z * .84, ch * .23), 'v' + clean(q.q.version), main, { ...noteType, a: 'end' });
      b += label(c.x + tx, cy + z * (three ? 0.98 : 0.58), room, z * 0.62, big ? clean(q.q.codename) : q.meta, main, { ...noteType, wg: 600 }, 1, 0.7);
      s += cell(c, b);
    });
    return K.done(s);
  }

  // phones beside each other on one floor
  const most = wide ? 5 : n > 1 ? 2 : 1,
    gap = u * 0.03,
    cells = rowCells(info, X, Y, W, H, most, gap),
    cw = Math.min(...cells.map((c) => c.w)),
    full = cells[0].h,
    z = sizeFor(Math.min(full * 0.095, u * 0.07), cw * 0.9),
    also = info.some((i) => i.also),
    foot = z * (also ? 3.1 : 2.3) + (style === 'atlas' ? z * 0.35 : 0),
    air = style === 'atlas' ? 0.05 : 0.02,
    // where the width limits the phones, the cells end above them instead of standing half empty
    reach = Math.max(...info.map((i) => { const p = i.q.photo?.w > 0 ? i.q.photo : { w: 0.8, h: 1 }; return (p.h * cw * 0.84) / p.w; })),
    tall = Math.min(full - foot - full * air, reach * 1.14),
    ch = tall + foot + full * air;
  for (const c of cells) c.y += (full - ch) / 2;
  const floorLight = K.paint([[0, main, 0], [0.5, main, 1], [1, main, 0]]);
  const glass = K.paint([[0, light ? R.p[90] : R.p[20], .82], [.8, tone, .96], [1, tone, .99]], true);
  cells.forEach((c) => {
    const q = c.q,
      cx = c.x + c.w / 2,
      above = style === 'showroom',
      floor = c.y + ch - (above ? 0 : foot);
    let b = '';
    if (style === 'atlas') b += box(c.x, c.y, c.w, ch, u * 0.045, glass, edge);
    if (style === 'showroom') {
      // Let the studio backdrop show through a pool of light behind each handset.
      const radius = Math.min(tall * .75, c.w * .52);
      b += K.halo(cx, floor - tall * .34, radius, main, .32);
      b += box(c.x, floor, c.w, u * .004, 0, floorLight);
    }
    b += K.halo(cx, floor - tall * 0.5, Math.min(tall, c.w) * 0.62, glow, light ? .14 : .28);
    b += `<ellipse cx="${N(cx)}" cy="${N(floor)}" rx="${N(Math.min(c.w * .47, tall * .6))}" ry="${N(tall * .04)}" fill="${K.paint([[0, '#000', .8], [1, '#000', 0]], false, true)}"/>`;
    b += put(q.q, cx, floor - tall * 0.004, tall * .98, c.w * 0.84);
    let y = above ? c.y + z * .56 : floor + z * .85;
    b += center(cx, y, c.w * 0.92, z, q.first, ink, nameType, 1, 1);
    if (also) {
      y += z * 0.92;
      if (q.also) b += center(cx, y, c.w * 0.92, z * 0.58, q.also, soft, noteType, 1, 0.6);
    }
    b += center(cx, y + z * 0.86, c.w * 0.92, z * 0.6, q.meta, main, { ...noteType, wg: 600 }, 1, 0.6);
    s += cell(c, b);
  });
  return K.done(s);
}
