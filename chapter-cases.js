// Interactive examples use local data only. No account or network service is involved.
(() => {
  const one = (s,r=document)=>r.querySelector(s);
  const all = (s,r=document)=>[...r.querySelectorAll(s)];
  const select = (buttons,index)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  // Keep all the original catalog pages and artwork addressable, with shorter chapter defaults.
  const skills=one('#skills');
  const families=all('.skill-family',skills);
  const wardrobe=one('.skill-wardrobe');
  const site=one('.skill-site');
  function choiceBar(title,labels,className){
    const bar=document.createElement('div');
    bar.className=className;
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label',title);
    labels.forEach(label=>{
      const button=document.createElement('button');
      button.type='button';
      button.innerHTML=label;
      bar.append(button);
    });
    return bar;
  }
  const familyBar=choiceBar('查看不同类别的 Skill',['设计与组件 <span>3</span>','点娘 <span>3</span>','白泽 <span>2</span>'],'catalog-switch family-tabs');
  families[0].before(familyBar);
  function family(index){
    select([...familyBar.children],index);
    families.forEach((el,i)=>el.hidden=index!==i);
    wardrobe.hidden=index!==1;
  }
  [...familyBar.children].forEach((btn,i)=>btn.addEventListener('click',()=>family(i)));
  const studio=families[0];
  studio.classList.add('tool-studio');
  const cards=all('.skill-card',studio);
  const toolControls=cards.map(card=>{
    const button=document.createElement('button');
    button.setAttribute('aria-label','查看'+one('h4',card).textContent+'示例');
    button.setAttribute('aria-controls','tool-output');
    button.type='button';
    button.className='tool-pick';
    card.append(button);
    return button;
  });
  const out=document.createElement('div');
  out.className='tool-output';out.id='tool-output';
  out.innerHTML='<div class="token-trial"><div class="trial-top"><h4>同一套设计语言，两种模式</h4></div>'+
    '<div class="token-panel"><div class="token-reading"><img width="64" height="85" loading="lazy" alt="" src="assets/web-previews/color-cover-2.webp">'+
      '<div><strong>宿命之环</strong><span>爱潜水的乌贼</span></div><span class="token-action">继续阅读</span></div>'+
      '<div class="token-keys"><span><i></i>标题 <b>18 / 26</b></span><span><i></i>辅助信息 <b>14 / 22</b></span><span><i></i>主按钮 <b>40 px</b></span></div></div>'+
      '<p>切换明暗模式，比较同一张书卡的文字和背景。</p></div>'+
    '<div class="api-output" id="skill-button-api"><div class="trial-top"><h4>导出按钮属性</h4><a download="Button.example.json">下载 JSON<img alt="" src="assets/ui/qidian-icons/downloadOutlined.svg" width="16" height="16"></a></div>'+
    '<div class="api-preview">'+
      '<div><span>按钮预览</span><div class="api-button-box">'+
        '<button type="button" class="api-sample" aria-describedby="api-help">'+
          '<img src="assets/ui/button/loading.svg" alt="" width="20" height="20" hidden><span>加入书架</span>'+
        '</button>'+
      '</div></div>'+
      '<pre><code aria-label="当前按钮的 JSON 属性"></code></pre>'+
    '</div>'+
    '<div class="api-options">'+
      '<label>类型<select aria-label="按钮类型"><option value="primary">主要</option><option value="secondary">次要</option></select></label>'+
      '<label>尺寸<select aria-label="按钮尺寸"><option value="largest">特大 · 48 px</option><option value="large" selected>大 · 40 px</option><option value="medium">中 · 32 px</option><option value="small">小 · 24 px</option></select></label>'+
    '</div>'+
    '<p id="api-help" role="status"></p></div>';
  studio.append(out);
  const api=one('.api-output',out);
  const tokens=one('.token-trial',out);
  api.before(site);
  const modes=choiceBar('书卡显示模式',['浅色','深色'],'trial-themes');
  one('.trial-top',tokens).append(modes);
  [...modes.children].forEach((btn,i)=>btn.addEventListener('click',()=>{
    select([...modes.children],i);
    tokens.classList.toggle('trial-dark',i===1);
  }));
  select([...modes.children],0);
  // Render the live button and the downloadable example from the same values.
  const [kind,size]=all('select',api);
  const sample=one('.api-sample',api);
  const caption=one('span',sample);
  const spinner=one('img',sample);
  const download=one('a[download]',api);
  const help=one('#api-help',api);
  let added=false, pending=null;
  function renderExample(){
    const busy=pending!==null;
    const info={
      component:'Button',title:added?'已加入书架':'加入书架',
      type:kind.value,size:size.value,shape:'circle',state:busy?'loading':'enabled'
    };
    sample.dataset.type=info.type;
    sample.dataset.size=info.size;
    sample.setAttribute('aria-busy',String(busy));
    sample.setAttribute('aria-disabled',String(busy));
    sample.setAttribute('aria-pressed',String(added));
    spinner.hidden=!busy;
    caption.textContent=info.title;
    help.textContent=busy?'正在加入示例书架，请稍候。':added?'已加入示例书架，再点一次可移出。':'点击按钮试用，或下载当前配置的 JSON 文件。';
    const raw=JSON.stringify(info,null,2);
    one('code',api).textContent=raw;
    download.href='data:application/json;charset=utf-8,'+encodeURIComponent(raw);
  }
  function resetPreview(){
    clearTimeout(pending);
    pending=null;
    added=false;
    renderExample();
  }
  sample.addEventListener('click',()=>{
    if(pending!==null)return;
    if(added){resetPreview();return}
    pending=setTimeout(()=>{
      pending=null;
      added=true;
      renderExample();
    },800);
    renderExample();
  });
  for(const control of [kind,size]){
    control.addEventListener('input',resetPreview);
    control.addEventListener('change',resetPreview);
  }
  window.addEventListener('pageshow',renderExample);
  renderExample();
  const outputs=[tokens,site,api];
  function tool(index){
    select(toolControls,index);
    outputs.forEach((pane,i)=>pane.hidden=i!==index);
    cards.forEach((card,i)=>card.classList.toggle('tool-active',i===index));
  }
  toolControls.forEach((btn,i)=>btn.addEventListener('click',()=>tool(i)));
  tool(0);

  const looks=all('.skill-wardrobe-collection',wardrobe);
  const rack=choiceBar('切换点娘主题服饰',looks.map(section=>one('h3',section).textContent),'look-tabs');
  looks[0].before(rack);
  function look(index){
    select([...rack.children],index);
    looks.forEach((row,i)=>row.hidden=index!==i);
  }
  [...rack.children].forEach((btn,i)=>btn.addEventListener('click',()=>look(i)));
  look(0);
  family(0);
  function reveal(){
    const target=document.getElementById(location.hash.slice(1));
    if(!target)return;
    const fold=target.closest('.case-more');
    if(fold)fold.open=true;
    if(wardrobe.contains(target))family(1);
    if(site.contains(target)){family(0);tool(1)}
    if(api.contains(target)){family(0);tool(2)}
    if(fold||wardrobe.contains(target)||site.contains(target)||api.contains(target))target.scrollIntoView({behavior:'instant'});
  }
  window.addEventListener('hashchange',reveal);
  reveal();
})();
