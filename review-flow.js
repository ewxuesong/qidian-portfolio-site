// Follow the full, permanently visible process with one interactive example.
(() => {
  const board = document.querySelector('#operations .review-map');
  const reel = document.createElement('section');
  const icons = 'assets/ui/qidian-icons/';
  const icon = name => '<img src="'+icons+name+'.svg" alt="" width="16" height="16">';
  const steps = ['收集反馈','统筹评审','提需排期','走查验证','正式上线'];
  const books = [0,1,4].map(id=>window.QIDIAN_COVERS[id]);
  const paths = [
    ['客户端','书架','我把确认过的方案提交到客户端需求池，协调产品、研发和测试，把这项优化排进版本。','随客户端版本发布，继续收集读者对书架筛选的反馈。'],
    ['Web','网页书单','我把确认过的方案提交给 Web 团队，单独协调开发和测试时间，不用等待客户端发版。','网页书单独立上线，继续观察读者能否顺利找到筛选。']
  ];
  reel.className='ops-reel';
  reel.setAttribute('aria-label','设计需求流转示例');
  reel.innerHTML=`
    <div class="ops-case">
      <div class="ops-script">
        <div class="edition-switch" role="group" aria-label="选择排期路径"><button type="button">客户端</button><button type="button">Web</button></div>
        <div class="ops-words"><span></span><h3></h3><p></p></div>
      </div>
      <div class="ops-desk">
        <div class="ops-paper" aria-hidden="true">
          <div class="ops-browser"><span></span><i></i></div><div class="ops-example"><strong></strong><div class="ops-filter">${icon('filterOutlined')}筛选</div><div class="ops-more">${icon('more2HorizontalOutlined')}</div></div>
          <div class="ops-books">${books.map(({title,src})=>'<div><img decoding="async" loading="lazy" src="'+src+'" alt="">'+title+'</div>').join('')}</div>
        </div>
        <div class="ops-slip"><i></i><span></span></div>
      </div>
    </div>
    <div class="ar-bottom"><div class="ar-tabs" role="group" aria-label="选择需求推进阶段">
      ${steps.map((text,i)=>'<button type="button"><span>0'+(i+1)+'</span>'+text+'<i></i></button>').join('')}
    </div><button type="button" class="ar-play"><img width="16" height="16" alt=""><span></span></button></div>`;
  board.after(reel);
  const find = selector => reel.querySelector(selector);
  const selectors = [...reel.querySelectorAll('.edition-switch button')];
  const controls = [...reel.querySelectorAll('.ar-tabs button')];
  const play = find('.ar-play');
  let route=0,current=0,paused=false,visible=false;
  function sync(){
    const end = current===steps.length-1;
    const label = end?'重播':paused?(current===0?'播放':'继续'):'暂停';
    reel.toggleAttribute('data-stop',document.hidden||!visible||paused||!!document.querySelector('.map-dialog[open]'));
    play.hidden=reduced();
    play.toggleAttribute('data-playing',!end&&!paused);
    play.lastElementChild.textContent=label;
    play.setAttribute('aria-label',label+'需求流转示例');
    play.firstElementChild.hidden=!end&&!paused;
    if(end||paused)play.firstElementChild.src=icons+(end?'replayOutlined':'playFilled')+'.svg';
  }
  function show(index,hold=false){
    current=index;
    paused=hold;
    const [platform,location,plan,publish]=paths[route];
    const notes=[
      ['需求示例 · 读者反馈','读者找不到筛选入口','读者想在'+location+'里筛选作品，却找不到入口。沿着操作路径检查，发现筛选藏在「更多」菜单里。','调整前 · 入口藏在更多菜单'],
      ['我负责统筹与设计排期','让筛选出现在书单旁边','我分配设计任务，确定排期。方案将筛选移到列表上方，先由设计团队评审，再交给产品负责人确认。','设计方案 · 筛选直接可见'],
      ['我负责正式提需',route?'单独排期，独立发布':'排进客户端版本',plan,platform+' · '+(route?'独立排期':'统一需求池')],
      ['研发与测试 · 设计走查','再走一遍读者的操作路径','开发和测试完成后，我对照设计稿核对位置和点击反馈，再请测评团试用，验证能否直接找到筛选。','走查要点 · 位置与操作反馈'],
      ['流程示例 · 验证通过','从反馈回到读者手中',publish,'示例完成 · '+(route?'网页独立发布':'随版本发布')]
    ];
    const [label,title,body,caption]=notes[index];
    reel.dataset.step=index;
    reel.classList.toggle('ops-web',!!route);
    selectors.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===route)));
    controls.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===index));
      b.classList.toggle('is-past',i<index);
    });
    find('.ops-example strong').textContent=location;
    find('.ops-words span').textContent=label;
    find('.ops-words h3').textContent=title;
    find('.ops-words p').textContent=body;
    find('.ops-slip span').textContent=caption;
    sync();
  }
  // Switching the platform jumps directly to the decision where the paths diverge.
  selectors.forEach((button,i)=>button.onclick=()=>{route=i;show(2,true)});
  controls.forEach((button,i)=>{
    button.onclick=()=>show(i,true);
    button.querySelector('i').addEventListener('animationend',()=>{
      if(i===current&&!paused&&!reduced()&&i<steps.length-1)show(i+1);
    });
  });
  play.onclick=()=>current===steps.length-1?show(0):show(current,!paused);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=.45;
    sync();
  },{threshold:[0,.45]}).observe(reel);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('mapfocus',sync);
  new MutationObserver(()=>{if(play.hidden!==reduced())show(0,true)}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  show(0,reduced());
})();

// A single pass follows a piece of feedback. The visible diagram never
// depends on playback; choosing a stop holds it for discussion.
(() => {
  const figure = document.querySelector('#operations .review-map');
  if (!figure) return;
  const stops = [...figure.querySelectorAll('.route-stop')];
  const play = figure.querySelector('.route-play');
  const group = figure.querySelector('.route-dial');
  const [prev,next] = group.querySelectorAll('button');
  const count = group.querySelector('span');
  const detail = figure.querySelector('.route-caption p');
  const overview = detail.textContent;
  const chapter = figure.querySelector('.route-map');
  const staticPage = new URLSearchParams(location.search).get('motion') === 'static';
  let visible = false, mode = 'idle', index = -1;
  const frozen = () => document.hidden || !visible || !!document.querySelector('dialog[open]');
  const noMotion = () => reduced() || staticPage;
  chapter.classList.toggle('route-static',staticPage);
  const entries = stops.map((stop,i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'route-pick';
    btn.setAttribute('aria-label','讲解'+stop.dataset.stage);
    btn.addEventListener('click',()=>{
      if(mode==='manual' && index===i)select(-1,'end');
      else select(i,'manual');
    });
    stop.append(btn);
    return btn;
  });
  function update(){
    const playing = mode==='running';
    const last = index===stops.length-1;
    const label = playing?'暂停':mode==='end'||(mode==='manual'&&last)?'重播':mode==='paused'||mode==='manual'?'继续':'播放';
    figure.dataset.frame = playing||mode==='paused'?'running':mode;
    figure.toggleAttribute('data-hold', frozen()||mode==='paused');
    play.hidden = noMotion();
    play.dataset.mode = playing?'pause':label==='重播'?'replay':'play';
    play.setAttribute('aria-label',label+'流程动画');
    play.querySelector('span').textContent = label;
    group.hidden = false;
    count.textContent = (index<0?'全程':(index+1)+' / '+stops.length);
    prev.disabled = index<=0;
    next.disabled = last;
  }
  function select(i,state){
    index = Math.max(-1,Math.min(i,stops.length-1));
    mode = state;
    stops.forEach((stop,n)=>{
      const current = index===n;
      stop.classList.toggle('route-on',current);
      entries[n].setAttribute('aria-pressed',String(current));
    });
    detail.setAttribute('aria-live',mode==='manual'?'polite':'off');
    detail.textContent = index<0 ? overview : stops[index].dataset.action;
    update();
  }
  function toggle(){
    if(noMotion())return;
    if(mode==='running'||mode==='paused'){
      mode = mode==='running'?'paused':'running';
      update();
    }else{
      select(index<0||index===stops.length-1?0:index+1,'running');
    }
  }
  function sync(){
    if(noMotion()){
      if(mode!=='manual'&&mode!=='static')select(-1,'static');
      else update();
    }else if(!frozen() && (mode==='idle'||mode==='static')){
      select(0,'running');
    }else update();
  }
  chapter.addEventListener('animationend',event=>{
    if(event.animationName!=='rv-hold'||event.target.closest('.route-stop')!==stops[index]||mode!=='running')return;
    if(index===stops.length-1)select(-1,'end');
    else select(index+1,'running');
  });
  play.addEventListener('click',toggle);
  prev.addEventListener('click',()=>select(index-1,'manual'));
  next.addEventListener('click',()=>select(index+1,'manual'));
  figure.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('.map-launch'))return;
    const where = {ArrowLeft:Math.max(0,index-1),ArrowRight:index+1,Home:0,End:stops.length-1};
    if(e.key==='r'&&!noMotion()){e.preventDefault();select(0,'running');return}
    if(!Object.hasOwn(where,e.key))return;
    e.preventDefault();
    select(where[e.key],'manual');
    if(e.target.matches('.route-pick'))entries[index].focus({preventScroll:true});
  });
  new IntersectionObserver(([item])=>{
    visible=item.isIntersecting&&item.intersectionRatio>=.35;
    sync();
  },{threshold:[0,.35]}).observe(figure);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('mapfocus',sync);
  document.addEventListener('toggle',e=>{if(e.target.tagName==='DIALOG')sync()},true);
  select(-1,'idle');
})();
