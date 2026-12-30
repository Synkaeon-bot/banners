// Workspace preferences never change the exported artwork.
(() => {
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem('studio.' + key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem('studio.' + key, JSON.stringify(value)); } catch {}
  };
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const themes = ['system', 'light', 'dark'];
  let themeIndex = Math.max(0, themes.indexOf(read('theme', 'system')));
  function appearance() {
    const preference = themes[themeIndex];
    const mode = preference === 'system' ? (scheme.matches ? 'dark' : 'light') : preference;
    document.documentElement.dataset.ui = mode;
    document.querySelector('meta[name="theme-color"]').content = mode === 'light' ? '#faf9ff' : '#0b0a10';
    const button = $('uiTheme');
    button.title = 'Workspace ' + preference + ' · Switch to ' + themes[(themeIndex + 1) % 3];
    button.setAttribute('aria-label', button.title);
    button.firstChild.innerHTML = iconMarkup(preference === 'system' ? 'size' : mode === 'dark' ? 'moon' : 'sun');
  }
  scheme.onchange = appearance;
  $('uiTheme').onclick = () => {
    themeIndex = (themeIndex + 1) % 3;
    write('theme', themes[themeIndex]);
    appearance();
    notifyUser('Workspace theme · ' + themes[themeIndex]);
  };
  appearance();

  const panel = document.querySelector('aside');
  function collapse(value) {
    panel.classList.toggle('folded', value);
    $('foldPanel').setAttribute('aria-expanded', String(!value));
    $('foldPanel').setAttribute('aria-label', value ? 'Expand settings' : 'Collapse settings');
  }
  $('foldPanel').onclick = () => collapse(!panel.classList.contains('folded'));
  for (const b of $('workspace').querySelectorAll('[data-pane]')) b.onclick = () => {
    collapse(false);
    if (!$('editbar').hidden) $('edone').click();
    panel.dataset.pane = b.dataset.pane;
    for (const t of $('workspace').querySelectorAll('[data-pane]')) t.setAttribute('aria-pressed', String(t === b));
    if (b.dataset.pane === 'content') {
      $('copy').open = true;
      $('hl').open = GROUPS.Highlights.includes(st.style);
    }
    panel.scrollTop = 0;
  };
  new MutationObserver(changes => {
    if (changes.some(c => c.oldValue !== null) && !$('editbar').hidden) {
      collapse(false);
      panel.scrollTop = 0;
    }
  }).observe($('editbar'), {attributes:true, attributeFilter:['hidden'], attributeOldValue:true});
  for (const b of $('exportTools').querySelectorAll('[data-open]')) b.onclick = () => {
    if (document.body.dataset.ready) $(b.dataset.open).click();
    else notifyUser('Please wait for the release to load.');
  };

  // Cards render only as they approach the viewport. Preview other styles
  // with their own art direction and the current device and release content.
  const all = [...new Set(Object.values(gallery).flat())];
  const validList = key => {
    const names = read(key, []);
    return Array.isArray(names) ? names.filter(n => all.includes(n)) : [];
  };
  const saved = new Set(validList('saved'));
  let recent = validList('recent');
  document.addEventListener('stylechosen', ({detail}) => {
    recent = [detail, ...recent.filter(x => x !== detail)].slice(0,12);
    write('recent', recent);
  });
  let filter = 'All', comparing = false, pair = [], serial = 0;
  const dialog = $('designs'), wall = $('wall');
  const names = () => filter === 'All' ? all : filter === 'Favorites' ? [...saved] :
    filter === 'Recent' ? recent : gallery[filter];
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const name = target.dataset.name;
      const look = PRESETS[name];
      const config = opts({layout:name, prefix:'card' + ++serial + '_', edits:undefined});
      if (name !== st.style) {
        Object.assign(config, {theme:look.color, face:look.font, mode:'dark',logo:'theme'});
        Object.assign(config.data, {scene:'',finish:'',withPhone:phoneDefault(name)});
      }
      loadFace(config.face).catch(()=>{}).then(() => {
        if (!target.isConnected || !dialog.open) return;
        target.innerHTML = render(config);
        target.firstChild.setAttribute('aria-hidden','true');
      });
    }
  }, {root:dialog, rootMargin:'230px'});
  const hint = () => {
    $('compareHint').hidden = !comparing;
    $('compareHint').textContent = pair.length === 2 ? 'Choose a design to use it.' :
      pair.length ? 'Choose one more design to compare with ' + displayStyle(pair[0]) + '.' : 'Choose two designs to compare.';
  };
  function showCards() {
    observer.disconnect();
    wall.replaceChildren();
    const split = pair.length === 2;
    wall.classList.toggle('split',split);
    $('filters').hidden = split;
    $('compare').textContent = comparing ? 'Done' : 'Compare';
    mark('filters', filter);
    hint();
    const list = split ? pair : names();
    if (!list.length) wall.textContent = filter === 'Recent' ? 'Designs you use will appear here.' : 'Use the heart beside a design to save it here.';
    for (const name of list) {
      const card = document.createElement('article');
      const pick = document.createElement('button');
      pick.className = 'artChoice';
      pick.setAttribute('aria-pressed', String(comparing ? pair.includes(name) : st.style === name));
      const image = document.createElement('span');
      image.dataset.name = name;
      image.className = 'cardArt';
      pick.append(image,displayStyle(name));
      pick.onclick = () => {
        if (comparing && !split) {
          pair = pair.includes(name) ? [] : [...pair,name];
          if (pair.length === 2) showCards();
          else {
            pick.setAttribute('aria-pressed',String(pair.includes(name)));
            hint();
          }
          return;
        }
        dialog.close();
        if (name === st.style) return;
        st.group = galleryGroup(name);
        styles();
        choose(name).then(() => $('lay').querySelector('.on')?.scrollIntoView({block:'nearest',inline:'nearest'}));
      };
      const heart = document.createElement('button');
      heart.className = 'heart';
      heart.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 4 13C-3 6 6-1 12 6 18-1 27 6 20 13Z" stroke="currentColor" stroke-width="1.8"/></svg>';
      heart.setAttribute('aria-label','Favorite ' + displayStyle(name));
      heart.setAttribute('aria-pressed',String(saved.has(name)));
      heart.onclick = () => {
        if (saved.has(name)) saved.delete(name);
        else saved.add(name);
        heart.setAttribute('aria-pressed',String(saved.has(name)));
        write('saved',[...saved]);
        if (filter === 'Favorites' && !split) showCards();
      };
      card.append(pick,heart);
      wall.append(card);
      observer.observe(image);
    }
    dialog.scrollTop = 0;
    if (split) wall.querySelector('button').focus();
  }
  for (const group of ['All','Favorites','Recent',...Object.keys(gallery)]) {
    button('filters',group,()=>{ filter=group; showCards(); });
  }
  $('allStyles').onclick = () => {
    if (!document.body.dataset.ready) return notifyUser('Loading release details…');
    pair = [];
    comparing = false;
    wall.style.setProperty('--preview-ratio', SIZES[st.size][0] / SIZES[st.size][1]);
    dialog.showModal();
    showCards();
  };
  $('exitDesigns').onclick = () => dialog.close();
  dialog.onclose = () => { observer.disconnect(); wall.replaceChildren(); };
  $('compare').onclick = () => { comparing=!comparing;pair=[];showCards(); };
})();
