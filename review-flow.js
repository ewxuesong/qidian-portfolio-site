// One illustrative request, two release paths. The source process is still available in full.
(() => {
  const board = document.querySelector('#operations .ops-compact');
  const reel = document.createElement('section');
  const more = document.createElement('details');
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
  more.className='case-more ops-all';
  more.innerHTML='<summary>查看完整流程与分工'+icon('arrowDownOutlined')+'</summary>';
  board.before(reel,more);
  more.append(board);
  const find = selector => reel.querySelector(selector);
  const selectors = [...reel.querySelectorAll('.edition-switch button')];
  const controls = [...reel.querySelectorAll('.ar-tabs button')];
  const play = find('.ar-play');
  let route=0,current=0,paused=false,visible=false;
  function sync(){
    const end = current===steps.length-1;
    const label = end?'重播':paused?'继续':'暂停';
    reel.toggleAttribute('data-stop',document.hidden||!visible||paused);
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
      ['需求示例 · 读者反馈','“筛选藏在哪里？”','读者想在'+location+'里筛选作品，却找不到入口。我按读者的操作走了一遍，发现筛选藏在「更多」菜单里。','调整前 · 入口藏在更多菜单'],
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
  new MutationObserver(()=>{if(play.hidden!==reduced())show(reduced()?4:0)}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  show(reduced()?4:0);
})();
