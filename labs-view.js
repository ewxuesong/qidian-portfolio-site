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

  // Keep the original phone and its full-resolution viewer. Only the adjacent
  // magnifiers are diagrams, so the control and its icon can stay still.
  const details = [
    {label:'搜索框', text:'宿命之环', kind:'search', width:182, radius:30},
    {label:'换一换', text:'换一换', kind:'refresh', width:152, radius:30},
    {label:'分类标签', text:'大神新书', kind:'tag', width:136, radius:10},
    {label:'立即阅读', text:'立即阅读', kind:'read', width:152, radius:30}
  ];
  // Qidian glassOutlined and refreshOutlined, drawn in their native 24px box.
  const detailIcons = {
    search:'M10.3895 3.07082C11.4964 2.92509 12.6217 2.99868 13.7001 3.28761C14.7784 3.57655 15.7899 4.07485 16.6756 4.75441C17.5613 5.43405 18.305 6.28176 18.8631 7.24855C19.4212 8.21522 19.7828 9.28254 19.9286 10.3892C20.0743 11.496 20.0007 12.6213 19.7118 13.6997C19.4228 14.778 18.9245 15.7896 18.245 16.6753C18.2232 16.7036 18.1987 16.7303 18.1766 16.7583L20.7088 19.2905L20.7772 19.3667C21.0984 19.7603 21.0758 20.3416 20.7088 20.7085C20.3419 21.0753 19.7606 21.098 19.3671 20.7769L19.2909 20.7085L16.7596 18.1773C16.4406 18.4286 16.1042 18.6588 15.7508 18.8628C14.7842 19.4209 13.7169 19.7825 12.6102 19.9282C11.5033 20.074 10.3781 20.0004 9.29967 19.7114C8.22133 19.4225 7.20979 18.9242 6.32408 18.2446C5.43846 17.565 4.69476 16.7173 4.13658 15.7505C3.5785 14.7838 3.21693 13.7165 3.07115 12.6099C2.92543 11.503 2.99901 10.3777 3.28795 9.29933C3.57689 8.22098 4.07517 7.20946 4.75475 6.32375C5.43433 5.43819 6.28219 4.69538 7.24889 4.13722C8.21562 3.57908 9.2828 3.2166 10.3895 3.07082ZM13.1815 5.22316C12.3574 5.00235 11.4981 4.94681 10.6522 5.05812C9.80618 5.1695 8.98985 5.44591 8.25084 5.87257C7.51191 6.29923 6.86402 6.86751 6.34459 7.54445C5.82527 8.22134 5.44431 8.9938 5.2235 9.81789C5.0027 10.642 4.94619 11.5013 5.05748 12.3472C5.16886 13.1932 5.44625 14.0095 5.87291 14.7485C6.29956 15.4875 6.86786 16.1354 7.54479 16.6548C8.22167 17.1741 8.99415 17.5551 9.81822 17.7759C10.6423 17.9967 11.5017 18.0532 12.3475 17.9419C13.1935 17.8305 14.0099 17.5531 14.7489 17.1265C15.4878 16.6998 16.1357 16.1315 16.6551 15.4546C17.1744 14.7777 17.5554 14.0052 17.7762 13.1812C17.997 12.3571 18.0526 11.4977 17.9413 10.6519C17.8299 9.80584 17.5535 8.98951 17.1268 8.2505C16.7002 7.5116 16.1319 6.86367 15.4549 6.34425C14.7781 5.82495 14.0056 5.44397 13.1815 5.22316Z',
    refresh:'M12 4C7.58172 4 4 7.58172 4 12C4 13.279 4.2994 14.4852 4.83103 15.555C5.07682 16.0495 4.87513 16.6497 4.38055 16.8955C3.88597 17.1413 3.28579 16.9396 3.04001 16.445C2.37401 15.1049 2 13.5947 2 12C2 6.47715 6.47715 2 12 2C13.5243 2 14.9716 2.34174 16.267 2.95372C16.5515 3.08815 16.7562 3.34868 16.8194 3.65696C16.8827 3.96523 16.7971 4.28529 16.5885 4.52089L14.2486 7.16299C13.8825 7.57644 13.2505 7.61479 12.837 7.24863C12.4236 6.88247 12.3852 6.25047 12.7514 5.83701L14.1256 4.28521C13.4494 4.09936 12.7368 4 12 4ZM19.7221 7.26768C20.2219 7.03253 20.8176 7.247 21.0527 7.74672C21.6607 9.03862 22 10.4811 22 12C22 17.5228 17.5228 22 12 22C10.4881 22 9.05202 21.6638 7.76471 21.0612C7.48051 20.9281 7.27524 20.6694 7.21032 20.3624C7.14541 20.0554 7.22837 19.7357 7.43439 19.499L9.7457 16.8435C10.1083 16.4269 10.7399 16.3831 11.1565 16.7457C11.5731 17.1083 11.6169 17.7399 11.2543 18.1565L9.89347 19.72C10.564 19.9025 11.2701 20 12 20C16.4183 20 20 16.4183 20 12C20 10.7816 19.7283 9.62937 19.2431 8.59829C19.0079 8.09857 19.2224 7.50283 19.7221 7.26768Z'
  };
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

  const key = make('div','labs-baseline-key');
  key.innerHTML = '<span>文字基线</span><span>居中参考线</span><span>偏移幅度为示意</span>';
  const playback = make('button','labs-baseline-play');
  playback.type = 'button';
  key.append(playback);
  pair.after(key);

  const lenses = list('.android-font-preview', pair).map((button,i) => {
    const phone = find('svg',button);
    const targets = list('clipPath circle',phone);
    const ring = document.createElementNS(phone.namespaceURI,'circle');
    ring.setAttribute('class','labs-target');
    ring.setAttribute('r','90');
    phone.append(ring);
    const lens = make('span','labs-lens');
    lens.setAttribute('aria-hidden','true');
    const diagram = document.createElementNS(phone.namespaceURI,'svg');
    diagram.setAttribute('viewBox','0 0 220 220');
    lens.append(diagram);
    if (i) lens.append(make('span','labs-position labs-aligned','垂直居中'));
    else lens.append(make('span','labs-position labs-high','文字偏上'),make('span','labs-position labs-low','文字偏下'));
    button.append(lens);
    return {button,diagram,targets,ring};
  });

  function focusDetail(index) {
    const {label,text,kind,width,radius} = details[index];
    const icon = detailIcons[kind];
    const center = icon ? 128 : 110;
    const edge = 13 * text.length + 5;
    const guideStart = center - edge - (icon ? 34 : 4);
    const guideEnd = center + edge + 4;
    list('button',switches).forEach((b,i) => b.setAttribute('aria-pressed',String(index === i)));
    lenses.forEach(({button,diagram,targets,ring},i) => {
      for (const attr of ['cx','cy']) ring.setAttribute(attr,targets[index].getAttribute(attr));
      // SVG text y=0 is the alphabetic baseline. Keep the solid rule and
      // glyphs in one group, with the dashed reference outside its transform.
      diagram.setAttribute('class','labs-sample labs-' + kind);
      diagram.innerHTML = `
        <rect x="${110-width/2}" y="70" width="${width}" height="58" rx="${radius}"/>
        <path class="labs-guide" d="M10 109H${guideStart} M${guideEnd} 109H210"/>
        <path class="labs-guide" opacity=".24" d="M${guideStart} 109H${guideEnd}"/>
        ${icon ? `<path class="labs-control-icon" transform="translate(${center-edge-32} 84) scale(1.25)" fill-rule="evenodd" d="${icon}"/>` : ''}
        <g transform="translate(${center} 109)">
          <g class="labs-ink-line">
            <path d="M-${edge} 0H${edge}"/>
            <circle cx="-${edge}" r="2.5"/><circle cx="${edge}" r="2.5"/>
            <text x="0" y="0" text-anchor="middle" font-size="26">${text}</text>
          </g>
        </g>`;
      button.setAttribute('aria-label', label + (i ? '，使用汉仪旗黑后基线居中' : '，优化前基线偏上或偏下') + '，查看完整对比图');
    });
  }
  details.forEach(({label},i) => {
    const button = make('button','',label);
    button.type = 'button';
    button.onclick = () => focusDetail(i);
    switches.append(button);
  });
  focusDetail(1);

  // One state change per hold. The CSS transition moves only the left text
  // and baseline. Manual stepping remains available with motion disabled.
  let visible = false, paused = false, timer;
  const changeOffset = () => pair.classList.toggle('labs-offset-low');
  function syncBaseline() {
    clearInterval(timer);
    const auto = motion();
    playback.textContent = auto ? (paused ? '继续演示' : '暂停演示') : '切换偏移方向';
    playback.setAttribute('aria-label',auto ? playback.textContent + '文字基线偏移' :
      '切换偏移方向，当前文字' + (pair.classList.contains('labs-offset-low') ? '偏下' : '偏上'));
    playback.dataset.state = auto ? (paused ? 'paused' : 'playing') : 'manual';
    if (auto && visible && !paused && !document.hidden) timer = setInterval(changeOffset,2600);
  }
  playback.onclick = () => {
    if (motion()) paused = !paused;
    else changeOffset();
    syncBaseline();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    syncBaseline();
  },{threshold:.25}).observe(pair);
  new MutationObserver(syncBaseline).observe(find('#motion-toggle'),{attributes:true,attributeFilter:['aria-checked']});
  document.addEventListener('visibilitychange',syncBaseline);
  syncBaseline();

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
