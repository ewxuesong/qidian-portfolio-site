// A dedicated, full-screen comparison follows the evidence for either recent edition.
(() => {
  const story = document.querySelector('.redesign-effort');
  const screens = window.QIDIAN_ASSETS.screens;
  const cases = [
    {
      name:'书架', ids:['old-2','new-7'], title:'让读者先找到正在读的书',
      notes:[
        ['顶部层级','把书架和浏览记录移到顶部。阅读时长、排序和筛选紧挨书单，找书时不用来回切换。'],
        ['底部导航','把通栏导航改成悬浮工具栏，让书单延伸到屏幕底部，用浅红色标出当前页面。']
      ]
    },
    {
      name:'发现', ids:['old-3','new-14'], title:'让读者一眼看到推荐理由',
      notes:[
        ['顶部层级','我把广场上分散的频道入口收进顶部导航，给首屏的书封和推荐理由留出空间。'],
        ['底部导航','将发布按钮放在内容右下方，用悬浮导航标出当前频道，读者浏览书单时也能随手发布。']
      ]
    }
  ];
  const stage = document.createElement('section');
  stage.className = 'edition-compare';
  stage.setAttribute('aria-label','2021 年版本与 2026 年方案对照');
  stage.innerHTML = `
    <div class="edition-copy">
      <div class="edition-toolbar">
        <span>新旧界面对比</span>
        <div class="edition-switch" role="group" aria-label="选择对比页面">
          <button type="button">书架</button><button type="button">发现</button>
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
  const photos = group('.edition-originals img');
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
    const record = cases[index];
    pageButtons.forEach((el,i)=>select(el,i===index));
    get('h3').textContent=record.title;
    record.notes.forEach(([title,body],i)=>{
      areaButtons[i].querySelector('b').textContent=title;
      areaButtons[i].querySelector('span').textContent=body;
      areaButtons[i].setAttribute('aria-label',title);
      areaButtons[i].querySelector('span').id='edition-note-'+i;
      areaButtons[i].setAttribute('aria-describedby','edition-note-'+i);
    });
    record.ids.forEach((id,i)=>{
      const screen=screens.find(item=>item.id===id);
      const caption=record.name+' · '+(i?'2026 年方案':'2021 年版本');
      photos[i].width=screen.width;
      photos[i].height=screen.height;
      photos[i].src=screen.src;
      photos[i].alt=caption;
      originals[i].dataset.image=screen.src;
      originals[i].dataset.caption=caption;
      originals[i].setAttribute('aria-label','放大查看'+caption);
    });
    slider.value='50';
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
  updateArea(0);
  syncYear();
  window.addEventListener('qidian:story-ready',syncYear);
})();
