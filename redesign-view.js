// A dedicated, full-screen comparison follows the evidence for either recent edition.
(() => {
  const story = document.querySelector('.redesign-effort');
  const {screens, editionPairs} = window.QIDIAN_ASSETS;
  const decisions = {
    书架:{
      title:'让读者先找到正在读的书',
      notes:[
        ['顶部导航','我把书架和浏览记录移到顶部，将阅读时长、排序和筛选放在书单上方。'],
        ['底部导航','把通栏导航改为悬浮栏，让书单延伸到屏幕底部，用浅色底标出当前频道。']
      ]
    },
    书详情:{
      title:'翻到推荐区，也能直接开始阅读',
      notes:[
        ['上滑后的书名','读者向上滑动时，书名留在顶部，返回和分享分列两侧。翻到书评时，仍能看到书名。'],
        ['阅读入口','我把「加入书架」和「听书」收成两个图标，把更多空间留给「立即阅读」。']
      ]
    },
    书友圈:{
      title:'发帖按钮靠右，给帖子让出空间',
      notes:[
        ['圈子导航','我把打卡和搜索放在右上角，和左侧的圈名、成员数分开。下方用「动态」和「精选」区分内容。'],
        ['发帖位置','把发帖按钮从底部居中移到右下角，减少对帖子正文的遮挡，单手浏览时也方便发帖。']
      ]
    },
    评论详情:{
      title:'读帖时，随手就能回应',
      notes:[
        ['顶部操作','上滑后，返回、关注和更多操作悬浮在正文上方。读者看到感兴趣的内容，随时可以关注作者。'],
        ['评论工具栏','我把评论框放在中间，左侧收藏，右侧分享和点赞。工具栏下方仍能看到正文，阅读时少一道分隔。']
      ]
    }
  };
  const stage = document.createElement('section');
  stage.className = 'edition-compare';
  stage.setAttribute('aria-label','2021 年版本与 2026 年方案对照');
  stage.innerHTML = `
    <div class="edition-copy">
      <div class="edition-toolbar">
        <span>新旧界面对比</span>
        <div class="edition-switch" role="group" aria-label="选择对比页面">
          ${editionPairs.map(page=>`<button type="button">${page.name}</button>`).join('')}
        </div>
      </div>
      <h3 aria-live="polite"></h3>
      <div class="edition-areas" role="group" aria-label="高亮对比位置">
        <button type="button"><b></b><span></span></button>
        <button type="button"><b></b><span></span></button>
      </div>
    </div>
    <div class="edition-board">
      <div class="edition-art">
        <div class="edition-originals">
          <button type="button" aria-haspopup="dialog"><span>2021 版本</span><img alt=""></button>
          <button type="button" aria-haspopup="dialog"><span>2026 方案</span><img alt=""></button>
        </div>
        <div class="edition-view" hidden>
          <input type="range" aria-label="拖动分界线，左侧为 2021 年版本，右侧为 2026 年方案" min="0" max="100" value="50">
          <span class="edition-edge" aria-hidden="true"><span><img alt="" src="assets/ui/qidian-icons/arrowLeftOutlined.svg"><img alt="" src="assets/qidian-icons/arrowRightOutlined.svg"></span></span>
        </div>
      </div>
      <div class="edition-tools">
        <button type="button" class="edition-layout"><img width="18" height="18" alt=""><span></span></button>
        <span class="edition-instruction"></span>
      </div>
    </div>`;
  document.querySelector('#redesign').append(stage);
  const get = s => stage.querySelector(s);
  const group = s => [...stage.querySelectorAll(s)];
  const pageButtons = group('.edition-switch button');
  const areaButtons = group('.edition-areas button');
  const originals = group('.edition-originals button');
  // Keep each page's own image so the previous page cannot linger during a slow request.
  const photos = new Map();
  function photoFor(id) {
    if (!photos.has(id)) {
      const screen = screens.find(item=>item.id===id);
      const img = new Image(screen.width,screen.height);
      img.src = screen.src;
      photos.set(id,img);
    }
    return photos.get(id);
  }
  const preparePairs = new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return;
    preparePairs.disconnect();
    if (navigator.connection?.saveData) return;
    editionPairs.forEach(page=>{
      photoFor(page.old);
      photoFor(page.new);
    });
  },{rootMargin:'320px'});
  preparePairs.observe(document.querySelector('#redesign'));
  const layout = get('.edition-layout');
  const split = get('.edition-view');
  const slider = get('input');
  const select = (el,on) => el.setAttribute('aria-pressed',String(on));
  function adjust() {
    const value = Number(slider.value);
    stage.style.setProperty('--cut', value+'%');
    slider.setAttribute('aria-valuetext','2021 年占 '+value+'%，2026 年占 '+(100-value)+'%');
  }
  function setSplit(enabled) {
    split.hidden = !enabled;
    stage.classList.toggle('is-split',enabled);
    layout.querySelector('span').textContent = enabled ? '并排查看' : '滑动对比';
    layout.querySelector('img').src = 'assets/ui/qidian-icons/' +
      (enabled ? 'galleryviewOutlined' : 'exchangeOutline') + '.svg';
    get('.edition-instruction').textContent = enabled ? '左右拖动分界线' : '点击界面放大';
    if(enabled && (+slider.value<10 || +slider.value>90)) slider.value='50';
    adjust();
  }
  function updateArea(index) {
    stage.classList.toggle('show-base',Boolean(index));
    areaButtons.forEach((el,i)=>select(el,i===index));
  }
  function updatePage(index) {
    const page = editionPairs[index];
    const record = decisions[page.name];
    pageButtons.forEach((el,i)=>select(el,i===index));
    get('h3').textContent=record.title;
    record.notes.forEach(([title,body],i)=>{
      areaButtons[i].querySelector('b').textContent=title;
      areaButtons[i].querySelector('span').textContent=body;
      areaButtons[i].setAttribute('aria-label',title);
      areaButtons[i].querySelector('span').id='edition-note-'+i;
      areaButtons[i].setAttribute('aria-describedby','edition-note-'+i);
    });
    [page.old,page.new].forEach((id,i)=>{
      const photo=photoFor(id);
      const caption=page.name+' · '+(i?'2026 年方案':'2021 年版本');
      photo.alt=caption;
      originals[i].querySelector('img').replaceWith(photo);
      originals[i].dataset.image=photo.getAttribute('src');
      originals[i].dataset.caption=caption;
      originals[i].setAttribute('aria-label','放大查看'+caption);
    });
    slider.value='50';
    updateArea(0);
    adjust();
  }
  function syncYear(){
    stage.hidden=story.dataset.year==='2017';
  }
  pageButtons.forEach((el,i)=>el.addEventListener('click',()=>updatePage(i)));
  areaButtons.forEach((el,i)=>el.addEventListener('click',()=>updateArea(i)));
  slider.addEventListener('input',adjust);
  layout.addEventListener('click',()=>{
    setSplit(split.hidden);
    if(!split.hidden && layout.getBoundingClientRect().bottom>window.innerHeight){
      get('.edition-board').scrollIntoView({block:'nearest'});
    }
  });
  setSplit(false);
  updatePage(0);
  syncYear();
  window.addEventListener('qidian:story-ready',syncYear);
})();
