// 노바 가드 - 영웅 팀 도시 방어전 (three.js r128)
'use strict';
(() => {
const $ = (s) => document.querySelector(s);
const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[(Math.random() * a.length) | 0];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const isTouch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
if (isTouch) document.body.classList.add('touch');

// ───────── 저장 ─────────
const SAVE_KEY = 'hero-squad-save';
const DEF_SAVE = { credits: 300, unlocked: ['marshal', 'volt', 'sparrow'], lv: {}, squad: ['marshal', 'volt', 'sparrow'], best: 0, kills: 0, mute: false };
const clone = (o) => JSON.parse(JSON.stringify(o));
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && typeof s === 'object') return Object.assign(clone(DEF_SAVE), s); } catch (e) {}
  return clone(DEF_SAVE);
}
let save = loadSave();
function store() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

// ───────── 영웅 ─────────
const HEROES = [
  { id: 'marshal', name: '마샬', role: '방패 전사', price: 0, hp: 240, speed: 8.6, r: .6, melee: true, range: 3, skillRange: 14,
    desc: '육각 방패 하나로 전장을 누비는 베테랑 군인. 튼튼하고 팀을 지켜 줍니다.',
    basic: { name: '방패 치기', cd: .45, info: '앞의 적들을 방패로 밀쳐 냅니다' },
    skill: { name: '방패 던지기', cd: 4.5, info: '적 5명을 튕겨 다니며 맞히고 돌아옵니다' },
    ult: { name: '결의의 함성', info: '주변 적 기절 + 팀 전체 회복과 보호막' } },
  { id: 'volt', name: '볼트윙', role: '하늘을 나는 기계 갑옷', price: 0, hp: 175, speed: 9.4, r: .6, fly: true, range: 18, skillRange: 20,
    desc: '직접 만든 비행 갑옷을 입은 천재 기술자. 하늘에서 빛줄기를 쏩니다.',
    basic: { name: '펄스 빔', cd: .16, info: '빠른 빛 탄환을 연달아 쏩니다' },
    skill: { name: '코어 캐논', cd: 6, info: '일직선의 모든 적을 꿰뚫는 굵은 광선' },
    ult: { name: '미사일 폭풍', info: '유도 미사일 16발이 적을 쫓아갑니다' } },
  { id: 'sparrow', name: '스패로', role: '명사수 궁수', price: 0, hp: 150, speed: 9.2, r: .55, range: 20, skillRange: 20,
    desc: '백 걸음 밖에서도 빗나가지 않는 활의 달인. 멀리서 싸웁니다.',
    basic: { name: '화살', cd: .33, info: '멀리 날아가는 빠른 화살' },
    skill: { name: '폭발 화살', cd: 4, info: '맞으면 크게 터지는 화살' },
    ult: { name: '화살비', info: '넓은 곳에 화살 36발을 퍼붓습니다' } },
  { id: 'gronn', name: '그론', role: '천둥 망치 전사', price: 800, hp: 260, speed: 8.4, r: .65, melee: true, range: 3.4, skillRange: 16,
    desc: '먼 북쪽 산에서 온 전사. 망치로 번개를 불러냅니다.',
    basic: { name: '망치 휘두르기', cd: .6, info: '넓게 휘둘러 적을 날려 버립니다' },
    skill: { name: '망치 던지기', cd: 5, info: '꿰뚫고 돌아오는 망치, 맞으면 기절' },
    ult: { name: '천둥 폭풍', info: '하늘에서 번개 12개가 떨어집니다' } },
  { id: 'mist', name: '미스트', role: '첩보 요원', price: 1200, hp: 160, speed: 10.6, r: .55, range: 16, skillRange: 6,
    desc: '비밀 장비를 가득 든 요원. 빠르고, 연막 속으로 사라집니다.',
    basic: { name: '전기 권총', cd: .2, info: '빠르게 쏘는 전기 탄환' },
    skill: { name: '연막 폭탄', cd: 7, info: '주변 적 기절 + 3초 동안 투명' },
    ult: { name: '전기 드론', info: '드론 3대가 10초 동안 적을 지집니다' } },
  { id: 'tusk', name: '터스크', role: '분노의 거인', price: 1800, hp: 420, speed: 8.2, r: .95, melee: true, range: 3.6, skillRange: 6, scale: 1.5,
    desc: '실험 사고로 바위 같은 몸이 된 거인. 화날수록 강해집니다.',
    basic: { name: '거대 주먹', cd: .7, info: '강하게 내리쳐 적을 날립니다' },
    skill: { name: '땅 내려찍기', cd: 5, info: '주변 땅을 부숴 적을 기절시킵니다' },
    ult: { name: '대폭주', info: '8초 동안 공격력 2배, 몸이 커지고 회복' } },
  { id: 'arca', name: '아르카', role: '룬 마법사', price: 2500, hp: 160, speed: 8.8, r: .55, range: 18, skillRange: 18,
    desc: '고대 룬을 다루는 마법사. 적을 묶고 차원의 틈으로 빨아들입니다.',
    basic: { name: '마력 구슬', cd: .38, info: '적을 따라가는 보라색 구슬' },
    skill: { name: '룬 감옥', cd: 6, info: '조준한 곳의 적들을 묶어 둡니다' },
    ult: { name: '차원 균열', info: '적을 빨아들인 뒤 크게 터집니다' } },
];
const HERO = {}; HEROES.forEach((h) => (HERO[h.id] = h));
const MAX_LV = 10;
const upCost = (lv) => Math.round(120 * Math.pow(1.55, lv));
const lvOf = (id) => save.lv[id] || (save.lv[id] = { atk: 0, hp: 0 });

// ───────── 적 ─────────
const ETYPES = {
  drone: { name: '정찰 드론', hp: 40, spd: 6.2, r: .7, dmg: 7, range: 12, rate: 1.7, ranged: true, fly: true, reward: 6, score: 10 },
  soldier: { name: '강철 병사', hp: 75, spd: 4.2, r: .7, dmg: 9, range: 13, rate: 1.5, ranged: true, reward: 8, score: 15 },
  hunter: { name: '외계 사냥꾼', hp: 55, spd: 7.6, r: .7, dmg: 11, range: 1.9, rate: .95, reward: 7, score: 12 },
  brute: { name: '외계 거수', hp: 280, spd: 3.7, r: 1.3, dmg: 26, range: 2.9, rate: 1.7, reward: 22, score: 40 },
  titan: { name: '타이탄-X 전투 로봇', hp: 3600, spd: 2.7, r: 2.4, dmg: 30, range: 4, rate: 1, boss: true, reward: 300, score: 1000 },
  queen: { name: '외계 여왕 자르카', hp: 3200, spd: 4.4, r: 2.2, dmg: 30, range: 4, rate: 1, boss: true, reward: 300, score: 1000 },
};

// ───────── 소리 ─────────
let actx = null;
function sfx(type) {
  if (save.mute) return;
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const now = actx.currentTime;
    const S = { shot: [880, 440, .06, 'square', .03], hit: [220, 110, .07, 'triangle', .05], boom: [120, 30, .35, 'sawtooth', .09], swing: [300, 160, .1, 'triangle', .05], ult: [200, 900, .5, 'sawtooth', .07], zap: [1400, 600, .08, 'square', .025], heal: [500, 1000, .25, 'sine', .06], die: [400, 80, .4, 'sawtooth', .06] }[type];
    if (!S) return;
    if (sfx.last && sfx.last[type] && now - sfx.last[type] < .045) return;
    (sfx.last = sfx.last || {})[type] = now;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = S[3]; o.frequency.setValueAtTime(S[0], now); o.frequency.exponentialRampToValueAtTime(S[1], now + S[2]);
    g.gain.setValueAtTime(S[4], now); g.gain.exponentialRampToValueAtTime(.0001, now + S[2]);
    o.connect(g); g.connect(actx.destination); o.start(now); o.stop(now + S[2] + .02);
  } catch (e) {}
}

// ───────── 3D 기본 ─────────
const canvas = $('#cv');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isTouch });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2));
renderer.shadowMap.enabled = !isTouch;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const SKY = 0x9cc0e6;
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 80, 190);
const camera = new THREE.PerspectiveCamera(52, 1, .5, 420);
camera.position.set(0, 30, 30); camera.lookAt(0, 0, 0);
const CAM_OFF = new V3(0, 23, 17);
scene.add(new THREE.HemisphereLight(0xdfefff, 0x3a3a46, .75));
const sun = new THREE.DirectionalLight(0xfff1dc, .95);
sun.position.set(40, 70, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 10, far: 200 });
sun.shadow.bias = -.0006;
scene.add(sun);

const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(1, 14, 10), cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
  hex: new THREE.CylinderGeometry(1, 1, 1, 6), cone: new THREE.ConeGeometry(1, 1, 10), ring: new THREE.RingGeometry(.86, 1, 40),
  disc: new THREE.CircleGeometry(1, 32), plane: new THREE.PlaneGeometry(1, 1), torus: new THREE.TorusGeometry(1, .06, 6, 32),
};
GEO.ring.rotateX(-Math.PI / 2); GEO.disc.rotateX(-Math.PI / 2);
const MATS = {};
function mat(c, o) {
  const key = c + (o ? JSON.stringify(o) : '');
  if (MATS[key]) return MATS[key];
  let m;
  if (o && o.glow) m = new THREE.MeshBasicMaterial({ color: c });
  else m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .25 }, o || {}));
  return (MATS[key] = m);
}
function add(parent, geo, color, sx, sy, sz, x, y, z, o) {
  const m = new THREE.Mesh(GEO[geo] || geo, color instanceof THREE.Material ? color : mat(color, o));
  m.scale.set(sx, sy, sz); m.position.set(x || 0, y || 0, z || 0);
  if (!(o && o.glow)) { m.castShadow = true; }
  parent.add(m);
  return m;
}
function pivot(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

// ───────── 도시 ─────────
const B = 62; // 경기장 끝
const OBST = [];
const BLD = [];
function windowTex(base, lit) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 64, 128);
  for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) {
    x.fillStyle = Math.random() < .25 ? lit : 'rgba(20,35,55,.85)';
    x.fillRect(4 + k * 15, 5 + r * 15.5, 10, 10);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function buildCity() {
  const city = new THREE.Group(); scene.add(city);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshLambertMaterial({ color: 0x3b4048 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; city.add(ground);
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.MeshLambertMaterial({ color: 0x8a8f99 }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.y = .02; plaza.receiveShadow = true; city.add(plaza);
  const lineM = new THREE.MeshBasicMaterial({ color: 0xe8e2b0 });
  for (const p of [-42, 0, 42]) for (let s = -64; s < 64; s += 6) {
    if (Math.abs(s) < 18 && p === 0) continue;
    const a = new THREE.Mesh(GEO.plane, lineM); a.rotation.x = -Math.PI / 2; a.scale.set(.35, 2.6, 1); a.position.set(p, .03, s + 1.5); city.add(a);
    const b = a.clone(); b.rotation.z = Math.PI / 2; b.position.set(s + 1.5, .03, p); city.add(b);
  }
  const variants = [['#6f7f94', '#ffe7a3'], ['#8e7a6a', '#fff2c4'], ['#5b6a7a', '#bfe9ff'], ['#a1a8b3', '#ffeaa0'], ['#4f5a6b', '#ffd88a']].map(([b, l]) => windowTex(b, l));
  const roofM = new THREE.MeshLambertMaterial({ color: 0x4a4f58 });
  const addBld = (cx, cz, w, d, h, solid) => {
    const t = pick(variants).clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(h / 8)));
    const m = new THREE.Mesh(GEO.box, new THREE.MeshLambertMaterial({ map: t }));
    m.scale.set(w, h, d); m.position.set(cx, h / 2, cz); m.castShadow = solid; m.receiveShadow = true; city.add(m);
    const roof = new THREE.Mesh(GEO.box, roofM); roof.scale.set(w + .4, .5, d + .4); roof.position.set(cx, h + .25, cz); city.add(roof);
    if (Math.random() < .4) { const ant = new THREE.Mesh(GEO.cyl, roofM); ant.scale.set(.15, 4, .15); ant.position.set(cx + rand(-w / 4, w / 4), h + 2.5, cz + rand(-d / 4, d / 4)); city.add(ant); }
    if (solid) { OBST.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, h }); m.userData.roof = roof; BLD.push(m); }
  };
  const cells = [-56, -42, -28, -14, 0, 14, 28, 42, 56];
  for (const gx of cells) for (const gz of cells) {
    if (gx === 0 || gz === 0 || Math.abs(gx) === 42 || Math.abs(gz) === 42) continue;
    if (Math.abs(gx) <= 14 && Math.abs(gz) <= 14) continue;
    addBld(gx + rand(-1, 1), gz + rand(-1, 1), rand(7.5, 9.5), rand(7.5, 9.5), rand(8, 30), true);
  }
  // 바깥 배경 빌딩
  for (let i = 0; i < 90; i++) {
    const a = Math.random() * TAU, d = rand(76, 130);
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (Math.abs(x) < 7 || Math.abs(z) < 7) continue;
    addBld(x, z, rand(8, 16), rand(8, 16), rand(15, 60), false);
  }
  // 분수대
  const fount = new THREE.Group(); city.add(fount);
  add(fount, 'cyl', 0xb9bec7, 3, .8, 3, 0, .4, 0);
  add(fount, 'cyl', 0x4fa9e8, 2.6, .1, 2.6, 0, .82, 0, { roughness: .1, metalness: .1 });
  add(fount, 'cyl', 0xb9bec7, .5, 2.4, .5, 0, 1.6, 0);
  add(fount, 'hex', 0xffcf4a, .9, .25, .9, 0, 2.9, 0, { metalness: .7, roughness: .3 });
  OBST.push({ x0: -2.6, x1: 2.6, z0: -2.6, z1: 2.6, h: 1.2 });
  // 가로등, 나무
  for (const [x, z] of [[-16, -16], [16, -16], [-16, 16], [16, 16], [-16, 0], [16, 0], [0, -16], [0, 16]]) {
    if (x === 0 || z === 0) { add(city, 'cyl', 0x2b2f36, .12, 5, .12, x, 2.5, z); add(city, 'sph', 0xfff3c0, .35, .35, .35, x, 5.1, z, { glow: 1 }); }
    else { add(city, 'cyl', 0x6b4a2b, .25, 2, .25, x, 1, z); add(city, 'sph', 0x3f8a4a, 1.6, 1.8, 1.6, x, 3, z); }
  }
  // 적이 나오는 차원문
  for (const s of SPAWNS) {
    const ring = new THREE.Mesh(GEO.torus, mat(0xb44dff, { glow: 1 }));
    ring.scale.set(2.6, 2.6, 6); ring.position.set(s.x, 2.8, s.z);
    ring.rotation.y = Math.abs(s.x) > Math.abs(s.z) ? Math.PI / 2 : 0;
    city.add(ring); PORTALS.push(ring);
  }
}
const SPAWNS = [[0, 60], [0, -60], [60, 0], [-60, 0], [42, 60], [-42, 60], [42, -60], [-42, -60], [60, 42], [60, -42], [-60, 42], [-60, -42]].map(([x, z]) => new V3(x, 0, z));
const PORTALS = [];

function pushOut(p, r) {
  for (const b of OBST) {
    const cx = clamp(p.x, b.x0, b.x1), cz = clamp(p.z, b.z0, b.z1);
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-6) { const d = Math.sqrt(d2); p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r; }
    else {
      const l = p.x - b.x0, rr = b.x1 - p.x, t = p.z - b.z0, bb = b.z1 - p.z, m = Math.min(l, rr, t, bb);
      if (m === l) p.x = b.x0 - r; else if (m === rr) p.x = b.x1 + r; else if (m === t) p.z = b.z0 - r; else p.z = b.z1 + r;
    }
  }
  p.x = clamp(p.x, -B, B); p.z = clamp(p.z, -B, B);
}
function inBuilding(x, z, y) { for (const b of OBST) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y < b.h) return true; return false; }

// 길 찾기 (영웅 쪽으로 가는 흐름 지도)
const FS = 2, FN = 64, FO = -64;
const blocked = new Uint8Array(FN * FN);
const fdist = new Int32Array(FN * FN);
function buildBlocked() {
  for (let i = 0; i < FN; i++) for (let j = 0; j < FN; j++) {
    const x = FO + (i + .5) * FS, z = FO + (j + .5) * FS;
    let bl = Math.abs(x) > B || Math.abs(z) > B;
    for (const b of OBST) if (x > b.x0 - .9 && x < b.x1 + .9 && z > b.z0 - .9 && z < b.z1 + .9) { bl = true; break; }
    blocked[i * FN + j] = bl ? 1 : 0;
  }
}
const cellOf = (x, z) => [clamp(Math.floor((x - FO) / FS), 0, FN - 1), clamp(Math.floor((z - FO) / FS), 0, FN - 1)];
const Q = new Int32Array(FN * FN);
function buildFlow(sources) {
  fdist.fill(-1);
  let h = 0, t = 0;
  for (const p of sources) { const [i, j] = cellOf(p.x, p.z); const k = i * FN + j; if (fdist[k] < 0) { fdist[k] = 0; Q[t++] = k; } }
  while (h < t) {
    const k = Q[h++], i = (k / FN) | 0, j = k % FN, d = fdist[k] + 1;
    if (i > 0) { const n = k - FN; if (!blocked[n] && fdist[n] < 0) { fdist[n] = d; Q[t++] = n; } }
    if (i < FN - 1) { const n = k + FN; if (!blocked[n] && fdist[n] < 0) { fdist[n] = d; Q[t++] = n; } }
    if (j > 0) { const n = k - 1; if (!blocked[n] && fdist[n] < 0) { fdist[n] = d; Q[t++] = n; } }
    if (j < FN - 1) { const n = k + 1; if (!blocked[n] && fdist[n] < 0) { fdist[n] = d; Q[t++] = n; } }
  }
}
function flowDir(p, out) {
  const [i, j] = cellOf(p.x, p.z);
  const cur = fdist[i * FN + j];
  let best = cur < 0 ? 1e9 : cur, bi = -1, bj = -1;
  for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
    if (!di && !dj) continue;
    const ni = i + di, nj = j + dj;
    if (ni < 0 || nj < 0 || ni >= FN || nj >= FN) continue;
    const n = ni * FN + nj;
    if (blocked[n] || fdist[n] < 0) continue;
    if (di && dj && (blocked[(i + di) * FN + j] || blocked[i * FN + j + dj])) continue;
    const v = fdist[n] + (di && dj ? .4 : 0);
    if (v < best) { best = v; bi = ni; bj = nj; }
  }
  if (bi < 0) return false;
  out.set(FO + (bi + .5) * FS - p.x, 0, FO + (bj + .5) * FS - p.z);
  if (out.lengthSq() < .01) return false;
  out.normalize();
  return true;
}

// ───────── 모델 ─────────
function humanoid(c) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const legL = pivot(inner, -.17, .9, 0), legR = pivot(inner, .17, .9, 0);
  for (const L of [legL, legR]) { add(L, 'cyl', c.limb, .14, .9, .14, 0, -.45, 0); add(L, 'box', c.boot || c.limb, .24, .2, .34, 0, -.85, .05); }
  const torso = add(inner, 'box', c.body, .72, .82, .42, 0, 1.32, 0);
  add(inner, 'box', c.belt || c.limb, .74, .12, .44, 0, .95, 0);
  add(inner, 'cyl', c.skin || c.head, .1, .15, .1, 0, 1.78, 0);
  const head = add(inner, 'sph', c.head, .24, .27, .25, 0, 1.97, 0);
  const armL = pivot(inner, -.47, 1.64, 0), armR = pivot(inner, .47, 1.64, 0);
  for (const A of [armL, armR]) { add(A, 'sph', c.shoulder || c.body, .17, .17, .17, 0, 0, 0); add(A, 'cyl', c.arm || c.limb, .11, .72, .11, 0, -.38, 0); add(A, 'sph', c.hand || c.skin || c.arm || c.limb, .12, .12, .12, 0, -.78, 0); }
  return { g, inner, legL, legR, armL, armR, torso, head };
}
function buildHero(id) {
  let m;
  switch (id) {
    case 'marshal': {
      m = humanoid({ body: 0x2c6e49, limb: 0x24553a, boot: 0x3b2c22, belt: 0xc9ced6, head: 0x2c6e49, skin: 0xe0b48f, shoulder: 0xc9ced6, arm: 0x2c6e49, hand: 0x3b2c22 });
      add(m.inner, 'box', 0xc9ced6, .5, .18, .44, 0, 1.55, .02);
      add(m.inner, 'box', 0x1a2a3a, .36, .08, .1, 0, 2.0, .22, { metalness: .8 });
      add(m.inner, 'box', 0xe0b48f, .28, .14, .1, 0, 1.86, .2);
      const sh = pivot(m.armL, -.16, -.45, .05);
      add(sh, 'hex', 0xd99a20, .58, .07, .58, 0, 0, 0, { metalness: .7, roughness: .3 }).rotation.z = Math.PI / 2;
      add(sh, 'hex', 0xc9ced6, .42, .08, .42, -.01, 0, 0, { metalness: .8, roughness: .25 }).rotation.z = Math.PI / 2;
      add(sh, 'hex', 0x2c6e49, .18, .09, .18, -.02, 0, 0).rotation.z = Math.PI / 2;
      m.shield = sh;
      break;
    }
    case 'volt': {
      m = humanoid({ body: 0xb8c4cc, limb: 0x8c99a3, boot: 0x5b6670, belt: 0x1fb5c9, head: 0xb8c4cc, skin: 0xb8c4cc, shoulder: 0x1fb5c9, arm: 0xa9b6bf, hand: 0x5b6670 });
      add(m.inner, 'hex', 0x6ff3ff, .13, .05, .13, 0, 1.42, .22, { glow: 1 }).rotation.x = Math.PI / 2;
      add(m.inner, 'box', 0x6ff3ff, .3, .05, .05, 0, 2.0, .23, { glow: 1 });
      add(m.inner, 'box', 0x1fb5c9, .18, .5, .1, 0, 1.4, -.24);
      for (const x of [-.18, .18]) { add(m.inner, 'cyl', 0x5b6670, .09, .4, .09, x, 1.3, -.28); add(m.inner, 'cone', 0x6ff3ff, .09, .35, .09, x, .98, -.28, { glow: 1 }).rotation.x = Math.PI; }
      for (const A of [m.armL, m.armR]) add(A, 'sph', 0x6ff3ff, .07, .07, .07, 0, -.86, 0, { glow: 1 });
      for (const L of [m.legL, m.legR]) add(L, 'cone', 0x6ff3ff, .1, .25, .1, 0, -1.05, 0, { glow: 1 }).rotation.x = Math.PI;
      break;
    }
    case 'sparrow': {
      m = humanoid({ body: 0x5b3c8c, limb: 0x2b2b38, boot: 0x3a2a20, belt: 0x8a5a2b, head: 0x3a2618, skin: 0xd9a87e, shoulder: 0x5b3c8c, arm: 0x2b2b38, hand: 0xd9a87e });
      add(m.inner, 'sph', 0xd9a87e, .21, .22, .2, 0, 1.94, .06);
      add(m.inner, 'box', 0x5b3c8c, .5, .06, .1, 0, 1.98, .22);
      const bow = pivot(m.armL, -.05, -.78, .05);
      const arc = new THREE.Mesh(new THREE.TorusGeometry(.62, .035, 6, 18, Math.PI), mat(0x8a5a2b));
      arc.rotation.y = Math.PI / 2; arc.rotation.z = -Math.PI / 2; bow.add(arc);
      add(bow, 'cyl', 0xeeeeee, .008, 1.24, .008, 0, 0, 0, { glow: 1 });
      add(m.inner, 'cyl', 0x6b4320, .12, .7, .12, .15, 1.35, -.28).rotation.z = .3;
      for (const d of [-.05, .05]) add(m.inner, 'cone', 0xd93a3a, .04, .12, .04, .05 + d + .2, 1.78, -.28);
      break;
    }
    case 'gronn': {
      m = humanoid({ body: 0x34475e, limb: 0x2a3444, boot: 0x4a3524, belt: 0xc9a23a, head: 0xd8a985, skin: 0xd8a985, shoulder: 0x8b97a6, arm: 0xd8a985, hand: 0x4a3524 });
      add(m.inner, 'box', 0x7a4a26, .36, .3, .2, 0, 1.8, .16);
      add(m.inner, 'sph', 0x8b97a6, .26, .14, .27, 0, 2.12, 0, { metalness: .8 });
      add(m.inner, 'box', 0xc9a23a, .06, .12, .4, 0, 2.24, 0, { metalness: .8 });
      add(m.inner, 'sph', 0x8b97a6, .25, .22, .25, -.5, 1.68, 0, { metalness: .7 });
      add(m.inner, 'sph', 0x8b97a6, .25, .22, .25, .5, 1.68, 0, { metalness: .7 });
      const cape = add(m.inner, 'box', 0x2f6b3a, .8, 1.4, .05, 0, 1.0, -.27); cape.rotation.x = .12; m.cape = cape;
      const hm = pivot(m.armR, 0, -.78, 0);
      add(hm, 'cyl', 0x6b4320, .05, .8, .05, 0, -.3, .1).rotation.x = -.3;
      const head = add(hm, 'box', 0x9aa4af, .5, .3, .3, 0, -.72, .22, { metalness: .85, roughness: .25 });
      add(hm, 'box', 0xc9a23a, .1, .32, .32, 0, -.72, .22, { metalness: .9 });
      m.hammer = hm; m.hammerHead = head;
      break;
    }
    case 'mist': {
      m = humanoid({ body: 0x1c1f26, limb: 0x16181e, boot: 0x0d0e12, belt: 0x2de2c4, head: 0x14161c, skin: 0xe6c19d, shoulder: 0x1c1f26, arm: 0x1c1f26, hand: 0x0d0e12 });
      add(m.inner, 'sph', 0xe6c19d, .2, .22, .2, 0, 1.94, .07);
      add(m.inner, 'box', 0x2de2c4, .38, .08, .08, 0, 2.0, .24, { glow: 1 });
      for (const x of [-.37, .37]) add(m.inner, 'box', 0x2de2c4, .03, .7, .44, x, 1.32, 0, { glow: 1 });
      add(m.armR, 'cyl', 0x2de2c4, .04, .45, .04, 0, -.95, .15, { glow: 1 }).rotation.x = 1.2;
      add(m.armL, 'cyl', 0x2de2c4, .04, .45, .04, 0, -.95, .15, { glow: 1 }).rotation.x = 1.2;
      break;
    }
    case 'tusk': {
      m = humanoid({ body: 0xc4703a, limb: 0xb5652f, boot: 0xb5652f, belt: 0x3b2a55, head: 0xc4703a, skin: 0xc4703a, shoulder: 0xa85a28, arm: 0xc4703a, hand: 0x9c5226 });
      m.torso.scale.set(1.05, .9, .6);
      add(m.inner, 'box', 0x3b2a55, .76, .34, .46, 0, .86, 0);
      for (const x of [-.09, .09]) { const t = add(m.inner, 'cone', 0xf2ead8, .05, .2, .05, x, 1.9, .22); t.rotation.x = -.6; }
      add(m.inner, 'box', 0xffe28a, .28, .05, .05, 0, 2.02, .23, { glow: 1 });
      for (const [x, y] of [[-.2, 1.5], [.15, 1.2], [.22, 1.55]]) add(m.inner, 'box', 0x8f4a20, .12, .1, .05, x, y, .22);
      m.inner.rotation.x = .12;
      break;
    }
    case 'arca': {
      m = humanoid({ body: 0xe8e2f5, limb: 0x7a4bd1, boot: 0x3c2470, belt: 0xffcc55, head: 0x7a4bd1, skin: 0xe9c6a4, shoulder: 0x7a4bd1, arm: 0xe8e2f5, hand: 0xe9c6a4 });
      const robe = new THREE.Mesh(new THREE.CylinderGeometry(.34, .62, 1.1, 14), mat(0xe8e2f5)); robe.position.y = .62; robe.castShadow = true; m.inner.add(robe);
      add(m.inner, 'sph', 0xe9c6a4, .2, .22, .2, 0, 1.94, .07);
      const hood = add(m.inner, 'cone', 0x7a4bd1, .3, .45, .3, 0, 2.18, -.03);
      hood.rotation.x = -.15;
      const ring = new THREE.Mesh(GEO.torus, mat(0xffcc55, { glow: 1 })); ring.scale.set(.9, .9, 1); ring.rotation.x = Math.PI / 2; ring.position.y = 1.0; m.inner.add(ring); m.rune = ring;
      const st = pivot(m.armR, 0, -.78, 0);
      add(st, 'cyl', 0x5a3a1a, .04, 1.9, .04, 0, .1, .05);
      add(st, 'sph', 0xc9a0ff, .16, .16, .16, 0, 1.1, .05, { glow: 1 });
      break;
    }
  }
  const def = HERO[id];
  if (def.scale) m.g.scale.setScalar(def.scale);
  m.tilt = m.inner.rotation.x;
  m.g.traverse((o) => { if (o.isMesh && !(o.material && o.material.isMeshBasicMaterial)) o.castShadow = true; });
  return m;
}
function buildEnemy(type) {
  let m;
  if (type === 'drone') {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
    add(inner, 'sph', 0x5e6670, .55, .4, .55, 0, 0, 0, { metalness: .7 });
    add(inner, 'sph', 0xff3030, .17, .17, .17, 0, -.02, .5, { glow: 1 });
    for (const x of [-.75, .75]) { add(inner, 'cyl', 0x30343a, .4, .04, .4, x, .25, 0); add(inner, 'box', 0x30343a, .5, .06, .08, x / 2, .2, 0); }
    add(inner, 'cyl', 0x30343a, .05, .4, .05, 0, -.55, .15).rotation.x = 1.4;
    m = { g, inner, fly: true };
  } else if (type === 'soldier') {
    m = humanoid({ body: 0x4a5059, limb: 0x30353c, boot: 0x22262b, belt: 0xd6a018, head: 0x5c636d, shoulder: 0x6a727c, arm: 0x3e444c, hand: 0x22262b });
    m.head.scale.set(.25, .22, .25);
    add(m.inner, 'box', 0xff2a2a, .34, .06, .06, 0, 1.98, .23, { glow: 1 });
    add(m.armR, 'box', 0x22262b, .12, .14, .65, 0, -.76, .28);
  } else if (type === 'hunter') {
    m = humanoid({ body: 0x5c3f7a, limb: 0x47305f, boot: 0x2f1f40, belt: 0x8bff6a, head: 0x6e4c92, shoulder: 0x7d56a6, arm: 0x5c3f7a, hand: 0x8bff6a });
    m.head.scale.set(.2, .22, .45); m.head.position.z = .12;
    for (const x of [-.09, .09]) add(m.inner, 'sph', 0x9dff6a, .05, .04, .05, x, 2.0, .45, { glow: 1 });
    for (const A of [m.armL, m.armR]) for (const d of [-.05, .05]) add(A, 'cone', 0xdcd3ff, .03, .28, .03, d, -.95, .08).rotation.x = Math.PI - .3;
    m.inner.rotation.x = .35;
  } else if (type === 'brute') {
    m = humanoid({ body: 0x3d2a52, limb: 0x2e1f3f, boot: 0x1d1428, belt: 0x8bff6a, head: 0x4b3466, shoulder: 0x5a3f7a, arm: 0x3d2a52, hand: 0x2e1f3f });
    m.torso.scale.set(1, .85, .7);
    for (const x of [-.5, .5]) for (const y of [0, .12]) add(m.inner, 'cone', 0xcfc3ff, .07, .3, .07, x, 1.85 + y, -.05 + y);
    for (const x of [-.08, .08]) add(m.inner, 'sph', 0x9dff6a, .05, .04, .05, x, 2.0, .23, { glow: 1 });
    m.g.scale.setScalar(1.75); m.inner.rotation.x = .2;
  } else if (type === 'titan') {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
    const legL = pivot(inner, -1.1, 3, 0), legR = pivot(inner, 1.1, 3, 0);
    for (const L of [legL, legR]) { add(L, 'box', 0x5a6068, .9, 3, .9, 0, -1.5, 0, { metalness: .7 }); add(L, 'box', 0x3a3f45, 1.3, .5, 1.8, 0, -2.85, .3, { metalness: .7 }); }
    add(inner, 'box', 0x5a6068, 3.2, 2.2, 2.2, 0, 4.2, 0, { metalness: .7 });
    for (const x of [-1.2, 1.2]) add(inner, 'box', 0xf0b400, .3, 2.24, 2.24, x, 4.2, 0);
    add(inner, 'box', 0x3a3f45, 1.4, .9, 1.2, 0, 5.7, .2, { metalness: .8 });
    add(inner, 'box', 0xff2020, 1, .18, .1, 0, 5.75, .82, { glow: 1 });
    add(inner, 'sph', 0xff5030, .35, .35, .2, 0, 4.4, 1.12, { glow: 1 });
    const armL = pivot(inner, -2, 4.8, 0), armR = pivot(inner, 2, 4.8, 0);
    for (const A of [armL, armR]) { add(A, 'box', 0x4b5058, .8, 2.4, .8, 0, -1.2, 0, { metalness: .7 }); add(A, 'cyl', 0x2b2f35, .35, 1.6, .35, 0, -2.4, .5).rotation.x = Math.PI / 2; }
    for (const x of [-1, 1]) add(inner, 'box', 0x3a3f45, .8, .8, 1.6, x, 5.6, -.4);
    m = { g, inner, legL, legR, armL, armR };
  } else if (type === 'queen') {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
    add(inner, 'sph', 0x4b2d6b, 1.8, 1.2, 2.4, 0, 2.2, -.4);
    add(inner, 'sph', 0x5e3a86, 1.1, 1.3, 1.1, 0, 3.4, 1.4);
    add(inner, 'sph', 0x6e4c92, .7, .7, 1.2, 0, 4.5, 2.2);
    for (let i = 0; i < 5; i++) { const c = add(inner, 'cone', 0xcfc3ff, .25, 1.4, .25, (i - 2) * .45, 5.2, 1.7 - Math.abs(i - 2) * .2); c.rotation.x = -.5; c.rotation.z = (i - 2) * -.25; }
    for (const x of [-.3, .3]) add(inner, 'sph', 0x9dff6a, .14, .1, .14, x, 4.6, 3.3, { glow: 1 });
    for (let i = 0; i < 4; i++) add(inner, 'sph', 0x9dff6a, .35, .35, .35, (i % 2 ? 1 : -1) * 1.3, 2.5, -1.3 + (i > 1 ? 1 : 0), { glow: 1 });
    const legs = [];
    for (let i = 0; i < 6; i++) {
      const side = i < 3 ? -1 : 1, k = i % 3;
      const L = pivot(inner, side * 1.4, 2.2, -1.2 + k * 1.2);
      add(L, 'cyl', 0x3a2052, .16, 2.6, .16, side * .8, -1, 0).rotation.z = side * .7;
      legs.push(L);
    }
    m = { g, inner, legs };
  }
  m.g.traverse((o) => { if (o.isMesh && !(o.material && o.material.isMeshBasicMaterial)) o.castShadow = true; });
  return m;
}

// 체력 막대 (화면을 향하는 작은 판)
const barBgM = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .55, depthTest: false });
const barEnM = new THREE.MeshBasicMaterial({ color: 0xff4b4b, depthTest: false });
const barHeM = new THREE.MeshBasicMaterial({ color: 0x3fd38a, depthTest: false });
const barMeM = new THREE.MeshBasicMaterial({ color: 0xffcf4a, depthTest: false });
function makeBar(w, m) {
  const g = new THREE.Group();
  const bg = new THREE.Mesh(GEO.plane, barBgM); bg.scale.set(w + .12, .26, 1); bg.renderOrder = 10; g.add(bg);
  const fgp = new THREE.Group(); fgp.position.x = -w / 2; g.add(fgp);
  const fg = new THREE.Mesh(GEO.plane, m); fg.scale.set(w, .16, 1); fg.position.x = w / 2; fg.position.z = .01; fg.renderOrder = 11; fgp.add(fg);
  g.userData.fill = fgp; g.renderOrder = 10;
  scene.add(g);
  return g;
}

// 초상화 그리기 (메뉴용)
const PORTRAIT = {};
function makePortraits() {
  try {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(160, 160);
    const s = new THREE.Scene();
    s.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1));
    const d = new THREE.DirectionalLight(0xffffff, .9); d.position.set(2, 3, 4); s.add(d);
    const cam = new THREE.PerspectiveCamera(30, 1, .1, 50);
    for (const h of HEROES) {
      const m = buildHero(h.id); s.add(m.g); m.g.rotation.y = -.35;
      const sc = h.scale || 1;
      cam.position.set(0, 1.75 * sc, 3.2 * sc); cam.lookAt(0, 1.55 * sc, 0);
      r.render(s, cam);
      PORTRAIT[h.id] = r.domElement.toDataURL();
      s.remove(m.g);
    }
    r.dispose();
  } catch (e) {}
}

// ───────── 게임 상태 ─────────
const G = { mode: 'menu', heroes: [], enemies: [], projs: [], fx: [], timers: [], drops: [], pi: 0, wave: 0, phase: 'break', phaseT: 0, queue: [], spawnT: 0, score: 0, kills: 0, earned: 0, time: 0, boss: null, shake: 0, paused: false, flowT: 0, switchT: 0 };
const player = () => G.heroes[G.pi];
const later = (t, fn) => G.timers.push({ t, fn });
const tmp = new V3(), tmp2 = new V3();

function dmgMul(h) { return h.atk * (h.rage > 0 ? 2 : 1); }
function heal(h, n) { if (h.dead) return; const v = Math.min(h.maxHp - h.hp, n); h.hp += v; if (v >= 1) dmgText(h.pos, '+' + Math.round(v), '#5dffa5', 2.4); }

function makeHeroUnit(id) {
  const def = HERO[id], lv = lvOf(id);
  const m = buildHero(id); scene.add(m.g);
  const ring = new THREE.Mesh(GEO.ring, new THREE.MeshBasicMaterial({ color: 0x3fd8ff, transparent: true, opacity: .8 }));
  ring.position.y = .06; ring.scale.setScalar((def.r + .35) * 1.4); scene.add(ring);
  const maxHp = Math.round(def.hp * (1 + .15 * lv.hp));
  return { kind: 'hero', id, def, m, ring, bar: makeBar(1.4, barHeM), pos: new V3(), r: def.r, facing: Math.PI, hp: maxHp, maxHp, atk: 1 + .15 * lv.atk,
    cd: { basic: 0, skill: 0, dash: 0 }, ult: 0, dead: false, reviveT: 0, knock: new V3(), stun: 0, dashT: 0, dashDir: new V3(), rage: 0, invis: 0, guard: 0,
    walk: 0, swing: 0, lastAtk: -9, drones: null, hop: 0, moving: 0, aiT: 0, aim: new V3(), bob: Math.random() * 6 };
}
function makeEnemy(type, pos, mul) {
  const def = ETYPES[type];
  const m = buildEnemy(type); scene.add(m.g);
  const hp = Math.round(def.hp * mul.hp);
  const e = { kind: 'enemy', type, def, m, pos: pos.clone(), r: def.r, facing: 0, hp, maxHp: hp, dmgM: mul.dmg, atkT: rand(.5, 1.5), stun: 0, knock: new V3(), target: null, tT: 0, walk: Math.random() * 6, pulse: 0, dead: false, pat: 2.5, y: def.fly ? 3.6 : 0, leap: null, stuck: 0, side: Math.random() < .5 ? 1 : -1, bob: Math.random() * 6 };
  if (!def.boss) e.bar = makeBar(def.r * 1.6 + .4, barEnM), e.bar.visible = false;
  m.g.position.copy(e.pos);
  G.enemies.push(e);
  fxRing(e.pos, 2.2, 0xb44dff, .5);
  return e;
}

// ───────── 효과 ─────────
function addFx(mesh, life, upd) { scene.add(mesh); G.fx.push({ mesh, t: 0, life, upd }); return mesh; }
function fadeMat(c) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 1, depthWrite: false }); }
function fxRing(p, r, c, life = .4) {
  const m = new THREE.Mesh(GEO.ring, fadeMat(c)); m.position.set(p.x, .1, p.z); m.scale.setScalar(.2);
  addFx(m, life, (f, k) => { m.scale.setScalar(.2 + r * k); m.material.opacity = 1 - k; });
}
function fxBall(p, r, c, life = .35, y) {
  const m = new THREE.Mesh(GEO.sph, fadeMat(c)); m.position.set(p.x, y == null ? 1 : y, p.z);
  addFx(m, life, (f, k) => { m.scale.setScalar(.2 + r * Math.sqrt(k)); m.material.opacity = .85 * (1 - k); });
}
function fxSparks(p, c, n = 6, spd = 7, y = 1.2) {
  if (G.fx.length > 320) n = 2;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(GEO.box, fadeMat(c)); m.position.set(p.x, y, p.z); m.scale.setScalar(rand(.1, .22));
    const v = new V3(rand(-1, 1), rand(.3, 1.4), rand(-1, 1)).normalize().multiplyScalar(spd * rand(.5, 1));
    addFx(m, rand(.3, .55), (f, k, dt) => { v.y -= 18 * dt; m.position.addScaledVector(v, dt); m.material.opacity = 1 - k; m.rotation.x += dt * 9; });
  }
}
function fxBoom(p, r, c = 0xffa040) { fxBall(p, r, c, .4); fxBall(p, r * .6, 0xfff2b0, .25); fxRing(p, r * 1.2, c, .45); fxSparks(p, c, 8, 10); sfx('boom'); if (r > 3) G.shake = Math.max(G.shake, .25); }
function fxBeam(a, b, c, w = .25, life = .2) {
  const len = a.distanceTo(b); if (len < .01) return;
  const m = new THREE.Mesh(GEO.cyl, fadeMat(c));
  m.position.copy(a).add(b).multiplyScalar(.5);
  m.quaternion.setFromUnitVectors(new V3(0, 1, 0), tmp.copy(b).sub(a).normalize());
  m.scale.set(w, len, w);
  addFx(m, life, (f, k) => { m.material.opacity = 1 - k; m.scale.x = m.scale.z = w * (1 - k * .6); });
}
function fxBolt(p) {
  let prev = new V3(p.x + rand(-1, 1), 34, p.z + rand(-1, 1));
  for (let i = 1; i <= 6; i++) {
    const n = i === 6 ? new V3(p.x, 0, p.z) : new V3(p.x + rand(-1.5, 1.5), 34 - i * 5.6, p.z + rand(-1.5, 1.5));
    fxBeam(prev, n, i % 2 ? 0xcfe6ff : 0x7fb8ff, .22, .3); prev = n;
  }
  fxBall(p, 2.5, 0x9fd0ff, .3, .5); fxRing(p, 3.4, 0xcfe6ff, .4);
}
function fxWarn(p, r, delay, c = 0xff3030) {
  const g = new THREE.Group(); g.position.set(p.x, .08, p.z);
  const disc = new THREE.Mesh(GEO.disc, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .25, depthWrite: false }));
  disc.scale.setScalar(r); g.add(disc);
  const ring = new THREE.Mesh(GEO.ring, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, depthWrite: false }));
  ring.scale.setScalar(r); g.add(ring);
  const fill = new THREE.Mesh(GEO.disc, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .35, depthWrite: false }));
  fill.position.y = .01; g.add(fill);
  addFx(g, delay, (f, k) => { fill.scale.setScalar(Math.max(.01, r * k)); });
}
function fxRune(p, r, c, life) {
  const g = new THREE.Group(); g.position.set(p.x, .12, p.z);
  const mats = [];
  for (const [s, rot] of [[1, 1], [.7, -1.6], [.4, 2.4]]) {
    const ring = new THREE.Mesh(GEO.ring, fadeMat(c)); ring.scale.setScalar(r * s); ring.userData.rot = rot; g.add(ring); mats.push(ring.material);
  }
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(GEO.box, fadeMat(c)); const a = (i / 6) * TAU; b.position.set(Math.cos(a) * r * .85, 0, Math.sin(a) * r * .85); b.scale.set(.3, .05, .3); b.rotation.y = a; g.add(b); mats.push(b.material); }
  addFx(g, life, (f, k, dt) => { g.children.forEach((ch) => { if (ch.userData.rot) ch.rotation.y += ch.userData.rot * dt; }); g.rotation.y += dt; const o = k > .8 ? (1 - k) * 5 : 1; mats.forEach((m) => (m.opacity = o)); });
}

// 숫자 표시
const dmgLayer = $('#dmg');
const DN = [];
function dmgText(p, txt, color, y = 2.2, big) {
  if (DN.length > 45) { const o = DN.shift(); o.el.remove(); }
  const el = document.createElement('div'); el.className = 'dn' + (big ? ' big' : ''); el.textContent = txt; el.style.color = color;
  dmgLayer.appendChild(el);
  DN.push({ el, p: new V3(p.x + rand(-.4, .4), y, p.z + rand(-.4, .4)), t: 0 });
}

// ───────── 공격 도우미 ─────────
function aimDir(h, a) {
  const d = new V3(a.x - h.pos.x, 0, a.z - h.pos.z);
  if (d.lengthSq() < .01) d.set(Math.sin(h.facing), 0, Math.cos(h.facing));
  d.normalize(); h.facing = Math.atan2(d.x, d.z); h.lastAtk = G.time;
  return d;
}
function clampAim(h, a, max) { const d = tmp2.set(a.x - h.pos.x, 0, a.z - h.pos.z); if (d.length() > max) d.setLength(max); return new V3(h.pos.x + d.x, 0, h.pos.z + d.z); }
function hitEnemy(e, d, src, o) {
  if (e.dead) return;
  o = o || {};
  d = Math.max(1, Math.round(d));
  e.hp -= d; e.pulse = .12;
  if (e.bar) e.bar.visible = true;
  const mine = src && src === player();
  if (Math.random() < (mine ? 1 : .5)) dmgText(e.pos, d, mine ? '#ffe066' : '#ffffff', (e.y || 0) + 2.2 * (e.def.boss ? 2.6 : e.type === 'brute' ? 1.7 : 1), d >= 50);
  if (src) src.ult = Math.min(100, src.ult + d * .05);
  if (o.stun) e.stun = Math.max(e.stun, o.stun * (e.def.boss ? .25 : 1));
  if (o.knock && !e.def.boss) {
    const from = o.from || (src && src.pos);
    if (from) { tmp.set(e.pos.x - from.x, 0, e.pos.z - from.z); if (tmp.lengthSq() > .001) { tmp.normalize(); e.knock.addScaledVector(tmp, o.knock * (e.type === 'brute' ? .4 : 1)); } }
  }
  sfx('hit');
  if (e.hp <= 0) killEnemy(e, src);
}
function hitHero(h, d) {
  if (h.dead || h.dashT > 0) return;
  if (h.guard > 0) d *= .5;
  if (h.rage > 0) d *= .7;
  h.hp -= d;
  if (h === player()) { G.shake = Math.max(G.shake, .12); dmgText(h.pos, Math.round(d), '#ff6b6b', 2.6); }
  if (h.hp <= 0) downHero(h);
}
function aoe(team, p, r, d, src, o) {
  const list = team === 'hero' ? G.enemies : G.heroes;
  for (const u of list) {
    if (u.dead) continue;
    const dx = u.pos.x - p.x, dz = u.pos.z - p.z, rr = r + u.r;
    if (dx * dx + dz * dz > rr * rr) continue;
    if (team === 'hero') hitEnemy(u, d, src, Object.assign({ from: p }, o || {}));
    else hitHero(u, d);
  }
}
function arcHit(h, range, deg, d, o) {
  const fx = Math.sin(h.facing), fz = Math.cos(h.facing), lim = Math.cos((deg / 2) * Math.PI / 180);
  let n = 0;
  for (const e of G.enemies) {
    if (e.dead) continue;
    const dx = e.pos.x - h.pos.x, dz = e.pos.z - h.pos.z, dist = Math.hypot(dx, dz);
    if (dist > range + e.r) continue;
    if (dist > .5 && (dx * fx + dz * fz) / dist < lim) continue;
    hitEnemy(e, d, h, o); n++;
  }
  return n;
}
function fxSlash(h, range, c) {
  const geo = new THREE.RingGeometry(range * .55, range, 20, 1, -Math.PI * .35, Math.PI * .7);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, fadeMat(c)); m.material.side = THREE.DoubleSide;
  m.position.set(h.pos.x, 1, h.pos.z); m.rotation.y = h.facing - Math.PI / 2;
  addFx(m, .18, (f, k) => { m.material.opacity = .8 * (1 - k); if (k >= .99) geo.dispose(); });
}
function nearestEnemy(p, max, skip) {
  let best = null, bd = max * max;
  for (const e of G.enemies) { if (e.dead || (skip && skip.has(e))) continue; const d = (e.pos.x - p.x) ** 2 + (e.pos.z - p.z) ** 2; if (d < bd) { bd = d; best = e; } }
  return best;
}
function countNear(p, r) { let n = 0; for (const e of G.enemies) if (!e.dead && (e.pos.x - p.x) ** 2 + (e.pos.z - p.z) ** 2 < r * r) n++; return n; }

// 날아가는 것들
function projMesh(kind, c) {
  const g = new THREE.Group();
  if (kind === 'arrow') { add(g, 'cyl', 0x8a5a2b, .03, .9, .03, 0, 0, 0).rotation.x = Math.PI / 2; add(g, 'cone', c, .07, .2, .07, 0, 0, .5, { glow: 1 }).rotation.x = Math.PI / 2; }
  else if (kind === 'missile') { add(g, 'cyl', 0xdfe6ea, .09, .6, .09, 0, 0, 0).rotation.x = Math.PI / 2; add(g, 'sph', c, .12, .12, .2, 0, 0, -.35, { glow: 1 }); }
  else { add(g, 'sph', c, .22, .22, .22, 0, 0, 0, { glow: 1 }); add(g, 'sph', 0xffffff, .11, .11, .11, 0, 0, 0, { glow: 1 }); }
  return g;
}
function shoot(o) {
  const p = Object.assign({ speed: 30, life: 1, r: .4, pierce: 0, y: 1.3, hit: new Set(), t: 0 }, o);
  p.pos = o.from.clone(); p.pos.y = p.y;
  p.vel = o.dir.clone().setY(0).normalize().multiplyScalar(p.speed);
  p.mesh = o.mesh || projMesh(o.kind || 'orb', o.color || 0xffffff);
  if (o.size) p.mesh.scale.setScalar(o.size);
  p.mesh.position.copy(p.pos);
  scene.add(p.mesh);
  G.projs.push(p);
  return p;
}
function endProj(p) { if (p.done) return; p.done = true; if (p.onEnd) p.onEnd(p); }

// ───────── 영웅 기술 ─────────
const ABIL = {
  marshal: {
    basic(h, a) { aimDir(h, a); h.swing = .25; arcHit(h, 3, 130, 24 * dmgMul(h), { knock: 3.5 }); fxSlash(h, 3, 0xcfe8ff); sfx('swing'); },
    skill(h, a) {
      const d = aimDir(h, a); h.swing = .3; h.m.shield.visible = false;
      const sm = new THREE.Group(); add(sm, 'hex', 0xd99a20, .6, .08, .6, 0, 0, 0, { metalness: .7, roughness: .3 }); add(sm, 'hex', 0xc9ced6, .42, .1, .42, 0, 0, 0, { metalness: .8 });
      let hits = 0, back = false;
      const dmg = 40 * dmgMul(h);
      shoot({ from: h.pos, dir: d, speed: 28, life: 4, r: .7, mesh: sm, team: 'hero', owner: h, dmg, keep: true, noWall: true,
        onHit(p, e) {
          hits++; sfx('hit');
          const nx = hits < 5 ? nearestEnemy(p.pos, 12, p.hit) : null;
          if (nx) p.vel.set(nx.pos.x - p.pos.x, 0, nx.pos.z - p.pos.z).setLength(p.speed);
          else back = true;
        },
        upd(p, dt) {
          p.mesh.rotation.y += dt * 18;
          if (p.t > 1.1) back = true;
          if (back) { if (h.dead) return endProj(p); tmp.set(h.pos.x - p.pos.x, 0, h.pos.z - p.pos.z); if (tmp.length() < 1.2) return endProj(p); p.vel.copy(tmp.setLength(p.speed * 1.2)); p.noHit = true; }
        },
        onEnd() { h.m.shield.visible = true; } });
    },
    ult(h) {
      sfx('ult'); fxRing(h.pos, 10, 0x7dffb0, .7); fxBall(h.pos, 4, 0x7dffb0, .5); G.shake = .35;
      aoe('hero', h.pos, 9, 90 * dmgMul(h), h, { stun: 1.6, knock: 7 });
      for (const t of G.heroes) if (!t.dead) { heal(t, t.maxHp * .3); t.guard = 5; fxRing(t.pos, 2, 0xffcf4a, .5); }
    },
  },
  volt: {
    basic(h, a) {
      const d = aimDir(h, a); h.swing = .12; sfx('shot');
      const side = (h.alt = !h.alt) ? 1 : -1;
      const from = h.pos.clone().add(new V3(d.z * .45 * side, 0, -d.x * .45 * side));
      shoot({ from, y: 2.2, dir: d, speed: 46, life: .55, r: .45, color: 0x6ff3ff, size: .9, team: 'hero', owner: h, dmg: 14 * dmgMul(h), onHit: (p) => fxSparks(p.pos, 0x6ff3ff, 3, 5) });
    },
    skill(h, a) {
      const d = aimDir(h, a); h.swing = .5; sfx('ult');
      const len = 26, from = new V3(h.pos.x, 2.1, h.pos.z), to = from.clone().addScaledVector(d, len);
      let hit = 0;
      for (const e of G.enemies) {
        if (e.dead) continue;
        const rx = e.pos.x - h.pos.x, rz = e.pos.z - h.pos.z, t = rx * d.x + rz * d.z;
        if (t < 0 || t > len) continue;
        const px = rx - d.x * t, pz = rz - d.z * t;
        if (px * px + pz * pz < (1.4 + e.r) ** 2) { hitEnemy(e, 70 * dmgMul(h), h, { knock: 3 }); hit++; }
      }
      fxBeam(from, to, 0x6ff3ff, .9, .35); fxBeam(from, to, 0xffffff, .35, .3); G.shake = .15;
    },
    ult(h) {
      sfx('ult'); h.swing = .5;
      for (let i = 0; i < 16; i++) later(i * .09, () => {
        if (h.dead || G.mode !== 'play') return;
        const tg = pick(G.enemies.filter((e) => !e.dead && e.pos.distanceTo(h.pos) < 34)) || null;
        const a = Math.random() * TAU;
        const p = shoot({ from: h.pos, y: 3, dir: new V3(Math.cos(a), 0, Math.sin(a)), speed: 24, life: 3, r: .6, kind: 'missile', color: 0xffa040, team: 'hero', owner: h, dmg: 0, noWall: true,
          upd(p, dt) { if (tg && !tg.dead) { tmp.set(tg.pos.x - p.pos.x, 0, tg.pos.z - p.pos.z).setLength(p.speed); p.vel.lerp(tmp, Math.min(1, dt * 5)).setLength(p.speed); } p.mesh.lookAt(tmp.copy(p.pos).add(p.vel)); if (Math.random() < .25) fxBall(p.pos, .25, 0xdddddd, .25, p.pos.y); },
          onHit: (p) => endProj(p),
          onEnd: (p) => { aoe('hero', p.pos, 2.8, 42 * dmgMul(h), h, { knock: 4 }); fxBoom(p.pos, 2.4); } });
      });
    },
  },
  sparrow: {
    basic(h, a) { const d = aimDir(h, a); h.swing = .2; sfx('shot'); shoot({ from: h.pos, y: 1.6, dir: d, speed: 48, life: .55, r: .4, kind: 'arrow', color: 0xc0a8ff, team: 'hero', owner: h, dmg: 22 * dmgMul(h), spin: false }); },
    skill(h, a) {
      const d = aimDir(h, a); h.swing = .3; sfx('shot');
      shoot({ from: h.pos, y: 1.6, dir: d, speed: 40, life: .65, r: .5, kind: 'arrow', color: 0xff7030, size: 1.4, team: 'hero', owner: h, dmg: 0,
        onHit: (p) => endProj(p), onEnd: (p) => { aoe('hero', p.pos, 4.2, 58 * dmgMul(h), h, { knock: 6 }); fxBoom(p.pos, 4); } });
    },
    ult(h, a) {
      const c = clampAim(h, a, 22); aimDir(h, c); h.swing = .5; sfx('ult');
      fxRune(c, 7.5, 0xc0a8ff, 2.8);
      for (let i = 0; i < 36; i++) later(.3 + i * .065, () => {
        if (G.mode !== 'play') return;
        const r = Math.sqrt(Math.random()) * 7, an = Math.random() * TAU, p = new V3(c.x + Math.cos(an) * r, 0, c.z + Math.sin(an) * r);
        fxBeam(new V3(p.x - 1, 9, p.z - 1), new V3(p.x, 0, p.z), 0xe0d4ff, .08, .15);
        aoe('hero', p, 1.8, 28 * dmgMul(h), h, {}); fxSparks(p, 0xc0a8ff, 2, 4, .3);
      });
    },
  },
  gronn: {
    basic(h, a) { aimDir(h, a); h.swing = .3; const n = arcHit(h, 3.4, 160, 32 * dmgMul(h), { knock: 5 }); fxSlash(h, 3.4, 0x9fd0ff); sfx('swing'); if (n) fxSparks(new V3(h.pos.x + Math.sin(h.facing) * 2, 0, h.pos.z + Math.cos(h.facing) * 2), 0x9fd0ff, 4, 6); },
    skill(h, a) {
      const d = aimDir(h, a); h.swing = .35; h.m.hammer.visible = false; sfx('swing');
      const hm = new THREE.Group(); add(hm, 'box', 0x9aa4af, .6, .36, .36, 0, 0, 0, { metalness: .85, roughness: .25 }); add(hm, 'cyl', 0x6b4320, .06, .8, .06, 0, -.5, 0);
      let back = false;
      shoot({ from: h.pos, y: 1.5, dir: d, speed: 26, life: 3, r: .9, mesh: hm, team: 'hero', owner: h, dmg: 50 * dmgMul(h), pierce: 99, noWall: true, o: { stun: .8 },
        onHit: (p) => { fxBeam(new V3(p.pos.x, 3, p.pos.z), new V3(p.pos.x + rand(-1, 1), 0, p.pos.z + rand(-1, 1)), 0xcfe6ff, .1, .15); },
        upd(p, dt) {
          p.mesh.rotation.z -= dt * 16;
          if (!back && p.t > .7) { back = true; p.hit.clear(); }
          if (back) { if (h.dead) return endProj(p); tmp.set(h.pos.x - p.pos.x, 0, h.pos.z - p.pos.z); if (tmp.length() < 1.3) return endProj(p); p.vel.copy(tmp.setLength(30)); }
        },
        onEnd() { h.m.hammer.visible = true; } });
    },
    ult(h) {
      sfx('ult'); h.swing = .6; G.shake = .3;
      for (let i = 0; i < 12; i++) later(.15 + i * .16, () => {
        if (h.dead || G.mode !== 'play') return;
        const near = G.enemies.filter((e) => !e.dead && e.pos.distanceTo(h.pos) < 20);
        const p = near.length ? pick(near).pos.clone() : new V3(h.pos.x + rand(-9, 9), 0, h.pos.z + rand(-9, 9));
        fxBolt(p); aoe('hero', p, 3.3, 62 * dmgMul(h), h, { stun: .6, knock: 3 }); sfx('zap');
      });
    },
  },
  mist: {
    basic(h, a) { const d = aimDir(h, a); h.swing = .12; sfx('zap'); shoot({ from: h.pos, y: 1.5, dir: d, speed: 44, life: .45, r: .4, color: 0x2de2c4, size: .7, team: 'hero', owner: h, dmg: 16 * dmgMul(h) }); },
    skill(h) {
      h.swing = .3; sfx('boom');
      aoe('hero', h.pos, 5.5, 22 * dmgMul(h), h, { stun: 2.3 });
      for (let i = 0; i < 9; i++) { const p = new V3(h.pos.x + rand(-3, 3), 0, h.pos.z + rand(-3, 3)); fxBall(p, rand(2, 3.2), 0x9aa3ad, 1.1, rand(.5, 1.8)); }
      h.invis = 3;
    },
    ult(h) {
      sfx('ult'); h.drones = { t: 10, zap: 0, m: [] };
      for (let i = 0; i < 3; i++) { const g = new THREE.Group(); add(g, 'sph', 0x1c1f26, .3, .2, .3, 0, 0, 0, { metalness: .8 }); add(g, 'sph', 0x2de2c4, .1, .1, .1, 0, -.1, .25, { glow: 1 }); add(g, 'cyl', 0x2de2c4, .35, .03, .35, 0, .14, 0, { glow: 1 }); scene.add(g); h.drones.m.push(g); }
    },
  },
  tusk: {
    basic(h, a) { aimDir(h, a); h.swing = .35; const n = arcHit(h, 3.8, 140, 42 * dmgMul(h), { knock: 6 }); fxSlash(h, 3.8, 0xffc28a); sfx('swing'); if (n) G.shake = Math.max(G.shake, .08); },
    skill(h) {
      h.hop = .45; sfx('swing');
      later(.35, () => { if (h.dead) return; aoe('hero', h.pos, 6.5, 62 * dmgMul(h), h, { stun: 1, knock: 8 }); fxRing(h.pos, 7, 0xffc28a, .5); fxSparks(h.pos, 0x8f6a4a, 12, 9, .3); G.shake = .3; sfx('boom'); });
    },
    ult(h) { sfx('ult'); h.rage = 8; heal(h, h.maxHp * .4); aoe('hero', h.pos, 7, 70 * dmgMul(h), h, { knock: 9 }); fxRing(h.pos, 8, 0xff5030, .6); fxBall(h.pos, 3, 0xff7040, .5); G.shake = .4; },
  },
  arca: {
    basic(h, a) {
      const d = aimDir(h, a); h.swing = .2; sfx('zap');
      const tg = nearestEnemy(a, 6) || nearestEnemy(h.pos, 20);
      shoot({ from: h.pos, y: 1.6, dir: d, speed: 26, life: 1, r: .5, color: 0xb07aff, size: 1.1, team: 'hero', owner: h, dmg: 25 * dmgMul(h),
        upd(p, dt) { if (tg && !tg.dead) { tmp.set(tg.pos.x - p.pos.x, 0, tg.pos.z - p.pos.z).setLength(p.speed); p.vel.lerp(tmp, Math.min(1, dt * 6)).setLength(p.speed); } },
        onHit: (p) => fxSparks(p.pos, 0xb07aff, 3, 5) });
    },
    skill(h, a) {
      const c = clampAim(h, a, 18); aimDir(h, c); h.swing = .4; sfx('zap');
      fxRune(c, 4.4, 0xffcc55, 2.6);
      aoe('hero', c, 4.4, 44 * dmgMul(h), h, { stun: 2.6 });
    },
    ult(h, a) {
      const c = clampAim(h, a, 20); aimDir(h, c); h.swing = .6; sfx('ult');
      fxRune(c, 7, 0xb07aff, 4.2);
      const core = new THREE.Mesh(GEO.sph, fadeMat(0x2a0a4a)); core.position.set(c.x, 2, c.z);
      const swirl = new THREE.Mesh(GEO.torus, fadeMat(0xc9a0ff)); swirl.rotation.x = Math.PI / 2; swirl.position.set(c.x, 2, c.z);
      scene.add(swirl);
      let tick = 0;
      addFx(core, 4, (f, k, dt) => {
        core.scale.setScalar(1 + Math.sin(f.t * 12) * .15 + k);
        swirl.scale.set(3 + Math.sin(f.t * 5), 3 + Math.sin(f.t * 5), 4); swirl.rotation.z += dt * 6;
        for (const e of G.enemies) {
          if (e.dead) continue;
          tmp.set(c.x - e.pos.x, 0, c.z - e.pos.z); const d = tmp.length();
          if (d < 11 && d > .6) e.pos.addScaledVector(tmp.normalize(), (e.def.boss ? 1.2 : 8) * dt);
        }
        tick -= dt; if (tick <= 0) { tick = .25; aoe('hero', c, 6, 14 * dmgMul(h), h, {}); }
        if (k >= .99 || f.t >= 3.98) { scene.remove(swirl); swirl.material.dispose(); }
      });
      later(4, () => { if (G.mode !== 'play') return; scene.remove(swirl); aoe('hero', c, 7.5, 95 * dmgMul(h), h, { knock: 9 }); fxBoom(c, 7, 0xb07aff); });
    },
  },
};

function useAbility(h, kind, aim) {
  if (h.dead || h.stun > 0) return false;
  if (kind === 'ult') { if (h.ult < 100) return false; h.ult = 0; ABIL[h.id].ult(h, aim); if (h === player()) banner(h.def.ult.name + '!', h.def.name); return true; }
  if (h.cd[kind] > 0) return false;
  h.cd[kind] = h.def[kind].cd;
  ABIL[h.id][kind](h, aim);
  return true;
}
function dash(h, dir) {
  if (h.dead || h.cd.dash > 0) return;
  h.cd.dash = 2.2; h.dashT = .22;
  if (dir.lengthSq() < .01) dir = new V3(Math.sin(h.facing), 0, Math.cos(h.facing));
  h.dashDir.copy(dir).normalize();
  fxRing(h.pos, 1.6, 0xffffff, .3); sfx('swing');
}
function downHero(h) {
  h.dead = true; h.hp = 0; h.reviveT = 12; h.invis = 0; h.rage = 0;
  sfx('die');
  if (h.drones) { h.drones.m.forEach((m) => scene.remove(m)); h.drones = null; }
  fxSparks(h.pos, 0xff6060, 8, 6);
  if (G.heroes.every((x) => x.dead)) { later(1.2, () => gameOver()); return; }
  if (h === player()) { const n = G.heroes.findIndex((x) => !x.dead); if (n >= 0) setPlayer(n, true); toast(h.def.name + ' 쓰러짐! 12초 뒤에 다시 일어나요'); }
}

// ───────── 웨이브 ─────────
function waveMul(w) { return { hp: 1 + .14 * (w - 1) + (w > 10 ? .05 * (w - 10) ** 1.3 : 0), dmg: .8 + .06 * (w - 1) }; }
function nextWave() {
  G.wave++;
  const w = G.wave;
  const q = [];
  const n = Math.min(9 + Math.round(w * 2.5), 55);
  for (let i = 0; i < n; i++) {
    const r = Math.random();
    let t = 'hunter';
    if (w >= 2 && r < .25) t = 'drone';
    else if (r < .55) t = 'soldier';
    if (w >= 3 && Math.random() < Math.min(.04 + w * .015, .18)) t = 'brute';
    q.push(t);
  }
  if (w % 5 === 0) q.splice(2, 0, (w / 5) % 2 ? 'titan' : 'queen');
  G.queue = q; G.phase = 'break'; G.phaseT = w === 1 ? 2.5 : 3.5; G.spawnT = 0;
  banner('웨이브 ' + w, w % 5 === 0 ? '⚠ 거대한 적이 다가와요!' : '적이 몰려옵니다');
}
function spawnOne() {
  const t = G.queue.shift();
  const def = ETYPES[t];
  const P = player();
  const sp = def.boss ? (SPAWNS.slice(0, 4).sort((a, b) => b.distanceTo(P.pos) - a.distanceTo(P.pos))[rand(0, 2) | 0]) : pick(SPAWNS);
  const pos = sp.clone().add(new V3(rand(-2, 2), 0, rand(-2, 2)));
  const e = makeEnemy(t, pos, waveMul(G.wave));
  if (def.boss) { G.boss = e; $('#bossName').textContent = def.name; $('#bossBox').classList.add('on'); banner(def.name, '보스 등장!'); G.shake = .4; }
}
function killEnemy(e, src) {
  e.dead = true;
  const rw = Math.round(e.def.reward * (1 + G.wave * .05));
  G.score += e.def.score * G.wave; G.kills++; G.earned += rw; save.credits += rw; save.kills++;
  if (e.def.boss) {
    fxBoom(e.pos, 8, 0xff7030); for (let i = 0; i < 6; i++) later(i * .15, () => fxBoom(new V3(e.pos.x + rand(-4, 4), 0, e.pos.z + rand(-4, 4)), 3));
    G.boss = null; $('#bossBox').classList.remove('on'); banner('보스 처치!', '+' + rw + ' 크레딧'); G.shake = .6;
    for (const h of G.heroes) if (!h.dead) h.ult = Math.min(100, h.ult + 40);
    for (let i = 0; i < 3; i++) dropOrb(new V3(e.pos.x + rand(-3, 3), 0, e.pos.z + rand(-3, 3)));
  } else {
    fxSparks(e.pos, e.type === 'drone' || e.type === 'soldier' ? 0xffb040 : 0x9dff6a, 7, 7, (e.y || 0) + 1.2);
    fxBall(e.pos, e.r * 1.5, 0xffd080, .25, (e.y || 0) + 1);
    if (Math.random() < .07) dropOrb(e.pos);
  }
  if (src) src.ult = Math.min(100, src.ult + 2);
}
function dropOrb(p) {
  const g = new THREE.Group(); g.position.set(p.x, 1, p.z);
  add(g, 'sph', 0x5dffa5, .35, .35, .35, 0, 0, 0, { glow: 1 }); add(g, 'box', 0xffffff, .5, .14, .14, 0, 0, 0, { glow: 1 }); add(g, 'box', 0xffffff, .14, .5, .14, 0, 0, 0, { glow: 1 });
  scene.add(g);
  const pp = new V3(p.x, 0, p.z); pushOut(pp, .5); g.position.x = pp.x; g.position.z = pp.z;
  G.drops.push({ g, pos: pp, t: 15 });
}

// ───────── 영웅 움직임 ─────────
function moveUnit(u, dir, speed, dt) {
  const moving = dir.lengthSq() > .001;
  if (moving) { u.pos.x += dir.x * speed * dt; u.pos.z += dir.z * speed * dt; }
  if (u.knock.lengthSq() > .01) { u.pos.addScaledVector(u.knock, dt * 5); u.knock.multiplyScalar(Math.max(0, 1 - dt * 6)); }
  pushOut(u.pos, u.def && u.def.boss ? 1 : u.r);
  u.moving = moving ? Math.min(1, (u.moving || 0) + dt * 6) : Math.max(0, (u.moving || 0) - dt * 6);
  u.walk += dt * speed * 1.25 * (moving ? 1 : 0);
}
function separate(list, dt, k = 6) {
  for (let i = 0; i < list.length; i++) {
    const a = list[i]; if (a.dead) continue;
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j]; if (b.dead) continue;
      const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, rr = a.r + b.r, d2 = dx * dx + dz * dz;
      if (d2 >= rr * rr || d2 < 1e-6) continue;
      const d = Math.sqrt(d2), push = (rr - d) * .5 * Math.min(1, dt * k);
      const ax = (dx / d) * push, az = (dz / d) * push;
      const wa = a.def.boss ? .1 : 1, wb = b.def.boss ? .1 : 1;
      a.pos.x -= ax * wa; a.pos.z -= az * wa; b.pos.x += ax * wb; b.pos.z += az * wb;
    }
  }
}
const mv = new V3();
function updHeroCommon(h, dt) {
  for (const k in h.cd) h.cd[k] = Math.max(0, h.cd[k] - dt);
  h.ult = Math.min(100, h.ult + dt * 1.5);
  h.guard = Math.max(0, h.guard - dt); h.invis = Math.max(0, h.invis - dt); h.swing = Math.max(0, h.swing - dt); h.stun = Math.max(0, h.stun - dt);
  if (h.rage > 0) { h.rage -= dt; if (h.rage <= 0) h.rage = 0; }
  if (h.hop > 0) h.hop = Math.max(0, h.hop - dt);
  if (h.drones) {
    const D = h.drones; D.t -= dt; D.zap -= dt;
    D.m.forEach((m, i) => { const a = G.time * 2.5 + (i / 3) * TAU; m.position.set(h.pos.x + Math.cos(a) * 2, 2.6 + Math.sin(G.time * 4 + i) * .3, h.pos.z + Math.sin(a) * 2); m.rotation.y += dt * 10; });
    if (D.zap <= 0) {
      D.zap = .42;
      D.m.forEach((m) => { const e = nearestEnemy(m.position, 14); if (e) { fxBeam(m.position.clone(), new V3(e.pos.x, (e.y || 0) + 1, e.pos.z), 0x2de2c4, .1, .12); hitEnemy(e, 17 * dmgMul(h), h, { stun: .15 }); } });
      sfx('zap');
    }
    if (D.t <= 0) { D.m.forEach((m) => scene.remove(m)); h.drones = null; }
  }
}
function updPlayer(h, dt) {
  mv.set(input.mx, 0, input.mz);
  if (mv.lengthSq() > 1) mv.normalize();
  const aim = getAim(h);
  if (h.stun <= 0) {
    if (input.dash) { dash(h, mv.clone()); input.dash = false; }
    if (input.attack) useAbility(h, 'basic', aim);
    if (input.skill) { useAbility(h, 'skill', aim); input.skill = false; }
    if (input.ult) { useAbility(h, 'ult', aim); input.ult = false; }
  }
  let sp = h.def.speed * (h.rage > 0 ? 1.15 : 1);
  if (h.dashT > 0) { h.dashT -= dt; mv.copy(h.dashDir); sp = h.def.fly ? 34 : 28; }
  if (h.stun > 0) mv.set(0, 0, 0);
  moveUnit(h, mv, sp, dt);
  if (G.time - h.lastAtk > .5 && mv.lengthSq() > .01) h.facing = turnTo(h.facing, Math.atan2(mv.x, mv.z), dt * 14);
}
function turnTo(a, b, k) { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * Math.min(1, k); }
function updAI(h, dt) {
  const P = player();
  mv.set(0, 0, 0);
  const t = nearestEnemy(h.pos, 26);
  const range = h.def.melee ? h.def.range : h.def.range * .85;
  if (t && h.stun <= 0) {
    const d = Math.hypot(t.pos.x - h.pos.x, t.pos.z - h.pos.z);
    h.aim.set(t.pos.x, 0, t.pos.z);
    const pref = h.def.melee ? h.def.range * .6 + t.r : range * .75;
    if (d > pref) mv.set(t.pos.x - h.pos.x, 0, t.pos.z - h.pos.z).normalize();
    else if (!h.def.melee && d < pref * .45) mv.set(h.pos.x - t.pos.x, 0, h.pos.z - t.pos.z).normalize();
    else { mv.set(-(t.pos.z - h.pos.z), 0, t.pos.x - h.pos.x).normalize().multiplyScalar(.35 * (h.bob > 3 ? 1 : -1)); }
    if (d <= range + t.r) useAbility(h, 'basic', h.aim);
    if (h.cd.skill <= 0 && d <= h.def.skillRange) useAbility(h, 'skill', h.aim);
    if (h.ult >= 100 && (countNear(h.def.melee ? h.pos : t.pos, h.def.melee ? 11 : 8) >= 3 || (t.def.boss && d < 14) || h.hp < h.maxHp * .3)) useAbility(h, 'ult', h.aim);
    if (h.hp < h.maxHp * .25 && h.cd.dash <= 0 && d < 3) dash(h, new V3(h.pos.x - t.pos.x, 0, h.pos.z - t.pos.z));
  }
  // 플레이어 곁을 너무 멀리 떠나지 않기
  const dp = Math.hypot(P.pos.x - h.pos.x, P.pos.z - h.pos.z);
  if (!P.dead && (dp > 20 || (!t && dp > 5))) {
    mv.set(P.pos.x - h.pos.x, 0, P.pos.z - h.pos.z).normalize();
  }
  // 너무 멀어지면 플레이어 곁으로 순간 이동
  if (!P.dead && dp > 34) { h.pos.set(P.pos.x + rand(-2, 2), 0, P.pos.z + rand(-2, 2)); pushOut(h.pos, h.r); fxRing(h.pos, 2.5, 0x3fd8ff, .4); }
  // 체력 회복 구슬 줍기
  if (h.hp < h.maxHp * .5) for (const o of G.drops) if (o.pos.distanceTo(h.pos) < 10) { mv.set(o.pos.x - h.pos.x, 0, o.pos.z - h.pos.z).normalize(); break; }
  let sp = h.def.speed * .95;
  if (h.dashT > 0) { h.dashT -= dt; mv.copy(h.dashDir); sp = 26; }
  if (h.stun > 0) mv.set(0, 0, 0);
  moveUnit(h, mv, sp, dt);
  if (G.time - h.lastAtk > .5 && mv.lengthSq() > .01) h.facing = turnTo(h.facing, Math.atan2(mv.x, mv.z), dt * 12);
}
function updHeroDead(h, dt) {
  h.reviveT -= dt;
  if (h.reviveT <= 0 && G.heroes.some((x) => !x.dead)) {
    h.dead = false; h.hp = h.maxHp * .5; h.stun = 0; h.dashT = 0; h.invis = 1.5;
    fxRing(h.pos, 3, 0x5dffa5, .6); fxBall(h.pos, 2, 0x5dffa5, .5); sfx('heal');
    if (h === player()) toast(h.def.name + ' 다시 일어났어요!');
  }
}

// ───────── 적 행동 ─────────
const edir = new V3();
function chooseTarget(e) {
  let best = null, bd = 1e9;
  for (const h of G.heroes) {
    if (h.dead || h.invis > 0) continue;
    const d = (h.pos.x - e.pos.x) ** 2 + (h.pos.z - e.pos.z) ** 2 - (h === player() ? 30 : 0);
    if (d < bd) { bd = d; best = h; }
  }
  return best;
}
function updEnemy(e, dt) {
  e.pulse = Math.max(0, e.pulse - dt);
  if (e.knock.lengthSq() > .01) { e.pos.addScaledVector(e.knock, dt * 5); e.knock.multiplyScalar(Math.max(0, 1 - dt * 6)); }
  if (e.stun > 0) { e.stun -= dt; pushOut(e.pos, e.def.boss ? 1 : e.r); e.moving = 0; return; }
  if (e.leap) return updLeap(e, dt);
  e.tT -= dt;
  if (e.tT <= 0 || !e.target || e.target.dead || e.target.invis > 0) { e.target = chooseTarget(e); e.tT = .6; }
  const t = e.target;
  e.atkT -= dt;
  if (!t) { moveUnit(e, edir.set(0, 0, 0), 0, dt); return; }
  const dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z, d = Math.hypot(dx, dz);
  e.facing = turnTo(e.facing, Math.atan2(dx, dz), dt * 8);
  if (e.def.boss) return updBoss(e, t, d, dt);
  const want = e.def.ranged ? e.def.range * .8 : e.def.range * .7 + t.r;
  edir.set(0, 0, 0);
  if (d > want) {
    if (d < 9 || e.def.fly || !flowDir(e.pos, edir)) edir.set(dx / d, 0, dz / d);
  } else if (e.def.ranged && d < want * .5) edir.set(-dx / d, 0, -dz / d);
  else if (e.def.ranged) edir.set(-dz / d * e.side * .5, 0, dx / d * e.side * .5);
  const before = e.pos.x + e.pos.z * 1000;
  moveUnit(e, edir, e.def.spd, dt);
  if (e.def.fly) e.pos.x = clamp(e.pos.x, -B, B);
  if (e.atkT <= 0 && d <= e.def.range + t.r) {
    e.atkT = e.def.rate * rand(.85, 1.15);
    if (e.def.ranged) {
      const dir = new V3(dx, 0, dz);
      shoot({ from: e.pos, y: e.def.fly ? 3.3 : 1.5, dir, speed: 19, life: 1.2, r: .35, color: e.type === 'drone' ? 0xff5050 : 0xff8030, size: .75, team: 'enemy', dmg: e.def.dmg * e.dmgM });
    } else {
      e.swing = .3;
      later(.15, () => { if (!e.dead && e.stun <= 0 && !t.dead && Math.hypot(t.pos.x - e.pos.x, t.pos.z - e.pos.z) <= e.def.range + t.r + .5) { hitHero(t, e.def.dmg * e.dmgM); fxSparks(t.pos, 0xff6060, 3, 4); } });
    }
  }
  e.swing = Math.max(0, (e.swing || 0) - dt);
}
function updBoss(e, t, d, dt) {
  e.pat -= dt;
  edir.set(0, 0, 0);
  if (d > 7) { if (!flowDir(e.pos, edir) || d < 12) edir.set((t.pos.x - e.pos.x) / d, 0, (t.pos.z - e.pos.z) / d); }
  moveUnit(e, edir, e.def.spd, dt);
  if (e.pat > 0) return;
  if (d > 26) { e.pat = .5; return; }
  const m = e.dmgM;
  if (e.type === 'titan') {
    const r = Math.random();
    if (d < 9 && r < .55) {
      e.pat = 3; fxWarn(e.pos, 8.5, 1.1);
      later(1.1, () => { if (e.dead) return; aoe('enemy', e.pos, 8.5, 38 * m); fxRing(e.pos, 9, 0xffb040, .5); fxSparks(e.pos, 0x8f6a4a, 14, 10, .3); G.shake = .5; sfx('boom'); });
    } else if (r < .8) {
      e.pat = 4.2;
      const live = G.heroes.filter((h) => !h.dead);
      for (let i = 0; i < 9; i++) {
        const h = pick(live), p = new V3(h.pos.x + rand(-4, 4), 0, h.pos.z + rand(-4, 4));
        later(i * .12, () => { if (e.dead) return; fxWarn(p, 3, 1.3); later(1.3, () => { if (G.mode !== 'play') return; aoe('enemy', p, 3, 26 * m); fxBoom(p, 2.6, 0xff6030); }); });
      }
    } else {
      e.pat = 3.6;
      for (let i = 0; i < 16; i++) later(.4 + i * .1, () => {
        if (e.dead || e.stun > 0 || t.dead) return;
        const from = e.pos.clone().add(new V3(Math.sin(e.facing) * 2, 0, Math.cos(e.facing) * 2));
        shoot({ from, y: 4.4, dir: new V3(t.pos.x - from.x + rand(-1, 1), 0, t.pos.z - from.z + rand(-1, 1)), speed: 30, life: 1.4, r: .45, color: 0xff3030, size: .9, team: 'enemy', dmg: 6 * m, noWall: true });
        sfx('shot');
      });
    }
  } else {
    const r = Math.random();
    if (r < .35) {
      e.pat = 2.6;
      for (let i = -2; i <= 2; i++) {
        const a = Math.atan2(t.pos.x - e.pos.x, t.pos.z - e.pos.z) + i * .22;
        shoot({ from: e.pos, y: 2.5, dir: new V3(Math.sin(a), 0, Math.cos(a)), speed: 17, life: 1.6, r: .6, color: 0x9dff6a, size: 1.5, team: 'enemy', dmg: 14 * m, noWall: true,
          onEnd: (p) => { fxBall(p.pos, 1.5, 0x9dff6a, .4, .3); aoe('enemy', p.pos, 1.6, 6 * m); } });
      }
    } else if (r < .6 && G.enemies.length < 30) {
      e.pat = 4; banner('', '여왕이 부하를 불렀어요!');
      for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; const p = new V3(e.pos.x + Math.cos(a) * 4, 0, e.pos.z + Math.sin(a) * 4); pushOut(p, .7); makeEnemy('hunter', p, waveMul(G.wave)); }
    } else {
      e.pat = 3.6;
      const to = new V3(t.pos.x, 0, t.pos.z); pushOut(to, 1);
      fxWarn(to, 5, 1.1, 0x9dff6a);
      e.leap = { from: e.pos.clone(), to, t: 0, dur: 1.1 };
    }
  }
}
function updLeap(e, dt) {
  const L = e.leap; L.t += dt; const k = Math.min(1, L.t / L.dur);
  e.pos.lerpVectors(L.from, L.to, k); e.y = Math.sin(k * Math.PI) * 9;
  if (k >= 1) { e.leap = null; e.y = 0; aoe('enemy', e.pos, 5, 40 * e.dmgM); fxRing(e.pos, 6, 0x9dff6a, .5); fxSparks(e.pos, 0x7a5a3a, 12, 9, .3); G.shake = .45; sfx('boom'); }
}

// ───────── 날아가는 것 / 효과 / 줍기 업데이트 ─────────
function updProjs(dt) {
  for (const p of G.projs) {
    if (p.done) continue;
    p.t += dt;
    if (p.upd) { p.upd(p, dt); if (p.done) continue; }
    p.pos.addScaledVector(p.vel, dt);
    p.life -= dt;
    p.mesh.position.copy(p.pos);
    if (!p.upd || p.kind === 'arrow') p.mesh.rotation.y = Math.atan2(p.vel.x, p.vel.z);
    if (p.life <= 0) { endProj(p); continue; }
    if (!p.noWall && inBuilding(p.pos.x, p.pos.z, p.pos.y)) { fxSparks(p.pos, 0xcccccc, 2, 3, p.pos.y); endProj(p); continue; }
    if (Math.abs(p.pos.x) > B + 6 || Math.abs(p.pos.z) > B + 6) { endProj(p); continue; }
    if (p.noHit) continue;
    const list = p.team === 'hero' ? G.enemies : G.heroes;
    for (const u of list) {
      if (u.dead || p.hit.has(u)) continue;
      const dx = u.pos.x - p.pos.x, dz = u.pos.z - p.pos.z, rr = p.r + u.r;
      if (dx * dx + dz * dz > rr * rr) continue;
      p.hit.add(u);
      if (p.team === 'hero') { if (p.dmg > 0) hitEnemy(u, p.dmg, p.owner, Object.assign({ from: p.pos }, p.o || {})); }
      else hitHero(u, p.dmg);
      if (p.onHit) p.onHit(p, u);
      if (p.done) break;
      if (!p.keep && p.pierce-- <= 0) { endProj(p); break; }
    }
  }
  for (let i = G.projs.length - 1; i >= 0; i--) { const p = G.projs[i]; if (p.done) { scene.remove(p.mesh); G.projs.splice(i, 1); } }
}
function updFx(dt) {
  for (let i = G.fx.length - 1; i >= 0; i--) {
    const f = G.fx[i]; f.t += dt; const k = Math.min(1, f.t / f.life);
    if (f.upd) f.upd(f, k, dt);
    if (k >= 1) { scene.remove(f.mesh); f.mesh.traverse((o) => { if (o.material && o.material.transparent && o.material !== barBgM) o.material.dispose(); }); G.fx.splice(i, 1); }
  }
  for (let i = G.timers.length - 1; i >= 0; i--) { const t = G.timers[i]; t.t -= dt; if (t.t <= 0) { G.timers.splice(i, 1); t.fn(); } }
  for (let i = G.drops.length - 1; i >= 0; i--) {
    const o = G.drops[i]; o.t -= dt; o.g.rotation.y += dt * 2; o.g.position.y = 1 + Math.sin(G.time * 3 + i) * .2;
    let got = null;
    for (const h of G.heroes) if (!h.dead && h.pos.distanceTo(o.pos) < 1.6 + h.r) { got = h; break; }
    if (got) { heal(got, got.maxHp * .3); sfx('heal'); fxRing(o.pos, 2, 0x5dffa5, .4); }
    if (got || o.t <= 0) { scene.remove(o.g); G.drops.splice(i, 1); }
  }
}

// ───────── 한 번의 진행 ─────────
function update(dt) {
  if (G.mode !== 'play' || G.paused) return;
  G.time += dt;
  G.switchT = Math.max(0, G.switchT - dt);
  // 웨이브
  if (G.phase === 'break') { G.phaseT -= dt; if (G.phaseT <= 0) G.phase = 'fight'; }
  else {
    G.spawnT -= dt;
    const alive = G.enemies.length;
    if (G.queue.length && G.spawnT <= 0 && alive < 22) { spawnOne(); G.spawnT = Math.max(.25, .8 - G.wave * .03); }
    if (!G.queue.length && !alive) {
      const bonus = 30 + G.wave * 20; save.credits += bonus; G.earned += bonus;
      if (G.wave > save.best) save.best = G.wave;
      store();
      toast('웨이브 ' + G.wave + ' 완료! 보너스 +' + bonus + ' 크레딧');
      for (const h of G.heroes) if (!h.dead) heal(h, h.maxHp * .2);
      nextWave();
    }
  }
  // 길 찾기 지도
  G.flowT -= dt;
  if (G.flowT <= 0) { G.flowT = .4; buildFlow(G.heroes.filter((h) => !h.dead).map((h) => h.pos)); }
  // 영웅
  G.heroes.forEach((h, i) => {
    if (h.dead) return updHeroDead(h, dt);
    updHeroCommon(h, dt);
    if (i === G.pi && !window.HS.autoplay) updPlayer(h, dt); else updAI(h, dt);
  });
  separate(G.heroes, dt);
  // 적
  for (const e of G.enemies) if (!e.dead) updEnemy(e, dt);
  separate(G.enemies, dt);
  for (let i = G.enemies.length - 1; i >= 0; i--) {
    const e = G.enemies[i];
    if (e.dead) { scene.remove(e.m.g); if (e.bar) scene.remove(e.bar); G.enemies.splice(i, 1); }
  }
  updProjs(dt);
  updFx(dt);
  G.shake = Math.max(0, G.shake - dt);
}

// ───────── 그리기 ─────────
const camTarget = new V3();
function animHumanoid(m, u, dt, t) {
  const s = Math.sin(u.walk) * .8 * (u.moving || 0);
  if (m.legL) { m.legL.rotation.x = s; m.legR.rotation.x = -s; }
  if (m.armL && m.armR) {
    m.armL.rotation.x = -s * .7; m.armR.rotation.x = s * .7;
    if (u.swing > 0) m.armR.rotation.x = -2.4 * Math.sin(Math.min(1, u.swing / .3) * Math.PI);
  }
}
function drawHero(h, dt) {
  const m = h.m;
  m.g.position.set(h.pos.x, 0, h.pos.z);
  m.g.rotation.y = h.facing;
  if (h.dead) {
    m.g.rotation.x = 0; m.inner.rotation.z = Math.PI / 2; m.inner.position.y = .4;
    h.ring.material.color.setHex(0x777777); h.bar.visible = false; return;
  }
  m.inner.rotation.z = 0; m.inner.position.y = 0;
  h.bob += dt;
  let y = 0;
  if (h.def.fly) { y = 1.3 + Math.sin(h.bob * 3) * .15; m.inner.rotation.x = .25 * (h.moving || 0); }
  if (h.hop > 0) y = Math.sin((1 - h.hop / .45) * Math.PI) * 2.5;
  if (h.dashT > 0) m.inner.rotation.x = .5;
  else if (!h.def.fly) m.inner.rotation.x = m.tilt || 0;
  m.inner.position.y = y;
  animHumanoid(m, h, dt);
  if (h.def.fly) { m.legL.rotation.x *= .3; m.legR.rotation.x *= .3; }
  if (m.rune) m.rune.rotation.z += dt * 2;
  if (m.cape) m.cape.rotation.x = .12 + (h.moving || 0) * .35;
  const sc = (h.def.scale || 1) * (h.rage > 0 ? 1.3 : 1);
  m.g.scale.setScalar(sc);
  const op = h.invis > 0 ? .35 : 1;
  if (m._op !== op) { m._op = op; m.g.traverse((o) => { if (o.isMesh) { if (op < 1) { if (!o.userData.om) o.userData.om = o.material; o.material = o.userData.om.clone(); o.material.transparent = true; o.material.opacity = op; } else if (o.userData.om) { o.material.dispose(); o.material = o.userData.om; } } }); }
  const me = h === player();
  h.ring.position.set(h.pos.x, .06, h.pos.z);
  h.ring.material.color.setHex(h.rage > 0 ? 0xff5030 : h.guard > 0 ? 0xffcf4a : me ? 0xffcf4a : 0x3fd8ff);
  h.ring.material.opacity = me ? 1 : .6;
  h.bar.visible = true;
  h.bar.position.set(h.pos.x, (2.6 + y) * sc, h.pos.z);
  h.bar.quaternion.copy(camera.quaternion);
  h.bar.userData.fill.scale.x = Math.max(.001, h.hp / h.maxHp);
}
function drawEnemy(e, dt) {
  const m = e.m;
  e.bob += dt;
  let y = e.y || 0;
  if (e.def.fly) y = 3.6 + Math.sin(e.bob * 2.5) * .3;
  m.g.position.set(e.pos.x, y, e.pos.z);
  m.g.rotation.y = e.facing;
  const base = e.type === 'brute' ? 1.75 : 1;
  m.g.scale.setScalar(base * (1 + e.pulse * 1.2));
  if (e.stun > 0) m.g.rotation.z = Math.sin(e.bob * 20) * .08; else m.g.rotation.z = 0;
  if (m.legL) animHumanoid(m, e, dt);
  if (m.legs) m.legs.forEach((L, i) => (L.rotation.x = Math.sin(e.walk * 1.5 + i * 1.3) * .5 * (e.moving || .2)));
  if (e.type === 'titan') { const s = Math.sin(e.walk * .6) * .4 * (e.moving || 0); m.legL.rotation.x = s; m.legR.rotation.x = -s; m.armL.rotation.x = -.3; m.armR.rotation.x = -.3; }
  if (e.bar) {
    e.bar.position.set(e.pos.x, y + (e.type === 'brute' ? 4.2 : 2.5), e.pos.z);
    e.bar.quaternion.copy(camera.quaternion);
    e.bar.userData.fill.scale.x = Math.max(.001, e.hp / e.maxHp);
  }
}
const _p = new V3();
const occRay = new THREE.Raycaster();
function seeThrough(P) {
  const hit = new Set();
  for (const off of [0, 1.2, -1.2]) {
    _p.set(P.pos.x + off, 1.2, P.pos.z);
    const dir = _p.clone().sub(camera.position); const len = dir.length(); dir.normalize();
    occRay.set(camera.position, dir); occRay.far = len;
    for (const r of occRay.intersectObjects(BLD, false)) hit.add(r.object);
  }
  for (const b of BLD) {
    const want = hit.has(b) ? .22 : 1, m = b.material;
    if (m.opacity === want) continue;
    m.transparent = want < 1; m.opacity = want; m.depthWrite = want === 1; m.needsUpdate = true;
    b.castShadow = true;
    b.userData.roof.visible = want === 1;
  }
}
function render(dt) {
  if (G.mode === 'play' || G.mode === 'over') {
    const P = player();
    camTarget.lerp(P.pos, Math.min(1, dt * 6));
    camera.position.set(camTarget.x + CAM_OFF.x, CAM_OFF.y, camTarget.z + CAM_OFF.z);
    if (G.shake > 0) camera.position.add(new V3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(G.shake * 1.6));
    camera.lookAt(camTarget.x, 1, camTarget.z);
    sun.position.set(camTarget.x + 40, 70, camTarget.z + 25); sun.target.position.set(camTarget.x, 0, camTarget.z); sun.target.updateMatrixWorld();
    for (const h of G.heroes) drawHero(h, dt);
    seeThrough(P);
    for (const e of G.enemies) drawEnemy(e, dt);
    PORTALS.forEach((p, i) => { p.rotation.z += dt * 1.5; p.scale.setScalar(2.6 + Math.sin(G.time * 3 + i) * .15); p.scale.z = 6; });
  } else {
    const a = performance.now() / 9000;
    camera.position.set(Math.cos(a) * 55, 34, Math.sin(a) * 55); camera.lookAt(0, 4, 0);
  }
  renderer.render(scene, camera);
  // 숫자
  const w = innerWidth, hh = innerHeight;
  for (let i = DN.length - 1; i >= 0; i--) {
    const d = DN[i]; d.t += dt;
    if (d.t > .8) { d.el.remove(); DN.splice(i, 1); continue; }
    _p.copy(d.p); _p.y += d.t * 2; _p.project(camera);
    d.el.style.left = ((_p.x + 1) / 2) * w + 'px'; d.el.style.top = ((1 - _p.y) / 2) * hh + 'px';
    d.el.style.opacity = d.t > .5 ? (.8 - d.t) / .3 : 1;
  }
}

// ───────── 화면 (HUD) ─────────
let hudT = 0;
function buildTeamHud() {
  const box = $('#team'); box.innerHTML = '';
  G.heroes.forEach((h, i) => {
    const d = document.createElement('div'); d.className = 'tm';
    d.innerHTML = `<span class="k">${i + 1}</span><img src="${PORTRAIT[h.id] || ''}" alt=""><div class="hb"><i></i></div><div class="ub"><i></i></div><div class="rv"></div>`;
    d.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); setPlayer(i); });
    box.appendChild(d); h.hud = d;
  });
}
function updHud() {
  const P = player();
  $('#hWave').textContent = G.wave;
  $('#hLeft').textContent = G.enemies.length + G.queue.length;
  $('#hScore').textContent = G.score.toLocaleString();
  $('#hCred').textContent = save.credits.toLocaleString();
  if (G.boss) $('#bossBar').style.width = Math.max(0, (G.boss.hp / G.boss.maxHp) * 100) + '%';
  G.heroes.forEach((h, i) => {
    const d = h.hud; if (!d) return;
    d.classList.toggle('me', i === G.pi); d.classList.toggle('dead', h.dead);
    d.querySelector('.hb i').style.width = (h.hp / h.maxHp) * 100 + '%';
    d.querySelector('.ub i').style.width = h.ult + '%';
    d.querySelector('.ub').classList.toggle('full', h.ult >= 100);
    d.querySelector('.rv').textContent = h.dead ? Math.ceil(h.reviveT) : '';
  });
  const setAb = (id, name, cd, max) => {
    const el = $(id); el.querySelector('.n').textContent = name;
    el.querySelector('.cd').style.height = (max ? (cd / max) * 100 : 0) + '%';
    el.querySelector('.t').textContent = cd > .05 ? (cd >= 1 ? Math.ceil(cd) : cd.toFixed(1)) : '';
    el.classList.toggle('cding', cd > .05);
  };
  setAb('#abAtk', P.def.basic.name, P.cd.basic, P.def.basic.cd);
  setAb('#abSkill', P.def.skill.name, P.cd.skill, P.def.skill.cd);
  setAb('#abDash', '대시', P.cd.dash, 2.2);
  const u = $('#abUlt'); u.querySelector('.n').textContent = P.def.ult.name;
  u.querySelector('.cd').style.height = (100 - P.ult) + '%';
  u.querySelector('.t').textContent = P.ult >= 100 ? '' : Math.floor(P.ult) + '%';
  u.classList.toggle('cding', P.ult < 100);
  u.classList.toggle('ready', P.ult >= 100);
}
let bannerT = null;
function banner(big, small) {
  const b = $('#banner'); b.innerHTML = (big || '') + (small ? `<small>${small}</small>` : '');
  b.style.opacity = 1; clearTimeout(bannerT); bannerT = setTimeout(() => (b.style.opacity = 0), 1800);
}
let toastT = null;
function toast(s) { const t = $('#toast'); t.textContent = s; t.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => (t.style.opacity = 0), 2200); }
function setPlayer(i, force) {
  const h = G.heroes[i];
  if (!h || i === G.pi) return;
  if (h.dead) { toast(h.def.name + '은(는) 쓰러져 있어요'); return; }
  if (!force && G.switchT > 0) return;
  G.pi = i; G.switchT = .6;
  fxRing(h.pos, 2.5, 0xffcf4a, .4);
  if (!force) toast(h.def.name + '(으)로 바꿨어요');
}

// ───────── 입력 ─────────
const input = { mx: 0, mz: 0, attack: false, skill: false, ult: false, dash: false, mouse: new V3(), hasMouse: false, sx: 0, sy: 0 };
const keys = {};
const ray = new THREE.Raycaster(), groundPlane = new THREE.Plane(new V3(0, 1, 0), -1.2), ndc = new THREE.Vector2();
function getAim(h) {
  if (!isTouch && input.hasMouse) {
    ndc.set((input.sx / innerWidth) * 2 - 1, -(input.sy / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(groundPlane, input.mouse)) return input.mouse.clone().setY(0);
  }
  const e = nearestEnemy(h.pos, 24);
  if (e) return e.pos.clone();
  return new V3(h.pos.x + Math.sin(h.facing) * 8, 0, h.pos.z + Math.cos(h.facing) * 8);
}
function updKeys() {
  if (isTouch && joy.id != null) return;
  input.mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  input.mz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
}
addEventListener('keydown', (e) => {
  if (G.mode !== 'play') return;
  if (e.code === 'Escape') return togglePause();
  if (G.paused) return;
  keys[e.code] = true; updKeys();
  if (e.code === 'KeyQ') input.skill = true;
  if (e.code === 'KeyR' || e.code === 'KeyE') input.ult = true;
  if (e.code === 'Space' || e.code === 'ShiftLeft') { input.dash = true; e.preventDefault(); }
  if (/^Digit[1-4]$/.test(e.code)) setPlayer(+e.code.slice(5) - 1);
  if (e.code === 'Tab') { e.preventDefault(); for (let k = 1; k <= G.heroes.length; k++) { const n = (G.pi + k) % G.heroes.length; if (!G.heroes[n].dead) { setPlayer(n); break; } } }
});
addEventListener('keyup', (e) => { keys[e.code] = false; updKeys(); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; updKeys(); input.attack = false; });
canvas.addEventListener('mousemove', (e) => { input.sx = e.clientX; input.sy = e.clientY; input.hasMouse = true; });
canvas.addEventListener('mousedown', (e) => { if (isTouch) return; input.sx = e.clientX; input.sy = e.clientY; input.hasMouse = true; if (e.button === 0) input.attack = true; if (e.button === 2) input.skill = true; });
addEventListener('mouseup', (e) => { if (e.button === 0) input.attack = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
$('#hud').addEventListener('contextmenu', (e) => e.preventDefault());
// 휴대폰 조이스틱
const joy = { id: null, x: 0, y: 0 };
const joyEl = $('#joy'), joyBase = $('#joyBase'), joyKnob = $('#joyKnob');
joyEl.addEventListener('pointerdown', (e) => {
  joy.id = e.pointerId; joy.x = e.clientX; joy.y = e.clientY; try { joyEl.setPointerCapture(e.pointerId); } catch (er) {}
  const r = joyEl.getBoundingClientRect();
  joyBase.style.display = 'block'; joyBase.style.left = e.clientX - r.left - 60 + 'px'; joyBase.style.top = e.clientY - r.top - 60 + 'px';
  joyKnob.style.left = '35px'; joyKnob.style.top = '35px';
});
joyEl.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.x, dy = e.clientY - joy.y; const l = Math.hypot(dx, dy), mx = 50;
  if (l > mx) { dx *= mx / l; dy *= mx / l; }
  joyKnob.style.left = 35 + dx + 'px'; joyKnob.style.top = 35 + dy + 'px';
  const k = Math.min(1, l / mx) < .15 ? 0 : 1;
  input.mx = (dx / mx) * k; input.mz = (dy / mx) * k;
});
const joyEnd = (e) => { if (e.pointerId !== joy.id) return; joy.id = null; input.mx = input.mz = 0; joyBase.style.display = 'none'; };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
function holdBtn(id, on, off) {
  const el = $(id);
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); on(); });
  if (off) { el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off); }
}
holdBtn('#abAtk', () => (input.attack = true), () => (input.attack = false));
holdBtn('#abSkill', () => (input.skill = true));
holdBtn('#abUlt', () => (input.ult = true));
holdBtn('#abDash', () => (input.dash = true));
if (isTouch) { $('#helpPc').style.display = 'none'; $('#helpTouch').style.display = 'block'; document.querySelectorAll('.ab .k').forEach((k) => (k.style.display = 'none')); }

// ───────── 메뉴 ─────────
function show(id) { document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id)); }
function refreshTitle() { $('#tCred').textContent = save.credits.toLocaleString(); $('#tBest').textContent = save.best; muteLabel(); }
function muteLabel() { const t = save.mute ? '소리 꺼짐' : '소리 켜짐'; $('#btnMute').textContent = t; $('#btnMute2').textContent = t; }
function toggleMute() { save.mute = !save.mute; store(); muteLabel(); }
function renderLobby() {
  $('#lCred').textContent = save.credits.toLocaleString();
  const grid = $('#heroGrid'); grid.innerHTML = '';
  for (const h of HEROES) {
    const own = save.unlocked.includes(h.id), si = save.squad.indexOf(h.id), lv = lvOf(h.id);
    const c = document.createElement('div'); c.className = 'card' + (si >= 0 ? ' in' : '') + (own ? '' : ' lock');
    const hp = Math.round(h.hp * (1 + .15 * lv.hp));
    c.innerHTML = `${si >= 0 ? `<span class="slot">${si === 0 ? '내가 조종' : '팀 ' + (si + 1)}</span>` : ''}
      <div class="top"><img src="${PORTRAIT[h.id] || ''}" alt=""><div><div class="nm">${h.name}</div><div class="role">${h.role}</div><div class="muted">체력 ${hp} · 공격 x${(1 + .15 * lv.atk).toFixed(2)}</div></div></div>
      <div class="ds">${h.desc}</div>
      <ul><li><b>${h.basic.name}</b> - ${h.basic.info}</li><li><b>${h.skill.name}</b> - ${h.skill.info}</li><li><b>궁극기 ${h.ult.name}</b> - ${h.ult.info}</li></ul>`;
    if (!own) {
      const b = document.createElement('button'); b.className = 'gold'; b.textContent = `잠금 해제 ⬡${h.price.toLocaleString()}`;
      b.disabled = save.credits < h.price;
      b.onclick = () => { if (save.credits < h.price) return; save.credits -= h.price; save.unlocked.push(h.id); if (save.squad.length < 4) save.squad.push(h.id); store(); toast(h.name + ' 합류!'); renderLobby(); };
      c.appendChild(b);
    } else {
      for (const [k, label] of [['atk', '공격력'], ['hp', '체력']]) {
        const row = document.createElement('div'); row.className = 'up';
        const max = lv[k] >= MAX_LV, cost = upCost(lv[k]);
        row.innerHTML = `<span>${label} Lv ${lv[k]}${max ? ' (최고)' : ''}</span>`;
        const b = document.createElement('button'); b.textContent = max ? '최고' : `강화 ⬡${cost.toLocaleString()}`; b.disabled = max || save.credits < cost;
        b.onclick = () => { if (max || save.credits < cost) return; save.credits -= cost; lv[k]++; store(); renderLobby(); };
        row.appendChild(b); c.appendChild(row);
      }
      const t = document.createElement('div'); t.className = 'up';
      const b1 = document.createElement('button');
      if (si >= 0) {
        b1.textContent = '팀에서 빼기'; b1.disabled = save.squad.length <= 1;
        b1.onclick = () => { save.squad.splice(si, 1); store(); renderLobby(); };
        t.appendChild(b1);
        if (si > 0) { const b2 = document.createElement('button'); b2.textContent = '내가 조종하기'; b2.onclick = () => { save.squad.splice(si, 1); save.squad.unshift(h.id); store(); renderLobby(); }; t.appendChild(b2); }
      } else {
        b1.textContent = '팀에 넣기'; b1.className = 'main'; b1.disabled = save.squad.length >= 4;
        b1.onclick = () => { if (save.squad.length >= 4) return; save.squad.push(h.id); store(); renderLobby(); };
        t.appendChild(b1);
      }
      c.appendChild(t);
    }
    grid.appendChild(c);
  }
  $('#squadInfo').textContent = `팀 ${save.squad.length}/4명 · ` + save.squad.map((id) => HERO[id].name).join(', ') + ' · 첫 번째 영웅을 직접 조종해요';
}
function clearWorld() {
  for (const h of G.heroes) { scene.remove(h.m.g); scene.remove(h.ring); scene.remove(h.bar); if (h.drones) h.drones.m.forEach((m) => scene.remove(m)); }
  for (const e of G.enemies) { scene.remove(e.m.g); if (e.bar) scene.remove(e.bar); }
  for (const p of G.projs) scene.remove(p.mesh);
  for (const f of G.fx) scene.remove(f.mesh);
  for (const o of G.drops) scene.remove(o.g);
  DN.forEach((d) => d.el.remove()); DN.length = 0;
  Object.assign(G, { heroes: [], enemies: [], projs: [], fx: [], timers: [], drops: [], boss: null });
}
function startGame() {
  clearWorld();
  save.squad = save.squad.filter((id) => HERO[id] && save.unlocked.includes(id));
  if (!save.squad.length) save.squad = [save.unlocked[0] || 'marshal'];
  store();
  G.heroes = save.squad.map((id) => makeHeroUnit(id));
  G.heroes.forEach((h, i) => { const a = (i / G.heroes.length) * TAU + .8; h.pos.set(Math.cos(a) * 5, 0, Math.sin(a) * 5 + 6); });
  Object.assign(G, { pi: 0, wave: 0, score: 0, kills: 0, earned: 0, time: 0, shake: 0, paused: false, flowT: 0, switchT: 0, mode: 'play' });
  camTarget.copy(G.heroes[0].pos);
  for (const k in keys) keys[k] = false;
  Object.assign(input, { mx: 0, mz: 0, attack: false, skill: false, ult: false, dash: false });
  $('#bossBox').classList.remove('on');
  show('none'); $('#hud').classList.add('on'); $('#over').classList.remove('on'); $('#pause').classList.remove('on');
  document.body.classList.add('playing');
  buildTeamHud();
  nextWave();
}
function gameOver() {
  if (G.mode !== 'play') return;
  G.mode = 'over';
  const cleared = G.wave - 1;
  if (cleared > save.best) save.best = cleared;
  store();
  $('#overTitle').textContent = cleared >= 1 ? '수고했어요, 영웅들!' : '도시가 위험해요!';
  $('#overStats').innerHTML = `지켜 낸 웨이브 <b>${cleared}</b><br>쓰러뜨린 적 <b>${G.kills}</b><br>점수 <b>${G.score.toLocaleString()}</b><br>얻은 크레딧 <span class="money">⬡ ${G.earned.toLocaleString()}</span><br><span class="muted">최고 기록: 웨이브 ${save.best}</span>`;
  $('#over').classList.add('on');
  input.attack = false;
}
function quitToMenu() {
  if (G.mode === 'play') { const cleared = G.wave - 1; if (cleared > save.best) save.best = cleared; }
  store(); G.mode = 'menu'; G.paused = false; clearWorld();
  $('#hud').classList.remove('on'); $('#pause').classList.remove('on'); $('#over').classList.remove('on');
  document.body.classList.remove('playing');
}
function togglePause() {
  if (G.mode !== 'play') return;
  G.paused = !G.paused; $('#pause').classList.toggle('on', G.paused);
  input.attack = false; for (const k in keys) keys[k] = false; updKeys();
}
$('#btnStart').onclick = () => { renderLobby(); show('lobby'); sfx('swing'); };
$('#btnBack').onclick = () => { refreshTitle(); show('title'); };
$('#btnMute').onclick = toggleMute; $('#btnMute2').onclick = toggleMute;
$('#btnGo').onclick = () => startGame();
$('#bPause').onclick = () => togglePause();
$('#btnResume').onclick = () => togglePause();
$('#btnQuit').onclick = () => { quitToMenu(); renderLobby(); show('lobby'); };
$('#btnAgain').onclick = () => startGame();
$('#btnLobby').onclick = () => { quitToMenu(); renderLobby(); show('lobby'); };
document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'play' && !G.paused && !window.HS.testing) togglePause(); store(); });
setInterval(() => { if (G.mode === 'play') store(); }, 10000);

// ───────── 시작 ─────────
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 70 : 52; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);
resize();
buildCity();
buildBlocked();
makePortraits();
refreshTitle();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  update(dt);
  render(dt);
  hudT -= dt; if (hudT <= 0 && G.mode === 'play') { hudT = .1; updHud(); }
}
requestAnimationFrame(frame);

// 시험용 도우미
window.HS = {
  G, HEROES, save: () => save, testing: false,
  simulate(sec, step = 1 / 30) { const n = Math.round(sec / step); for (let i = 0; i < n; i++) { update(step); } render(step); updHud(); return { wave: G.wave, enemies: G.enemies.length, queue: G.queue.length, heroes: G.heroes.map((h) => [h.id, Math.round(h.hp), h.dead, Math.round(h.ult)]), score: G.score, kills: G.kills, mode: G.mode }; },
  start: startGame, useAbility: (i, k) => { const h = G.heroes[i]; return useAbility(h, k, getAim(h)); }, setPlayer, input,
};
})();
