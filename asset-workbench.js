// 04. The original exported files move into groups, then yield to the actual design-system assets.
(() => {
  const source = document.querySelector('#assets .asset-story');
  const oldFiles = [...source.querySelectorAll('#legacy-icons img')];
  const symbols = [...source.querySelectorAll('#unified-icons img')];
  if (!oldFiles.length || !symbols.length) return;
  const views = [
    ['历史素材','30','+','不同页面，重复存图','我把历史版本的箭头放在一起比对，发现颜色、线宽和转角都有细微差别。'],
    ['归类去重','4–5','种','逐个核对，分清哪些能合并','我对照每个箭头的使用场景，保留方向和状态的差异，合并用途相同的重复素材。'],
    ['校准轮廓','24 × 24','','在同一网格里校准','以右箭头为例，对照网格检查线宽、转折和视觉重心，再用同一套规则绘制其他方向。'],
    ['统一复用','1','套','让各页面共用一套图标','我争取到研发排期，和工程师一起把旧图换成公共图标，再逐页检查方向、位置和显示效果。']
  ];
  const field = document.createElement('section');
  field.className = 'asset-reel';
  field.setAttribute('aria-label','从历史素材到统一图标库的整理演示');
  field.innerHTML = '<div class="ar-story"><div class="ar-intro">' +
      views.map(([label,value,unit,title,text]) => '<div hidden><div class="ar-value">'+value+'<small>'+unit+'</small></div><h3>'+title+'</h3><p>'+text+'</p></div>').join('') +
    '</div><div class="ar-stage" role="img"><div class="ar-tiles"></div>' +
      '<div class="ar-guides" aria-hidden="true"><div><img src="assets/icon-0.svg" alt=""><i></i><b></b><span>24</span></div></div>' +
      '<div class="ar-library"></div></div></div>' +
    '<div class="ar-bottom"><div class="ar-tabs" role="group" aria-label="切换素材整理阶段">' +
      views.map(([name],i)=>'<button type="button"><span>0'+(i+1)+'</span>'+name+'<i></i></button>').join('') +
    '</div><button class="ar-play" type="button"><img alt="" width="16" height="16"><span></span></button></div>';
  const stage=field.querySelector('.ar-stage');
  const tiles=field.querySelector('.ar-tiles');
  const library=field.querySelector('.ar-library');
  const controls=[...field.querySelectorAll('.ar-tabs button')];
  const summaries=[...field.querySelector('.ar-intro').children];
  const play=field.querySelector('.ar-play');
  const assets='assets/ui/qidian-icons/';
  const order=[0,4,6,7,8,22,23,24,25,26,1,13,15,16,17,18,19,20,21,27,2,3,5,9,10,11,12,14,28,29];
  const white=new Set([2,8,12,13,19,22,28]);
  // The 6 x 5 scatter is deterministic. Keep the underlying exported images intact.
  order.forEach((file,n)=>{
    const tile=document.createElement('span');
    const pos=n*13%30;
    const x=pos%6-2.5, y=Math.floor(pos/6)-2;
    const col=Math.floor(n/10)-1, row=Math.floor(n%10/2)-2;
    const side=n%2?1:-1;
    const props={
      sx:(x*15+(n*7%9-4)*.85)+'cqw',sy:(y*17+(n*11%9-4)*.87)+'cqh',
      tilt:(n*23%48-24)+'deg',shift:(.86+(n*5%11)*.029),
      gx:(col*30+side*5.25)+'cqw',gy:row*16.4+'cqh',
      delay:(n*17%11)*18+'ms'
    };
    Object.entries(props).forEach(([name,v])=>tile.style.setProperty('--'+name,v));
    if(white.has(file))tile.classList.add('ar-inverse');
    const image=oldFiles[file];
    if (!image) return;
    image.alt='';
    tile.append(image);
    tiles.append(tile);
  });
  ['arrowDownOutlined','arrowLeftOutlined'].forEach((name,i)=>{
    const image=new Image(); image.src=assets+name+'.svg'; image.alt='';
    symbols.splice(2+i,0,image);
  });
  symbols.forEach((image,i)=>{
    const holder=document.createElement('span');
    holder.style.setProperty('--delay',(Math.abs(2.5-i%6)+Math.abs(1.5-Math.floor(i/6)))*63+'ms');
    image.alt='';
    holder.append(image);
    library.append(holder);
  });
  source.replaceWith(field);
  let index=0, paused=false, visible=false;
  const labels=['历史版本中的三十份原始箭头文件','相似箭头按轮廓分成三组展示','右箭头在 24 × 24 的坐标网格内校准','整齐排列的起点公共图标示例'];
  function update(){
    const stopped=paused||!visible||document.hidden;
    field.toggleAttribute('data-stop',stopped);
    const end=index===3;
    play.hidden=reduced();
    const title=end?'重播':paused?'继续':'暂停';
    play.lastElementChild.textContent=title;
    play.setAttribute('aria-label',title+'素材整理演示');
    play.toggleAttribute('data-playing',!end&&!paused);
    play.firstElementChild.hidden=!end&&!paused;
    if(end||paused) play.firstElementChild.src=assets+(end?'replayOutlined':'playFilled')+'.svg';
  }
  function show(n, hold=false){
    index=n;
    paused=hold;
    field.dataset.frame=n;
    stage.setAttribute('aria-label',labels[n]);
    controls.forEach((el,i)=>{
      el.setAttribute('aria-pressed',String(n===i));
      el.classList.toggle('is-past',i<n);
      summaries[i].hidden=i!==n;
    });
    update();
  }
  controls.forEach((btn,i)=>{
    btn.addEventListener('click',()=>show(i,true));
    btn.querySelector('i').addEventListener('animationend',()=>{
      if(i===index&&i<3&&!paused&&!reduced())show(i+1);
    });
  });
  play.addEventListener('click',()=>index===3?show(0):show(index,!paused));
  const observer=new IntersectionObserver(([e])=>{
    visible=e.isIntersecting&&e.intersectionRatio>=.45;update();
  },{threshold:[0,.45]});
  observer.observe(stage);
  document.addEventListener('visibilitychange',update);
  new MutationObserver(()=>{if(reduced()!==play.hidden)show(reduced()?3:0)})
    .observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  show(reduced()?3:0);
})();
