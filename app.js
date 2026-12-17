'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const data=window.QIDIAN_ASSETS;let version='new',activeImages=[],activeImage=0,baseColor='#458b96',theme='light',paletteKind='fantasy';
const galleryData={new:[['new-7','书架','内容与阅读进度'],['new-9','书详情','故事氛围与内容层级'],['new-14','发现','社区内容与交流'],['new-19','我的','个人信息与服务']],old:[['old-2','书架','阅读记录与藏书'],['old-0','书架操作','单本图书的操作面板'],['old-1','书架菜单','书架管理入口'],['old-3','发现','广场与社区入口']]};
const byId=id=>data.screens.find(s=>s.id===id);
function renderGallery(){renderRedesignStory(version);const g=$('#screen-gallery');g.innerHTML=galleryData[version].map(([id,title,sub])=>{const s=byId(id);return `<figure><button class="screen-button" data-image="${s.src}" data-caption="${title} · ${version==='new'?'2026 改版方案':'2021 年版本'}"><img src="${s.src}" width="${s.width}" height="${s.height}" alt="${title} ${sub}" loading="lazy"></button><figcaption>${title}<span>${sub}</span></figcaption></figure>`}).join('');renderPoster();$$('[data-version]').forEach(b=>{b.classList.toggle('selected',b.dataset.version===version);b.setAttribute('aria-pressed',String(b.dataset.version===version))});}
function imageOpen(trigger) {
 const group=trigger.closest('.ui-plane, .edition-originals, #poster-grid, #screen-gallery, .standards-detail-montage, #font-scene-grid, .skill-wardrobe');
 const triggers=group?$$('[data-image]',group):[trigger];
 activeImages=triggers.map(item=>{
  const src=item.dataset.image;
  const screen=data.screens.find(s=>s.src===src);
  return {src,id:screen?.id,title:item.dataset.caption||item.getAttribute('aria-label')||''};
 });
 activeImage=triggers.indexOf(trigger);
 const dialog=$('#image-dialog');
 dialog.classList.toggle('document-preview',trigger.matches('.standards-detail-tile, .android-font-preview'));
 dialog.classList.toggle('portrait-preview',!!trigger.closest('.skill-wardrobe'));
 $('.modal-pager',dialog).hidden=activeImages.length<2;
 imageUpdate();
 dialog.showModal();
}
function imageUpdate() {
 const s=activeImages[activeImage];
 $('#large-image').src=s.src;
 $('#large-image').alt=s.title;
 $('#image-caption').textContent=s.title.replace('-New-组件版','');
 $('#image-index').textContent=(activeImage+1)+' / '+activeImages.length;
 $('#image-dialog').scrollTop=0;
 decorateLargeImage(s);
}
$('#prev-image').onclick=()=>{activeImage=(activeImage-1+activeImages.length)%activeImages.length;imageUpdate()};$('#next-image').onclick=()=>{activeImage=(activeImage+1)%activeImages.length;imageUpdate()};
document.addEventListener('keydown',e=>{if($('#image-dialog').open&&activeImages.length>1){if(e.key==='ArrowLeft')$('#prev-image').click();if(e.key==='ArrowRight')$('#next-image').click()}});
document.addEventListener('click',e=>{const im=e.target.closest('[data-image]');if(im){imageOpen(im);return}const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-close'))b.closest('dialog').close();if(b.dataset.history){renderRedesignStory('archive')}if(b.dataset.version){version=b.dataset.version;renderGallery()}if(b.dataset.font)setFont(b.dataset.font);if(b.dataset.color){baseColor=b.dataset.color;$('#base-color').value=baseColor;renderColor()}if(b.dataset.theme){theme=b.dataset.theme;renderColor()}if(b.dataset.copy)copyColor(b.dataset.copy)});
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
$('#legacy-icons').innerHTML=data.legacy.map(i=>`<img src="${i.src}" alt="${i.title}" title="${i.title}" loading="lazy">`).join('');$('#unified-icons').innerHTML=data.icons.map(i=>`<img src="${i.src}" alt="${i.title}" title="${i.title}" loading="lazy">`).join('');
function setFont(font){$('#font-display img').src='assets/specimen/'+font+'.png';renderFontScenes(font);const names={regular:'yuewen-font Regular',medium:'yuewen-font Medium',pixel:'yuewen-pixel'};$$('[data-font]').forEach(b=>{b.classList.toggle('selected',b.dataset.font===font);b.setAttribute('aria-pressed',String(b.dataset.font===font))});$('#font-name').textContent=names[font];[$('#font-display'),...$$('.live-numeral')].forEach(el=>{el.classList.remove('medium','pixel');if(font!=='regular')el.classList.add(font)});if(window.gsap&&!reduced())gsap.fromTo('#font-display',{autoAlpha:.4,y:8},{autoAlpha:1,y:0,duration:.35})}

function renderColor(){const result=ColorRules.makePalette(baseColor,paletteKind,theme),f=ColorRules.makePalette(baseColor,'fantasy','light').colors,c=ColorRules.makePalette(baseColor,'font',theme).colors;const get=(arr,n)=>arr.find(x=>x.level===n).hex;$('#color-hex').textContent=baseColor.toUpperCase();$('#hsl-readout').textContent=`H ${Math.round(result.input.h)}° · S ${Math.round(result.input.s)}% · L ${Math.round(result.input.l)}%`;$('#hue-category').textContent=result.high?'高明度色相 · 91°–210°':'中明度色相 · 1°–90° / 211°–360°';$$('[data-theme]').forEach(b=>{b.classList.toggle('selected',b.dataset.theme===theme);b.setAttribute('aria-pressed',String(b.dataset.theme===theme))});$$('[data-color]').forEach(b=>b.classList.toggle('active',b.dataset.color.toLowerCase()===baseColor.toLowerCase()));const demo=$('#color-demo'),dark=theme==='dark';const vars={'--c-bg':get(f,dark?900:50),'--c-text':get(c,900),'--c-border':get(f,dark?700:200),'--c-tag':get(f,dark?800:100),'--c-button':get(f,dark?200:700),'--c-button-text':get(f,dark?900:50)};Object.entries(vars).forEach(([k,v])=>demo.style.setProperty(k,v));$('#palette-title').textContent=paletteKind==='fantasy'?'FantasyColor':`ColorFont · ${dark?'Dark':'Light'}`;$('#palette-mode').textContent=paletteKind==='fantasy'?'查看 ColorFont':'查看 FantasyColor';$('#palette').innerHTML=result.colors.map(c=>`<button class="swatch-button" data-copy="${c.hex}" aria-label="复制 ${c.level} 档颜色 ${c.hex}" title="${c.hex.toUpperCase()} · 点击复制"><span class="swatch-color" style="background:${c.hex}"></span><small>${c.level}</small></button>`).join('');updateColorDiagram(result);$('#rule-readout').textContent=result.colors.map(c=>`${c.level}: H ${c.h.toFixed(1)} / S ${c.s.toFixed(1)} / L ${c.l} → ${c.hex.toUpperCase()}`).join('  |  ')}
$('#base-color').addEventListener('input',e=>{baseColor=e.target.value;renderColor()});$('#palette-mode').onclick=()=>{paletteKind=paletteKind==='fantasy'?'font':'fantasy';renderColor()};renderColor();
let toastTimer;function toast(s){$('#toast').textContent=s;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2400)}async function copyColor(c){try{await navigator.clipboard.writeText(c.toUpperCase());toast(`已复制 ${c.toUpperCase()}`)}catch{toast(`颜色值 ${c.toUpperCase()}`)}}
let motionEnabled=true;try{motionEnabled=localStorage.getItem('qidian-portfolio-motion')!=='off'}catch{}const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');function reduced(){return !motionEnabled||motionQuery.matches}
function setupMotion(){
 document.documentElement.classList.toggle('motion-off',reduced());
 const toggle=$('#motion-toggle');
 toggle.setAttribute('aria-checked',String(!reduced()));
 toggle.title=reduced()?'开启页面动效':'关闭页面动效';
}
$('#motion-toggle').onclick=()=>{
 if(motionQuery.matches){toast('当前遵循系统的减少动态效果设置');return}
 motionEnabled=!motionEnabled;
 try{localStorage.setItem('qidian-portfolio-motion',motionEnabled?'on':'off')}catch{}
 setupMotion();
};
motionQuery.addEventListener('change',setupMotion);
setupMotion();
const video=$('#book-video');
const videoFiles=['assets/book-motion.mp4','assets/book-motion-1.mp4','assets/book-motion-2.mp4','assets/book-motion-3.mp4','assets/book-motion-4.mp4'];
const videoButtons=$$('[data-video]');
const playbackButton=$('#video-playback-toggle');
let currentVideo=0, videoVisible=false, userPaused=false, explicitVideoPlay=false;
video.muted=true;
function updatePlayback(){
  playbackButton.textContent=video.paused?'播放':'暂停';
  playbackButton.setAttribute('aria-label',video.paused?'播放书详情演示':'暂停书详情演示');
}
function syncVideoPlayback(){
  if(videoVisible&&!document.hidden&&!document.querySelector('dialog[open]')&&!userPaused&&(!reduced()||explicitVideoPlay)){
    video.play().catch(error=>{if(error.name!=='AbortError')updatePlayback()});
  }else video.pause();
}
function selectVideo(index){
  currentVideo=index;
  video.pause();
  video.src=videoFiles[index];
  video.removeAttribute('poster');
  $('#book-motion').dataset.book=String(index);
  video.setAttribute('aria-label',videoButtons[index].textContent+'书详情设计演示');
  videoButtons.forEach((b,i)=>{b.classList.toggle('selected',i===index);b.setAttribute('aria-pressed',String(i===index))});
  $('#video-position').textContent=String(index+1).padStart(2,'0')+' / 05';
  $('#video-progress-fill').style.transform='scaleX(0)';
  video.load();
  syncVideoPlayback();
}
videoButtons.forEach((b,i)=>b.addEventListener('click',()=>{
  userPaused=false;explicitVideoPlay=true;selectVideo(i);
}));
playbackButton.addEventListener('click',()=>{
  userPaused=!video.paused;
  if(video.error){userPaused=false;video.load()}
  if(!userPaused)explicitVideoPlay=true;
  syncVideoPlayback();
});
video.addEventListener('ended',()=>{selectVideo((currentVideo+1)%videoFiles.length)});
video.addEventListener('play',updatePlayback);
video.addEventListener('pause',updatePlayback);
video.addEventListener('timeupdate',()=>{
  const progress=Number.isFinite(video.duration)&&video.duration>0?video.currentTime/video.duration:0;
  $('#video-progress-fill').style.transform=`scaleX(${progress})`;
});
video.addEventListener('error',()=>{playbackButton.textContent='重试播放'});
new IntersectionObserver(entries=>{
  videoVisible=entries[0].intersectionRatio>=.25;
  syncVideoPlayback();
},{threshold:.25}).observe(video);
document.addEventListener('visibilitychange',syncVideoPlayback);
$('#motion-toggle').addEventListener('click',()=>{explicitVideoPlay=false;syncVideoPlayback()});
motionQuery.addEventListener('change',()=>{explicitVideoPlay=false;syncVideoPlayback()});


function updateColorDiagram(result){
  const input=result.input, sample=result.colors.find(c=>c.level===500);
  $('#diagram-color-input').textContent=`${baseColor.toUpperCase()} · H ${Math.round(input.h)}° / S ${Math.round(input.s)}% / L ${Math.round(input.l)}%`;
  $('#diagram-hue-other').textContent=result.high?'中明度组：1°–90° / 211°–360°':'高明度组：91°–210°';
  $('#diagram-hue-path').textContent=result.high?'当前：高明度组 · 91°–210°':'当前：中明度组 · 1°–90° / 211°–360°';
  $('#diagram-s-example').textContent=`500 档示例：${Math.round(input.s)}% → ${Math.round(sample.s)}%`;
  $('#diagram-color-output').textContent=`当前查看 ${paletteKind==='fantasy'?'FantasyColor':`ColorFont · ${theme==='dark'?'Dark':'Light'}`} · 500 档 ${sample.hex.toUpperCase()}`;
  const output=$('#code-output-palette'); if(output)output.innerHTML=result.colors.map(c=>`<div><span style="background:${c.hex}"></span><small>${c.level}</small></div>`).join('');
}

function renderPoster(){
 const screens=data.screens.filter(s=>s.version===version);
 $('#poster-grid').innerHTML=screens.map(s=>`<button class="poster-screen" data-image="${s.src}" data-caption="${s.title}" aria-label="放大查看${s.title}"><img src="${s.src}" width="${s.width}" height="${s.height}" alt="${s.title}" loading="lazy"></button>`).join('');
 $('#poster-count').textContent=screens.length;
 $('#poster-edition').textContent=version==='new'?'QIDIAN · 2026 DESIGN COLLECTION':'QIDIAN · 2021 DESIGN COLLECTION';
 $('#poster-status').textContent=version==='new'?'2026 改版方案 · 已获业务认可，暂未上线':'2021 年版本 · 界面回顾';
 $('#poster-grid').classList.toggle('poster-grid-previous',version==='old');
 decorateDesignScreens();

}

// Annotations are paraphrased from the user's Figma comparison boards.

const designAnnotations={
 'new-7':[
  {x:70,y:38,title:'灰阶也有色相',category:'颜色体系',source:'color',body:'将接近无色相的中性灰，调整为带蓝色倾向的冷灰蓝。变化不只是明暗：文字、分隔和背景保持层次，同时让整页的阅读气质更统一。'},
  {x:73,y:94,title:'工具栏更轻',category:'工具栏',source:'tools',body:'以轻盈、悬浮的工具栏承载导航，让高频入口清晰可见，同时减少对书架内容的视觉干扰。汇报同时强调保留各平台自身的表达特性。'}],
 'new-9':[{x:62,y:95,title:'阅读操作聚焦',category:'工具栏',source:'tools',body:'把阅读作为底部主操作，将辅助入口收拢到同一工具栏中。通过减少功能堆叠，让书籍内容与阅读行动更突出。'}],
 'new-8':[{x:75,y:7,title:'上滑后仍清晰',category:'工具栏',source:'tools',body:'上滑后的顶部工具栏收拢导航与信息，底部保留阅读主操作，让内容浏览与下一步行动保持清楚的层级。'}],
 'new-19':[
  {x:80,y:6,title:'图标统一语气',category:'图标体系',source:'icons',body:'统一线宽、圆角、重心和结构比例，让顶部功能入口更轻，也更容易识别。图标与页面的冷灰蓝配色、按钮和文字共同形成一致的视觉语言。'},
  {x:27,y:34,title:'数字更易辨认',category:'数字与标点',source:'numbers',body:'统一数字的字形与气质，让账户等高频信息更容易扫读；同时调整中文标点、书名号、引号与括号的排布，让阅读节奏更自然。'}],
 'new-0':[{x:83,y:92,title:'发布入口更自然',category:'工具栏',source:'tools',body:'书友圈减轻顶部导航的视觉重量，发布入口与浏览场景结合。保留社交操作的同时，尽量减少对内容流的遮挡。'}],
 'new-14':[{x:61,y:94,title:'选中状态清晰',category:'图标体系',source:'icons',body:'底部导航统一图标线性与轮廓，同时拉开默认态和选中态的差异。让较小尺寸的入口仍能准确传达当前位置，避免只追求图标本身的装饰感。'}],
 'new-2':[{x:55,y:23,title:'操作入口保持一致',category:'图标体系',source:'icons',body:'图标体系的升级落实到真实页面的功能入口：统一线宽、轮廓与比例，让不同操作在同一套规则下被识别。'}]
};
let annotationsVisible=true,calloutAnchor=null,calloutCloseTimer=null;
const callout=$('#design-callout');
function closeDesignCallout(){clearTimeout(calloutCloseTimer);if(callout.matches(':popover-open'))callout.hidePopover();if(calloutAnchor)calloutAnchor.setAttribute('aria-expanded','false');calloutAnchor=null}
function positionDesignCallout(){
 if(!calloutAnchor||!callout.matches(':popover-open'))return;
 const a=calloutAnchor.getBoundingClientRect(),w=Math.min(290,innerWidth-32),h=callout.offsetHeight;
 if(a.bottom<78||a.top>innerHeight){closeDesignCallout();return}
 const left=Math.max(16,Math.min(innerWidth-w-16,a.left+a.width/2-w/2));
 const below=a.bottom+12+h<innerHeight-20;
 const top=below?a.bottom+12:Math.max(86,a.top-h-12);
 callout.style.left=left+'px';callout.style.top=top+'px';callout.style.width=w+'px';
 callout.style.setProperty('--pointer-x',Math.max(14,Math.min(w-14,a.left+a.width/2-left))+'px');
 callout.classList.toggle('above',!below);
}
function showDesignCallout(button,note,toggle=false){
 clearTimeout(calloutCloseTimer);
 if(calloutAnchor===button&&callout.matches(':popover-open')){if(toggle)closeDesignCallout();return}
 closeDesignCallout();
 const host=button.closest('dialog')||document.body;
 if(callout.parentNode!==host)host.append(callout);
 calloutAnchor=button;button.setAttribute('aria-expanded','true');
 $('#callout-category').textContent=note.category;$('#callout-title').textContent=note.title;$('#callout-body').textContent=note.body;

 callout.showPopover();positionDesignCallout();
}
function scheduleCalloutClose(){
 clearTimeout(calloutCloseTimer);
 calloutCloseTimer=setTimeout(()=>{
  if(callout.matches(':hover')||callout.contains(document.activeElement)||calloutAnchor?.matches(':hover, :focus-visible'))return;
  closeDesignCallout();
 },180);
}
callout.addEventListener('pointerenter',()=>clearTimeout(calloutCloseTimer));
callout.addEventListener('pointerleave',scheduleCalloutClose);
callout.addEventListener('focusin',()=>clearTimeout(calloutCloseTimer));
callout.addEventListener('focusout',scheduleCalloutClose);
function addDesignPins(wrapper,id,compact){
 (designAnnotations[id]||[]).forEach((note,index)=>{
  const b=document.createElement('button');b.type='button';b.className='design-pin'+(compact?' compact':'');b.style.left=note.x+'%';b.style.top=note.y+'%';b.textContent=String(index+1);b.setAttribute('aria-label','设计解读：'+note.title);b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','design-callout');
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')showDesignCallout(b,note)});
  b.addEventListener('pointerleave',scheduleCalloutClose);
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))showDesignCallout(b,note)});
  b.addEventListener('blur',scheduleCalloutClose);
  b.addEventListener('click',e=>{e.stopPropagation();showDesignCallout(b,note,e.pointerType==='touch')});wrapper.append(b);
 });
}
function decorateDesignScreens(){
 closeDesignCallout();
 $$('#screen-gallery .screen-button,#poster-grid .poster-screen').forEach(button=>{
  if(button.parentElement.classList.contains('annotated-screen'))return;
  const item=data.screens.find(s=>s.src===button.dataset.image);
  if(!item||!designAnnotations[item.id])return;
  const wrap=document.createElement('div');wrap.className='annotated-screen';button.before(wrap);wrap.append(button);addDesignPins(wrap,item.id,button.classList.contains('poster-screen'));
 });
}
function decorateLargeImage(s){closeDesignCallout();$$('#annotated-large .design-pin').forEach(b=>b.remove());if(s.id)addDesignPins($('#annotated-large'),s.id,false)}
$('#annotation-toggle').onclick=()=>{annotationsVisible=!annotationsVisible;document.documentElement.classList.toggle('annotations-hidden',!annotationsVisible);$('#annotation-toggle').textContent=annotationsVisible?'隐藏标注':'显示标注';$('#annotation-toggle').setAttribute('aria-pressed',String(annotationsVisible));closeDesignCallout()};
$('.callout-close',callout).onclick=closeDesignCallout;
callout.addEventListener('toggle',e=>{if(e.newState==='closed'&&calloutAnchor){calloutAnchor.setAttribute('aria-expanded','false');calloutAnchor=null}});
window.addEventListener('resize',positionDesignCallout);document.addEventListener('scroll',positionDesignCallout,true);
$('#image-dialog').addEventListener('close',()=>{
 closeDesignCallout();
 if(callout.parentElement!==document.body)document.body.append(callout);
});
decorateDesignScreens();

const fontSceneData={
 regular:{title:'常规信息，融入阅读节奏。',description:'时间、数量与辅助标记保持清晰，和中文自然地排在一起。',items:[
  [2,'时间与互动数量','时间、评论数和点赞数同处内容流中，以轻量的数字表达辅助信息，保持内容本身的阅读优先级。'],
  [4,'个人身份中的数量','徽章与称号后的数量，和括号、中文标签一起构成完整信息。细节一致，让数字自然融入个人信息区。'],
  [5,'权益与卡券数量','月票、优惠卡券和章节卡使用一致的数字与括号表达，便于横向扫读不同权益的数量。']]},
 medium:{title:'重点数字，一眼捕捉。',description:'在金额与阅读数据中建立强调，让关键数值从辅助文字里清楚地显现。',items:[
  [1,'书架 · 阅读时长','在“今日阅读”与“分钟”之间强调时长数字，让高频回看的阅读数据成为清晰的视觉落点。'],
  [3,'账户 · 余额信息','余额位于账户模块的核心位置。更有分量的数字与较轻的单位说明形成层次，便于识别长串数值。'],
  [0,'订阅 · 支付金额','原价、实付与余额需要同时呈现。通过数字字重、字号与颜色的配合，区分信息层级，突出支付决策中的关键金额。']]},
 pixel:{title:'荣誉编号，有自己的辨识度。',description:'像素字形进入身份与荣誉展示，为编号增添区别于日常数据的视觉个性。',items:[
  [6,'书友圈 · 黄金盟编号','在黄金盟身份旁，以像素风格呈现 No. 与专属编号。数字既传递信息，也成为荣誉标识的一部分。']]}
};
function renderFontScenes(font){
 const group=fontSceneData[font];if(!group)return;
 $('#font-scene-title').textContent=group.title;$('#font-scene-description').textContent=group.description;
 $('#font-scene-count').textContent=group.items.length+' 个场景';
 $('#font-scene-grid').classList.toggle('single-scene',font==='pixel');
 $('#font-scene-grid').innerHTML=group.items.map(([i,title,body])=>`<article class="font-scene"><button class="font-scene-image" data-image="assets/font-scene-${i}.png" data-caption="${title} · 字体实际应用" aria-label="放大查看${title}"><img src="assets/font-scene-${i}.png" alt="${title}的原始设计放大图" loading="lazy"></button><div class="font-scene-copy"><h4>${title}</h4><p>${body}</p></div></article>`).join('');

}
renderFontScenes('regular');

const coverBooks=window.QIDIAN_COVERS;

function selectColorCover(index){

 const book=coverBooks[index];baseColor=book.colors[0];$('#base-color').value=baseColor;
 $('#color-demo-cover').src=book.src;$('#color-demo-cover').alt=book.title+'书封';$('#color-demo-title').textContent=book.title;
 $('#cover-extraction-label').textContent='《'+book.title+'》 · 书封代表色';
 $('#cover-color-candidates').innerHTML=book.colors.map((c,i)=>`<button data-color="${c}" style="--swatch:${c}" aria-label="选择书封候选色 ${i+1} ${c}" title="${c.toUpperCase()}"></button>`).join('');
 $$('[data-cover]').forEach(b=>{b.classList.toggle('selected',Number(b.dataset.cover)===index);b.setAttribute('aria-pressed',String(Number(b.dataset.cover)===index))});
 renderColor();
}
$('#cover-selector').innerHTML=coverBooks.map((b,i)=>`<button type="button" data-cover="${i}" aria-label="选择书封：${b.title}" aria-pressed="${i===0}"><img src="${b.src}" alt="" loading="lazy"><span>${b.title}</span></button>`).join('');
$$('[data-cover]').forEach(b=>b.addEventListener('click',()=>{selectColorCover(Number(b.dataset.cover))}));
$('#base-color').addEventListener('input',()=>{$('#cover-extraction-label').textContent='手动调整基础色 · 保留当前书封作对照'});
selectColorCover(0);

function renderRedesignStory(key){
 const story={
  archive:{title:'从零散的页面问题开始，推动第一次改版'},
  old:{title:'先改精选页，再改书架'},
  new:{title:'统一四个核心页面的设计语言'}
 }[key];
 const panel=$('.redesign-effort');panel.setAttribute('aria-live','polite');
 const paths={
 archive:[['发现问题','梳理积累已久的体验问题，设计主动发起改版。'],['设计主导','明确改版方向，产出并持续推进设计方案。'],['争取资源','由设计承担协调工作，争取落地所需资源。'],['推进落地','推动改版实现，再循序渐进地优化体验。']],
 old:[['目标共识','产品团队希望提高用户转化，设计团队希望改善界面，双方把精选页定为改版起点。'],['精选页切入','先回应用户转化需求，推动首个页面更新。'],['书架页推进','根据读者对书架功能的反馈，继续调整书架操作与菜单。'],['逐页迭代','以单个页面为单位，循序渐进地改善整体体验。']],
 new:[['设计筹备','将页面、组件与细节统一到设计语言中。'],['业务认可','方案已获得业务负责人认可。'],['争取排期','方案已获业务负责人认可。受项目优先级影响，我还需要协调研发与测试资源，争取版本排期。'],['进入版本','待排期与资源落实后，推动方案进入版本。']]
 };
 const steps=paths[key],initial=key==='new'?2:3;
 window.dispatchEvent(new Event('qidian:story-reset'));
 panel.dataset.year={archive:'2017',old:'2021',new:'2026'}[key];
 panel.innerHTML='<span>改版背后的推进</span><div class="effort-visual"><h3></h3><p class="effort-summary"></p><div class="effort-path" role="group" aria-label="改版推进节点"></div><div class="effort-detail"><span class="effort-status"></span><p></p></div></div>';
 panel.querySelector('h3').textContent=story.title;
 panel.querySelector('.effort-summary').textContent={archive:'我从积累多年的界面问题入手，争取开发资源，逐步推进组件复用、双端对齐和深色模式适配。',old:'精选页先解决产品关注的用户转化问题，再把改版扩展到读者每天使用的书架。',new:'我统一了四个核心页面的灰阶、图标和工具栏，并把阅读、发帖等高频操作放在更容易触达的位置。'}[key];
 const track=panel.querySelector('.effort-path');
 steps.forEach((step,i)=>{
  const button=document.createElement('button');button.type='button';button.className='effort-step'+(key==='new'&&i===3?' is-pending':'');button.style.setProperty('--step',i);
  button.innerHTML='<span class="effort-node">'+String(i+1).padStart(2,'0')+'</span><b></b><small></small>';
  button.querySelector('b').textContent=step[0];button.querySelector('small').textContent=key==='new'?(i<2?'已完成':i===2?'推进中':'待推进'):'已完成';
  button.onclick=()=>select(i);track.append(button);
 });
 function select(index){
  track.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('is-selected',i===index);b.setAttribute('aria-pressed',String(i===index));});
  panel.querySelector('.effort-status').textContent=key==='new'?'当前进展 · 尚未上线':key==='old'?'推进关键 · 单页逐步落地':'推进关键 · 设计主导与资源争取';
  panel.querySelector('.effort-detail p').textContent=steps[index][1];
 }
 select(initial);
 panel.querySelector('.effort-visual').insertAdjacentHTML('beforeend',"<figure class=\"action-scene action-delivery\" role=\"img\" aria-label=\"为设计争取资源与排期\"><div class=\"action-ground\" aria-hidden=\"true\"></div><img class=\"action-subject\" src=\"assets/web-previews/design-actions/delivery-subject.webp\" alt=\"\" width=\"1254\" height=\"1254\" loading=\"lazy\" decoding=\"async\"><div class=\"action-props\" aria-hidden=\"true\"><span class=\"action-float af-one action-tag\">资源协调</span><span class=\"action-float af-two action-tag\">设计排期</span></div></figure>");
 window.dispatchEvent(new Event('qidian:story-ready'));
 if(panel._observer)panel._observer.disconnect();
 panel.classList.remove('effort-visible');
 panel._observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){panel.classList.add('effort-visible');panel._observer.disconnect();}},{threshold:.2});panel._observer.observe(panel);

 const archive=key==='archive';
 const results=$('.redesign-results');if(results)results.hidden=!archive;
 let sibling=$('.redesign-history').nextElementSibling;
 while(sibling){
  const newOnly=sibling.matches('.annotation-guide, .gallery-footer, .interface-poster, .design-details');
  if(sibling!==results)sibling.classList.toggle('history-concealed',archive||(newOnly&&key!=='new'));
  sibling=sibling.nextElementSibling;
 }
 $('#screen-gallery').setAttribute('aria-label',key==='old'?'2021 年界面':'2026 年方案');
 $$('[data-history],[data-version]').forEach(b=>{const active=archive?b.dataset.history==='2017':b.dataset.version===key;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});

}

// Initialize the layered illustration for the default timeline selection.
renderRedesignStory(version);

// Mount the Spline export only while this study is visible and motion is enabled.
(()=>{
 const scene=document.querySelector('.spline-demo');if(!scene)return;
 const mount=scene.querySelector('.spline-mount'),control=scene.querySelector('.spline-control');
 let visible=false,paused=true;
 function sync(){
  const active=visible&&!paused&&!reduced()&&!document.hidden;
  if(active&&!mount.firstChild){const frame=document.createElement('iframe');frame.title='全局组件化：手机组件拆分与装配动画';frame.src='https://my.spline.design/qidianreadingphoneportfolio-db2avAh6aGhUOOsRvVqLptn2/';frame.allow='fullscreen';mount.append(frame)}
  if(!active)mount.replaceChildren();
  control.textContent=active?'暂停 3D 装配':'播放 3D 装配';control.setAttribute('aria-pressed',String(active));
 }
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.15}).observe(scene);
 control.addEventListener('click',()=>{if(reduced()){toast('请先开启页面动效');return}paused=!!mount.firstChild;sync()});
 document.querySelector('#motion-toggle').addEventListener('click',sync);
 motionQuery.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
})();

// Lazy-load the Remotion player; retain the static illustration on failure.
(()=>{const panel=document.querySelector('.redesign-effort');if(!panel)return;const desktop=matchMedia('(min-width:761px)');
 const observer=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  observer.disconnect();
  desktop.removeEventListener('change',observe);
  import('./vendor/remotion-motion.js?v=1216').catch(()=>{});
 },{rootMargin:'250px'});
 function observe(){if(desktop.matches)observer.observe(panel);else observer.disconnect()}
 desktop.addEventListener('change',observe);observe();})();
