// Interactive examples use local data only. No account or network service is involved.
(() => {
  const one = (s,r=document)=>r.querySelector(s);
  const all = (s,r=document)=>[...r.querySelectorAll(s)];
  const select = (buttons,index)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  const guide=one('.guide-case');
  const states=all('.guide-states button',guide);
  const books=all('.guide-books button',guide);
  const submit=one('.guide-submit',guide);
  const tip=one('.guide-tip',guide);
  let busy=false, timer;
  function renderBooks(message){
    const count=books.filter(b=>b.getAttribute('aria-pressed')==='true').length;
    const next=busy?2:count?1:0;
    select(states,next);
    one('.guide-progress span',guide).textContent='已选 '+count+' 本';
    books.forEach(book=>book.disabled=busy);
    submit.disabled=!count||busy;
    submit.setAttribute('aria-busy',String(busy));
    one('img',submit).hidden=!busy;
    one('span',submit).textContent=busy?'加载中…':'加入书架';
    tip.textContent=message||['请先点选一本书','交互示例 · 点击书封可更改选择','正在加入示例书架，请勿重复提交'][next];
    return count;
  }
  function loadBooks(){
    if(busy)return;
    busy=true;
    const count=renderBooks();
    timer=setTimeout(()=>{
      busy=false;
      renderBooks('已将 '+count+' 本书加入示例书架，可重新体验');
    },1800);
  }
  books.forEach(book=>book.addEventListener('click',()=>{
    book.setAttribute('aria-pressed',String(book.getAttribute('aria-pressed')!=='true'));
    renderBooks();
  }));
  states.forEach((btn,i)=>btn.addEventListener('click',()=>{
    if(i===2&&busy)return;
    clearTimeout(timer);busy=false;
    if(i!==2||!books.some(b=>b.getAttribute('aria-pressed')==='true')){
      books.forEach((b,n)=>b.setAttribute('aria-pressed',String(i!==0&&n!==1)));
    }
    if(i===2)loadBooks();else renderBooks();
  }));
  submit.addEventListener('click',loadBooks);
  renderBooks();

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
    '<div class="api-output"><div class="trial-top"><h4>导出按钮属性</h4><a download="Button.example.json">下载 JSON<img alt="" src="assets/ui/qidian-icons/downloadOutlined.svg" width="16" height="16"></a></div>'+
    '<div class="api-preview"><div><span>按钮预览</span><span class="api-sample">加入书架</span></div><pre><code></code></pre></div>'+
    '<div class="api-options"><label>类型<select aria-label="按钮类型"><option value="primary">主要</option><option value="secondary">次要</option></select></label><label>尺寸<select aria-label="按钮尺寸"><option value="large">大 · 40</option><option value="medium">中 · 32</option><option value="small">小 · 24</option></select></label></div>'+
    '<p>本地示例 · 根据所选变体导出当前按钮的属性。</p></div>';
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
  const [kind,size]=all('select',api);
  function exportExample(){
    const info={component:'Button',title:'加入书架',type:kind.value,size:size.value,shape:'circle',state:'enabled'};
    const raw=JSON.stringify(info,null,2);
    one('code',api).textContent=raw;
    one('a',api).href='data:application/json;charset=utf-8,'+encodeURIComponent(raw);
    const sample=one('.api-sample',api);
    sample.dataset.size=size.value;
    sample.dataset.type=kind.value;
  }
  [kind,size].forEach(el=>el.addEventListener('change',exportExample));
  exportExample();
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
    if(fold||wardrobe.contains(target)||site.contains(target))target.scrollIntoView({behavior:'instant'});
  }
  window.addEventListener('hashchange',reveal);
  reveal();
})();
