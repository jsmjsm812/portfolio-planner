// The little scenes played on the grass in front of each screen, with that game's own characters, items and effects.
// All of them are flat pictures cut from one sheet, cast.webp. A scene is a list of actors, each with a function that says where it is at which second.
import * as THREE from 'three';

const SHEET = {mush: [1591, 1039, 64, 64, 3], horn: [0, 405, 181, 182, 4], stump: [1279, 1039, 74, 77, 4], golem: [0, 591, 175, 158, 4], gun1: [1795, 1039, 97, 59, 1], gun2: [241, 1136, 87, 32, 1], gun3: [61, 1136, 76, 49, 1], gem: [332, 1136, 18, 30, 1], gladA: [0, 211, 166, 190, 12], gladB: [740, 405, 151, 182, 6], ariel: [211, 0, 83, 200, 6], laia: [733, 0, 68, 200, 4], fay: [1021, 0, 79, 200, 5], selene: [1436, 0, 109, 200, 3], pumpkin: [388, 1039, 98, 90, 1], carrot: [490, 1039, 75, 90, 1], wheat: [569, 1039, 65, 90, 1], tomato: [638, 1039, 92, 90, 1], carp: [734, 1039, 121, 84, 1], octo: [859, 1039, 77, 84, 1], dragon: [940, 1039, 153, 84, 1], pot1: [1097, 1039, 62, 84, 1], pot2: [1163, 1039, 50, 84, 1], pot3: [1217, 1039, 58, 84, 1], king: [716, 591, 148, 150, 1], knight: [868, 591, 143, 150, 3], archer: [1309, 591, 132, 150, 2], wizard: [1581, 591, 145, 150, 2], goblin: [1879, 591, 131, 150, 1], bones: [0, 753, 137, 150, 1], wolf: [1707, 907, 201, 111, 1], orc: [141, 753, 136, 150, 1], cyclops: [281, 753, 149, 150, 1], dem1: [434, 753, 137, 128, 1], dem2: [575, 753, 169, 128, 1], dem3: [748, 753, 121, 128, 1], dem4: [873, 753, 133, 128, 1], her1: [1010, 753, 145, 128, 1], her2: [1159, 753, 119, 128, 1], her3: [1282, 753, 116, 128, 1], her4: [1402, 753, 121, 128, 1], stone_axe: [1527, 753, 103, 128, 1], longsword: [1634, 753, 142, 128, 1], musket: [1780, 753, 144, 128, 1], railgun: [0, 907, 144, 128, 1], lightsaber: [148, 907, 142, 128, 1], warhammer: [294, 907, 132, 128, 1], mon_slime: [430, 907, 189, 128, 1], mon_mushroom: [623, 907, 126, 128, 1], mon_cerberus: [753, 907, 139, 128, 1], mon_mimic: [896, 907, 165, 128, 1], mon_nebula_jelly: [1065, 907, 105, 128, 1], sp_fire: [1174, 907, 120, 128, 1], sp_ice: [1298, 907, 144, 128, 1], sp_shadow: [1446, 907, 139, 128, 1], sp_thunder: [1589, 907, 114, 128, 1], hit: [0, 1039, 93, 93, 4], shot: [1896, 1039, 57, 57, 1], bolt: [1957, 1039, 57, 57, 1], fire: [0, 1136, 57, 57, 1], rune: [0, 0, 207, 207, 1], shade: [141, 1136, 96, 36, 1]}; // name: x, y, width, height, frames side by side
const TAU = Math.PI * 2, wrap = x => x - Math.floor(x), clamp = x => Math.min(1, Math.max(0, x)), hop = x => Math.abs(Math.sin(x)), arc = x => 4 * x * (1 - x);
const pop = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; // grows a little too far, then settles
const HIT = 0.28; // seconds a hit flash lasts
const flash = (o, age, size = 1) => { o.k = age >= 0 && age < HIT ? size : 0; o.f = Math.floor(clamp(age / HIT) * 3.99); };

// add(sprite, height in metres, (o, s) => sets o.x, o.y and, where needed, o.z depth, o.f frame, o.flip, o.r turn, o.k size)
const SCENES = {
  maple(add) { // the mushroom stands its ground with guns circling it, while stumps, mushrooms and a golem close in
    const shots = 0.42, HOME = -2.6;
    add('mush', 1.7, (o, s) => { o.x = HOME; o.f = s * 6; o.flip = true; o.y = 0.12 * hop(s * 6); });
    ['gun1', 'gun2', 'gun3'].forEach((g, n) => add(g, 0.62, (o, s) => { const a = s * 1.6 + n * TAU / 3, kick = n ? 0 : 0.16 * (1 - wrap(s / shots)); o.x = HOME + 1.5 * Math.cos(a) - kick; o.y = 0.9 + 0.55 * Math.sin(a); o.z = 0.3 * Math.sin(a) + 0.05; }));
    [['stump', 1.7, 0], ['horn', 1.6, 0.27], ['stump', 1.7, 0.52], ['golem', 2.9, 0.76]].forEach(([m, h, from]) => {
      const life = s => wrap(s / 4.4 + from), fall = 0.78, x = c => 10.5 - 10 * Math.min(c, fall) / fall;
      add(m, h, (o, s) => { const c = life(s); o.x = x(c); o.f = s * 7; o.y = 0.08 * hop(s * 9); o.k = c < fall ? 1 : 1 - clamp((c - fall) / 0.03); o.z = from; });
      add('hit', 2, (o, s) => { const c = life(s); o.x = x(c); o.y = 0.2; o.z = from + 0.1; flash(o, (c - fall) * 4.4); });
      add('gem', 0.7, (o, s) => { const c = (life(s) - fall) / (1 - fall); o.x = x(1); o.y = 1.1 * arc(clamp(c * 1.6)); o.k = c > 0 ? pop(c * 6) : 0; o.z = from; });
    });
    for (let n = 0; n < 3; n++) add('shot', 0.55, (o, s) => { const c = wrap(s / (shots * 3) + n / 3); o.x = HOME + 1.4 + 6.5 * c; o.y = 0.75; o.z = 0.2; });
  },
  gladiator(add) { // two swordsmen trade blows, sparks where the blade meets the shield
    const beat = 1.05;
    add('gladB', 2.6, (o, s) => { const c = wrap(s / beat); o.x = 2.7 - 0.28 * Math.exp(-7 * wrap(c + 0.6)); o.f = c < 0.35 ? c * 14 : 5; });
    add('gladA', 3, (o, s) => { const c = s / beat / 4; o.x = 5.1 - 0.35 * Math.sin(Math.PI * wrap(s / beat)); o.f = wrap(c) * 12; });
    add('hit', 1.7, (o, s) => { o.x = 3.85; o.y = 0.8; o.z = 0.3; flash(o, (wrap(s / beat) - 0.4) * beat); });
    for (let n = 0; n < 6; n++) add('shot', 0.3, (o, s) => { const c = (wrap(s / beat) - 0.4) / 0.45, a = n * 1.13 + 0.4; o.k = c > 0 && c < 1 ? 1 - c : 0; o.x = 3.85 + 1.9 * c * Math.cos(a); o.y = 1.6 + 1.3 * c * Math.sin(a) - 1.6 * c * c; o.z = 0.35; });
    add('gladB', 2.6, (o, s) => { o.x = -2.4; o.flip = true; o.f = 2 + 2 * hop(s * 1.5); o.z = -0.2; }); // the next one waits for his turn
    add('gladA', 3, (o, s) => { o.x = 8.6; o.f = Math.floor(wrap(s / 3) * 2) * 10; o.z = -0.2; });
  },
  chronicle(add) { // Ariel casts, Laia fishes, and the field between them ripens
    const HOME = -2.8;
    add('rune', 2.9, (o, s) => { o.x = HOME; o.y = -0.1; o.r = s * 0.9; o.k = pop(s); o.z = -0.3; });
    add('ariel', 2.5, (o, s) => { o.x = HOME; o.f = s * 3; o.y = 0.18 + 0.12 * Math.sin(s * 2); });
    ['pot1', 'pot2', 'pot3'].forEach((p, n) => add(p, 0.75, (o, s) => { const a = s * 1.3 + n * TAU / 3; o.x = HOME + 1.65 * Math.cos(a); o.y = 1.3 + 0.35 * Math.sin(a); o.z = 0.5 * Math.sin(a); o.k = pop(s - 0.3 * n); }));
    ['carrot', 'tomato', 'wheat', 'pumpkin'].forEach((p, n) => add(p, 1.05, (o, s) => { const c = wrap(s / 3.6 - n * 0.09); o.x = -0.4 + n * 1.15; o.k = c < 0.8 ? pop(c * 5) : 1 - clamp((c - 0.8) * 8); o.y = c < 0.8 ? 0.05 * hop(s * 3 + n) : 9 * (c - 0.8); o.z = 0.1 * (n % 2); }));
    add('laia', 3.1, (o, s) => { o.x = 5; o.flip = true; o.f = s * 4; });
    ['carp', 'octo', 'dragon'].forEach((p, n) => add(p, 0.95, (o, s) => { const c = wrap(s / 3 + n / 3) * 1.5; o.x = 8.6 - 2.6 * c; o.y = 2.6 * arc(clamp(c)); o.r = 0.9 - 1.8 * c; o.k = c < 1 ? 1 : 0; o.z = 0.3; }));
    add('fay', 2.5, (o, s) => { o.x = 8.4; o.f = s * 3; });
    add('selene', 2.4, (o, s) => { o.x = -5.6; o.flip = true; o.f = s * 2; });
  },
  kingdom(add) { // two knights merge into the king, then the line holds against a march of goblins
    const T = 4.6, joined = 0.24, t = s => wrap(s / T);
    for (const d of [-1, 1]) add('knight', 1.7, (o, s) => { const c = t(s) / joined; o.x = -1.6 + d * 1.3 * (1 - clamp(c) ** 2); o.y = 0.5 * arc(clamp(c)); o.k = c < 1 ? pop(c * 4) : 0; });
    add('king', 2.4, (o, s) => { const c = t(s) - joined; o.x = -1.6; o.k = pop(c * 7); o.y = 0.1 * hop(s * 5); });
    add('hit', 3, (o, s) => { o.x = -1.6; o.y = 0; o.z = 0.2; flash(o, (t(s) - joined) * T); });
    add('wizard', 1.8, (o, s) => { const c = wrap(s / 0.9); o.x = 0.6; o.f = c < 0.3 ? 1 : 0; o.z = -0.3; });
    add('archer', 1.7, (o, s) => { const c = wrap(s / 0.9 + 0.5); o.x = -3.7; o.f = c > 0.6 ? 1 : 0; o.z = -0.2; });
    add('knight', 1.7, (o, s) => { const c = wrap(s / 0.8); o.x = 2.2 + 0.35 * Math.sin(Math.PI * clamp(c * 2)); o.f = c < 0.25 ? 1 : c < 0.55 ? 2 : 0; o.z = 0.2; });
    ['goblin', 'bones', 'orc', 'cyclops', 'wolf'].forEach((m, n) => {
      const from = n / 5, life = s => wrap(s / 5 + from), x = c => 11 - 7.6 * Math.min(1, c / 0.85);
      add(m, m === 'cyclops' ? 2.2 : m === 'wolf' ? 1.3 : 1.75, (o, s) => { const c = life(s), gone = clamp((c - 0.85) / 0.12); o.x = x(c) + 1.6 * gone; o.y = 0.16 * hop(s * 8 + n) + 1.5 * arc(gone); o.r = (0.09 * Math.sin(s * 8 + n)) - 2 * gone; o.flip = true; o.k = gone < 1 ? 1 : 0; o.z = 0.12 * n; });
      add('hit', 1.6, (o, s) => { const c = life(s); o.x = 3.6; o.y = 0.3; o.z = 0.7; flash(o, (c - 0.85) * 5); });
    });
    for (let n = 0; n < 2; n++) add('bolt', 0.6, (o, s) => { const c = wrap(s / 0.9 - 0.15); o.x = 1.3 + 4.5 * c - n * 0.35; o.y = 1; o.k = c < 0.95 ? 1 - n * 0.4 : 0; o.z = 0.4; });
  },
  mawang(add) { // heroes storm the castle road, demons throw them back, fire falls on the rest
    ['dem1', 'dem2', 'dem3', 'dem4'].forEach((m, n) => add(m, 2, (o, s) => { const c = wrap(s / 1.1 + n * 0.37); o.x = -3.8 + n * 1.45 + 0.7 * Math.sin(Math.PI * clamp(c * 2.4)); o.y = 0.25 * arc(clamp(c * 2.4)); o.r = -0.25 * arc(clamp(c * 2.4)); o.flip = true; o.z = 0.25 * (n % 2); }));
    ['her1', 'her2', 'her3', 'her4', 'her1'].forEach((m, n) => {
      const life = s => wrap(s / 3.4 + n / 5), hitAt = 0.62, x = c => 11 - 8.6 * Math.min(1, c / hitAt);
      add(m, 1.9, (o, s) => { const c = life(s), back = clamp((c - hitAt) / 0.3); o.x = x(c) + 5 * back; o.y = back ? 3 * arc(back) : 0.18 * hop(s * 9 + n); o.r = back ? -7 * back : 0.08 * Math.sin(s * 9 + n); o.k = back < 1 ? 1 : 0; o.z = 0.15 * n; });
      add('hit', 1.9, (o, s) => { const c = life(s); o.x = 2.4; o.y = 0.4; o.z = 0.9; flash(o, (c - hitAt) * 3.4); });
    });
    [5.2, 7.4, 6.2].forEach((x, n) => {
      const life = s => wrap(s / 2.1 + n / 3) * 2.1, land = 0.7;
      add('fire', 1.5, (o, s) => { const c = life(s) / land; o.x = x + 2.4 * (1 - c); o.y = 6 * (1 - c); o.k = c < 1 ? 1 : 0; o.r = s * 9; o.z = 0.5; });
      add('hit', 3, (o, s) => { o.x = x; o.y = -0.2; o.z = 0.55; flash(o, life(s) - land); });
    });
  },
  reborn(add) { // one soul, weapon after weapon: each age's blade circles in, strikes, and gives way to the next
    const arms = ['stone_axe', 'longsword', 'musket', 'railgun', 'lightsaber', 'warhammer'], HOME = -2.2;
    add('rune', 2.6, (o, s) => { o.x = HOME; o.r = -s * 1.2; o.k = pop(s * 2); o.z = -0.6; });
    arms.forEach((m, n) => add(m, 1.35, (o, s) => { const a = s * 1.5 + n * TAU / arms.length; o.x = HOME + 2 * Math.cos(a); o.y = 1 + 0.65 * Math.sin(a); o.z = 0.5 * Math.sin(a); o.r = a - 0.8; o.k = pop(s * 3 - n * 0.4); }));
    add('longsword', 1.9, (o, s) => { const c = wrap(s / 1.2), k = clamp(c * 2.5); o.x = HOME + 1 + 4.6 * (c < 0.5 ? k : 1 - clamp((c - 0.5) * 2.4)); o.y = 0.5 + 0.9 * arc(clamp(c)); o.r = -TAU * 2 * k; o.z = 0.6; });
    ['mon_slime', 'mon_cerberus', 'mon_mushroom', 'mon_mimic', 'mon_nebula_jelly'].forEach((m, n) => {
      const life = s => wrap(s / 6 + n / 5), hitAt = 0.72, x = c => 10.5 - 7 * Math.min(1, c / hitAt);
      add(m, n === 1 ? 2.2 : 1.7, (o, s) => { const c = life(s), out = clamp((c - hitAt) / 0.1); o.x = x(c) + out; o.y = 0.3 * hop(s * 5 + n) + (n === 4 ? 0.6 : 0); o.k = 1 - out; o.r = -out; o.z = 0.1 * n; });
      add('hit', 2.3, (o, s) => { const c = life(s); o.x = 3.5; o.y = 0; o.z = 0.8; flash(o, (c - hitAt) * 6); });
    });
    ['sp_fire', 'sp_ice', 'sp_thunder', 'sp_shadow'].forEach((m, n) => add(m, 0.95, (o, s) => { o.x = 0.4 + n * 2.1; o.y = 2.4 + 0.25 * Math.sin(s * 2.6 + n * 1.7); o.z = -0.3; o.k = pop(s * 2 - n * 0.35); }));
  },
};

export function makeCast(texture, parent, whereIs, z) {
  texture.colorSpace = THREE.SRGBColorSpace; texture.magFilter = THREE.NearestFilter; texture.minFilter = THREE.LinearFilter; texture.generateMipmaps = false;
  const { width, height } = texture.image, paint = new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.08, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const picture = (group, name, tall) => {
    const [x, y, w, h, frames] = SHEET[name], g = new THREE.PlaneGeometry(tall * w / h, tall), m = new THREE.Mesh(g, paint); let shown = -1;
    group.add(m);
    const frame = f => {
      f = ((Math.floor(f) % frames) + frames) % frames; if (f === shown) return; shown = f;
      const l = (x + f * (w + 4)) / width, r = l + w / width, t = 1 - y / height, b = t - h / height;
      g.attributes.uv.array.set([l, t, r, t, l, b, r, b]); g.attributes.uv.needsUpdate = true;
    };
    frame(0); return { m, frame };
  };
  const scenes = {};
  for (const [play, script] of Object.entries(SCENES)) {
    const group = new THREE.Group(), actors = []; group.position.set(whereIs(play), 0, z); parent.add(group);
    script((name, tall, move) => {
      const grounded = !/^(hit|shot|bolt|fire|rune|gun|pot|gem)/.test(name), shade = grounded && picture(group, 'shade', 0.34);
      actors.push({ ...picture(group, name, tall), tall, move, shade, wide: tall * SHEET[name][2] / SHEET[name][3] });
    });
    scenes[play] = { group, actors };
  }
  const o = {};
  return (play, s, near) => { // s: seconds since the ball came into this scene
    const scene = scenes[play]; if (!scene) return;
    scene.group.visible = near; if (!near) return;
    for (const { m, frame, tall, move, shade, wide } of scene.actors) {
      o.x = o.y = o.z = o.f = o.r = 0; o.k = 1; o.flip = false; move(o, s);
      const k = Math.max(0, o.k); m.visible = k > 0.01;
      if (shade) { shade.m.visible = m.visible; shade.m.position.set(o.x, 0.06, o.z - 0.02); shade.m.scale.setScalar(k * wide / 1.05 / (1 + 0.5 * Math.max(0, o.y))); }
      if (!m.visible) continue;
      m.position.set(o.x, o.y + tall / 2 * (o.r ? 1 : k), o.z); m.rotation.z = o.r; m.scale.set(o.flip ? -k : k, k, 1); frame(o.f);
    }
  };
}
