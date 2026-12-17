// Each phone owns its two editions, with one active image at a time.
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
  function screenButton(page, index, key) {
    const image = screens.find(s => s.id === page[key]);
    const caption = page.name + (key === 'old' ? ' · 2021 版本' : ' · 2026 方案');
    return `<button type="button" data-image="${image.src}" data-pair="${index}" data-caption="${caption}" aria-haspopup="dialog" aria-label="放大查看${caption}">
      <img loading="lazy" decoding="async" width="${image.width}" height="${image.height}" src="${image.src}" alt="${caption}">
    </button>`;
  }

  gallery.innerHTML = `
    <div class="edition-stage">
      ${editionPairs.map((page, i) => `
        <div class="edition-phone" style="--order:${i}">
          <div class="edition-prior">${screenButton(page, i, 'old')}</div>
          <div class="edition-latest" inert>${screenButton(page, i, 'new')}</div>
        </div>`).join('')}
    </div>
    <div class="edition-captions">${editionPairs.map((page, i) => {
      const [line1,line2,brief] = changes[page.name];
      return `<div style="--order:${i}"><h4>${page.name}</h4><p><span>${line1}<br>${line2}</span><span>${brief}</span></p></div>`;
    }).join('')}</div>`;

  const stage = board.querySelector('.edition-stage');
  const control = board.querySelector('.edition-play');
  const preview = document.getElementById('image-dialog');
  const images = [...stage.querySelectorAll('img')];
  const phones = [...stage.querySelectorAll('.edition-phone')];
  const captions = [...gallery.querySelector('.edition-captions').children];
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
      board.classList.remove('is-stopped','is-paused');
      phones.forEach(phone => activate(phone, current));
      control.hidden = true;
      return;
    }
    const visible = fraction >= (board.dataset.phase === 'before' ? .7 : .15);
    const running = visible && !document.hidden && !preview.open;
    if (board.dataset.phase === 'before' && prepared && running) {
      board.dataset.phase = 'changing';
    }
    const finished = board.dataset.phase === 'after';
    board.classList.toggle('is-stopped', !running);
    board.classList.toggle('is-paused', paused && !finished);
    control.hidden = !prepared || board.dataset.phase === 'before';
    control.dataset.mode = finished ? 'replay' : paused ? 'play' : 'pause';
    control.lastElementChild.textContent = finished ? '重播' : paused ? '继续' : '暂停';
  }

  function reset(replay = false) {
    closeDesignCallout();
    paused = false;
    gallery.querySelectorAll('.has-started').forEach(item => item.classList.remove('has-started'));
    board.dataset.phase = replay ? 'changing' : 'before';
    phones.forEach(phone => activate(phone, false));
    sync();
  }
  control.addEventListener('click', () => {
    if (board.dataset.phase === 'after') reset(true);
    else {
      paused = !paused;
      sync();
    }
  });
  // A manual pause holds the next phone. Finish any transition already in view
  // so we never leave two screenshots superimposed while explaining a change.
  stage.addEventListener('animationstart', event => {
    if (event.animationName !== 'edition-settle' || board.dataset.phase !== 'changing') return;
    event.target.classList.add('has-started');
    captions[phones.indexOf(event.target)].classList.add('has-started');
  });
  stage.addEventListener('animationend', event => {
    if (board.dataset.phase !== 'changing' || board.dataset.edition !== 'new') return;
    if (event.animationName === 'edition-replace' && event.target.matches('.edition-latest')) {
      activate(event.target.closest('.edition-phone'), true);
      return;
    }
    if (event.animationName !== 'edition-settle' || event.target !== phones[phones.length - 1]) return;
    phones.forEach(phone => activate(phone, true));
    board.dataset.phase = 'after';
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
