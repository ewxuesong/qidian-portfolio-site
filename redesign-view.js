// The same screen exports feed the gallery, comparison and original-image viewer.
(() => {
  const story = document.querySelector('.redesign-effort');
  const screens = window.QIDIAN_ASSETS.screens;
  const cases = [
    {
      name:'书架', ids:['old-2','new-7'],
      notes:[
        ['顶部层级','让读者先找到书架','我把书架和浏览记录移到顶部，将阅读时长、排序和筛选放在书单上方。'],
        ['底部导航','让书单延伸到屏幕底部','我把通栏导航改为悬浮工具栏，让书单延伸到底部，并用浅红色标出当前位置。']
      ]
    },
    {
      name:'发现', ids:['old-3','new-14'],
      notes:[
        ['顶部层级','从找入口，到直接看内容','从广场到书单页，我把频道收进顶部导航，让读者在首屏就看到推荐理由和书封。'],
        ['底部导航','让发布入口随手可用','新版将发布入口放在内容右下方。底部用同一套悬浮导航，读者能看清自己所在的频道。']
      ]
    }
  ];
  const stage = document.createElement('section');
  stage.className = 'edition-compare';
  stage.setAttribute('aria-label','2021 年版本与 2026 年方案对照');
  stage.innerHTML = `
    <div class="edition-copy">
      <div class="edition-switch" role="group" aria-label="选择对比页面">
        <button type="button">书架</button><button type="button">发现</button>
      </div>
      <div class="edition-note" aria-live="polite"><h3></h3><p></p></div>
      <div class="edition-areas" role="group" aria-label="切换对比位置">
        <button type="button">顶部层级</button><button type="button">底部导航</button>
      </div>
      <div class="edition-tools">
        <button type="button" class="edition-layout"><img width="20" height="20" alt=""><span></span></button>
        <span class="edition-instruction"></span>
      </div>
    </div>
    <div class="edition-art">
      <div class="edition-originals">
        <button type="button" aria-haspopup="dialog"><span>2021 版本 ↗</span><img alt=""></button>
        <button type="button" aria-haspopup="dialog"><span>2026 方案 ↗</span><img alt=""></button>
      </div>
      <div class="edition-view" hidden>
        <input type="range" aria-label="拖动分界线，左侧为 2021 年版本，右侧为 2026 年方案" min="0" max="100" value="42">
        <span class="edition-edge" aria-hidden="true"><span><img alt="" src="assets/ui/qidian-icons/arrowLeftOutlined.svg"><img alt="" src="assets/qidian-icons/arrowRightOutlined.svg"></span></span>
      </div>
    </div>`;
  const fold = document.createElement('details');
  fold.className = 'case-more edition-history';
  fold.innerHTML = '<summary><span></span><img src="assets/qidian-icons/arrowDownOutlined.svg" alt="" width="18" height="18"></summary>';
  story.before(stage,fold);
  fold.append(story);
  const get = s => stage.querySelector(s);
  const group = s => [...stage.querySelectorAll(s)];
  const pageButtons = group('.edition-switch button');
  const areaButtons = group('.edition-areas button');
  const originals = group('.edition-originals button');
  const photos = group('.edition-originals img');
  const layout = get('.edition-layout');
  const art = get('.edition-art');
  const split = get('.edition-view');
  const slider = get('input');
  const select = (el,on) => el.setAttribute('aria-pressed',String(on));
  let page=0, area=0;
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
    get('.edition-instruction').textContent = enabled ? '左右拖动分界线' : '点击界面查看原图';
  }
  function updateArea(index) {
    area=index;
    const [ , title, body] = cases[page].notes[index];
    stage.classList.toggle('show-base',Boolean(index));
    areaButtons.forEach((el,i)=>select(el,i===index));
    get('h3').textContent=title;
    get('p').textContent=body;
    if(+slider.value<10 || +slider.value>90) slider.value='42';
    adjust();
  }
  function updatePage(index) {
    page=index;
    const record = cases[page];
    pageButtons.forEach((el,i)=>select(el,i===page));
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
    updateArea(area);
  }
  function syncYear(){
    const year=story.dataset.year;
    const archive=year==='2017';
    stage.hidden=archive;
    fold.open=archive;
    fold.querySelector('summary span').textContent=year+' 年改版背后的推进';
    if (!archive) {
      slider.value=year==='2021'?'68':'42';
      adjust();
    }
  }
  pageButtons.forEach((el,i)=>el.onclick=()=>{
    updatePage(i);
    art.scrollIntoView({block:'nearest'});
  });
  areaButtons.forEach((el,i)=>el.onclick=()=>updateArea(i));
  slider.addEventListener('input',adjust);
  layout.addEventListener('click',()=>{
    setSplit(split.hidden);
    art.scrollIntoView({block:'nearest'});
  });
  setSplit(false);
  updatePage(0);
  syncYear();
  window.addEventListener('qidian:story-ready',syncYear);
})();
