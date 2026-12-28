// Reading position, section navigation and the cover's interface demo.
(() => {
  const header = $('.site-header');
  const menu = $('.directory-button');
  const links = $$('#chapter-links a');
  const chapters = links.map(link => $(link.hash));
  const compact = matchMedia('(max-width: 1000px)');
  const progress = $('.reading-progress');
  const nav = $('#chapter-links');
  const lens = document.createElement('span');
  const ink = document.createElement('span');
  lens.className = 'nav-lens';
  lens.setAttribute('aria-hidden', 'true');
  ink.className = 'nav-ink';
  nav.style.setProperty('--count', links.length);
  links.forEach((link, i) => {
    const label = document.createElement('span');
    label.dataset.label = link.textContent;
    ink.append(label);
    link.style.setProperty('--row', Math.floor(i / 2));
  });
  lens.append(ink);
  nav.append(lens);

  let current = -1, shown = -1, preview = -1, destination = -1;
  let frame, settleTimer;
  function moveLens() {
    // The cover leads into chapter one. Only real chapters receive aria-current.
    const index = preview >= 0 ? preview : destination >= 0 ? destination : Math.max(0, current);
    if (shown === index) return;
    shown = index;
    lens.style.setProperty('--step', index);
    if (!compact.matches && !reduced()) {
      lens.dataset.flash = lens.dataset.flash === 'a' ? 'b' : 'a';
    }
  }
  function endPreview() {
    preview = -1;
    moveLens();
  }
  function settle() {
    clearTimeout(settleTimer);
    destination = -1;
    moveLens();
  }
  links.forEach((link, i) => {
    link.addEventListener('pointerenter', event => {
      if (compact.matches || event.pointerType === 'touch') return;
      preview = i;
      moveLens();
    });
    link.addEventListener('focus', () => {
      if (compact.matches || !link.matches(':focus-visible')) return;
      preview = i;
      moveLens();
    });
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      // Hold the chosen chapter while native smooth scrolling passes other links.
      destination = i;
      endPreview();
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 240);
    });
  });
  nav.addEventListener('pointerleave', endPreview);
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) endPreview();
  });

  function updatePosition() {
    frame = null;
    const marker = header.offsetHeight + Math.max(64, innerHeight * 0.15);
    const index = chapters.reduce((found, chapter, i) =>
      chapter.getBoundingClientRect().top <= marker ? i : found, -1);
    const distance = document.documentElement.scrollHeight - innerHeight;
    const y = scrollY;
    header.classList.toggle('is-reading', y > 16);
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, y / (distance || 1))) + ')';
    if (current !== index) {
      current = index;
      links.forEach((link, i) => {
        link.classList.toggle('active', i === index);
        if (i === index) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    }
    moveLens();
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(updatePosition); }
  function setMenu(open) {
    header.classList.toggle('show-directory', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '关闭目录' : '打开目录');
    nav.inert = compact.matches && !open;
  }
  menu.addEventListener('click', event => {
    const open = !header.classList.contains('show-directory');
    setMenu(open);
    if (open && event.detail === 0) links[Math.max(0, current)].focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('show-directory')) {
      setMenu(false);
      menu.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  compact.addEventListener('change', () => { setMenu(false); endPreview(); });
  window.addEventListener('scroll', () => {
    preview = -1;
    if (destination >= 0) {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 160);
    }
    schedule();
  }, {passive: true});
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(document.body);
  setMenu(false);
  updatePosition();
  if (!reduced() && !location.hash) {
    header.classList.add('arriving');
    const cover = $('.book-cover');
    cover.classList.add('entering');
    setTimeout(() => header.classList.remove('arriving'), 750);
    setTimeout(() => cover.classList.remove('entering'), 1100);
  }

  const galleryToggle = $('#show-screens');
  galleryToggle.addEventListener('click', () => {
    const panel = $('#interface-poster');
    panel.hidden = !panel.hidden;
    galleryToggle.setAttribute('aria-expanded',String(!panel.hidden));
    $('span',galleryToggle).textContent = panel.hidden ? '查看全部 20 个界面' : '收起界面总览';
  });
  const catalog = $('.catalog-switch');
  const groups = $$('.standards-group');
  const categories = groups.map((group, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    const name = ['设计规范','专题研究','协作资源'][i];
    const count = $$('.standard-card',group).length;
    group.id = 'guide-group-' + (i+1);
    button.textContent = name;
    const counter = document.createElement('span');
    counter.textContent = String(count);
    button.append(counter);
    button.setAttribute('aria-controls',group.id);
    button.addEventListener('click', () => selectCategory(i));
    catalog.append(button);
    return button;
  });
  function selectCategory(index) {
    groups.forEach((group,i) => {
      group.hidden = i !== index;
      categories[i].setAttribute('aria-pressed',String(i === index));
    });
  }
  function revealTarget() {
    const index = groups.findIndex(group => group.id === location.hash.slice(1)
      || (location.hash === '#standards-showcase-title' && group.contains($('#standards-showcase-title'))));
    if (index < 0) return;
    selectCategory(index);
    document.getElementById(location.hash.slice(1)).scrollIntoView({behavior:'instant'});
  }
  // The process links land on the relevant category with the tabs in view.
  $$('.map-result').forEach(link => {
    const index = groups.findIndex(group => '#'+group.id === link.hash);
    if(index < 0) return;
    $('span',link).textContent = $$('.standard-card',groups[index]).length + ' 项';
    link.addEventListener('click',event=>{
      if(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      selectCategory(index);
      if(location.hash!==link.hash) history.pushState(null,'',link.hash);
      categories[index].focus({preventScroll:true});
      catalog.closest('.standards-library').scrollIntoView({behavior:reduced()?'instant':'smooth'});
    });
  });
  selectCategory(0);
  window.addEventListener('hashchange',revealTarget);
  revealTarget();

  const demo = $('#demo-dialog');
  const film = $('#demo-film');
  const picks = videoButtons.map((source,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = source.textContent;
    button.addEventListener('click', () => playDemo(i));
    $('.demo-list').append(button);
    return button;
  });
  function playDemo(i) {
    picks.forEach((pick,n) => pick.setAttribute('aria-pressed',String(n === i)));
    demo.dataset.book = String(i);
    const list = $('.demo-list', demo);
    if (list.scrollWidth > list.clientWidth) {
      list.scrollLeft = picks[i].offsetLeft - list.offsetLeft - (list.clientWidth - picks[i].offsetWidth) / 2;
    }
    film.setAttribute('aria-label',picks[i].textContent + '书详情演示');
    film.removeAttribute('poster');
    film.src = videoFiles[i];
    film.play().catch(() => {});
  }
  $('.watch-details').addEventListener('click', () => {
    demo.showModal();
    playDemo(currentVideo);
  });
  demo.addEventListener('close', () => {
    film.pause();
    film.removeAttribute('src');
    film.load();
  });
  // Both entrances share a single, on-demand player. Keep normal links as a fallback.
  const trailerDialog = $('#trailer-dialog');
  const trailer = $('#trailer-video');
  const trailerError = $('#trailer-error');
  $$('[data-trailer]').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !trailerDialog.showModal) return;
    event.preventDefault();
    trailerError.hidden = true;
    trailerDialog.showModal();
    trailer.src = link.href;
    trailer.play().catch(() => {
      // Native controls remain available if playback needs another tap.
      if (trailerDialog.open && trailer.error) trailerError.hidden = false;
    });
  }));
  trailer.addEventListener('error', () => {
    if (trailerDialog.open) trailerError.hidden = false;
  });
  trailerDialog.addEventListener('close', () => {
    trailer.pause();
    trailer.removeAttribute('src');
    trailer.load();
  });
  $$('dialog').forEach(dialog => {
    new MutationObserver(syncVideoPlayback).observe(dialog,{attributes:true,attributeFilter:['open']});
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && demo.open) film.pause();
    if (document.hidden && trailerDialog.open) trailer.pause();
  });
  $('#image-dialog').addEventListener('close', () => $('#large-image').removeAttribute('src'));
})();
