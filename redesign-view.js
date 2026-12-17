// The curtain moves across a fixed row. The two editions share each phone's coordinates.
(() => {
  const { screens, editionPairs } = window.QIDIAN_ASSETS;
  const changes = {
    书架: ['书架与浏览记录置顶', '排序、筛选紧挨书单', '筛选靠近书单'],
    书详情: ['上滑时仍能看到书名', '底部突出「立即阅读」', '突出阅读入口'],
    书友圈: ['打卡和搜索移到右上角', '发帖靠右，少遮挡正文', '发帖按钮右移'],
    评论详情: ['关注入口固定在顶部', '评论框居中，随时回复', '评论框居中']
  };
  const board = document.getElementById('edition-story');
  const gallery = document.getElementById('screen-gallery');
  const row = key => editionPairs.map((page, index) => {
    const image = screens.find(s => s.id === page[key]);
    const caption = page.name + (key === 'old' ? ' · 2021 版本' : ' · 2026 方案');
    return `<button type="button" data-image="${image.src}" data-pair="${index}" data-caption="${caption}" aria-haspopup="dialog" aria-label="放大查看${caption}">
      <img loading="lazy" decoding="async" width="${image.width}" height="${image.height}" src="${image.src}" alt="${caption}">
    </button>`;
  }).join('');

  gallery.innerHTML = `
    <div class="edition-stage">
      <div class="edition-phones edition-prior">${row('old')}</div>
      <div class="edition-curtain">
        <div class="edition-counter">
          <div class="edition-phones edition-latest">${row('new')}</div>
        </div>
      </div>
      <div class="edition-beam" aria-hidden="true"><i></i></div>
    </div>
    <div class="edition-captions">${editionPairs.map(page => {
      const [line1,line2,brief] = changes[page.name];
      return `<div><h4>${page.name}</h4><p><span>${line1}<br>${line2}</span><span>${brief}</span></p></div>`;
    }).join('')}</div>`;

  const stage = board.querySelector('.edition-stage');
  const curtain = board.querySelector('.edition-curtain');
  const control = board.querySelector('.edition-play');
  const preview = document.getElementById('image-dialog');
  const images = [...stage.querySelectorAll('img')];
  const prior = [...stage.querySelectorAll('.edition-prior [data-image]')];
  const latest = [...stage.querySelectorAll('.edition-latest [data-image]')];
  decorateDesignScreens(stage,'.edition-latest [data-image]');
  const notes = [...board.querySelectorAll('.edition-captions p')];
  let prepared = false, failed = false, fraction = 0, paused = false;

  // Keep a single keyboard target per screen as the new edition is uncovered.
  function focusPair(i, useNew) {
    prior[i].tabIndex = useNew ? -1 : 0;
    latest[i].tabIndex = useNew ? 0 : -1;
  }
  notes.forEach((note, i) => note.addEventListener('animationstart', () => focusPair(i, true)));

  function sync() {
    // Reuse the original row for 2021. The 2017 story hides the whole gallery.
    if (board.dataset.edition !== 'new') {
      board.dataset.phase = 'before';
      control.hidden = true;
      return;
    }
    if (reduced() || failed) {
      board.dataset.phase = 'after';
      latest.forEach((_,i) => focusPair(i, true));
      control.hidden = true;
      return;
    }
    const visible = fraction >= (board.dataset.phase === 'before' ? .7 : .15);
    const running = visible && !document.hidden && !preview.open;
    if (board.dataset.phase === 'before' && prepared && running) {
      board.dataset.phase = 'sweeping';
    }
    const finished = board.dataset.phase === 'after';
    board.classList.toggle('is-stopped', paused || !running);
    control.hidden = !prepared || board.dataset.phase === 'before';
    control.dataset.mode = finished ? 'replay' : paused ? 'play' : 'pause';
    control.lastElementChild.textContent = finished ? '重播' : paused ? '继续' : '暂停';
  }

  function reset(replay = false) {
    closeDesignCallout();
    paused = false;
    prior.forEach((_,i) => focusPair(i, false));
    board.dataset.phase = replay ? 'sweeping' : 'before';
    sync();
  }
  control.addEventListener('click', () => {
    if (board.dataset.phase === 'after') reset(true);
    else {
      paused = !paused;
      sync();
    }
  });
  curtain.addEventListener('animationend', event => {
    if (event.animationName !== 'edition-sweep' || event.target !== curtain) return;
    board.dataset.phase = 'after';
    latest.forEach((_,i) => focusPair(i, true));
    sync();
  });

  // Prepare once, but don't start during a fast pass through the section or while a lightbox is open.
  const preload = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    preload.disconnect();
    await Promise.allSettled(images.map(img => {
      img.loading = 'eager';
      return img.decode();
    }));
    prepared = images.every(img => img.naturalWidth > 0);
    failed = !prepared;
    sync();
  }, {rootMargin:'800px 0px'});
  const exposure = new IntersectionObserver(([entry]) => {
    fraction = entry.intersectionRatio;
    sync();
  }, {threshold:[0,.15,.7]});
  preload.observe(stage);
  exposure.observe(stage);
  document.addEventListener('visibilitychange', sync);
  preview.addEventListener('toggle', sync);
  window.addEventListener('qidian:story-ready', () => reset());
  document.getElementById('motion-toggle').addEventListener('click', () => reset());
  motionQuery.addEventListener('change', () => reset());
  reset();
})();
