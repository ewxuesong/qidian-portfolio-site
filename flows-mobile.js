// Both full maps are in the document without JavaScript. Presentation mode
// uses the same stages and keeps the speaker in charge of the pace.
(() => {
  const maps = [...document.querySelectorAll('.case-map')];
  const viewer = document.createElement('dialog');
  if (!maps.length || !viewer.showModal) return;
  viewer.className = 'map-dialog';
  viewer.setAttribute('aria-labelledby','map-dialog-title');
  viewer.innerHTML = `
    <div class="map-dialog-shell">
      <header class="map-dialog-head">
        <div><span></span><h3 id="map-dialog-title"></h3></div>
        <button class="map-exit" type="button" autofocus>退出讲解</button>
      </header>
      <div class="map-presentation"></div>
      <footer class="map-dialog-foot">
        <div aria-live="polite" aria-atomic="true"><div class="map-dialog-status"></div><p></p></div>
        <div class="map-control">
          <button type="button" aria-keyshortcuts="ArrowLeft">上一步</button>
          <button type="button" aria-keyshortcuts="ArrowRight">下一步</button>
        </div>
      </footer>
    </div>`;
  document.body.append(viewer);
  const target = viewer.querySelector('.map-presentation');
  const [back, next] = viewer.querySelectorAll('.map-control button');
  const exit = viewer.querySelector('.map-exit');
  let stages = [], current = 0;
  function step(index) {
    current = Math.max(0,Math.min(stages.length - 1,index));
    stages.forEach((stage,i) => stage.classList.toggle('stage-now',i===current));
    const {stage, note} = stages[current].dataset;
    viewer.querySelector('.map-dialog-status').textContent = (current+1)+' / '+stages.length+'　'+stage;
    viewer.querySelector('.map-dialog-foot p').textContent = note;
    back.disabled = current === 0;
    next.textContent = current === stages.length-1 ? '完成讲解' : '下一步';
    viewer.scrollTop = 0;
  }
  const sync = () => document.dispatchEvent(new Event('mapfocus'));
  maps.forEach(map => {
    const open = map.querySelector('.map-launch');
    open.hidden = false;
    open.addEventListener('click', () => {
      viewer.querySelector('h3').textContent = map.querySelector('h3').textContent;
      viewer.querySelector('.map-dialog-head span').textContent = map.closest('.chapter').querySelector('.chapter-index span:last-child').textContent;
      const content = map.querySelector('.map-body').cloneNode(true);
      // The original SVG definitions remain available to the copied artwork.
      content.querySelectorAll('.map-result, .route-pick, svg defs').forEach(item=>item.remove());
      content.querySelectorAll('.route-on').forEach(item=>item.classList.remove('route-on'));
      target.replaceChildren(content);
      stages = [...content.querySelectorAll('[data-stage]')];
      step(0);
      viewer.showModal();
      sync();
    });
  });
  back.addEventListener('click', () => step(current-1));
  next.addEventListener('click', () => current===stages.length-1 ? viewer.close() : step(current+1));
  exit.addEventListener('click',()=>viewer.close());
  viewer.addEventListener('close', () => { target.replaceChildren(); stages=[]; sync(); });
  viewer.addEventListener('keydown',e => {
    if(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
      e.preventDefault();
      step(current + (e.key==='ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('click',e => {
    if(e.target !== viewer) return;
    const r=viewer.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) viewer.close();
  });
})();
