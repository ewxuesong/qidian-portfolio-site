// Each phone owns its two editions, with one active image at a time.
(() => {
  const { screens, editionPairs } = window.QIDIAN_ASSETS;
  const board = document.getElementById('edition-story');
  const gallery = document.getElementById('screen-gallery');
  function screenButton(page, index, key) {
    const image = screens.find(s => s.id === page[key]);
    const caption = page.name + (key === 'old' ? ' · 2021 版本' : ' · 2026 方案');
    return `<button type="button" data-image="${image.src}" data-pair="${index}" data-caption="${caption}" aria-haspopup="dialog" aria-label="放大查看${caption}">
      <img loading="lazy" decoding="async" width="${image.width}" height="${image.height}" data-edition-src="${image.src}" alt="${caption}">
    </button>`;
  }

  gallery.innerHTML = `
    <div class="edition-stage">
      ${editionPairs.map((page, i) => `
        <div class="edition-phone">
          <div class="edition-prior">${screenButton(page, i, 'old')}</div>
          <div class="edition-latest" inert>${screenButton(page, i, 'new')}</div>
        </div>`).join('')}
    </div>
    <div class="edition-captions">${editionPairs.map(page => `<h4>${page.name}</h4>`).join('')}</div>`;

  const stage = board.querySelector('.edition-stage');
  const control = board.querySelector('.edition-play');
  const preview = document.getElementById('image-dialog');
  const images = [...stage.querySelectorAll('img')];
  const phones = [...stage.querySelectorAll('.edition-phone')];
  decorateDesignScreens(stage,'.edition-latest [data-image]');
  let prepared = false, failed = false, fraction = 0, paused = false;

  function activate(phone, useNew) {
    const old = phone.querySelector('.edition-prior');
    const next = phone.querySelector('.edition-latest');
    const [show, hide] = useNew ? [next, old] : [old, next];
    show.inert = false;
    show.removeAttribute('aria-hidden');
    if (hide.contains(document.activeElement)) show.querySelector('[data-image]').focus({preventScroll:true});
    hide.inert = true;
    hide.setAttribute('aria-hidden','true');
  }

  function sync() {
    const current = board.dataset.edition === 'new';
    if (!current || reduced() || failed) {
      board.dataset.phase = current ? 'after' : 'before';
      showEditionYear(board.dataset.edition);
      board.classList.remove('is-stopped','is-paused');
      phones.forEach(phone => activate(phone, current));
      control.hidden = board.dataset.edition !== 'old' || reduced() || failed || !prepared;
      control.dataset.mode = 'play';
      control.lastElementChild.textContent = '播放对比';
      return;
    }

    const visible = fraction >= (board.dataset.phase === 'before' ? .7 : .15);
    const running = visible && !document.hidden && !preview.open;
    if (board.dataset.phase === 'before' && prepared && running) board.dataset.phase = 'changing';
    const finished = board.dataset.phase === 'after';
    const reading = !!board.querySelector('.edition-process[open]');
    board.classList.toggle('is-stopped', !running);
    board.classList.toggle('is-paused', (paused || reading) && !finished);
    control.hidden = !prepared || board.dataset.phase === 'before';
    control.dataset.mode = finished ? 'replay' : paused || reading ? 'play' : 'pause';
    control.lastElementChild.textContent = finished ? '重播' : paused || reading ? '继续' : '暂停';
  }

  function reset(autoplay) {
    closeDesignCallout();
    paused = false;
    const latest = board.dataset.edition === 'new';
    const play = autoplay && latest && !reduced() && !failed;
    const useNew = latest && !play;
    board.dataset.phase = useNew ? 'after' : 'before';
    showEditionYear(play ? 'old' : board.dataset.edition);
    phones.forEach(phone => activate(phone, useNew));
    sync();
  }
  control.addEventListener('click', () => {
    const details = board.querySelector('.edition-process[open]');
    if (details) details.open = false;
    if (board.dataset.edition === 'old') {
      renderRedesignStory('new','old');
    } else if (board.dataset.phase === 'after') {
      const poster = document.getElementById('interface-poster');
      if (!poster.hidden) document.getElementById('show-screens').click();
      reset(true);
    } else {
      paused = details ? false : !paused;
      sync();
    }
  });
  board.addEventListener('toggle', event => {
    if (event.target.matches('.edition-process')) sync();
  }, true);

  // The first frame drives the header, copy and all four screens. No separate timer
  // can run ahead while the tab, comparison, or preview dialog is paused.
  stage.addEventListener('animationstart', event => {
    if (event.animationName === 'edition-settle' && event.target === phones[0] &&
        board.dataset.phase === 'changing') showEditionYear('new');
  });
  stage.addEventListener('animationend', event => {
    if (board.dataset.phase !== 'changing' || board.dataset.edition !== 'new') return;
    if (event.animationName === 'edition-replace' && event.target.matches('.edition-latest')) {
      activate(event.target.closest('.edition-phone'), true);
      return;
    }
    if (event.animationName !== 'edition-settle' || event.target !== phones[phones.length - 1]) return;
    phones.forEach(phone => activate(phone, true));
    showEditionYear('new');
    board.dataset.phase = 'after';
    sync();
  });

  // Prepare once, but don't start during a fast pass through the section or while a lightbox is open.
  const preload = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    preload.disconnect();
    await Promise.allSettled(images.map(img => {
      img.loading = 'eager';
      img.src = img.dataset.editionSrc;
      return img.decode();
    }));
    prepared = images.every(img => img.naturalWidth > 0);
    failed = !prepared;
    sync();
  }, {rootMargin:'310px 0px'});
  const exposure = new IntersectionObserver(([entry]) => {
    fraction = entry.intersectionRatio;
    sync();
  }, {threshold:[0,.15,.7]});
  preload.observe(stage);
  exposure.observe(stage);
  document.addEventListener('visibilitychange', sync);
  preview.addEventListener('toggle', sync);
  window.addEventListener('qidian:story-ready', () => reset(board.dataset.displayed === 'old'));
  document.getElementById('motion-toggle').addEventListener('click', () => reset(false));
  motionQuery.addEventListener('change', () => reset(false));
  reset(true);
})();
