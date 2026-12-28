// Four small scenes for the original redesign. Artwork is built only for 2017.
(() => {
  const board = document.querySelector('#edition-story');
  const results = document.querySelector('.redesign-results');
  if (!board || !results) return;

  // All gradient and filter references are local to their illustration.
  function illustrate(scene) {
    const kind = scene.dataset.art;
    const ref = name => `url(#edition-${kind}-${name})`;
    const paint = color => color.startsWith('#') ? color : ref(color);
    const colors = {
      shell: ['#ffffff','#f8f7ff','#ebe9f6','#d2d0e5'],
      rim: ['#a8a7be','#f9f8ff','#c8c4df','#9c9ab7'],
      red: ['#ff9993','#ff545b','#f1263f','#bf0b2c'],
      cherry: ['#ff7976','#f33248','#bb142d'],
      ruby: ['#e0253c','#990522','#de1c37'],
      lilac: ['#d3c8ff','#a89bff','#7262be','#584594'],
      violet: ['#9b8fda','#6857ab','#403476','#282250'],
      shade: ['#7167ac','#2a205b','#4d427e'],
      night: ['#534d80','#302b54','#191832'],
      mist: ['#efeff9','#d8d9eb','#b6b8d1'],
      slate: ['#888cac','#595b7b','#343351'],
      silver: ['#8f8baa','#fafaff','#b9b6d2','#686781'],
      peach: ['#ffdbb4','#ffad54','#ff703a'],
      pink: ['#fff4f4','#ffd5d7','#ffb3b6']
    };
    const gradients = Object.entries(colors).map(([key, stops]) =>
      `<linearGradient id="edition-${kind}-${key}" x1="0" y1="0" x2="${key==='silver'?'100%':'43%'}" y2="${key==='silver'?'12%':'100%'}">
        ${stops.map((color,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${color}"/>`).join('')}
       </linearGradient>`).join('');
    const defs = gradients + [['shadow',8,7,.19],['soft',3,3,.22]].map(([name,dy,spread,opacity])=>
      `<filter id="edition-${kind}-${name}" x="-80%" y="-80%" width="260%" height="280%" color-interpolation-filters="sRGB">
         <feDropShadow dx="0" dy="${dy}" stdDeviation="${spread}" flood-color="#3d275e" flood-opacity="${opacity}"/>
       </filter>`).join('');
    const group = (transform, content, fx='') => `<g transform="${transform}"${fx?' filter="'+ref(fx)+'"':''}>${content}</g>`;
    const move = (name,content) => `<g class="ea-${name}">${content}</g>`;
    const rect = (x,y,w,h,r,fill,opts='') =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${paint(fill)}" ${opts}/>`;
    const face = (x,y,w,h,r,fill='shell',base='rim',depth=5) =>
      rect(x,y+depth,w,h,r,base)+rect(x,y,w,h,r,fill,'stroke="#fff" stroke-opacity=".5" stroke-width="1.4"')+
      `<path d="M${x+1} ${y+r}q0 -${r-1} ${r-1} -${r-1}h${w-2*r}" stroke="#fff" stroke-width="2" opacity=".55" fill="none"/>`;
    const path = (d,fill,opts='')=>`<path d="${d}" fill="${paint(fill)}" ${opts}/>`;
    const line = (d,w,color='#fff')=>`<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${paint(fill)}"/>`;
    const flare = (x,y,s,color) => group(`translate(${x} ${y}) scale(${s})`,move('spark',path('M0 -12Q1 -1 11 0Q1 1 0 12Q-1 1 -11 0Q-1 -1 0 -12',color)));
    const tile = (x,y,size,fill,base,icon) => group(`translate(${x} ${y}) scale(${size/52})`,
      face(0,0,52,52,14,fill,base,4)+icon,'soft');
    const check = line('M15 26l8 8 15-17',5.5);
    const heart = path('M26 41C-4 22 17 7 26 18C35 7 56 22 26 41','#fff');
    const plus = line('M16 26h20M26 16v20',5);
    const list = line('M14 19h24M14 26h24M14 33h15',4.5);
    const badge = (icon,fill='red',base='ruby')=>group('rotate(-8)',dot(0,4,34,base)+dot(0,0,34,fill)+
      '<circle r="33" fill="none" stroke="#fff" stroke-opacity=".72" stroke-width="2"/>'+
      group('translate(-30 -30) scale(1.15)',icon),'shadow');
    const cover = (x,y,w,theme) => group(`translate(${x} ${y}) scale(${w/54})`,
      face(0,0,54,72,6,theme,theme==='red'?'ruby':'shade',3)+
      '<path d="M7 2V70" stroke="#6a173d" stroke-opacity=".22" stroke-width="2"/>'+
      path('M34 1H46V23L40 18L34 23Z','#fff4d6')+
      '<path d="M14 50Q34 30 53 40M14 56Q34 36 53 46M14 62Q34 42 53 52" stroke="#fff" stroke-width="1.5" opacity=".65" fill="none"/>','soft');

    function delivery(){
      const dates = Array.from({length:15},(_,k)=>rect(33+k%5*32,81+Math.floor(k/5)*32,23,20,6,'mist')).join('');
      const plan = group('translate(143 42) rotate(8 107 99)',
        face(0,0,216,194,27)+
        path('M1 59V28Q1 1 28 1H188Q215 1 215 28V59Z','red')+
        [47,169].map(x=>dot(x,29,10,'ruby')+group('',face(x-6,-10,12,42,6,'silver','shade',2),'soft')).join('')+
        dates+move('date',group('',face(65,112,55,21,6,'red','ruby',3)+line('M78 123H106',3.5),'soft')),'shadow');
      const spec = group('translate(54 90) rotate(-10 92 80)',
        face(0,0,181,149,23)+
        cover(18,16,46,'red')+rect(79,23,76,10,5,'slate')+rect(79,44,56,8,4,'mist')+rect(79,61,36,7,3.5,'mist')+
        group('',face(22,96,137,31,16,'red','ruby',2)+line('M69 112H112',5),'soft')+
        move('selection','<rect x="16" y="89" width="149" height="45" stroke="#7662fa" stroke-width="2" fill="none"/>'+
          [16,165].map(x=>[89,134].map(y=>rect(x-3,y-3,6,6,1,'#fff','stroke="#7261ed" stroke-width="1.5"')).join('')).join('')),'shadow');
      const pointer = group('translate(175 185) rotate(-9)',move('cursor',
        group('',path('M0 0L53 21L32 28L44 48L34 55L21 34L9 48Z','shade','stroke="#42326f" stroke-linejoin="round" stroke-width="6" transform="translate(0,4)"')+
          path('M0 0L53 21L32 28L44 48L34 55L21 34L9 48Z','violet','stroke="#eae6ff" stroke-linejoin="round" stroke-width="2.6"'),'soft')));
      const stages=[
        '<circle r="30" stroke="'+ref('violet')+'" stroke-width="11" fill="#edf5ff" fill-opacity=".7"/>'+line('M23 23l26 26',13,'#4e407f'),
        group('rotate(9)',tile(-29,-29,58,'violet','shade',plus)),
        badge(line('M26 13V27L36 32',5),'violet','shade'),
        badge(check)
      ];
      return move('plan',plan)+move('spec',spec)+pointer+
        group('translate(322 211)',move('stamp',stages[Number(board.dataset.milestone??3)]))+
        flare(85,60,1,'lilac')+flare(371,147,.75,'red');
    }
    function components(){
      const plane=(y,body)=>group(`matrix(.91 .29 -.56 .54 123 ${y})`,body,'shadow');
      return move('under',plane(84,face(0,0,144,144,28,'violet','shade',11)))+
        move('mid',plane(53,face(0,0,144,144,28,'lilac','violet',10)))+
        move('top',plane(21,face(0,0,144,144,28,'shell','rim',9)+
          tile(15,15,52,'red','ruby',heart)+tile(77,15,52,'pink','mist',line('M14 19H38M14 27H32M14 35H23',4,'#e6465b'))+
          tile(15,77,52,'lilac','violet',list)+tile(77,77,52,'red','ruby',plus)))+
        flare(54,64,.78,'lilac')+flare(255,130,1,'red');
    }
    function device(android){
      const x=android?162:39;
      const camera=android?dot(48,12,3,'slate'):rect(33,9,30,6,3,'slate');
      const screen = face(0,0,98,175,22,'rim','slate',4)+rect(4,4,90,167,18,'shell')+camera+
        rect(15,26,36,7,3.5,'slate')+dot(77,30,4,'mist')+cover(15,45,30,'red')+
        rect(52,52,29,6,3,'slate')+rect(52,65,21,5,2,'mist')+
        rect(15,99,68,6,3,'mist')+rect(15,112,52,6,3,'mist')+
        face(14,134,70,18,9,'red','ruby',2)+line('M39 143H58',3)+rect(35,162,28,2,1,'slate');
      return move(android?'android':'ios',group(`translate(${x} 27) rotate(${android?6:-6} 49 88)`,screen,'shadow'));
    }
    function alignment(){
      return device(false)+device(true)+
        move('align','<path d="M18 68H282M18 157H282" stroke="#9276ed" stroke-width="1.5" stroke-dasharray="5 4"/>')+
        group('translate(149 118)',move('sync',badge(line('M12 20H39L32 13M40 32H13L20 39',4.5),'violet','shade')))+
        flare(154,34,.72,'red')+flare(267,170,.7,'lilac');
    }
    function theme(){
      const half=dark=>face(0,0,177,137,21,dark?'night':'shell',dark?'shade':'rim',5)+
        rect(15,13,32,6,3,dark?'lilac':'slate')+cover(16,34,46,dark?'violet':'red')+
        [0,1,2,3].map(i=>rect(75,37+i*14,[79,67,82,40][i],6,3,dark?'#9591b8':'mist')).join('')+
        rect(16,107,145,14,7,dark?'#514978':'mist');
      const dayIcon=dot(0,0,9,'#fff')+Array.from({length:8},(_,i)=>group('rotate('+45*i+')',line('M0 -14v-4',3))).join('');
      const crescent=path('M8 -20A21 21 0 1 0 21 8A18 18 0 0 1 8 -20','#fff');
      return group('translate(44 48) rotate(-12 88 69)',half(false),'shadow')+
        group('translate(84 27) rotate(9 88 69)',move('night',group('',half(true),'shadow')))+
        group('translate(75 146) rotate(-4 76 33)',face(0,0,152,65,33)+rect(6,6,140,53,27,'mist')+
          group('translate(37 32)',dot(0,0,10,'peach')+Array.from({length:8},(_,i)=>group('rotate('+45*i+')',line('M0 -15v-4',3.5,'#f79532'))).join(''))+
          group('translate(117 32)',path('M8 -16A17 17 0 1 0 17 8A15 15 0 0 1 8 -16','violet'))+
          move('switch',group('translate(118 32)',dot(0,3,27,'ruby')+dot(0,0,27,'red')+move('sun',dayIcon)+move('moon',group('scale(.72)',crescent)),'soft')),'shadow')+
        flare(48,38,1,'peach')+flare(263,90,.82,'lilac');
    }
    const draw={delivery,components,alignment,theme}[kind];
    scene.innerHTML=`<svg viewBox="0 0 ${kind==='delivery'?'420 300':'300 236'}" aria-hidden="true" focusable="false">
      <defs>${defs}</defs>${draw()}</svg>`;
  }

  function showStep() {
    const scene = board.querySelector('[data-art="delivery"]');
    if (!scene) return;
    const steps = [...board.querySelectorAll('.effort-step')];
    const index = steps.findIndex(step => step.classList.contains('is-selected'));
    board.dataset.milestone = String(index < 0 ? 3 : index);
    scene.setAttribute('aria-label', steps[index]?.querySelector('b')?.textContent || '推进落地');
    scene.classList.toggle('art-step', Boolean(scene.firstElementChild));
    illustrate(scene);
  }

  const examples = [...results.querySelectorAll('[data-art]')];
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('art-visible');
      observer.unobserve(entry.target);
    }
  }, {threshold: .15}) : null;

  function mount() {
    if (board.dataset.edition !== 'archive') return;
    showStep();
    examples.forEach(scene => {
      illustrate(scene);
      scene.classList.remove('art-visible');
      if (observer) observer.observe(scene);
      else scene.classList.add('art-visible');
    });
  }
  results.querySelector('.art-replay')?.addEventListener('click', () => {
    examples.forEach(illustrate);
  });
  board.addEventListener('click', event => {
    if (event.target.closest('.effort-step')) showStep();
  });
  window.addEventListener('qidian:story-ready', mount);
  mount();
})();
