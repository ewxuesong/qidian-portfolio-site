// The existing font, cover and color controls remain the source of truth.
(() => {
  const find = (selector, root = document) => root.querySelector(selector);
  const list = (selector, root = document) => [...root.querySelectorAll(selector)];
  const make = (tag, className, label) => {
    const el = document.createElement(tag);
    el.className = className;
    if (label) el.textContent = label;
    return el;
  };
  const motion = () => typeof reduced === 'function' ? !reduced() : !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function replay(element, name) {
    if (!motion()) return;
    // Restart without forcing a synchronous layout when a cover changes.
    if (!element.classList.contains(name)) {
      element.classList.add(name);
      return;
    }
    for (const anim of element.getAnimations({subtree:true})) {
      if (anim.animationName?.startsWith('labs-')) anim.currentTime = 0;
    }
  }

  // Narrow viewports show one application at a time without losing the gallery.
  const scenes = find('#font-scene-grid');
  const paging = make('div','labs-paging');
  paging.innerHTML = '<button type="button" aria-label="上一个字体场景">‹</button><span aria-live="polite"></span><button type="button" aria-label="下一个字体场景">›</button>';
  scenes.before(paging);
  let sceneIndex = 0;
  function showScene(index) {
    const items = list('.font-scene', scenes);
    if (!items.length) return;
    sceneIndex = (index + items.length) % items.length;
    items.forEach((el,i) => el.classList.toggle('labs-current', i === sceneIndex));
    find('span', paging).textContent = (sceneIndex + 1) + ' / ' + items.length;
    paging.hidden = items.length < 2;
  }
  paging.firstElementChild.onclick = () => showScene(sceneIndex - 1);
  paging.lastElementChild.onclick = () => showScene(sceneIndex + 1);
  new MutationObserver(() => {

    showScene(0);
    replay(scenes, 'labs-reveal');
  }).observe(scenes, {childList:true});
  showScene(0);

  const android = find('#android');
  const [description, measure] = android.children;
  const copy = find('p',measure);
  copy.textContent = '安卓系统字体的差异会让文字偏上或偏下。我推动团队内嵌汉仪旗黑 55S 和 65S，让文字在控件里垂直居中。';
  description.append(copy);
  measure.classList.add('labs-compression');
  measure.innerHTML = '<span>汉仪小字体技术 · 字体文件体积</span><div><strong>10<small> MB</small></strong><i aria-hidden="true">→</i><strong>1<small> MB 以内</small></strong></div><div class="labs-compression-track" aria-hidden="true"><i></i></div>';
  const compressionObserver = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    if (motion()) measure.classList.add('labs-compress');
    compressionObserver.disconnect();
  }, {threshold:.35});
  compressionObserver.observe(measure);

  // Each pair of coordinates locates a real lens in the same 1521 × 1369 export.
  const details = [
    ['搜索框', 404,288, 1002,288],
    ['换一换', 633,545, 1246,545],
    ['分类标签', 633,761, 1246,761],
    ['立即阅读', 626,1006, 1246,1006]
  ];
  const pair = find('.android-screenshot-pair', android);
  const bar = make('div','labs-compare-bar');
  const switches = make('div','labs-controls');
  switches.setAttribute('role','group');
  switches.setAttribute('aria-label','选择文字对比位置');
  const original = make('button','labs-original','查看完整对比图 ↗');
  original.type = 'button';
  original.onclick = () => find('.android-font-preview', pair).click();
  bar.append(switches, original);
  pair.before(bar);
  const lenses = list('.android-font-preview', pair).map(button => {
    const phone = find('svg',button);
    const zoom = document.createElementNS(phone.namespaceURI,'svg');
    zoom.setAttribute('class','labs-lens');
    zoom.setAttribute('aria-hidden','true');
    const image = find('image',phone).cloneNode(false);
    image.removeAttribute('clip-path');
    zoom.append(image);
    button.append(zoom);
    return zoom;
  });
  function focusDetail(index) {
    const [label,x1,y1,x2,y2] = details[index];
    list('button',switches).forEach((b,i) => b.setAttribute('aria-pressed',String(index === i)));
    lenses.forEach((lens,i) => {
      const [x,y] = i ? [x2,y2] : [x1,y1];
      lens.setAttribute('viewBox', [x-84,y-84,168,168].join(' '));
      lens.parentElement.setAttribute('aria-label', (i ? '使用汉仪旗黑' : '优化前') + ' · ' + label + '，查看完整对比图');
    });
    replay(pair,'labs-detail-change');
  }
  details.forEach(([label],i) => {
    const button = make('button','',label);
    button.type = 'button';
    button.onclick = () => focusDetail(i);
    switches.append(button);
  });
  focusDetail(1);

  // Keep all of renderColor's inputs and outputs in place in the document.
  const lab = find('.color-lab');
  const controls = find('.color-controls',lab);
  const palette = find('#palette',lab);
  const picker = make('div','labs-picker');
  const codes = make('div','labs-values');
  const demo = find('#color-demo');
  const candidates = find('#cover-color-candidates');
  picker.append(find('.color-picker-label'), candidates);
  codes.append(find('#hsl-readout'),find('#hue-category'));
  controls.append(picker,codes,find('.palette-heading',lab),palette);
  const output = make('div','labs-roles');
  output.setAttribute('aria-label','界面实际配色');
  const roles = [['背景','--c-bg'],['文字','--c-text'],['按钮','--c-button']].map(([label,key]) => {
    const row = make('span','');
    row.append(make('i',''),document.createTextNode(label),make('b',''));
    output.append(row);
    return [key,row];
  });
  find('.demo-tags',demo).replaceWith(output);
  find('.cover-demo-explanation',demo).remove();
  find('.demo-series',demo).textContent = '起点读书  /  书详情';
  find('.cover-demo-eyebrow',demo).remove();
  const bookCover = find('#color-demo-cover');
  const accent = make('span','labs-cover-spotlight');
  accent.setAttribute('aria-hidden','true');
  demo.prepend(accent);
  const heading = find('#color-demo-title');
  heading.setAttribute('aria-live','polite');
  function syncColors() {
    const color = find('#base-color').value;
    const selected = find('#cover-selector [aria-pressed="true"]');
    const isCover = bookCover.src !== accent.dataset.cover;
    accent.dataset.cover = bookCover.src;
    lab.style.setProperty('--labs-ink',color);
    roles.forEach(([key,row]) => {
      const hex = demo.style.getPropertyValue(key);
      find('b',row).textContent = hex.toUpperCase();
      find('i',row).style.background = hex;
    });
    list('button',candidates).forEach((b,i) => {
      b.style.setProperty('--n',i);
      b.setAttribute('aria-pressed',String(b.classList.contains('active')));
    });
    list('button',palette).forEach((b,i) => b.style.setProperty('--n',i));
    if (isCover && selected) {
      replay(selected,'labs-scan');
      replay(candidates,'labs-pick');
      replay(demo,'labs-tint');
    }
  }
  syncColors();
  new MutationObserver(syncColors).observe(palette,{childList:true});

  const logic = find('.color-logic-expanded');
  const disclosure = make('details','labs-disclosure');
  const summary = make('summary','','查看色阶生成规则与代码');
  const exact = find('details.diagram-values',logic);
  logic.before(disclosure);
  disclosure.append(summary,logic);
  disclosure.after(exact);
  exact.classList.add('labs-disclosure');
  find('figcaption h4',logic).remove();
  // Reuse the source values, formatted one line per level on small screens.
  const readout = find('#rule-readout');
  function formatReadout() {
    if (readout.textContent.includes('  |  ')) {
      readout.textContent = readout.textContent.split('  |  ').join('\n');
    }
  }
  formatReadout();
  new MutationObserver(formatReadout).observe(readout,{childList:true});
})();
