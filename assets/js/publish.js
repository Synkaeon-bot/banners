// Release kit. All editable text stays in the dialog. Nothing is posted.
(() => {
  const dialog = document.createElement('dialog');
  dialog.id = 'releaseKit';
  dialog.setAttribute('aria-labelledby', 'kitTitle');
  dialog.innerHTML = `
    <style>
      #releaseKit{padding:clamp(16px,3vw,28px);background:var(--panel);border-color:var(--edge);
        width:830px;max-height:94dvh;font-size:14px;line-height:1.45}
      #releaseKit .kitRow{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
      #releaseKit h2{font-size:24px}
      #releaseKit button{padding:8px 14px;color:var(--lilac);background:var(--layer)}
      #releaseKit button:hover{filter:brightness(1.2)}
      #releaseKit #kitClose{width:36px;height:36px;font:24px sans-serif}
      #releaseKit .kitColumns{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin:20px 0}
      #releaseKit section{min-width:0}
      #releaseKit .kitHeading{font-size:16px;font-weight:640}
      #releaseKit textarea{display:block;margin:12px 0;width:100%;height:310px;resize:vertical;
        padding:14px;color:inherit;background:var(--base);border:1px solid var(--edge);border-radius:14px;font:inherit}
      #releaseKit small,#kitFeedback{font-size:13px;color:var(--muted)}
      #releaseKit .kitButtons{justify-content:flex-start}
      #kitSizes{display:grid;gap:6px;grid-template-columns:1fr 1fr;margin:12px 0}
      #releaseKit label:has(input){display:flex;align-items:center;gap:10px;padding:8px 10px;
        border-radius:12px;border:1px solid var(--edge);cursor:pointer;font-weight:550}
      #releaseKit label:has(:checked){background:var(--layer);border-color:var(--lilac)}
      #releaseKit input{accent-color:var(--lilac);width:16px;height:16px;flex:none;margin:0}
      #releaseKit small{display:block;font-weight:400}
      #releaseKit #kitDownload{background:var(--lilac);color:var(--on);padding:12px 20px}
      #kitFeedback{flex:1;min-width:135px}
      #releaseKit footer{border-top:1px solid var(--edge);padding:16px 0 0;font-size:14px}
      #kitDestination{overflow-wrap:anywhere}
      @media(max-width:720px){
        #releaseKit .kitColumns{grid-template-columns:1fr}
        #releaseKit textarea{height:200px;font-size:16px}
      }
      @media(max-width:370px){#kitSizes{grid-template-columns:1fr}}
    </style>
    <div class="kitRow">
      <h2 id="kitTitle">Release kit</h2>
      <button id="kitClose" aria-label="Close release kit" autofocus>×</button>
    </div>
    <div class="kitColumns">
      <section>
        <div class="kitRow">
          <label class="kitHeading" for="kitCaption">Telegram caption</label>
          <small id="kitCount"></small>
        </div>
        <textarea id="kitCaption" aria-describedby="kitCount"></textarea>
        <div class="kitRow kitButtons">
          <button id="kitCopy">Copy caption</button><button id="kitReset">Regenerate</button>
        </div>
      </section>
      <section>
        <div class="kitHeading" id="kitHeading">PNG sizes</div>
        <div id="kitSizes" role="group" aria-labelledby="kitHeading"></div>
        <label id="kitQrLabel"><input type="checkbox" id="kitQr">
          <span>Include download QR code<small id="kitDestination"></small></span>
        </label>
        <small id="kitUnavailable">Download links and QR codes need a published build.</small>
      </section>
    </div>
    <footer class="kitRow">
      <span role="status" id="kitFeedback"></span>
      <button id="kitDownload">Save ZIP</button>
    </footer>`;
  document.body.append(dialog);

  const caption = $('kitCaption'), qr = $('kitQr'), save = $('kitDownload');
  const choices = Object.entries(SIZES).map(([name, dim]) => {
    const label = document.createElement('label');
    label.innerHTML = `<input type="checkbox"><span>${name.split(',')[0]}<small>${dim.join(' × ')}</small></span>`;
    $('kitSizes').append(label);
    return { input: label.firstChild, name, dim };
  });
  const selected = () => choices.filter(choice => choice.input.checked);
  const feedback = message => $('kitFeedback').textContent = message;
  let url, original, copyTimer, busy = false;

  function generate() {
    const d = data();
    const parts = [
      ['Synkaeon', d.version, d.title && '· ' + d.title].filter(Boolean).join(' '),
      [d.device, d.codename && '(' + d.codename + ')'].filter(Boolean).join(' '),
      [d.tag, d.date, d.maintainer].filter(Boolean).join(' · '),
    ];
    // Planned devices carry specs in items, not changelog entries.
    if (url && d.items.length) {
      parts.push('\nHighlights');
      for (const [, title, text] of d.items)
        parts.push('• ' + [title, text].filter(Boolean).join(' — '));
    }
    if (url) parts.push('\nDownload ' + url, 'Changelog ' + url + '/changelog');
    return parts.filter(Boolean).join('\n');
  }

  function refresh() {
    const n = selected().length;
    save.disabled = busy || !n;
    $('kitCopy').disabled = !caption.value.trim();
    $('kitReset').disabled = busy || caption.value === original;
    $('kitCount').textContent = [...caption.value].length + ' characters';
    feedback(n ? `${n} PNG${n === 1 ? '' : 's'}${caption.value.trim() ? ' + caption.txt' : ''}` : 'Select at least one size.');
  }
  $('publish').onclick = () => {
    menu(false);
    url = deviceOf(st.codename)?.ready ? 'https://synkaeon.github.io/downloads/#' + encodeURIComponent(st.codename) : '';
    $('kitQrLabel').hidden = !url;
    $('kitUnavailable').hidden = !!url;
    $('kitDestination').textContent = 'Adds a footer linking to downloads/#' + st.codename;
    qr.checked = false;
    for (const c of choices) c.input.checked = c.name === st.size;
    const generated = generate();
    if (generated !== original) caption.value = original = generated;
    refresh();
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  $('kitReset').onclick = () => {
    caption.value = original;
    refresh();
  };
  caption.oninput = $('kitSizes').onchange = refresh;
  $('kitClose').onclick = () => dialog.close();
  dialog.onclose = () => $('more').focus();
  $('kitCopy').onclick = async () => {
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText(caption.value);
      $('kitCopy').textContent = 'Copied';
      feedback('Caption copied.');
    } catch {
      caption.focus();
      caption.select();
      $('kitCopy').textContent = 'Text selected';
      feedback('Caption selected. Choose Copy.');
    }
    copyTimer = setTimeout(() => $('kitCopy').textContent = 'Copy caption', 2000);
  };

  // Frame the complete original, including size-specific custom layers.
  // Leave a four-module white quiet zone and use whole pixels per module.
  async function poster(png, modules, w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    const unit = Math.min(w, h), margin = Math.round(unit * .023);
    const step = Math.max(2, Math.round(unit * .15 / (modules.length + 8)));
    const side = step * (modules.length + 8), top = h - side - margin;
    const scale = (top - 2 * margin) / h, left = Math.round(w * (1 - scale) / 2);
    g.fillStyle = '#10101a';
    g.fillRect(0, 0, w, h);
    const image = await createImageBitmap(png);
    g.imageSmoothingQuality = 'high';
    g.drawImage(image, left, margin, w - 2 * left, top - 2 * margin);
    image.close();
    const x = w - left - side;
    g.fillStyle = '#fff';
    g.fillRect(x, top, side, side);
    g.fillStyle = '#000';
    modules.forEach((row, j) => row.forEach((dark, i) => {
      if (dark) g.fillRect(x + step * (4 + i), top + step * (4 + j), step, step);
    }));
    g.fillStyle = '#f6f4fd';
    g.font = `650 ${Math.round(unit * .047)}px G, sans-serif`;
    g.fillText('Scan to download', left, top + side * .48, x - left - margin);
    g.fillStyle = '#c1b4ff';
    g.font = `500 ${Math.round(unit * .029)}px G, sans-serif`;
    g.fillText(url.slice(8), left, top + side * .8, x - left - margin);
    return new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('PNG'))));
  }

  // ZIP store mode. PNGs are already compressed. Keep blobs and read only
  // one member into memory at a time to compute the archive checksums.
  async function archive(files) {
    const table = Uint32Array.from({ length: 256 }, (_, n) => {
      for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
      return n;
    });
    const local = [], directory = [];
    let offset = 0;
    const now = new Date();
    for (const [name, file] of files) {
      const filename = new TextEncoder().encode(name);
      let crc = -1;
      for (const b of new Uint8Array(await file.arrayBuffer())) crc = (crc >>> 8) ^ table[(crc ^ b) & 255];
      const header = new DataView(new ArrayBuffer(30));
      header.setUint32(0, 0x04034b50, true);
      header.setUint16(4, 20, true);
      header.setUint16(10, now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, true);
      header.setUint16(12, (now.getFullYear() - 1980) << 9 | (now.getMonth() + 1) << 5 | now.getDate(), true);
      header.setUint32(14, ~crc, true);
      header.setUint32(18, file.size, true);
      header.setUint32(22, file.size, true);
      header.setUint16(26, filename.length, true);
      local.push(header, filename, file);
      const record = new DataView(new ArrayBuffer(46));
      record.setUint32(0, 0x02014b50, true);
      record.setUint16(4, 20, true);
      new Uint8Array(record.buffer).set(new Uint8Array(header.buffer, 4), 6);
      record.setUint32(42, offset, true);
      directory.push(record, filename);
      offset += header.byteLength + filename.length + file.size;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, directory.reduce((sum, part) => sum + part.byteLength, 0), true);
    end.setUint32(16, offset, true);
    return new Blob([...local, ...directory, end], { type: 'application/zip' });
  }

  dialog.oncancel = e => { if (busy) e.preventDefault(); };
  save.onclick = async () => {
    if (busy) return;
    const sizes = selected(), files = [];
    const controls = dialog.querySelectorAll('input,textarea,button');
    controls.forEach(el => el.disabled = true);
    busy = true;
    try {
      const modules = qr.checked && url && ReleaseQR(url);
      for (const {dim: [w, h]} of sizes) {
        feedback(`Rendering ${files.length + 1} of ${sizes.length}…`);
        const edits = Editor.forSize(st.style + '|' + w + 'x' + h);
        const png = await blobOnce(opts({w, h, edits}));
        files.push([`Synkaeon-${w}x${h}.png`, modules ? await poster(png, modules, w, h) : png]);
      }
      if (caption.value.trim()) files.push(['caption.txt', new Blob([caption.value])]);
      feedback('Packing ZIP…');
      down(await archive(files), file('zip').replace(/ \d+x\d+\.zip$/, ' release.zip'));
      feedback('ZIP ready. Check your downloads.');
    } catch (error) {
      console.error(error);
      feedback('Export failed. Try fewer sizes or check your connection.');
    } finally {
      busy = false;
      controls.forEach(el => el.disabled = false);
      $('kitReset').disabled = caption.value === original;
      $('kitCopy').disabled = !caption.value.trim();
      save.focus();
    }
  };
})();
