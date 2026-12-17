// Both versions stay aligned. Reading down the page moves the comparison forward.
(() => {
  const {screens, editionPairs} = window.QIDIAN_ASSETS;
  const notes = {
    书架: {
      title: '让读者先找到正在读的书',
      points: [
        ['顶部导航', '把书架和浏览记录移到顶部，阅读时长、排序和筛选紧挨书单。'],
        ['底部导航', '用悬浮导航替代通栏，书单延伸到屏幕底部，当前频道用浅色底标出。']
      ]
    },
    书详情: {
      title: '翻到推荐区，仍能直接开读',
      points: [
        ['上滑后的书名', '上滑时把书名留在顶部，返回和分享分列两侧。读者浏览书评时，也知道自己在看哪本书。'],
        ['阅读入口', '把「加入书架」和「听书」收成两个图标，给「立即阅读」留出更宽的点击区域。']
      ]
    },
    书友圈: {
      title: '发帖按钮靠右，少遮挡正文',
      points: [
        ['圈子导航', '把打卡和搜索放在右上角，与左侧的圈名、成员数分开，方便扫读圈子信息。'],
        ['发帖位置', '发帖按钮从底部中央移到右下角，减少对正文的遮挡，单手浏览时也方便发帖。']
      ]
    },
    评论详情: {
      title: '读到有感触的地方，随手回应',
      points: [
        ['顶部操作', '上滑后，返回、关注和更多操作留在顶部。读者想关注作者时，不用再翻回帖首。'],
        ['评论工具栏', '把评论框放在中间，左侧收藏，右侧分享和点赞。悬浮工具栏让正文一直延伸到屏幕底部。']
      ]
    }
  };
  const stage = document.createElement('section');
  stage.className = 'edition-compare';
  stage.setAttribute('aria-label', '2021 年版本与 2026 年方案对照');
  const number = n => String(n).padStart(2,'0');
  const art = (page, version) => {
    const image = screens.find(s=>s.id===page[version]);
    const year = version==='old' ? '2021 版本' : '2026 方案';
    const caption = page.name+' · '+year;
    return `<button type="button" data-image="${image.src}" data-caption="${caption}" aria-haspopup="dialog" aria-label="放大查看${caption}">
      <span>${year}</span>
      <img loading="lazy" decoding="async" width="${image.width}" height="${image.height}" src="${image.src}" alt="${caption}">
    </button>`;
  };
  const total = editionPairs.length;
  stage.innerHTML = `<div class="edition-stage">${editionPairs.map((page,index) => {
    const {title,points}=notes[page.name];
    return `<article class="edition-frame" aria-label="${page.name}新旧界面对比">
      <div class="edition-heading">
        <div class="edition-label">
          <span>新旧界面对比</span>
          <span class="edition-meter" aria-hidden="true">${editionPairs.map((_,i)=>`<i class="${i===index?'reading':i<index?'passed':''}"></i>`).join('')}</span>
          <span class="edition-count"><b>${number(index+1)}</b> / ${number(total)}</span>
        </div>
        <h3>${page.name}</h3>
        <p>${title}</p>
      </div>
      <div class="edition-board">
        <div class="edition-originals">
          ${art(page,'old')}${art(page,'new')}
          <span class="edition-map" aria-hidden="true"><i>A</i><i>B</i></span>
        </div>
      </div>
      <div class="edition-notes">
        ${points.map(([label,body],i)=>`<div><i aria-hidden="true">${i?'B':'A'}</i><h4>${label}</h4><p>${body}</p></div>`).join('')}
        ${index+1<total?`<span class="edition-next"><span aria-hidden="true">↓</span> 向下滚动，查看${editionPairs[index+1].name}</span>`:''}
      </div>
    </article>`;
  }).join('')}</div>`;
  document.getElementById('redesign').append(stage);
  const panel = stage.firstElementChild;
  const frames = [...panel.children];
  const meters = frames.map(frame=>frame.querySelector('.edition-meter .reading'));
  // One Page Down between pairs, with a quarter step of extra hold at either end.
  const endHold = .25;
  const travel = total-1+2*endHold;
  stage.style.setProperty('--pair-travel', travel*88+'svh');
  const story = document.querySelector('.redesign-effort');
  const wide = matchMedia('(min-width: 761px) and (min-height: 590px) and (prefers-reduced-motion: no-preference)');
  const header = document.querySelector('.site-header');
  let current = -1;
  let pending = 0;
  let pinTop = 0;

  // Native scroll only. Each pair settles on a complete screen, even mid-gesture.
  function update() {
    pending = 0;
    if (stage.hidden || current<0) return;
    const bounds = stage.getBoundingClientRect();
    if ((bounds.top>innerHeight && current===0) || (bounds.bottom<0 && current===total-1)) return;
    const distance = Math.max(1,bounds.height-panel.offsetHeight);
    const position = (pinTop-bounds.top)/distance*travel-endHold;
    const next = Math.min(total-1,Math.max(0,Math.round(position)));
    const progress = Math.max(0,Math.min(1,position-next+.5));
    meters[next].style.setProperty('--read',progress.toFixed(3));
    if (next===current) return;
    panel.dataset.direction = next<current?'up':'down';
    current = next;
    frames.forEach((frame,i)=>{
      frame.classList.toggle('is-current',i===next);
      frame.inert = i!==next;
    });
  }
  function queue() {
    if (!pending) pending=requestAnimationFrame(update);
  }
  function layout() {
    stage.hidden = story.dataset.year==='2017';
    if (stage.hidden) {
      window.removeEventListener('scroll',queue);
      return;
    }
    const top = header.offsetHeight+12;
    const height = Math.max(...frames.map(frame=>frame.offsetHeight));
    const guided = wide.matches && !document.documentElement.classList.contains('motion-off')
      && height+top+20<=innerHeight;
    stage.classList.toggle('is-guided',guided);
    if (guided) {
      pinTop = Math.round((innerHeight-height+top)/2);
      panel.style.top = pinTop+'px';
      if (current<0) {
        current=0;
        frames.forEach((frame,i)=>{
          frame.classList.toggle('is-current',i===0);
          frame.inert=i!==0;
        });
      }
      window.addEventListener('scroll',queue,{passive:true});
      queue();
    } else if (current!==-1) {
      window.removeEventListener('scroll',queue);
      current=-1;
      frames.forEach(frame=>{
        frame.classList.remove('is-current');
        frame.inert=false;
      });
    }
  }
  const vicinity = new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting) return;
    vicinity.disconnect();
    if (!navigator.connection?.saveData) {
      stage.querySelectorAll('img[loading=lazy]').forEach(img=>img.loading='eager');
    }
  },{rootMargin:'540px 0px'});
  vicinity.observe(stage);
  const sizes = new ResizeObserver(layout);
  frames.forEach(frame=>sizes.observe(frame));
  window.addEventListener('resize',layout);
  window.addEventListener('qidian:story-ready',layout);
  document.getElementById('motion-toggle').addEventListener('click',layout);
  wide.addEventListener('change',layout);
  layout();
})();
