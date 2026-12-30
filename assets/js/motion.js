// Motion is an export treatment. Leave the editable drawing and static downloads untouched.
(() => {
  const trigger = $('motion');
  if (!trigger) return;
  const duration = 6000;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
    .find(t => window.MediaRecorder?.isTypeSupported(t) && HTMLCanvasElement.prototype.captureStream);
  const dialog = document.createElement('dialog');
  dialog.id = 'motionDialog';
  dialog.setAttribute('aria-labelledby', 'motionTitle');
  dialog.innerHTML = `
    <style>
      #motionDialog{width:min(92vw,880px);background:var(--panel);border-color:var(--edge)}
      #motionDialog img{display:block;width:100%;max-height:55dvh;object-fit:contain;margin:16px auto;border-radius:10px}
      #motionDialog p{font-size:14px;color:var(--muted);margin:14px 0}
      #motionDialog footer{display:flex;gap:10px;flex-wrap:wrap;padding:0;margin:0;border:0;font-size:14px}
      @media(max-width:540px){#motionDialog footer button{flex:1 1 100%}}
      #motionDialog button{min-height:42px;padding:0 16px}
      #motionDialog button:not(.primary){background:var(--layer)}
      #motionDialog #motionClose{width:auto;font-size:14px}
      #motionDialog #motionPlay{margin-right:auto}
    </style>
    <div class="dialogbar"><strong id="motionTitle">Animated banner</strong><button id="motionClose">Close</button></div>
    <img alt="Animated banner preview">
    <p role="status"></p>
    <footer><button id="motionPlay">Show still</button><button id="motionSvg">Save animated SVG</button>
    <button class="primary" id="motionVideo">Save WebM</button></footer>`;
  document.body.append(dialog);
  const preview = dialog.querySelector('img'), status = dialog.querySelector('p');
  const play = $('motionPlay'), svg = $('motionSvg'), video = $('motionVideo'), close = $('motionClose');
  const svgBlob = source => new Blob([source], {type:'image/svg+xml'});

  function animate(source, {w, h}) {
    const doc = new DOMParser().parseFromString(source, 'image/svg+xml');
    const root = doc.documentElement, unit = Math.min(w,h);
    if (root.localName !== 'svg') throw new Error('Invalid SVG');
    function add(parent, name, attrs = {}) {
      const el = doc.createElementNS(root.namespaceURI, name);
      for (const [attr, value] of Object.entries(attrs)) el.setAttribute(attr, value);
      parent.append(el);
      return el;
    }
    const defs = add(root,'defs');
    const rules = [`.motion{animation-duration:${duration}ms;animation-iteration-count:infinite;
      animation-timing-function:cubic-bezier(.22,.68,.26,1);transform-box:fill-box;transform-origin:center}`];
    function effect(el, name, frames) {
      el.setAttribute('class', 'motion');
      el.style.animationName = name;
      rules.push(`@keyframes ${name}{${frames}}`);
    }
    // Clip the moving light to the two metal faces. The dark plate stays intact.
    const light = add(defs,'linearGradient',{id:'motionLight',x2:'100%',y2:'25%'});
    for (const [offset,opacity] of [[0,0],[.32,.24],[.45,.94],[.48,.34],[.67,.12],[.8,.32],[1,0]])
      add(light,'stop',{offset,'stop-color':'white','stop-opacity':opacity});
    function sweep(group, index) {
      const paths = [...group.children].filter(el => el.localName === 'path');
      const faces = paths.slice(-2);
      const logo = Object.values(LOGO).find(l => l.chrome === faces[0]?.getAttribute('d'));
      if (!logo) return;
      const id = 'motionClip' + index;
      const clip = add(defs,'clipPath',{id});
      for (const path of faces) add(clip,'path',{d:path.getAttribute('d'),'clip-rule':'evenodd'});
      const mask = add(group,'g',{'clip-path':`url(#${id})`,opacity:0});
      const band = add(mask,'rect',{x:-logo.w*.48,width:logo.w*.47,height:logo.h,fill:'url(#motionLight)'});
      effect(mask,'glint','0%,29%,64%,100%{opacity:0}32%,59%{opacity:1}');
      effect(band,'glide'+index,`0%,29%{transform:none;animation-timing-function:cubic-bezier(.4,.04,.55,.98)}
        64%,100%{transform:translateX(${logo.w*1.5}px)}`);
    }
    let row = 0;
    root.querySelectorAll('[data-edit], [data-kind="added"]').forEach((el, index) => {
      const kind = el.getAttribute('data-edit') || 'added';
      if (el.closest('defs') || el.parentElement.closest('[data-edit]')) return;
      const phone = kind === 'phone', brand = kind === 'logo';
      if (!phone && !brand && !['text','version','added','highlight'].includes(kind)) return;
      if (brand) sweep(el,index);
      // Animate a fresh parent so rotations, opacity and user edits still compose.
      const wrap = add(el.parentElement,'g');
      el.before(wrap);
      wrap.append(el);
      const start = brand ? 0 : phone ? 2 : 5 + Math.min(10,row++ * 2);
      const travel = unit * (phone ? .055 : brand ? .009 : .022);
      effect(wrap,'arrive'+index,`0%${start ? ','+start+'%' : ''}{opacity:0;transform:translateY(${travel}px) scale(${phone ? .945 : 1})}
        ${start+(phone ? 32 : 17)}%,88%{opacity:1;transform:none;animation-timing-function:ease-in-out}
        100%{opacity:0;transform:none}`);
    });
    const glow = add(defs,'radialGradient',{id:'motionGlow'});
    add(glow,'stop',{'stop-color':'#c4d6ff','stop-opacity':.115});
    add(glow,'stop',{offset:1,'stop-color':'#c4d6ff','stop-opacity':0});
    const haze = add(root,'ellipse',{cx:w*.62,cy:h*.25,rx:w*.48,ry:h*.72,fill:'url(#motionGlow)',opacity:0});
    effect(haze,'atmosphere',`0%,100%{opacity:0;transform:none}50%{opacity:1;transform:translateX(${w*.12}px)}`);
    const css = add(root,'style');
    css.textContent = rules.join('\n');
    const serialize = () => new XMLSerializer().serializeToString(doc);
    const active = serialize();
    css.textContent += '@media(prefers-reduced-motion:reduce){.motion{animation:none!important}}';
    return {active, download:svgBlob(serialize())};
  }

  let url, session, artwork, width, height, previousFocus;
  function controls(ready) {
    play.disabled = svg.disabled = !ready;
    video.disabled = !ready || !type;
  }
  function display(source) {
    URL.revokeObjectURL(url);
    preview.src = url = URL.createObjectURL(svgBlob(source));
    play.textContent = source === artwork.still ? 'Play' : 'Show still';
  }
  function details() {
    status.textContent = '6 second loop · ' + (type ? `WebM ${width} × ${height}` : 'WebM unavailable in this browser');
  }
  trigger.onclick = async () => {
    previousFocus = document.activeElement.closest('#exportTools') ? document.activeElement : $('more');
    menu(false);
    const current = session = new AbortController();
    const options = opts();
    const scale = Math.min(1,1920 / Math.max(options.w,options.h));
    width = Math.round(options.w * scale / 2) * 2;
    height = Math.round(options.h * scale / 2) * 2;
    controls(false);
    status.textContent = 'Preparing preview…';
    dialog.showModal();
    try {
      const still = await portable(options);
      if (current.signal.aborted) return;
      artwork = {still,...animate(still,options)};
      display(reduced.matches ? still : artwork.active);
      controls(true);
      details();
    } catch {
      status.textContent = 'Could not prepare the banner. Check the connection and try again.';
    }
  };
  play.onclick = () => display(play.textContent === 'Play' ? artwork.active : artwork.still);
  svg.onclick = () => down(artwork.download,file('animated.svg'));
  close.onclick = () => dialog.close();
  dialog.onclose = () => {
    session.abort();
    preview.removeAttribute('src');
    URL.revokeObjectURL(url);
    artwork = null;
    previousFocus.focus();
  };

  // A fresh, visible SVG image starts the animation clock at frame zero.
  // Draw that same timeline into a silent video without rebuilding SVGs per frame.
  async function record(signal) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d',{alpha:false});
    const stream = canvas.captureStream(30);
    try {
      const recorder = new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:8000000});
      const chunks = [];
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      display(artwork.active);
      await preview.decode();
      if (signal.aborted) return;
      await new Promise((resolve,reject) => {
        let frame, start;
        const stop = () => {
          cancelAnimationFrame(frame);
          if (recorder.state !== 'inactive') recorder.stop();
        };
        recorder.onerror = error => { stop(); reject(error); };
        recorder.onstop = () => {
          signal.removeEventListener('abort',stop);
          resolve();
        };
        signal.addEventListener('abort', stop, {once:true});
        function draw(time) {
          try {
            start ??= time;
            const elapsed = time - start;
            if (elapsed >= duration) return stop();
            ctx.drawImage(preview,0,0,width,height);
            status.textContent = `Recording WebM · ${Math.floor(elapsed / duration * 100)}%`;
            frame = requestAnimationFrame(draw);
          } catch (error) { stop(); reject(error); }
        }
        recorder.start();
        frame = requestAnimationFrame(draw);
      });
      if (signal.aborted) return;
      if (!chunks.length) throw new Error('No frames');
      down(new Blob(chunks,{type:'video/webm'}),file('webm'));
    } finally {
      stream.getTracks().forEach(track => track.stop());
    }
  }
  video.onclick = async () => {
    const {signal} = session;
    const paused = play.textContent === 'Play';
    controls(false);
    close.textContent = 'Cancel';
    status.textContent = 'Starting recording…';
    try {
      await record(signal);
      if (!signal.aborted) details();
    } catch {
      if (!signal.aborted) status.textContent = 'Recording failed. Try a smaller size or save animated SVG.';
    } finally {
      if (!signal.aborted) {
        if (paused) display(artwork.still);
        controls(true);
      }
      close.textContent = 'Close';
    }
  };
})();
