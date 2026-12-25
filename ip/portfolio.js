'use strict';
(() => {
  const $ = (s, base = document) => base.querySelector(s)
  const $$ = (s, base = document) => [...base.querySelectorAll(s)]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const nav = $('.nav'), menu = $('#menu'), tabs = $$('#chapters a')
  const chapters = tabs.map(a => $(a.hash))
  const home = $('#character-home'), cover = $('#featured')
  const portraits = $$('.portrait'), badge = $('.scene-badge')
  const viewer = $('#viewer'), cinema = $('#cinema'), image = $('#zoom-image')
  const demo = $('.life-video video'), playback = $('.video-toggle138')
  const shortNav = matchMedia('(max-width:960px)')
  const wrap = (n,count) => (n % count + count) % count
  const pad = n => String(n).padStart(2,'0')
  const step = dir => motion.matches ? 'instant' : dir
  // The white label layer moves against the red selection, as on the Reading site.
  const directory=$('#chapters'),lens=document.createElement('span'),ink=document.createElement('span')
  lens.className='nav-lens';ink.className='nav-ink'
  lens.setAttribute('aria-hidden','true')
  directory.style.setProperty('--count',tabs.length)
  lens.append(ink);directory.append(lens)
  let current=-1,preview=-1,destination=-1,settleTimer
  function moveLens(){
    const i=preview>=0?preview:destination>=0?destination:Math.max(current,0)
    lens.style.setProperty('--step',i)
  }
  function endPreview(){preview=-1;moveLens()}
  function settle(){destination=-1;moveLens()}
  function waitForScroll(){clearTimeout(settleTimer);settleTimer=setTimeout(settle,190)}
  tabs.forEach((link,i)=>{
    const label=document.createElement('span')
    label.dataset.label=link.textContent;ink.append(label)
    link.addEventListener('pointerenter',e=>{
      if(shortNav.matches||e.pointerType==='touch')return
      preview=i;moveLens()
    })
    link.addEventListener('focus',()=>{
      if(!shortNav.matches&&link.matches(':focus-visible')){preview=i;moveLens()}
    })
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
      destination=i;endPreview();waitForScroll()
    })
  })
  directory.addEventListener('pointerleave',endPreview)
  directory.addEventListener('focusout',e=>{if(!directory.contains(e.relatedTarget))endPreview()})
  function toggleMenu(open) {
    nav.classList.toggle('menu-open',open)
    menu.setAttribute('aria-expanded',String(open))
    menu.setAttribute('aria-label',open?'关闭章节目录':'打开章节目录')
  }
  menu.addEventListener('click',e=>{
    const open=!nav.classList.contains('menu-open')
    toggleMenu(open)
    if(open&&e.detail===0)tabs[Math.max(current,0)].focus({preventScroll:true})
  })
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)})
  document.addEventListener('focusin',e=>{if(!nav.contains(e.target))toggleMenu(false)})
  shortNav.addEventListener('change',()=>{toggleMenu(false);endPreview()})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('menu-open')){toggleMenu(false);menu.focus()}})
  let frame=0
  function syncNav(){
    frame=0
    const y=window.scrollY,end=document.documentElement.scrollHeight-innerHeight
    const edge=nav.getBoundingClientRect().bottom
    nav.classList.toggle('scrolled',y>14)
    const inStory=chapters[0].getBoundingClientRect().top>edge+7
    nav.classList.toggle('on-cover',inStory)
    nav.classList.toggle('dark',inStory||chapters[1].getBoundingClientRect().top<=edge+10)
    nav.style.setProperty('--read',String(Math.max(0,Math.min(y/Math.max(end,1),1))))
    let active=-1
    chapters.forEach((chapter,i)=>{if(chapter.getBoundingClientRect().top<=edge+36)active=i})
    if(y>=end-2)active=chapters.length-1
    if(active!==current){
      current=active
      tabs.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
      moveLens()
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(syncNav)}
  addEventListener('scroll',()=>{
    if(preview>=0)endPreview()
    if(destination>=0)waitForScroll()
    schedule()
  },{passive:true})
  addEventListener('pageshow',schedule)
  new ResizeObserver(schedule).observe(document.body)
  syncNav()
  // Printed title and web-only glints stay separate from the clean animation plate.
  const vertical=$('#vertical-art').media
  const wordmark=$('.screen-title .ink'),light=$('.booklight')
  function inkReady(){home.classList.toggle('ink-ready',wordmark.naturalWidth>0)}
  wordmark.addEventListener('load',inkReady)
  wordmark.addEventListener('error',inkReady)
  if(wordmark.complete)inkReady()
  // Keep the illustrated cover in place until the browser can show a decoded frame.
  const opening=$('#opening-film'), toggleOpening=$('#opening-toggle')
  let inView=false, optedIn=null, pending=false
  function updateControl(){
    const label=opening.paused?'播放开场动画':'暂停开场动画'
    toggleOpening.setAttribute('aria-label',label)
    toggleOpening.title=label
    toggleOpening.classList.toggle('playing',!opening.paused)
  }
  function shouldPlay(){
    return home.dataset.scene==='0' && inView && !document.hidden && !cinema.open && !viewer.open &&
      (optedIn ?? (!motion.matches && !navigator.connection?.saveData && !['slow-2g','2g'].includes(navigator.connection?.effectiveType)))
  }
  function syncOpening(){
    if(!shouldPlay()){
      opening.pause()
      updateControl()
      return
    }
    if(!opening.paused || pending)return
    opening.muted=true
    if(!opening.hasAttribute('src')){
      const network=navigator.connection
      const lighter=matchMedia('(max-width: 760px)').matches || network?.saveData ||
        ['slow-2g','2g','3g'].includes(network?.effectiveType)
      opening.src=lighter ? 'assets/edition/cloud-mobile.mp4' : opening.dataset.src
    }
    pending=true
    opening.play().catch(err=>{
      if(err.name!=='AbortError')optedIn=false
    }).finally(()=>{
      pending=false
      updateControl()
      if(opening.paused && shouldPlay())syncOpening()
    })
  }
  opening.addEventListener('playing',()=>{
    if(!shouldPlay()){opening.pause();return}
    home.classList.add('opening-ready')
    updateControl()
  })
  opening.addEventListener('pause',updateControl)
  opening.addEventListener('error',()=>{
    home.classList.remove('opening-ready')
    optedIn=false
    updateControl()
  })
  toggleOpening.addEventListener('click',()=>{
    optedIn=opening.paused
    if(opening.error)opening.load()
    syncOpening()
  })
  // Follow the push-in, then dissolve the last wide shot into the exact first frame.
  function frameOpening(){
    const t=opening.currentTime
    opening.classList.toggle('close-up',t>=3.5)
    opening.classList.toggle('wide-shot',t>=7.3)
    opening.classList.toggle('returning',t>opening.duration-.68)
  }
  for(const event of ['timeupdate','seeked'])opening.addEventListener(event,frameOpening)
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting && entry.intersectionRatio>=.20
    syncOpening()
  },{threshold:[0,.20]}).observe(home)
  document.addEventListener('visibilitychange',syncOpening)
  addEventListener('pageshow',syncOpening)
  motion.addEventListener('change',()=>{
    optedIn=null
    if(motion.matches)home.classList.remove('opening-ready')
    syncOpening()
  })
  const dialogs=new MutationObserver(syncOpening)
  for(const dialog of [cinema,viewer])dialogs.observe(dialog,{attributes:true,attributeFilter:['open']})
  function syncLight(){
    light.replaceChildren()
    if(motion.matches||document.hidden||home.dataset.scene!=='0'||window.scrollY>home.offsetHeight)return
    const sparks=document.createDocumentFragment()
    for(let i=0;i<32;i++){
      const s=document.createElement('i')
      const direction=i%5===0?1:-1
      const distance=2+Math.random()*15
      const x=distance*direction
      const y=-(6+Math.random()*19)
      s.style.cssText='--x:'+x+'vw;--y:'+y+'vh;--curve:'+(x*.18+2)+'vw;--delay:'+(Math.random()*1.35)+'s;--dur:'+(1.7+Math.random()*1.65)+'s;--r:'+(1+Math.random()*2.4)+'px'
      sparks.append(s)
    }
    light.append(sparks)
  }
  motion.addEventListener('change',syncLight)
  if(cover.complete)syncLight()
  else cover.addEventListener('load',syncLight,{once:true})

  // Place the identity link next to the actions on phones, off the artwork.
  const portraitMode=matchMedia(vertical)
  const controls=$('.cover-controls'),actions=$('.cover-actions')
  function placeIdentity(){
    if(portraitMode.matches)actions.append(badge)
    else controls.prepend(badge)
  }
  portraitMode.addEventListener('change',placeIdentity)
  placeIdentity()
  const cast=[
    ['点娘','与','白泽','DIANNIANG & BAIZE','从读者的昵称，到故事里的伙伴。','起点读书 IP 形象设计与监修作品集','moon','点娘掌心托起金色书页，白泽从赤月下的云海中探出头来'],
    ['点娘','等身','','DIANNIANG / ORIGINAL','银白长发、金色眼睛，右腰系着金铃。','宽大的红袖，随着她挥手的动作展开。','cast-1','点娘等身版'],
    ['点娘','Q 版','','DIANNIANG / CHIBI','把熟悉的银发和金瞳，收进圆润的轮廓。','翻开书，和点娘一起出发。','cast-2','点娘 Q 版'],
    ['白泽','等身','','BAIZE / ORIGINAL','金角、赤纹和卷起的长尾。','白泽以灵兽的姿态，陪点娘踏上旅途。','cast-3','白泽等身版'],
    ['白泽','Q 版','','BAIZE / CHIBI','红耳尖、螺旋颊纹，还有云朵一样的尾巴。','白泽踮起脚，想让金蝶停在掌心。','baize-cloud','白泽 Q 版']
  ]
  // Solo scenes use matching full and thumbnail versions of the same card.
  const identityCards=['DN-01','DN-02','BZ-01','BZ-02'].map((id,i)=>{
    const path='assets/edition/id161/'+id
    return {image:path+'.webp',thumb:path+'-sm.webp',caption:cast[i+1][7]+' · 身份牌'}
  })
  let scene=0
  function selectScene(n){
    n=wrap(n,cast.length)
    if(n===scene)return
    scene=n
    const [first,small,last,en,line1,line2,path,alt]=cast[n]
    home.dataset.scene=String(n)
    if(n){
      home.classList.remove('opening-ready')
      opening.pause()
      if(opening.readyState>0)opening.currentTime=0
      frameOpening()
    }
    syncOpening()
    $('.edition-seal').textContent=n?small.replace(' ',''):''
    const verticalArt=$('#vertical-art')
    if(!n)verticalArt.media=vertical
    $('.scene-count b').textContent=pad(n+1)
    syncNav()
    syncLight()
    const smallText=document.createElement('span')
    smallText.textContent=small
    $('#cover-title').replaceChildren(first,smallText,last)
    $('.latin').innerHTML=en.replace('&','<i>&amp;</i>')
    $('#cover-text').replaceChildren(line1,document.createElement('br'),line2)
    cover.src='assets/edition/'+path+'.webp'
    if(n)verticalArt.media='not all'
    cover.alt=path==='baize-cloud'?'白泽 Q 版在月夜的云海上抬起前爪，追逐一只金蝶':alt
    badge.hidden=n===0
    if(n){$('img',badge).src=identityCards[n-1].thumb;badge.setAttribute('aria-label','查看'+alt+'身份牌')}
    portraits.forEach((a,i)=>a.setAttribute('aria-pressed',String(i===n)))
    if(!motion.matches)cover.animate([{opacity:.68},{opacity:1}],{duration:190,easing:'ease-out'})
  }
  // Fetch a solo scene on intent without competing with the cover illustration.
  function warmScene(i) {
    const img=new Image()
    img.fetchPriority='low'
    img.src='assets/edition/'+cast[i][6]+'.webp'
  }
  portraits.forEach((a,i)=>{
    a.addEventListener('click',()=>selectScene(i))
    if(!i)return
    for(const type of ['pointerenter','focus'])a.addEventListener(type,()=>warmScene(i),{once:true})
  })
  $$('[data-shift]').forEach(a=>a.addEventListener('click',()=>selectScene(scene+Number(a.dataset.shift))))
  home.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();selectScene(scene+(e.key==='ArrowLeft'?-1:1))
    if(e.target.matches('.portrait'))portraits[scene].focus({preventScroll:true})
  })
  function swipe(el,cb) {
    let start=null
    el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
    el.addEventListener('touchcancel',()=>{start=null})
    el.addEventListener('touchend',e=>{
      if(!start)return
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
      start=null
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)cb(dx<0?1:-1)
    },{passive:true})
  }
  swipe(home,d=>selectScene(scene+d))
  // An optional direct link uses the same 1-based numbering as the scene counter.
  const params=new URLSearchParams(location.search)
  const requestedScene=Number(params.get('scene'))
  if(Number.isInteger(requestedScene)&&requestedScene>0&&requestedScene<=cast.length)selectScene(requestedScene-1)
  // Display twelve at a time. A collapsed *row* stays in the lightbox's
  // collection, while works excluded by a filter are detached from the grid.
  const track=$('.works-track'), works=$$('.work',track), filters=$$('[data-filter]')
  const workTotal=$('#work-count'), workFooter=$('.work-footer')
  const showMore=$('[data-wall-more]'), showLess=$('[data-wall-less]')
  const workBatch=12
  let selection=works, shown=Math.min(workBatch,works.length), columns=0
  function updateWall(){
    const total=selection.length, remaining=total-shown
    for(const row of track.children)row.hidden=Number(row.dataset.start)>=shown
    workTotal.textContent=remaining?shown+' / '+total+' 幅':total+' 幅'
    workFooter.hidden=selection!==works||total<=workBatch
    showMore.hidden=!remaining
    showLess.hidden=shown<=workBatch
    if(remaining)$('span',showMore).textContent='再看 '+Math.min(workBatch,remaining)+' 幅'
  }
  function layoutWall(reset=false){
    const next=track.clientWidth>=890?4:track.clientWidth>=560?3:2
    if(!reset&&columns===next)return
    columns=next
    const active=track.contains(document.activeElement)?document.activeElement:null
    const fragment=document.createDocumentFragment()
    const batch=selection===works?workBatch:selection.length
    // Complete rows keep the same visual rhythm across batches. When a
    // tablet shows a 16-print category, the last four share one line.
    for(let start=0;start<selection.length;){
      const left=Math.min(batch-start%batch,selection.length-start)
      const n=columns===3&&left===4?4:Math.min(columns,left)
      const row=document.createElement('div')
      row.className='work-row'
      row.dataset.start=String(start)
      row.append(...selection.slice(start,start+n))
      fragment.append(row)
      start+=n
    }
    track.replaceChildren(fragment)
    updateWall()
    if(active?.isConnected)active.focus({preventScroll:true})
  }
  filters.forEach(filter=>filter.addEventListener('click',()=>{
    if(filter.getAttribute('aria-pressed')==='true')return
    filters.forEach(el=>el.setAttribute('aria-pressed',String(el===filter)))
    selection=filter.dataset.filter==='全部'?works:works.filter(b=>b.dataset.category===filter.dataset.filter)
    shown=selection===works?Math.min(workBatch,works.length):selection.length
    layoutWall(true)
  }))
  showMore.addEventListener('click',()=>{
    const firstNew=selection[shown]
    shown=Math.min(shown+workBatch,selection.length)
    updateWall()
    firstNew.focus({preventScroll:true})
    firstNew.scrollIntoView({behavior:step('smooth'),block:'start'})
  })
  showLess.addEventListener('click',()=>{
    shown=workBatch
    updateWall()
    filters.find(el=>el.getAttribute('aria-pressed')==='true').focus({preventScroll:true})
    $('.work-toolbar').scrollIntoView({behavior:'instant',block:'start'})
  })
  track.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
    const index=selection.indexOf(e.target)
    if(index<0)return
    const target={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:shown-1}[e.key]
    if(target===undefined)return
    e.preventDefault()
    selection[Math.max(0,Math.min(shown-1,target))].focus()
  })
  layoutWall(true)
  new ResizeObserver(()=>layoutWall()).observe(track)


  // Gallery navigation stays inside the source collection.
  let gallery=[],position=0,origin=null
  const groupSelector='.timeline-track,.standard-row100,.identity-gallery,.works-track,#dianniang-wardrobe,.life-showcase,.life-artworks,.figure-story,.production139-photos,.poses,.pose-grid'
  const stage=$('.view-body'),zoom=$('#zoom')
  function toggleDetail(open,event){
    const b=image.getBoundingClientRect(), frame=stage.getBoundingClientRect()
    const x=event ? (event.clientX-b.x)/b.width : .5
    const y=event ? (event.clientY-b.y)/b.height : .5
    const scale=Math.max(2,Math.min(4,image.naturalWidth/Math.max(1,b.width)))
    stage.style.setProperty('--full-size',Math.round(b.width*scale)+'px')
    stage.classList.toggle('expanded',open)
    zoom.setAttribute('aria-pressed',String(open))
    zoom.setAttribute('aria-label',open?'还原尺寸':'放大细节')
    zoom.textContent=open?'还原':'放大'
    if(open){
      stage.scrollLeft=image.offsetWidth*x-frame.width/2
      stage.scrollTop=image.offsetHeight*y-frame.height/2
    }
  }
  image.addEventListener('click',e=>toggleDetail(!stage.classList.contains('expanded'),e))
  zoom.addEventListener('click',()=>toggleDetail(!stage.classList.contains('expanded')))
  image.addEventListener('load',()=>{zoom.disabled=false})
  function showImage(n) {
    toggleDetail(false)
    zoom.disabled=true
    position=wrap(n,gallery.length)
    const {image:src,caption:title}=gallery[position]
    image.src=src;image.alt=title
    $('#view-caption').textContent=title
    $('#view-position').textContent=pad(position+1)+' / '+pad(gallery.length)
    $('.view-bar').hidden=gallery.length===1
  }
  function openCollection(items,index,trigger){
    origin=trigger
    gallery=items
    viewer.classList.toggle('identity-view',items===identityCards)
    showImage(index);viewer.showModal();syncDemo()
  }
  function openGallery(button,trigger=button){
    const group=button.closest(groupSelector)
    const items=group?$$('[data-image]',group).filter(a=>!a.hidden&&a.dataset.collection===button.dataset.collection):[button]
    openCollection(items.map(item=>({
      image:item.dataset.image,
      caption:item.dataset.caption||$('img',item)?.alt||item.getAttribute('aria-label')||'作品'
    })),items.indexOf(button),trigger)
  }
  $$('[data-image]').forEach(b=>b.addEventListener('click',()=>openGallery(b)))
  $('.project-preview').addEventListener('click',event=>{
    openGallery($('.related147-image'),event.currentTarget)
  })
  badge.addEventListener('click',()=>{
    if(scene)openCollection(identityCards,scene-1,badge)
  })
  $$('[data-gallery]').forEach(b=>b.addEventListener('click',()=>showImage(position+Number(b.dataset.gallery))))
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showImage(position+(e.key==='ArrowLeft'?-1:1))}
  })
  swipe(stage,d=>{if(!stage.classList.contains('expanded')&&gallery.length>1)showImage(position+d)})
  viewer.addEventListener('click',e=>{if(e.target===viewer||e.target.matches('.view-body'))viewer.close()})
  $('#close').addEventListener('click',()=>viewer.close())
  viewer.addEventListener('close',()=>{image.removeAttribute('src');origin?.focus({preventScroll:true});syncDemo()})
  image.addEventListener('error',()=>{if(image.hasAttribute('src'))$('#view-caption').textContent='原图暂时无法加载'})
  // Keep native film audio on. The muted inline demo has separate viewport controls.
  let demoVisible=false, manual=null, failed=false
  function indicator(){
    $('span',playback).textContent=failed?'重试播放':demo.paused?'播放演示':'暂停演示'
    playback.setAttribute('aria-pressed',String(!demo.paused))
    demo.parentElement.classList.toggle('failed',failed)
  }
  function syncDemo(){
    if(!demoVisible||manual===false||document.hidden||cinema.open||viewer.open||(motion.matches&&manual!==true)){demo.pause();return}
    demo.muted=true
    demo.play().catch(err=>{if(!['AbortError','NotAllowedError'].includes(err.name))failed=true;indicator()})
  }
  for(const ev of ['playing','pause','ended','loadeddata'])demo.addEventListener(ev,indicator)
  const failDemo=()=>{failed=true;indicator()}
  demo.addEventListener('error',failDemo);$('source',demo)?.addEventListener('error',failDemo)
  playback.addEventListener('click',()=>{
    manual=demo.paused||failed
    if(failed){failed=false;demo.load();indicator()}
    syncDemo()
  })
  new IntersectionObserver(([entry])=>{demoVisible=entry.isIntersecting&&entry.intersectionRatio>.12;syncDemo()},{threshold:[0,.13]}).observe(demo)
  document.addEventListener('visibilitychange',syncDemo)
  motion.addEventListener('change',syncDemo)
  if(scene && params.get('view')==='badge')badge.click()
  let startupTimer
  $('#showreel').addEventListener('click',()=>{
    const film=document.createElement('video')
    film.controls=true;film.playsInline=true;film.poster='assets/edition/reel.webp'
    film.setAttribute('aria-label','点娘与白泽 · 起点 IP 作品短片')
    const notice=$('#film-notice'),failure=$('#film-error')
    notice.hidden=failure.hidden=true
    let preview=false
    const fallback=()=>{
      if(!cinema.open||!film.isConnected)return
      clearTimeout(startupTimer)
      if(preview){notice.hidden=true;failure.hidden=false;return}
      preview=true
      notice.hidden=false
      film.src='assets/edition/preview-silent.mp4'
      film.play().catch(()=>{if(film.error&&film.isConnected){notice.hidden=true;failure.hidden=false}})
    }
    film.addEventListener('error',fallback)
    film.addEventListener('playing',()=>clearTimeout(startupTimer))
    // A few embedded browsers get valid media metadata but never start their audio device.
    function watchStartup(){
      if(!cinema.open||!film.isConnected||film.paused||film.currentTime>0||preview)return
      if(!document.hidden && film.readyState===1 && film.buffered.length && film.buffered.end(0)>.4){
        fallback()
      }else if(film.readyState<2){startupTimer=setTimeout(watchStartup,2500)}
    }
    film.src='assets/edition/showreel.mp4'
    $('#screen').replaceChildren(film);cinema.showModal();syncDemo()
    film.play().catch(()=>{ /* Native controls handle autoplay restrictions. */ })
    startupTimer=setTimeout(watchStartup,4800)
  })
  function releaseFilm(){
    clearTimeout(startupTimer)
    const video=$('video',cinema)
    if(video){video.pause();video.remove();video.removeAttribute('src');video.load()}
  }
  function closeFilm(){releaseFilm();cinema.close()}
  $('#exit-film').addEventListener('click',closeFilm)
  cinema.addEventListener('click',e=>{if(e.target===cinema)closeFilm()})
  cinema.addEventListener('cancel',releaseFilm)
  cinema.addEventListener('close',()=>{
    if(cinema.open)return
    releaseFilm()
    $('#showreel').focus({preventScroll:true});syncDemo()
  })
})()
