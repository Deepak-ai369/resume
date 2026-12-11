// One 3D stage, three stations: badge, project cards, laptop.
// Loaded lazily after the text. Everything degrades to the list view.
import * as THREE from './vendor/three.module.js';

const gsap = window.gsap || null;
const PINNED = ['studyflow', 'relay-mini-helpdesk', 'breathe-esg-prototype'];
const LANG = {
  Java: '#e08a3c', TypeScript: '#4f9dea', JavaScript: '#e8d75a', Python: '#4f86c6',
  HTML: '#e2704a', CSS: '#8f6bd8', Go: '#4fc7d8', Shell: '#7fd88f'
};

const stage = document.getElementById('stage') || document.getElementById('hero');
const canvas = document.getElementById('scene');

function bail(reason) {
  if (window.CV && window.CV.listMode) window.CV.listMode(true);
  if (stage) stage.classList.add('no-3d');
  if (canvas) canvas.style.display = 'none';
  document.documentElement.setAttribute('data-3d', reason || 'off');
}

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function start() {
  if (!stage || !canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { bail('unavailable'); return; }
  if (!renderer || !renderer.getContext()) { bail('unavailable'); return; }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = window.innerWidth < 720;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isPhone ? 1.6 : 1.75));
  renderer.setClearColor(0x0a0b0d, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0b0d, 0.028);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 90);
  camera.position.set(-2.6, 1.1, 2.4);

  scene.add(new THREE.AmbientLight(0x8fa3c0, 0.5));
  scene.add(new THREE.HemisphereLight(0x9fb8e6, 0x090b0f, 0.5));

  // warm key, casting the contact shadows
  const key = new THREE.DirectionalLight(0xffd8ab, 2.5);
  key.position.set(-4.5, 7.5, 5);
  key.castShadow = !isPhone;
  const SM = isPhone ? 512 : 1024;
  key.shadow.mapSize.set(SM, SM);
  key.shadow.camera.left = -9; key.shadow.camera.right = 9;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
  key.shadow.camera.near = 1; key.shadow.camera.far = 26;
  key.shadow.bias = -0.0015;
  key.shadow.radius = 3;
  scene.add(key);

  // cool rim from behind, so edges read against the dark
  const rim = new THREE.PointLight(0x5aa2ff, 110, 40);
  rim.position.set(-5.5, 3.6, -4);
  scene.add(rim);
  const rim2 = new THREE.PointLight(0x8b5cff, 70, 34);
  rim2.position.set(6, 1.4, -3.5);
  scene.add(rim2);

  /* ---------------- textures ---------------- */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function makeTexture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    draw(ctx, w, h);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    t.minFilter = THREE.LinearFilter;
    return t;
  }

  function wrapText(ctx, text, x, y, maxW, lh, maxLines) {
    const words = String(text || '').split(/\s+/);
    let line = '', lines = 0;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, y + lines * lh);
        lines++;
        line = words[i];
        if (lines >= maxLines - 1) break;
      } else line = test;
    }
    if (lines < maxLines) ctx.fillText(line, x, y + lines * lh);
  }

  function badgeFront() {
    return makeTexture(512, 680, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#1b2430');
      g.addColorStop(1, '#10141a');
      ctx.fillStyle = g;
      roundRect(ctx, 8, 8, w - 16, h - 16, 34);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 3;
      roundRect(ctx, 8, 8, w - 16, h - 16, 34);
      ctx.stroke();

      ctx.fillStyle = 'rgba(63,185,80,0.16)';
      roundRect(ctx, 34, 40, 168, 40, 20); ctx.fill();
      ctx.fillStyle = '#3fb950';
      ctx.font = '600 22px ui-monospace, monospace';
      ctx.fillText('OPEN TO WORK', 52, 68);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 52px -apple-system, Segoe UI, sans-serif';
      ctx.fillText('DEEPAK', 34, 180);
      ctx.fillText('ADHIKARI', 34, 238);

      ctx.fillStyle = '#8fb6ff';
      ctx.font = '600 26px ui-monospace, monospace';
      ctx.fillText('JAVA FULL STACK', 34, 292);
      ctx.fillText('DEVELOPER', 34, 324);

      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(34, 356, w - 68, 2);

      ctx.fillStyle = '#c3cad3';
      ctx.font = '400 25px ui-monospace, monospace';
      ctx.fillText('B.Tech Computer Science', 34, 400);
      ctx.fillText('Jagannath University, 2026', 34, 436);
      ctx.fillStyle = '#8b939e';
      ctx.font = '400 23px ui-monospace, monospace';
      ctx.fillText('Haldwani, Uttarakhand, India', 34, 500);

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, 34, 536, w - 68, 90, 18); ctx.fill();
      ctx.fillStyle = '#9aa3ad';
      ctx.font = '400 20px ui-monospace, monospace';
      ctx.fillText('tap to see the other side', 52, 592);
    });
  }

  function badgeBack() {
    return makeTexture(512, 680, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#141a24');
      g.addColorStop(1, '#0f1218');
      ctx.fillStyle = g;
      roundRect(ctx, 8, 8, w - 16, h - 16, 34);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 3;
      roundRect(ctx, 8, 8, w - 16, h - 16, 34);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 30px ui-monospace, monospace';
      ctx.fillText('FIND ME', 34, 92);

      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(34, 122, w - 68, 2);

      const rows = [
        ['LINKEDIN', 'in/deepak-adhikari-37b078253'],
        ['GITHUB', 'github.com/Deepak-ai369'],
        ['EMAIL', 'adhikarideepak602@gmail.com'],
        ['WHERE', 'Haldwani, India. Open to remote work.']
      ];
      let y = 186;
      rows.forEach((r) => {
        ctx.fillStyle = '#6f7b8a';
        ctx.font = '600 19px ui-monospace, monospace';
        ctx.fillText(r[0], 34, y);
        ctx.fillStyle = '#dfe6ee';
        ctx.font = '400 23px ui-monospace, monospace';
        wrapText(ctx, r[1], 34, y + 34, w - 68, 30, 2);
        y += 118;
      });
    });
  }

  function cardTexture(repo, idx, blur, blurPx) {
    const lang = repo.language || '';
    const dot = LANG[lang] || '#8b949e';
    return makeTexture(768, 492, (ctx, W, H) => {
      const w = 512, h = 328;
      ctx.scale(1.5, 1.5);
      if (blur) ctx.filter = 'blur(' + (blurPx || 7) + 'px)';
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, 'rgba(64,74,88,0.96)');
      g.addColorStop(0.55, 'rgba(42,50,61,0.96)');
      g.addColorStop(1, 'rgba(30,36,45,0.97)');
      ctx.fillStyle = g;
      roundRect(ctx, 4, 4, w - 8, h - 8, 26);
      ctx.fill();
      ctx.strokeStyle = PINNED.indexOf(repo.name) !== -1 ? 'rgba(63,185,80,0.65)' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2.5;
      roundRect(ctx, 4, 4, w - 8, h - 8, 26);
      ctx.stroke();
      // sheen
      const sh = ctx.createLinearGradient(0, 0, w * 0.7, h * 0.5);
      sh.addColorStop(0, 'rgba(255,255,255,0.10)');
      sh.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sh;
      roundRect(ctx, 4, 4, w - 8, h - 8, 26);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.font = '600 18px ui-monospace, monospace';
      ctx.fillText(String(idx + 1).padStart(2, '0'), w - 56, 44);

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 30px ui-monospace, monospace';
      const name = repo.name.length > 22 ? repo.name.slice(0, 21) + '\u2026' : repo.name;
      ctx.fillText(name, 28, 66);

      ctx.fillStyle = '#cfd6de';
      ctx.font = '400 20px -apple-system, Segoe UI, sans-serif';
      wrapText(ctx, repo.description || '', 28, 108, w - 56, 27, 3);

      // footer
      ctx.fillStyle = dot;
      ctx.beginPath(); ctx.arc(36, h - 44, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#aeb7c2';
      ctx.font = '400 19px ui-monospace, monospace';
      ctx.fillText(lang || 'repo', 52, h - 37);
      ctx.fillStyle = '#6f7b8a';
      ctx.fillText('\u2605 ' + (repo.stars || 0), w - 150, h - 37);
      ctx.fillText((repo.pushed || '').slice(2), w - 74, h - 37);
    });
  }

  function laptopScreen() {
    return makeTexture(1024, 640, (ctx, w, h) => {
      ctx.fillStyle = '#0b0e13';
      ctx.fillRect(0, 0, w, h);
      // window chrome
      ctx.fillStyle = '#151a22';
      ctx.fillRect(0, 0, w, 44);
      ['#f85149', '#d29922', '#3fb950'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(26 + i * 26, 22, 7, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#5c6673';
      ctx.font = '400 17px ui-monospace, monospace';
      ctx.fillText('deepak-ai369 / live apps', 120, 28);

      ctx.fillStyle = '#e8eaed';
      ctx.font = '600 34px -apple-system, Segoe UI, sans-serif';
      ctx.fillText('Two things are running right now', 44, 104);

      const tiles = [
        ['Relay Helpdesk', 'Java, Spring Boot, React', '14 REST endpoints, JWT login, two roles', '#3fb950'],
        ['StudyFlow', 'TypeScript on Workers', 'An AI tutor that teaches one idea at a time', '#58a6ff']
      ];
      tiles.forEach((t, i) => {
        const x = 44 + i * 476, y = 140, tw = 452, th = 200;
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        roundRect(ctx, x, y, tw, th, 18); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2;
        roundRect(ctx, x, y, tw, th, 18); ctx.stroke();
        ctx.fillStyle = t[3];
        ctx.font = '600 15px ui-monospace, monospace';
        ctx.fillText('LIVE', x + 26, y + 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 30px -apple-system, Segoe UI, sans-serif';
        ctx.fillText(t[0], x + 26, y + 86);
        ctx.fillStyle = '#9aa3ad';
        ctx.font = '400 19px ui-monospace, monospace';
        ctx.fillText(t[1], x + 26, y + 120);
        ctx.fillStyle = '#7d8794';
        ctx.font = '400 18px -apple-system, Segoe UI, sans-serif';
        wrapText(ctx, t[2], x + 26, y + 156, tw - 52, 24, 2);
      });

      ctx.fillStyle = '#4d5663';
      ctx.font = '400 17px ui-monospace, monospace';
      ctx.fillText('click a panel to open it, demo logins included', 44, 400);
    });
  }

  /* ---------------- desk, light pool, dust ---------------- */
  const DESK_Y = -1.15;

  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: 0.55, metalness: 0.4 })
  );
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = DESK_Y;
  desk.receiveShadow = true;
  scene.add(desk);

  const poolTex = makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,214,170,0.17)');
    g.addColorStop(0.25, 'rgba(190,200,255,0.10)');
    g.addColorStop(0.55, 'rgba(140,170,255,0.05)');
    g.addColorStop(0.8, 'rgba(90,120,220,0.02)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 19),
    new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, DESK_Y + 0.008, 0.6);
  scene.add(pool);

  function softDisc(inner, mid, outer) {
    return makeTexture(256, 256, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, inner);
      g.addColorStop(0.45, mid);
      g.addColorStop(1, outer);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
  }
  const shadowTex = softDisc('rgba(0,0,0,0.85)', 'rgba(0,0,0,0.42)', 'rgba(0,0,0,0)');
  const glossTex = softDisc('rgba(150,190,255,0.5)', 'rgba(120,150,220,0.16)', 'rgba(0,0,0,0)');

  // contact shadow + a soft gloss on the desk, so things sit on it
  function ground(x, z, w, d, tex, opacity, lift) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: opacity, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, DESK_Y + (lift || 0.012), z);
    scene.add(m);
    return m;
  }
  function groundGroup(items) {
    const g = new THREE.Group();
    items.forEach((m) => g.add(m));
    scene.add(g);
    return g;
  }
  const badgeGround = groundGroup([
    ground(-4.2, 0.15, 3.0, 2.1, shadowTex, 0.55),
    ground(-4.2, 0.15, 4.4, 2.8, glossTex, 0.18, 0.016)
  ]);
  const cardsGround = groundGroup([
    ground(0, 0.15, 9.5, 5.4, shadowTex, 0.62),
    ground(0, 0.15, 12, 6.4, glossTex, 0.24, 0.016)
  ]);
  const laptopGround = groundGroup([
    ground(4.35, 0.25, 5.2, 3.6, shadowTex, 0.78),
    ground(4.35, 0.25, 6.4, 4.0, glossTex, 0.3, 0.016)
  ]);
  [cardsGround, laptopGround].forEach((g) => { g.visible = false; });

  // fine dust hanging in the key light
  const DUST = isPhone ? 130 : 240;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 14;
    dustPos[i * 3 + 1] = Math.random() * 2.8 - 0.95;
    dustPos[i * 3 + 2] = (Math.random() - 0.3) * 5.5;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xbcd4ff, size: isPhone ? 0.04 : 0.03, transparent: true, opacity: 0.38,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  scene.add(dust);

  /* ---------------- badge ---------------- */
  const badgePivot = new THREE.Group();
  badgePivot.position.set(-4.2, 1.62, 0);
  scene.add(badgePivot);

  const badge = new THREE.Group();
  badge.position.set(0, -0.95, 0);
  badge.rotation.x = -0.1;
  badge.scale.setScalar(1.16);
  badgePivot.add(badge);

  const cardBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 1.36, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x0f141b, metalness: 0.4, roughness: 0.45 })
  );
  cardBody.castShadow = true;
  badge.add(cardBody);

  const frontMat = new THREE.MeshBasicMaterial({ map: badgeFront(), transparent: true });
  const backMat = new THREE.MeshBasicMaterial({ map: badgeBack(), transparent: true });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(0.99, 1.32), frontMat);
  front.position.z = 0.028;
  badge.add(front);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(0.99, 1.32), backMat);
  back.position.z = -0.028;
  back.rotation.y = Math.PI;
  badge.add(back);

  const clip = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.13, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x2b333d, metalness: 0.8, roughness: 0.35 })
  );
  clip.position.set(0, 0.71, 0);
  badge.add(clip);

  const lanyardMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.2, roughness: 0.7 });
  let lanyard = null;
  function buildLanyard() {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push(new THREE.Vector3(
        Math.sin(t * Math.PI) * 0.22 + badgePivot.rotation.z * 1.2 * t,
        lerp(0.66, 0.18, t),
        -t * 2.3
      ));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 18, 0.022, 6, false);
    if (lanyard) { lanyard.geometry.dispose(); lanyard.geometry = geo; }
    else {
      lanyard = new THREE.Mesh(geo, lanyardMat);
      badgePivot.add(lanyard);
    }
  }
  buildLanyard();

  /* ---------------- cards ---------------- */
  const cardsGroup = new THREE.Group();
  cardsGroup.position.set(0, 0.72, 0);
  scene.add(cardsGroup);

  const CARD_W = 1.46, CARD_H = 0.94, GAP_X = 1.58, GAP_Y = 1.06;
  const cards = [];
  let order = [];

  function slotFor(i, n) {
    const cols = isPhone ? 2 : 4;
    const row = Math.floor(i / cols), col = i % cols;
    const rows = Math.ceil(n / cols);
    return new THREE.Vector3(
      (col - (cols - 1) / 2) * GAP_X,
      ((rows - 1) / 2 - row) * GAP_Y,
      -i * 0.002
    );
  }

  function buildCards(repos) {
    const list = isPhone ? repos.slice(0, 6) : repos.slice(0, 12);
    order = list.slice();
    list.forEach((repo, i) => {
      const tex = cardTexture(repo, i);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W, CARD_H), mat);
      const home = slotFor(i, list.length);
      mesh.position.copy(home);
      mesh.rotation.z = (Math.random() - 0.5) * 0.03;
      mesh.userData = { repo: repo, home: home.clone(), idx: i, dragging: false };
      cards.push(mesh);
      cardsGroup.add(mesh);
    });

    // depth: blurred cards behind and a couple in front, never pickable
    const ghosts = isPhone ? 5 : 9;
    for (let g = 0; g < ghosts; g++) {
      const repo = list[g % list.length];
      const near = g >= ghosts - 2;
      const size = near ? 1.3 : 1.08;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(CARD_W * size, CARD_H * size),
        new THREE.MeshBasicMaterial({
          map: cardTexture(repo, g, true, near ? 12 : 5), transparent: true,
          opacity: near ? 0.3 : 0.62, depthWrite: false
        })
      );
      m.position.set(
        (g % 2 ? 1 : -1) * (2.55 + (g % 3) * 0.85),
        ((g % 4) - 1.4) * 0.85,
        near ? 2.3 + g * 0.25 : -1.7 - (g % 3) * 0.55
      );
      m.rotation.z = (g % 2 ? -1 : 1) * 0.05;
      cardsGroup.add(m);
    }
  }

  /* ---------------- laptop ---------------- */
  const laptop = new THREE.Group();
  laptop.position.set(4.35, -1.11, 0.1);
  laptop.scale.setScalar(1.3);
  scene.add(laptop);

  const metal = new THREE.MeshStandardMaterial({ color: 0x3a424d, metalness: 0.85, roughness: 0.35 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.07, 1.3), metal);
  base.castShadow = true;
  base.position.y = 0;
  laptop.add(base);
  const kb = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.012, 1.06),
    new THREE.MeshStandardMaterial({ color: 0x22282f, metalness: 0.5, roughness: 0.8 })
  );
  kb.position.set(0, 0.04, 0.03);
  laptop.add(kb);

  const lid = new THREE.Group();
  lid.position.set(0, 0.02, -0.62);
  lid.rotation.x = -0.24;
  laptop.add(lid);
  const lidBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.28, 0.05), metal);
  lidBody.castShadow = true;
  lidBody.position.y = 0.64;
  lid.add(lidBody);
  const screenTex = laptopScreen();
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.86, 1.14),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screen.position.set(0, 0.64, 0.031);
  screen.userData.laptop = true;
  lid.add(screen);

  /* ---------------- stations ---------------- */
  const stations = isPhone
    ? [
        { cam: new THREE.Vector3(-4.2, 1.3, 3.5), look: new THREE.Vector3(-4.2, 0.8, 0) },
        { cam: new THREE.Vector3(0, 2.05, 5.9), look: new THREE.Vector3(0, 0.86, 0) },
        { cam: new THREE.Vector3(4.35, 0.9, 4.1), look: new THREE.Vector3(4.35, -0.24, 0) }
      ]
    : [
        { cam: new THREE.Vector3(-4.2, 1.32, 3.15), look: new THREE.Vector3(-4.2, 0.8, 0) },
        { cam: new THREE.Vector3(0, 2.05, 5.35), look: new THREE.Vector3(0, 0.84, 0) },
        { cam: new THREE.Vector3(4.35, 0.9, 3.6), look: new THREE.Vector3(4.35, -0.24, 0) }
      ];
  [cardsGroup, laptop].forEach((g) => { if (g) g.visible = false; });
  const lookAt = stations[0].look.clone();
  let station = 0;

  function goTo(i, instant) {
    i = clamp(i, 0, stations.length - 1);
    station = i;
    document.querySelectorAll('.station').forEach((b, j) => b.classList.toggle('on', j === i));
    document.body.setAttribute('data-station', String(i));
    [badgePivot, cardsGroup, laptop].forEach((g, j) => { if (g) g.visible = (j === i); });
    [badgeGround, cardsGround, laptopGround].forEach((g, j) => { if (g) g.visible = (j === i); });
    pool.position.x = [-4.2, 0, 4.35][i];
    const s = stations[i];
    if (gsap && !instant) {
      gsap.to(camera.position, { x: s.cam.x, y: s.cam.y, z: s.cam.z, duration: reduce ? 0.01 : 1.05, ease: 'power2.inOut' });
      gsap.to(lookAt, { x: s.look.x, y: s.look.y, z: s.look.z, duration: reduce ? 0.01 : 1.05, ease: 'power2.inOut' });
    } else {
      camera.position.copy(s.cam);
      lookAt.copy(s.look);
    }
  }

  /* ---------------- interaction ---------------- */
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hovered = null;
  let dragCard = null;
  let dragStart = { x: 0, y: 0 };
  let moved = 0;
  let flipped = false;

  function setPointer(ev) {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
  }

  function pickTargets() {
    return [badge, ...cards, screen];
  }

  function hit(ev) {
    setPointer(ev);
    ray.setFromCamera(pointer, camera);
    const objs = [];
    badge.traverse((o) => { if (o.isMesh) objs.push(o); });
    cards.forEach((c) => objs.push(c));
    objs.push(screen);
    const hits = ray.intersectObjects(objs, false);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o && !o.userData.repo && !o.userData.laptop && !badge.children.includes(o)) o = o.parent;
    return o;
  }

  canvas.addEventListener('pointermove', (ev) => {
    if (dragCard) {
      const r = canvas.getBoundingClientRect();
      const dx = (ev.clientX - dragStart.x) / r.width * 6.2;
      const dy = (ev.clientY - dragStart.y) / r.height * 3.4;
      moved += Math.abs(ev.clientX - dragStart.x) + Math.abs(ev.clientY - dragStart.y);
      dragStart = { x: ev.clientX, y: ev.clientY };
      dragCard.position.x += dx;
      dragCard.position.y -= dy;
      return;
    }
    const o = hit(ev);
    if (o !== hovered) {
      hovered = o;
      canvas.style.cursor = o ? 'pointer' : 'default';
      if (o && o.userData.repo) o.scale.setScalar(1.04);
      cards.forEach((c) => { if (c !== o) c.scale.setScalar(1); });
    }
  });

  canvas.addEventListener('pointerdown', (ev) => {
    const o = hit(ev);
    moved = 0;
    dragStart = { x: ev.clientX, y: ev.clientY };
    if (o && o.userData.repo && !isPhone) {
      dragCard = o;
      cardsGroup.attach(o);
    }
  });

  canvas.addEventListener('pointerup', (ev) => {
    if (dragCard) {
      const card = dragCard;
      dragCard = null;
      if (moved < 8 && window.CV) window.CV.openProject(card.userData.repo);
      if (gsap) {
        gsap.to(card.position, {
          x: card.userData.home.x, y: card.userData.home.y, z: card.userData.home.z,
          duration: 0.75, ease: 'elastic.out(1, 0.55)', delay: 0.15
        });
      } else {
        card.position.copy(card.userData.home);
      }
      return;
    }
    const o = hit(ev);
    if (!o) return;
    if (o.userData.repo) { if (window.CV) window.CV.openProject(o.userData.repo); return; }
    if (o.userData.laptop) { openLaptopTile(ev); return; }
    // badge
    flipped = !flipped;
    if (gsap) gsap.to(badge.rotation, { y: flipped ? Math.PI : 0, duration: reduce ? 0.01 : 0.7, ease: 'power3.inOut' });
    else badge.rotation.y = flipped ? Math.PI : 0;
  });

  function openLaptopTile(ev) {
    setPointer(ev);
    ray.setFromCamera(pointer, camera);
    const hits = ray.intersectObject(screen, false);
    if (!hits.length) return;
    const uv = hits[0].uv;
    const tile = uv.x < 0.5 ? 'relay-mini-helpdesk' : 'studyflow';
    const repo = (window.__cvRepos || []).filter((r) => r.name === tile)[0];
    if (repo && window.CV) window.CV.openProject(repo);
  }

  /* ---------------- navigation ---------------- */
  let wheelLock = 0;
  stage.addEventListener('wheel', (ev) => {
    const now = Date.now();
    if (now < wheelLock) { if (station !== 0 || ev.deltaY < 0) ev.preventDefault(); return; }
    if (ev.deltaY > 8 && station < stations.length - 1) {
      ev.preventDefault(); wheelLock = now + 700; goTo(station + 1);
    } else if (ev.deltaY < -8 && station > 0) {
      ev.preventDefault(); wheelLock = now + 700; goTo(station - 1);
    }
  }, { passive: false });

  document.querySelectorAll('.station').forEach((b, i) => {
    b.addEventListener('click', () => goTo(i));
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowRight') goTo(station + 1);
    if (ev.key === 'ArrowLeft') goTo(station - 1);
  });

  let touchX = 0;
  stage.addEventListener('touchstart', (ev) => { touchX = ev.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', (ev) => {
    const dx = ev.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) goTo(station + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------------- tools ---------------- */
  const shuffleBtn = document.getElementById('shuffle');
  const sortBtn = document.getElementById('sortby');
  function reshuffle(byDate) {
    if (!cards.length) return;
    const n = cards.length;
    let arr = cards.slice();
    if (byDate) arr.sort((a, b) => (b.userData.repo.pushed || '').localeCompare(a.userData.repo.pushed || ''));
    else for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    arr.forEach((c, i) => {
      const home = slotFor(i, n);
      c.userData.home = home.clone();
      if (gsap) gsap.to(c.position, { x: home.x, y: home.y, z: home.z, duration: 0.6, ease: 'power2.out', delay: i * 0.02 });
      else c.position.copy(home);
    });
  }
  if (shuffleBtn) shuffleBtn.addEventListener('click', () => reshuffle(false));
  if (sortBtn) sortBtn.addEventListener('click', () => reshuffle(true));

  /* ---------------- loop ---------------- */
  let visible = true;
  let paused = false;
  const clock = new THREE.Clock();
  let degraded = false, frames = 0, tStart = performance.now();

  function resize() {
    const r = stage.getBoundingClientRect();
    renderer.setSize(Math.max(r.width, 1), Math.max(r.height, 1), false);
    camera.aspect = Math.max(r.width, 1) / Math.max(r.height, 1);
    camera.updateProjectionMatrix();
  }

  function frame() {
    requestAnimationFrame(frame);
    if (paused || !visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = performance.now() / 1000;

    if (!reduce) {
      const swing = Math.sin(t * 0.9) * 0.07 + Math.sin(t * 0.31) * 0.03;
      badgePivot.rotation.z = swing;
      buildLanyard();
      cards.forEach((c, i) => {
        c.rotation.z = (i % 2 ? 1 : -1) * 0.008 + Math.sin(t * 0.5 + i) * 0.004;
      });
      lid.rotation.x = -0.24 + Math.sin(t * 0.4) * 0.004;
    }

    frames++;
    if (!degraded && frames > 90) {
      const avg = (performance.now() - tStart) / frames;
      if (avg > 1000 / 45) {
        degraded = true;
        renderer.shadowMap.enabled = false;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.2));
        scene.traverse((o) => { if (o.isMesh && o.material) o.material.needsUpdate = true; });
        resize();
      }
    }

    dust.rotation.y += dt * 0.02;
    dust.position.y = Math.sin(t * 0.3) * 0.12;

    camera.lookAt(lookAt);
    renderer.render(scene, camera);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.02 }).observe(stage);
  }
  document.addEventListener('visibilitychange', () => { paused = document.hidden; });
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize', resize);

  /* ---------------- boot ---------------- */
  const load = (window.CV && window.CV.loadRepos)
    ? window.CV.loadRepos().then((res) => (res && res.repos) ? res.repos : [])
    : Promise.resolve([]);

  load.then((repos) => {
    if (!repos || !repos.length) { bail('nodata'); return; }
    window.__cvRepos = repos;
    buildCards(repos);
    resize();
    goTo(0, true);
    document.documentElement.setAttribute('data-3d', 'on');
    frame();
  }).catch(() => bail('error'));

  window.CVScene = {
    setPaused(v) { paused = !!v; },
    goTo: goTo,
    reset() { goTo(0); }
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
