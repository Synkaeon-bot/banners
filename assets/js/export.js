// Pictures and fonts are files here. A saved banner must stand alone, so they are put into it as data.
const embedded = new Map();
const TYPES = { webp: 'image/webp', woff2: 'font/woff2' };
function asData(url) {
  if (url.startsWith('data:')) return Promise.resolve(url);
  if (!embedded.has(url)) {
    const job = (async () => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status + ' ' + url);
      // straight from the bytes: a FileReader can fail when the browser is short of memory
      const bytes = new Uint8Array(await r.arrayBuffer());
      let text = '';
      for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return `data:${TYPES[url.split('.').pop()]};base64,${btoa(text)}`;
    })();
    embedded.set(url, job);
    job.catch(() => embedded.delete(url));
  }
  return embedded.get(url);
}
async function portable(options) {
  let svg = editedSource(render(options), options.edits, options);
  for (const url of new Set([...svg.matchAll(/href="(assets\/[^"]+)"/g)].map((m) => m[1])))
    svg = svg.replaceAll(`href="${url}"`, `href="${await asData(url)}"`);
  // The default font stays in as well: it fills in letters the chosen one does not have.
  const faces = [['G', FONTS[DEFAULT_FACE]]];
  if (options.face && options.face !== DEFAULT_FACE) faces.push(['F-' + options.face, FONTS[options.face]]);
  let css = '';
  for (const [family, font] of faces)
    for (const [url, weight] of font.files)
      css += `@font-face{font-family:'${family}';font-weight:${weight};src:url(${await asData(url)})}`;
  return svg.replace('>', () => '><style>' + css + '</style>');
}
