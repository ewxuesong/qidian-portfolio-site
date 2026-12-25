import * as THREE from './vendor/three.module.js';

export async function buildFull(scene, load) {
  const W = 2.4, H = 3.6, D = 2;
  const faces = [
    ['front', W,H, [0,0,D/2], [0,0,0]],
    ['back', W,H, [0,0,-D/2], [0,Math.PI,0]],
    ['left', D,H, [-W/2,0,0], [0,-Math.PI/2,0]],
    ['right', D,H, [W/2,0,0], [0,Math.PI/2,0]],
    ['top', W,D, [0,H/2,0], [-Math.PI/2,0,0]],
    ['bottom', W,D, [0,-H/2,0], [Math.PI/2,0,0]]
  ];
  const maps = await Promise.all([
    ...faces.map(([name]) => load('full-package146/' + name + '.webp')),
    load('full-figure-case103.webp')
  ]);
  const pack = new THREE.Group();
  pack.name = 'full-figure-six-face-packaging';
  scene.add(pack);
  faces.forEach(([name,w,h,position,rotation], i) => {
    const mat = new THREE.MeshBasicMaterial({
      map: maps[i], transparent: i < 4, alphaTest: .015, side: THREE.DoubleSide
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(w,h), mat);
    panel.name = 'packaging-' + name;
    panel.position.set(...position);
    panel.rotation.set(...rotation);
    pack.add(panel);
  });
  pack.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(W,H,D)),
    new THREE.LineBasicMaterial({color:0xbfb2b1, transparent:true, opacity:.3})
  ));

  // The transparent print layers surround the original cutout of the figure.
  const map = maps[6], fh = 3.02;
  const figure = new THREE.Sprite(new THREE.SpriteMaterial({map, alphaTest:.03}));
  figure.scale.set(fh * map.image.width/map.image.height, fh, 1);
  figure.position.set(0, -H/2 + .08 + fh/2, 0);
  pack.add(figure);
  return {
    radius: Math.hypot(W,H,D)/2,
    start: new THREE.Vector3(.47,.21,.8),
    faces: faces.map(([name]) => name).join(',')
  };
}
