// Every visit: the Ball Knight rolls along a level road past the projects, through the castle gate, onto the page.
// The camera only slides sideways, never turns or tilts, so that nobody gets dizzy. It lingers at each big screen,
// where the title picture gives way to a few seconds of that game being played.
// The page itself lies under this canvas. The gateway is drawn as a hole, so what shows behind the opening doors is the real site.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeCast } from './cast.js';

const GAP = 19, SCALE = 4.2; // metres between projects, castle size
const PROJECTS = [ // in the order they were made
  { title: 'maple_title', play: 'maple', name: '메이플 서바이버', when: '2026.04', line: '사방에서 몰려오는 몬스터를 20웨이브 버티는 생존 게임', sky: [0x2f98d6, 0xffe6a8, 0xcf8a3c, 0xff8a1a], stars: 0 },
  { title: 'lg_title', play: 'gladiator', name: '라스트 글래디에이터', when: '2026.05.28 ~ 06.26', line: '0.4초 안에 받아치는 패링 액션', sky: [0x7c4a26, 0xf4d3a0, 0xb48c58, 0xff3a2a], stars: 0 },
  { title: 'wc_title', play: 'chronicle', name: '위치 크로니클', when: '2026.06.29 ~ 08.14', line: '농사와 낚시, 연금술에 마법 전투까지 있는 3D 라이프 시뮬레이션', sky: [0x141a52, 0x8d7be6, 0x3c7a6c, 0xc0a8ff], stars: 1 },
  { title: 'kingdom_title', play: 'kingdom', name: '작은 왕국', when: '2026.08.25 ~ 09.06', line: '레벨업 없이 합성만으로 강해지는 타워 디펜스', sky: [0x3f9fe0, 0xe2f6ff, 0x74c24c, 0xffd84a], stars: 0 },
  { title: 'mawang_title_v2', play: 'mawang', name: '용사 때문에 레벨업', when: '2026.09.07 ~ 10.16', line: '마왕이 되어 쳐들어오는 용사를 막는 역방향 타워 디펜스', sky: [0x24081a, 0xc8343a, 0x9a4a56, 0xff5a3a], stars: 0.3 },
  { title: 'reborn_title', play: 'reborn', name: '환생했더니 무기였습니다', when: '2026.11.24 ~ 12.03', line: '원시부터 미래까지, 다섯 시대의 무기로 다시 태어나는 RPG', sky: [0x14257a, 0x7fdcff, 0x3f9a78, 0x5af0e0], stars: 0.6 },
  { title: 'ball_knight_title_v4', play: 'ballknight', name: '볼 나이트', when: '2026.12.09 ~ 개발 중', line: '공이 된 용사가 여섯 월드를 구르는 로그라이트 핀볼', sky: [0x1f5a80, 0xffc78a, 0x5f9a4a, 0xffc63d], stars: 0 },
];
const DUSK = { sky: [0x1a1038, 0xff9466, 0x4d4670, 0xffc63d], stars: 0.8 };
const at = i => i * GAP, which = play => PROJECTS.findIndex(p => p.play === play), GATE = at(PROJECTS.length - 1) + 22, WIDE = 15, HIGH = WIDE * 9 / 16, SCREEN_Y = 2.1 + HIGH / 2, SCREEN_Z = -3, EYE = 4.75;

const root = document.documentElement, box = document.getElementById('intro');
if (box && root.classList.contains('intro-on')) run().catch(finish);

function finish() {
  if (!root.classList.contains('intro-on')) return;
  root.classList.remove('intro-on');
  box.remove();
  window.introOver();
}

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => x * x * (3 - 2 * x), step = (x, a, b) => ease(clamp((x - a) / (b - a)));
const noise = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }; // the same road every time

// Where the camera is at which moment: it eases between a slow drift in front of a screen and a walk to the next one.
const START = -9, STEP = 0.05, times = [0];
function speed(u) {
  let v = 10.5;
  PROJECTS.forEach((_, i) => { const d = Math.abs(u - at(i)); v = Math.min(v, 2.9 + 7.6 * step(d, 1.4, 7)); });
  return Math.min(v, 1.5 + 3 * (u - START)) * (1 - 0.88 * step(u, GATE - 8, GATE));
}
for (let u = START; u < GATE; u += STEP) times.push(times[times.length - 1] + STEP / speed(u));
const RIDE = times[times.length - 1], LENGTH = RIDE + 1.9;
const whenAt = u => times[Math.round(clamp((u - START) / STEP, 0, times.length - 1))];
function whereAt(t) {
  let lo = 0, hi = times.length - 1; if (t <= 0) return START; if (t >= times[hi]) return GATE;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (times[m] > t) hi = m; else lo = m; }
  return START + (lo + (t - times[lo]) / (times[hi] - times[lo])) * STEP;
}

async function run() {
  document.getElementById('intro-skip').onclick = finish;
  addEventListener('keydown', e => { if (e.key === 'Escape') finish(); }, { once: true });

  const film = window.introFilm; // set by the script that records the preview, which asks for frames one by one
  const load = new THREE.TextureLoader();
  const pixels = async (name, x = 1, y = x) => {
    const t = await load.loadAsync(name);
    t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y);
    return t;
  };
  const ready = Promise.all([
    new GLTFLoader().loadAsync('intro/intro.glb'), pixels('intro/grass.png', 200), pixels('intro/planks.png'), pixels('intro/blocks.png', 90, 1.5),
    load.loadAsync('intro/cast.webp'),
    Promise.all(PROJECTS.map(p => load.loadAsync('img/' + p.title + '.webp'))),
  ]);
  const late = new Promise((_, no) => setTimeout(() => no(new Error('slow network')), film ? 60000 : 6000)); // nobody should wait for a greeting
  const [gltf, grass, wood, stone, castSheet, pictures] = await Promise.race([ready, late]);
  if (!root.classList.contains('intro-on')) return; // skipped while loading

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: !!film });
  renderer.setPixelRatio(Math.min(1.75, devicePixelRatio));
  renderer.setClearColor(0, 0);
  box.prepend(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.05, 700);
  scene.fog = new THREE.Fog(0xffffff, 30, 170);
  const air = new THREE.HemisphereLight(0xffffff, 0x8a86a8, 2.4), sun = new THREE.DirectionalLight(0xfff0d8, 1.8);
  sun.position.set(-6, 9, 7); scene.add(air, sun);

  const matte = o => new THREE.MeshLambertMaterial(o), flat = o => new THREE.MeshBasicMaterial({ fog: false, ...o });
  const add = (geometry, material, x, y, z, parent = scene) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); parent.add(m); return m; };
  const paints = {};
  const part = (name, x, y, z, size, turn = 0) => {
    const m = gltf.scene.getObjectByName(name).clone();
    m.material = paints[name] ||= matte({ map: m.material.map, flatShading: true });
    m.position.set(x, y, z); m.scale.setScalar(size); m.rotation.y = turn; scene.add(m);
    return m;
  };

  // sky: dithered bands of colour with far hills, in the colours of the project being passed
  const sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { high: { value: new THREE.Color() }, low: { value: new THREE.Color() }, land: { value: new THREE.Color() }, stars: { value: 0 }, grain: { value: 3 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 high, low, land; uniform float stars, grain;
      float bayer(vec2 p){ vec2 a = mod(p, 2.), b = mod(floor(p / 2.), 2.); return (4. * mod(2. * a.x + 3. * a.y, 4.) + mod(2. * b.x + 3. * b.y, 4.) + .5) / 16.; }
      float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
      void main(){
        vec3 n = normalize(d); float turn = atan(n.x, -n.z), up = n.y;
        float b = bayer(floor(gl_FragCoord.xy / grain)), k = clamp(up * 1.7, 0., 1.);
        vec3 c = mix(low, high, floor(k * 7. + b) / 7.);
        vec2 sun = vec2(turn + .32, up - .2); float r = length(floor(sun * 90.) / 90.);
        c = mix(c, mix(low, vec3(1., .95, .8), .8), step(r, .06));
        vec2 cell = floor(vec2(turn, up) * 60.); c += stars * step(.985, rnd(cell)) * step(.12, up) * vec3(.8, .85, 1.);
        float x = floor(turn * 80.) / 80.;
        float far = .05 + .03 * sin(x * 7.) + .02 * sin(x * 17. + 2.), near = .02 + .025 * sin(x * 11. + 4.) + .012 * sin(x * 31.);
        c = mix(c, mix(low, high, .35), step(up, far)); c = mix(c, mix(low, land, .55), step(up, near));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const dome = add(new THREE.SphereGeometry(500, 48, 24), sky, 0, 0, 0); dome.renderOrder = -1; dome.frustumCulled = false;
  const ground = add(new THREE.PlaneGeometry(800, 800), matte({ map: grass }), GATE / 2, 0, 0); ground.rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(GATE + 120, 3.4), matte({ map: stone }), GATE / 2, 0.02, 0.6).rotation.x = -Math.PI / 2;

  // the colours slide from one project's to the next halfway between them
  const palettes = [...PROJECTS, DUSK].map(p => ({ c: p.sky.map(h => new THREE.Color(h)), stars: p.stars })), now = [0, 1, 2, 3].map(() => new THREE.Color());
  const mood = u => {
    const f = clamp(u / GAP, 0, palettes.length - 1), i = Math.min(palettes.length - 2, Math.floor(f)), k = step(f - i, 0.25, 0.75);
    now.forEach((c, n) => c.lerpColors(palettes[i].c[n], palettes[i + 1].c[n], k));
    return palettes[i].stars + (palettes[i + 1].stars - palettes[i].stars) * k;
  };

  // the screen of every project: the title picture, with the game being played fading in over it
  const timber = matte({ map: wood, color: 0xe0935a }), sheet = new THREE.PlaneGeometry(WIDE, HIGH);
  const boards = PROJECTS.map((p, i) => {
    const map = pictures[i], shape = map.image.width / map.image.height * 9 / 16; // the picture fills the screen, what does not fit is cut off
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.repeat.set(Math.min(1, 1 / shape), Math.min(1, shape)); map.offset.set((1 - map.repeat.x) / 2, (1 - map.repeat.y) * 0.93);
    add(new THREE.BoxGeometry(WIDE + 0.8, HIGH + 0.8, 0.4), timber, at(i), SCREEN_Y, SCREEN_Z - 0.25);
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.6, 3, 0.6), timber, at(i) + s * WIDE * 0.38, 1.1, SCREEN_Z - 0.6);
    add(sheet, flat({ map }), at(i), SCREEN_Y, SCREEN_Z);
    const video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: i < 2 || film ? 'auto' : 'none', src: `intro/play/${p.play}.mp4` });
    const moving = new THREE.VideoTexture(video); moving.colorSpace = THREE.SRGBColorSpace;
    const play = add(sheet, flat({ map: moving, transparent: true, opacity: 0 }), at(i), SCREEN_Y, SCREEN_Z + 0.02); play.visible = false;
    return { video, play, from: whenAt(at(i) - 3.2), went: false };
  });

  // what happens in front of each screen. Ball Knight's own scene is in 3D: one monster of every world, and balls bouncing between them.
  const cast = makeCast(castSheet, scene, play => at(which(play)), SCREEN_Z + 1.5), arrives = PROJECTS.map((_, i) => whenAt(at(i) - 8));
  const home = at(which('ballknight')), monsters = [['MushDrummer', -4.6, 1.8], ['DrumBones', -2.2, 1.55], ['DiverOctopus', 0.2, 1.8], ['YetiCub', 2.5, 2.1], ['ForgeSalamander', 4.8, 1.8], ['DemonKing', 8, 0.95]].map(([n, x, size]) => ({ m: part(n, home + x, 0, SCREEN_Z + 1.6, size), x, size }));
  const BEAT = 0.62, balls = [0, 2, 4].map(first => ({ m: part('KnightBall', 0, 0, 0, 0.62), first })), END = monsters.length - 1;
  const bounce = n => { const k = ((n % (2 * END)) + 2 * END) % (2 * END); return k > END ? 2 * END - k : k; }; // there and back along the row
  const TOP = [1.8, 1.9, 1.9, 1.75, 1.85, 3.1];
  const pinball = t => {
    const hit = monsters.map(() => 0);
    balls.forEach(({ m, first }) => {
      const n = t / BEAT + first, i = Math.floor(n), c = n - i, a = bounce(i), b = bounce(i + 1);
      m.position.set(home + monsters[a].x + (monsters[b].x - monsters[a].x) * c, TOP[a] + (TOP[b] - TOP[a]) * c + 0.3 + 4 * c * (1 - c), SCREEN_Z + 1.9); m.rotation.set(0, 0, -t * 9);
      hit[a] = Math.max(hit[a], 1 - c * 2.6);
    });
    monsters.forEach(({ m, size }, i) => { const k = Math.max(0, hit[i]); m.scale.set(size * (1 + 0.2 * k), size * (1 - 0.24 * k), size * (1 + 0.2 * k)); m.rotation.z = 0.05 * Math.sin(t * 4 + i); });
  };
  // behind the screens, what grows or stands in that game's world
  const rock = matte({ map: stone.clone(), color: 0xe6cfa6 }), thorn = matte({ color: 0x5a2436, flatShading: true }), crystal = matte({ color: 0x6fe6e0, emissive: 0x1f6f78, flatShading: true });
  rock.map.repeat.set(3, 1); rock.map.needsUpdate = true;
  const column = new THREE.CylinderGeometry(0.75, 0.85, 1, 10), slab = new THREE.BoxGeometry(2.3, 0.5, 2.3), spike = new THREE.ConeGeometry(0.8, 1, 5), gemstone = new THREE.OctahedronGeometry(1);
  const props = {
    maple: (x, z, r) => part('HollowLog', x, 0, z, 2.2 + r, r * 6),
    gladiator: (x, z, r) => { const h = 4 + 5 * r; add(column, rock, x, h / 2, z).scale.y = h; add(slab, rock, x, h + 0.2, z); add(slab, rock, x, 0.2, z); },
    chronicle: (x, z, r) => part('MapHouse0', x, 0, z, 1.5 + 0.6 * r, r - 0.5),
    kingdom: (x, z, r) => part('MapHouse0', x, 0, z, 1.3 + 0.5 * r, 0.5 - r),
    mawang: (x, z, r) => { const h = 3 + 5 * r, m = add(spike, thorn, x, h / 2 - 0.2, z); m.scale.y = h; m.rotation.set(0, r * 9, (r - 0.5) * 0.5); },
    reborn: (x, z, r) => { const m = add(gemstone, crystal, x, 1.4 + r, z); m.scale.set(0.8 + 0.5 * r, 2 + 1.6 * r, 0.8 + 0.5 * r); m.rotation.set(0, r * 9, (r - 0.5) * 0.6); },
    ballknight: (x, z, r) => part('KitFern', x, 0, z, 2 + 2 * r, r * 9),
  };
  PROJECTS.forEach((p, i) => { for (let k = 0; k < 7; k++) { const r = noise(i * 9 + k), x = at(i) - GAP / 2 + (k + 0.5) * GAP / 7; if (GATE - x > 9) props[p.play](x + r, -9 - 14 * noise(i * 7 + k + 50), r); } });

  // the castle, and in its gateway two doors in front of the hole
  const FLOOR = 0.32 * SCALE, back = -5.5, face = back + 0.78 * SCALE;
  part('MapCastle', GATE, 0, back, SCALE); for (const s of [-1, 1]) part('MapLantern', GATE + s * 4.6, 0, face + 1, 2.4);
  const W = 0.5 * SCALE, H = 0.9 * SCALE;
  const arch = (x0, x1) => {
    const s = new THREE.Shape(), top = x => H + Math.sqrt(Math.max(0, W * W - x * x)) * 0.5;
    s.moveTo(x0, 0); s.lineTo(x1, 0);
    for (let k = 0; k <= 12; k++) { const x = x1 + (x0 - x1) * k / 12; s.lineTo(x, top(x)); }
    return s;
  };
  const hole = add(new THREE.ShapeGeometry(arch(-W, W)), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, blending: THREE.NoBlending, fog: false }), GATE, FLOOR, face); hole.renderOrder = 5;
  const doors = [-1, 1].map(s => {
    const hinge = new THREE.Group(); hinge.position.set(GATE + s * W, FLOOR, face + 0.06); scene.add(hinge);
    add(new THREE.ExtrudeGeometry(arch(Math.min(0, s * W), Math.max(0, s * W)), { depth: 0.14, bevelEnabled: false }), matte({ map: wood, color: 0xd0793f }), -s * W, 0, 0, hinge);
    const iron = matte({ color: 0x57506e });
    for (const y of [0.35, H * 0.62]) add(new THREE.BoxGeometry(W * 0.94, 0.22, 0.22), iron, -s * W / 2, y + 0.1, 0.08, hinge);
    add(new THREE.TorusGeometry(0.15, 0.045, 6, 12), matte({ color: 0xf0b13c }), -s * W * 0.84, H * 0.42, 0.24, hinge);
    return { hinge, s };
  });

  const ball = part('KnightBall', 0, 0, 0, 2); ball.geometry.computeBoundingBox();
  ball.geometry = ball.geometry.clone().translate(...ball.geometry.boundingBox.getCenter(new THREE.Vector3()).negate().toArray());

  const title = document.getElementById('intro-title'), [name, period, line] = title.children; let shown = -1, far = 1;
  const fit = () => {
    renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); sky.uniforms.grain.value = Math.max(2, Math.round(innerHeight * renderer.getPixelRatio() / 300));
    far = Math.max((WIDE + 1.2) / cam.aspect, 14.4) / 2 / Math.tan(Math.PI / 9); // as close as the whole screen, or its height with the road, allows
  };
  fit(); addEventListener('resize', fit);
  pictures.forEach(p => renderer.initTexture(p)); // so that no picture stutters into view
  renderer.compile(scene, cam);

  const turn = new THREE.Quaternion(), axis = new THREE.Vector3(), mouth = FLOOR + H * 0.6, opening = whenAt(GATE - 5), R = 1.02;
  function frame(t) {
    const u = whereAt(t), into = step(t, RIDE - 0.1, LENGTH - 0.05), enter = step(t, RIDE - 0.9, RIDE + 0.7);
    cam.position.set(u, EYE + (mouth - EYE) * into, SCREEN_Z + far + (face + 0.07 - SCREEN_Z - far) * into); // straight on, always
    sky.uniforms.stars.value = mood(u); sky.uniforms.high.value.copy(now[0]); sky.uniforms.low.value.copy(now[1]); sky.uniforms.land.value.copy(now[2]);
    scene.fog.color.copy(now[1]); ground.material.color.copy(now[2]).multiplyScalar(1.7); air.color.copy(now[1]).lerp(new THREE.Color(0xffffff), 0.6); dome.position.copy(cam.position);

    // the ball rolls a little ahead, then turns into the gateway
    const x = u + 1.6 * (1 - step(u, GATE - 7, GATE - 1)), z = 0.6 - enter * 4;
    ball.position.set(x, R + FLOOR * step(enter, 0.1, 0.5), z);
    ball.quaternion.setFromAxisAngle(axis.set(1, 0, 0), (z - 0.6) / R).multiply(turn.setFromAxisAngle(axis.set(0, 0, 1), -x / R)); ball.visible = enter < 1;
    PROJECTS.forEach((p, i) => cast(p.play, t - arrives[i], Math.abs(u - at(i)) < 15)); pinball(t);

    let near = -1; const seeks = [];
    boards.forEach((b, i) => {
      const d = u - at(i), on = d > -13 && d < 13, k = step(t, b.from, b.from + 0.45);
      if (Math.abs(d) < 7) near = i;
      if (d > -GAP * 1.6 && b.video.preload === 'none') b.video.preload = 'auto';
      if (film) { if (on && k > 0) seeks.push(new Promise(ok => { b.video.onseeked = ok; b.video.currentTime = (t - b.from) % b.video.duration + 0.001; })); }
      else if (on && k > 0 && !b.went) { b.went = true; b.video.play().catch(() => {}); } // a browser that refuses keeps the title picture
      else if (!on && b.went && !b.video.paused) b.video.pause();
      b.play.visible = on && k > 0 && (film || (b.video.readyState >= 2 && b.video.currentTime > 0)); b.play.material.opacity = k;
    });
    for (const d of doors) d.hinge.rotation.y = d.s * 1.95 * step(t, opening, opening + 1.5);
    if (near !== shown) { shown = near; if (near >= 0) { name.textContent = PROJECTS[near].name; period.textContent = '개발 기간 ' + PROJECTS[near].when; line.textContent = PROJECTS[near].line; title.style.setProperty('--tint', '#' + PROJECTS[near].sky[3].toString(16).padStart(6, '0')); } title.classList.toggle('on', near >= 0); }
    if (film) return Promise.all(seeks).then(() => { boards.forEach(b => { if (b.play.visible) b.play.material.map.needsUpdate = true; }); renderer.render(scene, cam); });
    renderer.render(scene, cam);
  }
  const end = () => { boards.forEach(b => { b.video.pause(); b.video.removeAttribute('src'); b.video.load(); }); renderer.dispose(); };

  frame(0);
  box.classList.add('intro-ready');
  if (film) { film({ frame, finish, LENGTH, stops: PROJECTS.map((_, i) => whenAt(at(i))) }); return; }
  let start = 0, last = 0;
  requestAnimationFrame(function tick(now) {
    if (!root.classList.contains('intro-on')) { end(); return; }
    start += last ? Math.min(50, now - last) : 0; last = now; // a stall slows the ride down instead of skipping part of it
    if (start / 1000 >= LENGTH) { finish(); end(); return; }
    frame(start / 1000); requestAnimationFrame(tick);
  });
}
