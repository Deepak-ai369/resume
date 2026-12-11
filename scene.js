// 3D scene: the public repos as objects in space. Loaded lazily, never blocks the text.
import * as THREE from './vendor/three.module.js';

const LANG_COLORS = {
  Java: '#e08a3c', TypeScript: '#4f9dea', JavaScript: '#e8d75a', Python: '#4f86c6',
  HTML: '#e2704a', CSS: '#8f6bd8', Go: '#4fc7d8', Shell: '#7fd88f'
};
const PINNED = ['studyflow', 'relay-mini-helpdesk', 'breathe-esg-prototype'];

const canvas = document.getElementById('scene');
const hero = document.getElementById('hero');

function bail(reason) {
  if (window.CV && window.CV.listMode) window.CV.listMode(true);
  if (hero) hero.classList.add('no-3d');
  if (canvas) canvas.style.display = 'none';
  document.documentElement.setAttribute('data-3d', reason || 'off');
}

function start() {
  if (!canvas || !hero) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    bail('unavailable');
    return;
  }
  if (!renderer || !renderer.getContext()) { bail('unavailable'); return; }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x0a0b0d, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0b0d, 0.038);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);

  scene.add(new THREE.AmbientLight(0x93a6c4, 0.85));
  scene.add(new THREE.HemisphereLight(0x9fc0ff, 0x14161b, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.7);
  key.position.set(5, 8, 7);
  scene.add(key);
  const rimA = new THREE.PointLight(0x58a6ff, 120, 50);
  rimA.position.set(-8, 4, -7);
  scene.add(rimA);
  const rimB = new THREE.PointLight(0xa371f7, 95, 50);
  rimB.position.set(8, -3, -6);
  scene.add(rimB);

  const group = new THREE.Group();
  group.position.y = 1.15;
  group.position.x = 2.2;
  scene.add(group);

  const geom = new THREE.IcosahedronGeometry(1, 1);
  const wireGeom = new THREE.IcosahedronGeometry(1, 1);
  const nodes = [];
  const pickable = [];

  function makeLabel(text) {
    const fs = 36, pad = 15;
    const c = document.createElement('canvas');
    let ctx = c.getContext('2d');
    const font = '600 ' + fs + 'px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(text).width) + pad * 2;
    c.width = w;
    c.height = Math.round(fs * 1.9);
    ctx = c.getContext('2d');
    ctx.font = font;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(232,234,237,0.95)';
    ctx.fillText(text, pad, c.height / 2);
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex, transparent: true, depthWrite: false, opacity: 0.8, fog: true
    }));
    const s = 0.0052;
    sprite.scale.set(c.width * s, c.height * s, 1);
    return sprite;
  }

  function build(repos) {
    const n = Math.max(repos.length, 1);
    repos.forEach((r, i) => {
      const pinned = PINNED.indexOf(r.name) !== -1;
      const color = new THREE.Color(LANG_COLORS[r.language] || '#98a0ac');
      const size = 0.62 + (pinned ? 0.3 : 0) + Math.min(r.stars || 0, 6) * 0.03;

      const mat = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color.clone().multiplyScalar(0.28),
        metalness: 0.34,
        roughness: 0.44,
        flatShading: true
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.scale.setScalar(size);

      const wire = new THREE.Mesh(wireGeom, new THREE.MeshBasicMaterial({
        color: color, wireframe: true, transparent: true, opacity: 0.2
      }));
      wire.scale.setScalar(1.045);
      mesh.add(wire);

      const angle = (i / n) * Math.PI * 2;
      const radius = 5.0 + (i % 3) * 1.25;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = Math.sin(i * 2.1) * 1.35 - 0.1;

      const node = new THREE.Group();
      node.position.set(x, y, z);
      node.add(mesh);

      const label = makeLabel(r.name);
      label.position.set(0, (i % 2 === 0 ? 1 : -1) * (size + 0.5), 0);
      label.userData.baseOpacity = 0.8;
      node.add(label);

      if (pinned) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(size * 1.55, 0.014, 8, 40),
          new THREE.MeshBasicMaterial({ color: 0x3fb950, transparent: true, opacity: 0.55 })
        );
        ring.rotation.x = Math.PI / 2.1;
        node.add(ring);
      }

      mesh.userData.repo = r;
      mesh.userData.node = node;
      mesh.userData.baseSize = size;
      mesh.userData.baseY = y;
      mesh.userData.phase = i * 0.9;
      pickable.push(mesh);
      nodes.push(node);
      group.add(node);
    });

    // a faint floor grid for depth
    const grid = new THREE.GridHelper(34, 24, 0x1b2027, 0x14171c);
    grid.position.y = -2.4;
    grid.material.transparent = true;
    grid.material.opacity = 0.55;
    scene.add(grid);
  }

  /* ---------- camera orbit ---------- */
  const view = { theta: 0.55, phi: 0.17, radius: 13.6, tTheta: 0.55, tPhi: 0.17, tRadius: 13.6 };
  let idleSince = performance.now();
  let userActive = false;

  function applyCamera() {
    const p = view.phi, t = view.theta, r = view.radius;
    camera.position.set(
      Math.cos(p) * Math.sin(t) * r,
      Math.sin(p) * r + 0.6,
      Math.cos(p) * Math.cos(t) * r
    );
    camera.lookAt(0, 0.55, 0);
  }

  /* ---------- pointer ---------- */
  const pointers = new Map();
  let dragging = false;
  let lastX = 0, lastY = 0;
  let pinchStart = 0, pinchRadius = 0;
  let moved = 0;

  function ndc(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * 2 - 1,
      y: -((ev.clientY - rect.top) / rect.height) * 2 + 1
    };
  }

  canvas.addEventListener('pointerdown', (ev) => {
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    dragging = true;
    moved = 0;
    lastX = ev.clientX;
    lastY = ev.clientY;
    userActive = true;
    idleSince = performance.now();
    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      pinchStart = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchRadius = view.tRadius;
    }
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (dragging && pointers.size === 1) {
      const dx = ev.clientX - lastX;
      const dy = ev.clientY - lastY;
      lastX = ev.clientX;
      lastY = ev.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      view.tTheta -= dx * 0.0055;
      view.tPhi = Math.max(-0.42, Math.min(0.72, view.tPhi + dy * 0.0035));
      idleSince = performance.now();
    } else if (pointers.size === 2) {
      const pts = [...pointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchStart > 0) {
        view.tRadius = Math.max(7.5, Math.min(21, pinchRadius * (pinchStart / Math.max(d, 1))));
      }
    } else {
      hover(ev);
    }
  });

  function endPointer(ev) {
    pointers.delete(ev.pointerId);
    if (pointers.size === 0) {
      if (dragging && moved < 6) pick(ev);
      dragging = false;
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  canvas.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    view.tRadius = Math.max(7.5, Math.min(21, view.tRadius + ev.deltaY * 0.012));
    idleSince = performance.now();
    userActive = true;
  }, { passive: false });

  const ray = new THREE.Raycaster();
  let hovered = null;

  function hitTest(ev) {
    const p = ndc(ev);
    ray.setFromCamera(new THREE.Vector2(p.x, p.y), camera);
    const hits = ray.intersectObjects(pickable, false);
    return hits.length ? hits[0].object : null;
  }

  function setLabel(obj, opacity) {
    if (!obj) return;
    const node = obj.userData.node;
    if (!node) return;
    node.children.forEach((c) => {
      if (c.isSprite) c.material.opacity = opacity;
    });
  }

  function hover(ev) {
    const obj = hitTest(ev);
    if (obj === hovered) return;
    if (hovered) setLabel(hovered, 0.8);
    hovered = obj;
    if (obj) setLabel(obj, 1);
    canvas.style.cursor = obj ? 'pointer' : 'grab';
  }

  function pick(ev) {
    const obj = hitTest(ev);
    if (obj && obj.userData.repo && window.CV && window.CV.openProject) {
      window.CV.openProject(obj.userData.repo);
    }
  }

  /* ---------- loop ---------- */
  let paused = false;
  let visible = true;
  const clock = new THREE.Clock();

  function resize() {
    const rect = hero.getBoundingClientRect();
    const w = Math.max(rect.width, 1);
    const h = Math.max(rect.height, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    group.position.x = w < 760 ? 0 : 2.2;
    group.position.y = w < 760 ? 0.4 : 1.15;
  }

  function frame() {
    requestAnimationFrame(frame);
    if (paused || !visible) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const now = performance.now();

    if (!reduce && !dragging && now - idleSince > 3500) view.tTheta += dt * 0.055;

    view.theta += (view.tTheta - view.theta) * Math.min(1, dt * 7);
    view.phi += (view.tPhi - view.phi) * Math.min(1, dt * 7);
    view.radius += (view.tRadius - view.radius) * Math.min(1, dt * 6);
    applyCamera();

    if (!reduce) {
      for (const node of nodes) {
        const m = node.children[0];
        if (!m) continue;
        node.position.y = m.userData.baseY + Math.sin(now * 0.0006 + m.userData.phase) * 0.07;
        m.rotation.y += dt * 0.18;
        m.rotation.x += dt * 0.05;
      }
    }

    for (const m of pickable) {
      const target = (m === hovered) ? m.userData.baseSize * 1.14 : m.userData.baseSize;
      const s = m.scale.x + (target - m.scale.x) * Math.min(1, dt * 9);
      m.scale.setScalar(s);
    }

    renderer.render(scene, camera);
  }

  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  }, { threshold: 0.02 });
  io.observe(hero);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) visible = false;
    else io.takeRecords();
  });

  if (window.ResizeObserver) new ResizeObserver(resize).observe(hero);
  window.addEventListener('resize', resize);

  /* ---------- boot ---------- */
  const load = (window.CV && window.CV.loadRepos)
    ? window.CV.loadRepos().then((res) => (res && res.repos) ? res.repos : [])
    : Promise.resolve([]);
  load.then((repos) => {
    if (!repos || !repos.length) { bail('nodata'); return; }
    build(repos);
    resize();
    applyCamera();
    canvas.style.cursor = 'grab';
    document.documentElement.setAttribute('data-3d', 'on');
    frame();
  }).catch(() => bail('error'));

  window.CVScene = {
    setPaused(v) { paused = !!v; },
    reset() { view.tTheta = 0.55; view.tPhi = 0.17; view.tRadius = 13.6; }
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
  start();
}
