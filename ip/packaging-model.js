import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';

const stage = document.querySelector('#stage');
const viewport = document.querySelector('#viewport');
const status = document.querySelector('#status');
const fallback = document.querySelector('#fallback');
const buttons = document.querySelector('.controls');
const rotate = document.querySelector('#rotate');
const open = document.querySelector('#open');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const full = stage.dataset.model === 'full';

async function buildChibi(scene, load, renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const [sideA, sideB, top, bottom, person, interior, base, figurine] = await Promise.all([
    'a36.webp','a37.webp','a34.webp','a31.webp','a32.webp',
    'package-open/interior.webp','package-open/floor.webp','package-open/figurine.webp'
  ].map(load));
  const group = new THREE.Group();
  scene.add(group);
  const size = 2.55, h = size/2;
  function panel(map, position, rotation, parent = group) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(size,size),
      new THREE.MeshStandardMaterial({map,roughness:.7,metalness:.02,side:THREE.DoubleSide})
    );
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const left = interior.clone(), right = interior.clone();
  left.repeat.x = right.repeat.x = .5;
  right.offset.x = .5;
  left.needsUpdate = right.needsUpdate = true;
  const halfTurn = Math.PI/2;
  panel(left, [-h,0,0], [0,halfTurn,0]);
  panel(right, [0,0,-h], [0,0,0]);
  panel(base, [0,-h,0], [-halfTurn,0,0]);
  panel(sideB, [-h-.006,0,0], [0,halfTurn,0]);
  panel(person, [0,0,-h-.006], [0,0,0]);
  panel(bottom, [0,-h-.006,0], [-halfTurn,0,0]);

  function hinge(x,y,z) {
    const pivot = new THREE.Group();
    pivot.position.set(x,y,z);
    group.add(pivot);
    return pivot;
  }
  const front = hinge(0,-h,h), side = hinge(h,-h,0), lid = hinge(0,h,-h);
  const leaves = [
    panel(person,[0,h,0],[0,0,0],front),
    panel(sideA,[0,h,0],[0,halfTurn,0],side),
    panel(top,[0,0,h],[-halfTurn,0,0],lid)
  ];
  for (const leaf of leaves) leaf.material.transparent = true;
  const figure = new THREE.Sprite(new THREE.SpriteMaterial({map:figurine,depthWrite:false}));
  figure.scale.set(1.85 * figurine.image.width/figurine.image.height, 1.85, 1);
  figure.position.set(.05,-h+.925,.1);
  group.add(figure);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.13}));
  ground.rotation.x = -halfTurn;
  ground.position.y = -h-.02;
  ground.receiveShadow = true;
  const key = new THREE.DirectionalLight(0xffffff,3);
  key.position.set(3,7,5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera, {left:-5,right:5,top:5,bottom:-5});
  key.shadow.normalBias = .03;
  scene.add(ground, new THREE.HemisphereLight(0xffffff,0x9b8170,3), key);
  return {
    group, leaves,
    radius: Math.sqrt(3)*(h+.006),
    start: new THREE.Vector3(4.8,3,6.8),
    unfold(t) {
      const value = t*t*(3-2*t);
      front.rotation.x = value*halfTurn;
      side.rotation.z = lid.rotation.x = -value*halfTurn;
      for (const leaf of leaves) {
        leaf.material.opacity = 1-value;
        leaf.visible = t < 1;
      }
    }
  };
}

async function mount() {
  status.textContent = '正在载入立体包装…';
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35,1,.1,100);
  const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const loader = new THREE.TextureLoader();
  async function load(path) {
    const map = await loader.loadAsync('assets/' + path);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(),8);
    return map;
  }
  const model = full
    ? await (await import('./full-figure-case.js?v=webp153')).buildFull(scene,load)
    : await buildChibi(scene,load,renderer);
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', full ? 'img' : 'button');
  canvas.setAttribute('aria-label', full ? '等身手办六面包装，方向键旋转，Home 还原视角' :
    'Q 版手办包装，方向键旋转，回车开合，Home 还原视角');
  canvas.setAttribute('aria-describedby','status');
  viewport.prepend(canvas);
  const controls = new OrbitControls(camera,canvas);
  controls.enableDamping = !reduced.matches;
  controls.dampingFactor = .1;
  controls.enableZoom = controls.enablePan = false;
  controls.minPolarAngle = .22;
  controls.maxPolarAngle = full ? Math.PI*.84 : Math.PI/2+.1;
  controls.autoRotateSpeed = full ? .5 : .65;
  // OrbitControls writes an inline touch-action during setup. Return vertical
  // swipes and browser pinch zoom to the page, keeping horizontal orbit.
  canvas.style.touchAction = 'pan-y pinch-zoom';

  let visible = false, lost = false, frame = 0, previous = 0;
  let progress = 0, target = 0, restingDistance = 1;
  const point = new THREE.Vector3(), inverse = new THREE.Quaternion();
  const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*.93;

  function queue() {
    if (visible && !lost && !document.hidden && !frame) frame = requestAnimationFrame(render);
  }
  function auto(value) {
    controls.autoRotate = value;
    rotate.setAttribute('aria-pressed',String(value));
    rotate.textContent = value ? '暂停旋转' : '自动旋转';
    queue();
  }
  function reset() {
    auto(false);
    // Drain any remaining momentum before assigning the initial view.
    controls.enableDamping = false;
    controls.update();
    camera.position.copy(model.start).setLength(restingDistance);
    controls.update();
    controls.enableDamping = !reduced.matches;
    queue();
  }
  function resize() {
    const width = viewport.clientWidth, height = viewport.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width,height,false);
    camera.aspect = width/height;
    camera.updateProjectionMatrix();
    restingDistance = model.radius/Math.sin(Math.atan(slope*Math.min(camera.aspect,1)));
    camera.position.setLength(restingDistance);
    queue();
  }
  function frameLeaves(dt) {
    // The covers swing outside the resting volume. Fit all visible corners
    // against both frustum axes and ease back once the tray is exposed.
    let needed = restingDistance;
    if (progress > 0 && progress < 1) {
      inverse.copy(camera.quaternion).invert();
      model.group.updateMatrixWorld(true);
      for (const leaf of model.leaves) {
        const corners = leaf.geometry.getAttribute('position');
        for (let j=0; j<corners.count; j++) {
          point.fromBufferAttribute(corners,j).applyMatrix4(leaf.matrixWorld).applyQuaternion(inverse);
          needed = Math.max(needed, point.z+Math.max(Math.abs(point.x)/camera.aspect, Math.abs(point.y))/slope);
        }
      }
    }
    const excess = camera.position.length()-needed;
    const settle = !reduced.matches && excess > .004;
    camera.position.setLength(needed+(settle ? excess*Math.exp(-dt*12) : 0));
    if (settle) queue();
  }
  function render(time) {
    frame = 0;
    if (lost || !visible || document.hidden) return;
    const dt = Math.min((time-previous)/1000,.05);
    previous = time;
    controls.update(dt);
    if (open) {
      progress = reduced.matches ? target :
        progress + Math.sign(target-progress)*Math.min(Math.abs(target-progress),dt/.87);
      model.unfold(progress);
      frameLeaves(dt);
    }
    renderer.render(scene,camera);
    if (controls.autoRotate || progress !== target) queue();
  }
  function toggleBox() {
    target = 1-target;
    auto(false);
    open.textContent = target ? '合上盒子' : '打开盒子';
    open.setAttribute('aria-expanded', String(!!target));
    canvas.setAttribute('aria-expanded', String(!!target));
    status.textContent = target ? '展示内盒 · 拖动旋转' : '点击开盒 · 拖动旋转';
  }
  controls.addEventListener('change',queue);
  controls.addEventListener('start',()=>auto(false));
  rotate.addEventListener('click',()=>auto(!controls.autoRotate));
  document.querySelector('#reset').addEventListener('click',reset);
  canvas.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.key;
    if (key === 'Home') reset();
    else if (open && (key === 'Enter' || key === ' ')) {
      if (!event.repeat) toggleBox();
    } else if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)) {
      auto(false);
      const v = new THREE.Spherical().setFromVector3(camera.position);
      const step = Math.PI/12;
      if (key === 'ArrowLeft') v.theta -= step;
      if (key === 'ArrowRight') v.theta += step;
      if (key === 'ArrowUp') v.phi -= step;
      if (key === 'ArrowDown') v.phi += step;
      camera.position.setFromSpherical(v.makeSafe());
      controls.update();
    } else return;
    event.preventDefault();
  });
  if (open) {
    open.addEventListener('click',toggleBox);
    const ray = new THREE.Raycaster();
    let down;
    canvas.addEventListener('pointerdown',e=>{
      down = e.isPrimary && e.button===0 ? {x:e.clientX, y:e.clientY} : null;
    });
    canvas.addEventListener('pointercancel',()=>{down=null;});
    canvas.addEventListener('pointerup',e=>{
      const start=down;
      down=null;
      if (!start || Math.hypot(e.clientX-start.x,e.clientY-start.y)>6) return;
      const r=canvas.getBoundingClientRect();
      ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1, y:1-(e.clientY-r.top)/r.height*2},camera);
      if (ray.intersectObjects(model.group.children,true).some(hit=>hit.object.visible)) toggleBox();
    });
  }
  reduced.addEventListener('change',()=>{
    controls.enableDamping = !reduced.matches;
    if (reduced.matches) auto(false);
    queue();
  });
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    showPrint();
  });
  document.addEventListener('visibilitychange',queue);
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    queue();
  }).observe(viewport);
  new ResizeObserver(resize).observe(viewport);
  buttons.hidden = false;
  status.textContent = full ? '六面印刷 · 拖动旋转' : '点击开盒 · 拖动旋转';
  resize();
  reset();
  renderer.render(scene,camera);
  if (renderer.getContext().isContextLost()) throw new Error('WebGL unavailable');
  fallback.hidden = true;
  stage.dataset.modelReady = 'true';
  if (model.faces) stage.dataset.packagingFaces = model.faces;
}

function showPrint() {
  viewport.querySelector('canvas')?.remove();
  fallback.hidden = false;
  buttons.hidden = true;
  stage.dataset.modelReady = 'false';
  status.textContent = '3D 不可用，已显示包装正面图';
}
mount().catch(showPrint);
