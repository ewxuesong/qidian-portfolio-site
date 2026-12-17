// One pass through the case study. CSS owns the progress clock and the artwork,
// so a pause stops both and no polling is needed while the chapter is offscreen.
(() => {
  const studio = document.querySelector('.ai-studio');
  const find = selector => studio.querySelector(selector);
  const steps = [...studio.querySelectorAll('.ai-steps button')];
  const notes = [...studio.querySelectorAll('.ai-foot > span')];
  const transport = find('.ai-transport');
  const blueprint = find('.ai-blueprint');
  const read = find('.ai-read');
  const save = find('.ai-save');
  const feedback = find('.ai-feedback');
  const initialHint = feedback.textContent;
  const last = steps.length - 1;
  let position = 0;
  let visible = false;
  let paused = false;
  let manual = false;
  let sampleTimer;

  function syncPlayback() {
    const off = reduced();
    const frozen = paused || !visible || document.hidden;
    studio.toggleAttribute('data-frozen', frozen);
    studio.toggleAttribute('data-manual', manual);
    transport.hidden = off;
    const ended = position === last;
    const mode = ended ? 'replay' : paused || manual ? 'play' : 'pause';
    const text = { pause: '暂停', play: '继续', replay: '重播' }[mode];
    transport.dataset.mode = mode;
    transport.querySelector('span').textContent = text;
    transport.setAttribute('aria-label', text + '演示');
  }

  function loading(value) {
    read.setAttribute('aria-busy', String(value));
    read.setAttribute('aria-disabled', String(value));
    find('.ai-read img').hidden = !value;
    find('.ai-read span').textContent = value ? '加载中…' : '开始阅读';
  }

  function show(index, inspect = false) {
    position = index;
    manual = inspect;
    paused = false;
    clearTimeout(sampleTimer);
    loading(false);
    save.setAttribute('aria-pressed','false');
    save.textContent = '加入书架';
    feedback.textContent = initialHint;
    steps.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
      button.classList.toggle('passed', i < index);
      notes[i].hidden = i !== index;
    });
    find('.ai-mobile-detail').textContent = steps[index].querySelector('.ai-detail').textContent;
    studio.dataset.scene = index;
    find('.ai-library').hidden = index !== 0 && index !== last;
    find('.ai-brief').hidden = index !== 0;
    blueprint.hidden = index !== 1 && index !== last;
    blueprint.inert = index !== last;
    find('.ai-bridge').hidden = index !== 2;
    syncPlayback();
  }

  steps.forEach((button, i) => {
    button.setAttribute('aria-label', button.querySelector('.ai-node').textContent + ' ' +
      button.querySelector('.ai-topic').textContent + '，' + button.querySelector('.ai-detail').textContent);
    button.addEventListener('click', () => show(i, true));
    button.querySelector('.ai-track i')?.addEventListener('animationend', () => {
      if (position === i && !paused && !manual && !reduced()) show(i + 1);
    });
  });
  transport.addEventListener('click', () => {
    if (position === last) return show(0);
    paused = !manual && !paused;
    manual = false;
    syncPlayback();
  });
  read.addEventListener('click', () => {
    if (read.getAttribute('aria-busy') === 'true') return;
    loading(true);
    const loadingHint = '正在加载，按钮暂时不可重复点击';
    feedback.textContent = loadingHint;
    sampleTimer = setTimeout(() => {
      loading(false);
      if (feedback.textContent === loadingHint) feedback.textContent = '加载演示结束，按钮已恢复可用';
    }, 1800);
  });
  save.addEventListener('click', () => {
    const added = save.getAttribute('aria-pressed') !== 'true';
    save.setAttribute('aria-pressed', String(added));
    save.textContent = added ? '已加入书架' : '加入书架';
    feedback.textContent = added ? '已加入示例书架，再点一次可移出' : '已从示例书架移出';
  });

  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .35;
    syncPlayback();
  }, {threshold:[0,.35]});
  view.observe(find('.ai-screen'));
  document.addEventListener('visibilitychange',syncPlayback);
  new MutationObserver(() => {
    const off = reduced();
    if (off !== transport.hidden) show(off ? last : 0);
  }).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
  show(reduced() ? last : 0);
})();
