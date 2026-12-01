const RUNTIME = new URLSearchParams(location.search).get('r') || '1.10.99';
import { content } from './content.js';
import { mapping as fileMap } from './mapping.js';

const SCENE = new URLSearchParams(location.search).get('scene') === 'old'
  ? './scene-old.splinecode' // copia local de la room anterior
  : 'https://prod.spline.design/ydyedeI8t9qxNY9o/scene.splinecode';

// La escena se descarga en paralelo al runtime. Se revalida con ETag: caché solo si la room no ha cambiado en Spline
const sceneBlob = fetch(SCENE, { cache: 'no-cache' }).then((r) => r.blob()).then((b) => URL.createObjectURL(b)).catch(() => SCENE);
const { Application } = await import(`https://esm.sh/@splinetool/runtime@${RUNTIME}`);

// uuid del objeto (o grupo) de Spline -> id de content.js. Se rellena con ?edit (ver README) y se guarda en mapping.js
const LS = 'portfolio-map';
const localMap = JSON.parse(localStorage.getItem(LS) || '{}');
const MAP = () => ({ ...fileMap, ...localMap });
const SECTIONS = { 1: 'whiteboard', 2: 'computer', 3: 'diploma', 4: 'travel', 5: 'turntable', 6: 'phone', 7: 'mug' };
const EDIT = new URLSearchParams(location.search).has('edit');

const canvas = document.getElementById('scene');
const panel = document.getElementById('panel');
const namesEl = document.getElementById('names');
const app = new Application(canvas);
window.__app = app;

// Objeto del evento -> Object3D de three (por si el runtime devuelve un wrapper)
const three = (o) => {
  if (!o) return null;
  if (o.isObject3D) return o;
  const id = o.uuid || o.id;
  return id ? app._scene.getObjectByProperty('uuid', id) : null;
};
// Nombres de grupo en Spline (empiezan por, sin mayúsculas ni tildes) -> id de content.js
const NAMES = {
  trabajo: 'whiteboard', work: 'whiteboard', object_office_tv: 'whiteboard',
  proyectos: 'computer', projects: 'computer',
  estudios: 'diploma', education: 'diploma',
  mapa: 'travel', travel: 'travel',
  vinilo: 'turntable', hobbies: 'turntable',
  contacto: 'phone', contact: 'phone',
  mug: 'mug', taza: 'mug',
};
const norm = (s) => (s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const nameId = (o) => { const n = norm(o.name); for (const k in NAMES) if (n === k || n.startsWith(k + ' ') || n.startsWith(k + '_') || n.startsWith(k + '-')) return NAMES[k]; return null; };
const idOfNode = (o) => MAP()[o.uuid] || nameId(o);
// Sube por los padres hasta encontrar un nodo asignado (por nombre o por uuid)
function resolve(obj) {
  for (let o = three(obj); o; o = o.parent) { const id = idOfNode(o); if (id) return { id, node: o }; }
  return null;
}
const idFor = (obj) => resolve(obj)?.id ?? null;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HOME = content.home;
let pinnedId = null;
const pad = (n) => String(n).padStart(2, '0');
const figure = (src, cap, n = 0) => `<figure class="fig"><div class="ph"><img src="${esc(src)}" alt="${esc(cap || '')}" loading="lazy" onerror="this.closest('figure').remove()"></div><figcaption><span>ID · ${pad(n + 1)}</span><b>${esc(cap || '')}</b><span class="bc"></span></figcaption></figure>`;
// Banderas en SVG (los emoji de bandera no se ven en Windows)
const svgURI = (s) => 'data:image/svg+xml,' + encodeURIComponent(s);
const FLAGS = {
  dk: svgURI("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 37 28'><rect width='37' height='28' fill='#c8102e'/><rect x='12' width='4' height='28' fill='#fff'/><rect y='12' width='37' height='4' fill='#fff'/></svg>"),
  es: svgURI("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 3 2'><rect width='3' height='2' fill='#c60b1e'/><rect y='.5' width='3' height='1' fill='#ffc400'/></svg>"),
  pl: svgURI("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 5'><rect width='8' height='5' fill='#fff'/><rect y='2.5' width='8' height='2.5' fill='#dc143c'/></svg>"),
  us: svgURI("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 19 10'><rect width='19' height='10' fill='#fff'/><g fill='#b22234'><rect width='19' height='.77'/><rect y='1.54' width='19' height='.77'/><rect y='3.08' width='19' height='.77'/><rect y='4.62' width='19' height='.77'/><rect y='6.15' width='19' height='.77'/><rect y='7.69' width='19' height='.77'/><rect y='9.23' width='19' height='.77'/></g><rect width='7.6' height='5.38' fill='#3c3b6e'/><g fill='#fff'><circle cx='1.2' cy='1' r='.3'/><circle cx='2.9' cy='1' r='.3'/><circle cx='4.6' cy='1' r='.3'/><circle cx='6.3' cy='1' r='.3'/><circle cx='2' cy='2.7' r='.3'/><circle cx='3.8' cy='2.7' r='.3'/><circle cx='5.5' cy='2.7' r='.3'/><circle cx='1.2' cy='4.3' r='.3'/><circle cx='2.9' cy='4.3' r='.3'/><circle cx='4.6' cy='4.3' r='.3'/><circle cx='6.3' cy='4.3' r='.3'/></g></svg>"),
};
const flagImg = (c) => (FLAGS[c] ? `<img class="flag" src="${FLAGS[c]}" alt="${esc(c)}">` : '');
const lead = (p) => { const k = p.indexOf(': '); return k > 0 && k < 70 ? `<b>${esc(p.slice(0, k))}:</b> ${esc(p.slice(k + 2))}` : esc(p); };
const polaroid = (p, k) => {
  const o = typeof p === 'string' ? { src: p } : p;
  const img = o.src ? `<img src="${esc(o.src)}" alt="${esc(o.cap || '')}" loading="lazy" onload="this.closest('figure').classList.add('ok')" onerror="this.remove()">` : '';
  return `<figure class="pola"><div class="ph">${img}</div><figcaption>${esc(o.cap || '')}</figcaption></figure>`;
};
function itemHTML(i, n) {
  const title = i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.t)}</a>` : esc(i.t);
  const imgs = (i.imgs || (i.img ? [i.img] : [])).map((s, k) => (typeof s === 'string' ? figure(s, i.cap, k) : figure(s.src, s.cap, k))).join('');
  const photos = i.photos || (i.photo !== undefined ? [i.photo] : []);
  const tag = (g) => (typeof g === 'string' ? `<span>${esc(g)}</span>` : `<span>${flagImg(g.flag)}${esc(g.t)}</span>`);
  return `<li>`
    + (i.kicker ? `<div class="kick">${i.stamp ? flagImg(i.stamp) : ''}${esc(i.kicker)}</div>` : '')
    + (i.t ? `<div class="item-head"><span class="num">${pad(n)}</span><span class="item-title">${title}</span>${i.stamp ? `<span class="stamp">${flagImg(i.stamp)}</span>` : ''}</div>` : '')
    + (i.org ? `<div class="org">${i.logo ? `<img src="${esc(i.logo)}" alt="" onerror="this.remove()">` : '<i></i>'}<span>${esc(i.org)}</span></div>` : '')
    + (i.when || i.where ? `<div class="when">${i.when ? `<span class="chip">${esc(i.when)}</span>` : ''}${i.where ? `<span>${esc(i.where)}</span>` : ''}</div>` : '')
    + (i.m ? `<div class="item-meta">${esc(i.m)}</div>` : '')
    + (imgs ? `<div class="figs">${imgs}</div>` : '')
    + (i.d ? `<p class="d">${esc(i.d)}</p>` : '')
    + (i.points ? `<ul class="pts">${i.points.map((p) => `<li>${lead(p)}</li>`).join('')}</ul>` : '')
    + (i.label ? `<div class="lbl">${esc(i.label)}</div>` : '')
    + (i.tags ? `<div class="tags">${i.tags.map(tag).join('')}</div>` : '')
    + (i.link ? (i.link.url ? `<a class="btn" href="${esc(i.link.url)}" target="_blank" rel="noopener">${esc(i.link.t)} ↗</a>` : `<span class="btn off">${esc(i.link.t)} ↗</span>`) : '')
    + (i.groups ? `<div class="grps">${i.groups.map((g) => `<details class="grp"${g.open ? ' open' : ''}><summary><span class="pm"></span>${esc(g.t)}<em>${pad(g.tags.length)}</em></summary><div class="tags">${g.tags.map(tag).join('')}</div></details>`).join('')}</div>` : '')
    + (photos.length ? `<div class="polas${i.cols === 2 ? ' two' : ''}">${photos.map(polaroid).join('')}</div>` : '')
    + (i.spotify ? `<a class="spot" href="${esc(i.spotify.url)}" target="_blank" rel="noopener"><span class="disc"></span><span class="spot-txt"><b>${esc(i.spotify.t)}</b><small>${esc(i.spotify.sub || '')}</small></span><span class="eq"><i></i><i></i><i></i><i></i><i></i></span><span class="play">▶ Spotify</span></a>` : '')
    + '</li>';
}
function render(c, id) {
  panel.classList.add('swap');
  setTimeout(() => {
    const idx = id ? Object.keys(content).indexOf(id) + 1 : 0;
    panel.innerHTML = `<div class="bar"><span class="blip"></span><h2>${esc(c.title)}</h2><span class="code">SEC.${pad(idx)}</span></div>`
      + `<div class="body"><p class="sub">${esc(c.sub || '')}</p><ul class="items">${c.items.map((i, k) => itemHTML(i, k + 1)).join('')}</ul></div>`
      + `<div class="foot"><span>JJM / PORTFOLIO</span><span class="bars"></span><span>${pad(c.items.length)} ITEMS</span></div>`;
    panel.scrollTop = 0;
    panel.classList.remove('swap');
  }, 120);
}
let shownId = undefined;
const navBtns = document.querySelectorAll('#nav button');
function markNav(id) { navBtns.forEach((b) => b.classList.toggle('active', (b.dataset.id || null) === (id || null))); }
navBtns.forEach((b) => b.addEventListener('click', () => { pinnedId = b.dataset.id || null; show(pinnedId); markNav(pinnedId); }));
function show(id) {
  const c = id ? content[id] : HOME;
  if (!c || id === shownId) return;
  shownId = id;
  render(c, id);
}
show(null);

const loadingEl = document.getElementById('loading');
const fail = (m) => { loadingEl.textContent = 'Error: ' + m; loadingEl.style.color = '#f88'; console.error(m); };
addEventListener('unhandledrejection', (e) => fail(e.reason && e.reason.message || e.reason));
try {
  await app.load(await sceneBlob);
} catch (e) { fail(e.message || e); throw e; }
// Quita el logo "Built with Spline" que el runtime dibuja sobre el lienzo
try { app._renderer.pipeline.setWatermark(null); app.requestRender?.(); } catch (e) { console.warn('watermark', e); }
document.getElementById('loading').style.opacity = 0;
setTimeout(() => document.getElementById('loading').remove(), 600);

// Fondo: el gradiente CSS se ve a través del canvas transparente
try { app.setBackgroundColor('transparent'); } catch { app.setBackgroundColor('#f7b9b0'); }

const q = new URLSearchParams(location.search);
const cam = app._scene?.activeCamera; // la cámara no sale en getAllObjects
if (!EDIT) namesEl.remove();

// Cámara en órbita alrededor de la room: arrastrar para girar, rueda para zoom (limitados para no perder el foco).
const ZOOM = +(q.get('zoom') ?? 1.25);
const SHIFT = +(q.get('shift') ?? 0.12); // >0 desplaza la room a la izquierda
const YAW = +(q.get('yaw') ?? 1.0), PITCH_UP = 0.35, PITCH_DOWN = 0.55; // radianes
const FOCUS_PULL = +(q.get('pull') ?? 0.85), FOCUS_ZOOM = +(q.get('fzoom') ?? 1.0); // cuánto se acerca la cámara al objeto elegido
let focusOn = () => {}, centerOf = () => false, fw = 0, fwT = 0;
const frameHooks = [];
const mq = matchMedia('(max-width: 800px)');
const mobile = () => mq.matches;
// En vertical la room cabe peor: se reduce el zoom según la proporción del lienzo
const fit = () => (mobile() ? +(new URLSearchParams(location.search).get('fit') ?? 0.82) * Math.min(1, canvas.clientWidth / canvas.clientHeight) : 1);
const stageEl = document.getElementById('stage');
let sized = '';
const resize = () => { const k = stageEl.clientWidth + 'x' + stageEl.clientHeight; if (k === sized) return; sized = k; app.setSize?.(stageEl.clientWidth, stageEl.clientHeight); app.requestRender?.(); };
addEventListener('resize', resize); mq.addEventListener('change', resize); setTimeout(resize, 0);
const findNode = (id) => { let n = null; app._scene.traverse((o) => { if (!n && idOfNode(o) === id) n = o; }); return n; };
if (cam) {
  const p0 = cam.position.clone(), q0 = cam.quaternion.clone(), z0 = cam.zoom ?? 1;
  const V = p0.constructor;
  const fpos = new V(), fposT = new V();
  const fwd = new V(0, 0, -1).applyQuaternion(q0);
  // Pivote = eje vertical que pasa por el centro de la room (calculado con la geometría real)
  let target = p0.clone().addScaledVector(fwd, p0.length());
  try {
    const mn = new V(1e9, 1e9, 1e9), mx = new V(-1e9, -1e9, -1e9), w = new V();
    app._scene.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      o.getWorldPosition(w);
      mn.min(w); mx.max(w);
    });
    if (mx.x > mn.x) target = new V((mn.x + mx.x) / 2, mn.y + (mx.y - mn.y) * 0.45, (mn.z + mx.z) / 2);
  } catch (err) { console.warn('bbox fallback', err); }
  const off0 = p0.clone().sub(target);
  const rad = Math.hypot(off0.x, off0.z), pitch0 = Math.atan2(off0.y, rad), yaw0 = Math.atan2(off0.x, off0.z), r3 = off0.length();
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  let yaw = 0, pitch = 0, yawT = 0, pitchT = 0, zoom = ZOOM, zoomT = ZOOM, last = null, drag = false;
  canvas.addEventListener('pointerdown', (e) => { drag = true; last = [e.clientX, e.clientY]; }, true);
  addEventListener('pointerup', () => { drag = false; }, true);
  addEventListener('pointercancel', () => { drag = false; }, true);
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    yawT = clamp(yawT - (e.clientX - last[0]) * 0.006, -YAW, YAW);
    pitchT = clamp(pitchT + (e.clientY - last[1]) * 0.004, -PITCH_UP, PITCH_DOWN);
    last = [e.clientX, e.clientY];
  }, true);
  canvas.addEventListener('wheel', (e) => { zoomT = clamp(zoomT * (e.deltaY < 0 ? 1.06 : 0.94), 0.8 * ZOOM, 1.8 * ZOOM); }, { capture: true, passive: true });
  const lock = () => {
    yaw += (yawT - yaw) * 0.12; pitch += (pitchT - pitch) * 0.12; zoom += (zoomT - zoom) * 0.12;
    fpos.add(scratch.copy(fposT).sub(fpos).multiplyScalar(0.05)); // viaje suave de un objeto al siguiente
    fw += (fwT - fw) * 0.05;
    // Foco parcial: el punto de mira se acerca al objeto seleccionado y se aplica un zoom extra
    const k = fw * FOCUS_PULL * (mobile() ? 0.5 : 1), tx = target.x + (fpos.x - target.x) * k, ty = target.y + (fpos.y - target.y) * k, tz = target.z + (fpos.z - target.z) * k;
    const y = yaw0 + yaw, p = clamp(pitch0 + pitch, 0.05, 1.4), rr = r3;
    // Desplazamiento lateral: mueve cámara y punto de mira juntos, la room queda a la izquierda sin cambiar el pivote
    const sh = mobile() ? 0 : SHIFT, sx = Math.cos(y) * sh * rr, sz = -Math.sin(y) * sh * rr;
    cam.position.set(tx + sx + rr * Math.cos(p) * Math.sin(y), ty + rr * Math.sin(p), tz + sz + rr * Math.cos(p) * Math.cos(y));
    cam.lookAt(tx + sx, ty, tz + sz);
    cam.zoom = z0 * zoom * fit() * (1 + FOCUS_ZOOM * (mobile() ? 0 : 1) * fw);
    cam.updateProjectionMatrix?.();
    cam.updateMatrixWorld?.(true);
    for (const h of frameHooks) h();
  };
  centerOf = (id, out) => {
    const node = findNode(id);
    if (!node) return false;
    const mn = new V(1e9, 1e9, 1e9), mx = new V(-1e9, -1e9, -1e9);
    node.traverse((o) => { if (o.isMesh) { o.getWorldPosition(scratch); mn.min(scratch); mx.max(scratch); } });
    if (mx.x < mn.x) return false;
    out.set((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, (mn.z + mx.z) / 2);
    return true;
  };
  const scratch = new V();
  focusOn = (id) => {
    const node = id && findNode(id);
    if (!node) { fwT = 0; return; }
    const mn = new V(1e9, 1e9, 1e9), mx = new V(-1e9, -1e9, -1e9);
    node.traverse((o) => { if (o.isMesh) { o.getWorldPosition(scratch); mn.min(scratch); mx.max(scratch); } });
    if (mx.x < mn.x) { fwT = 0; return; }
    if (fw < 0.02) fpos.set((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, (mn.z + mx.z) / 2); // primer foco: sin viaje desde el origen
    fposT.set((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, (mn.z + mx.z) / 2);
    fwT = 1;
  };
  const c = app._controls;
  if (c && c.update) {
    const orig = c.update.bind(c);
    c.update = (dt) => { orig(dt); lock(); return false; };
  } else (function loop() { lock(); requestAnimationFrame(loop); })();
}
// Los controles propios de Spline (giro/zoom) quedan anulados; el clic y el hover siguen funcionando
canvas.addEventListener('wheel', (e) => { e.stopImmediatePropagation(); e.preventDefault(); }, { capture: true, passive: false });
canvas.addEventListener('pointermove', (e) => { if (e.buttons) e.stopImmediatePropagation(); }, true);
canvas.addEventListener('mousemove', (e) => { if (e.buttons) e.stopImmediatePropagation(); }, true);


// ---- Brillo: los objetos enlazados a una sección brillan al pasar el ratón (o al estar fijados)
const GLOW = { r: 1.0, g: 0.62, b: 0.25 }, GLOW_MAX = 0.55;
const glowing = new Map(); // mesh -> { f, target, base }
function meshesOf(node) {
  const out = [];
  node.traverse((o) => { if (o.isMesh && o.material) out.push(o); });
  return out;
}
function setGlow(id, on) {
  const nodes = [];
  app._scene.traverse((o) => { if (idOfNode(o) === id) nodes.push(o); });
  for (const node of nodes) {
    for (const mesh of meshesOf(node)) {
      let g = glowing.get(mesh);
      if (!g) {
        const mats = [].concat(mesh.material).filter((x) => x && x.color);
        g = { f: 0, target: 0, mats, base: mats.map((x) => ({ c: x.color.clone(), e: x.emissive ? x.emissive.clone() : null, ei: x.emissiveIntensity })) };
        glowing.set(mesh, g);
      }
      g.target = on ? 1 : 0;
    }
  }
}
let glowId = null, running = false;
function glowOnly(id) {
  if (id === glowId) return;
  if (glowId) setGlow(glowId, false);
  glowId = id; if (id) setGlow(id, true);
  if (!running) { running = true; requestAnimationFrame(tick); }
}
// El bucle solo corre mientras hay algo brillando o apagándose
function tick(t) {
  const pulse = 0.85 + 0.15 * Math.sin(t / 260);
  let busy = false;
  for (const g of glowing.values()) {
    if (g.f === g.target && g.target === 0) continue;
    busy = true;
    g.f += (g.target - g.f) * 0.15;
    if (Math.abs(g.target - g.f) < 0.002) g.f = g.target;
    g.mats.forEach((mat, i) => {
      const b = g.base[i], k = g.f * GLOW_MAX * pulse;
      if (mat.emissive) {
        mat.emissive.setRGB(b.e.r + GLOW.r * k, b.e.g + GLOW.g * k, b.e.b + GLOW.b * k);
      } else mat.color.setRGB(Math.min(1, b.c.r + GLOW.r * k), Math.min(1, b.c.g + GLOW.g * k), Math.min(1, b.c.b + GLOW.b * k));
    });
  }
  app.requestRender?.();
  if (busy) requestAnimationFrame(tick); else running = false;
}
let hoverId = null;
const refreshGlow = () => glowOnly(hoverId || pinnedId);
navBtns.forEach((b) => {
  b.addEventListener('mouseenter', () => { hoverId = b.dataset.id || null; refreshGlow(); });
  b.addEventListener('mouseleave', () => { hoverId = null; refreshGlow(); });
  b.addEventListener('click', () => { refreshGlow(); focusOn(pinnedId); });
});

// ---- Modo edición (?edit): clic en un objeto, U = subir al grupo padre, 1-7 = asignar sección, X = quitar, E = copiar JSON
let sel = null;
const hud = (extra = '') => {
  if (!EDIT) return;
  const chain = []; for (let o = sel; o && o.type !== 'Scene'; o = o.parent) chain.push(`${o === sel ? '▶ ' : '  '}${o.name || '(sin nombre)'} [${o.uuid.slice(0, 6)}]${MAP()[o.uuid] ? ' = ' + MAP()[o.uuid] : ''}`);
  namesEl.textContent = 'EDIT: clic objeto · U padre · X quitar · E copiar JSON\n' +
    Object.entries(SECTIONS).map(([k, v]) => `${k}=${v}`).join('  ') + '\n\n' + (chain.join('\n') || 'Haz clic en un objeto') + '\n\n' + extra;
};
hud();
if (EDIT) addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'u' && sel?.parent && sel.parent.type !== 'Scene') sel = sel.parent;
  else if (SECTIONS[k] && sel) { localMap[sel.uuid] = SECTIONS[k]; localStorage.setItem(LS, JSON.stringify(localMap)); }
  else if (k === 'x' && sel) { localMap[sel.uuid] = null; localStorage.setItem(LS, JSON.stringify(localMap)); }
  else if (k === 'e') {
    const out = JSON.stringify(Object.fromEntries(Object.entries(MAP()).filter(([, v]) => v)), null, 2);
    navigator.clipboard?.writeText(out); console.log(out); hud('JSON copiado al portapapeles'); return;
  } else return;
  hud(); if (sel) { const r = resolve(sel); glowOnly(r?.id || null); }
});

function onHover(id, node) {
  hoverId = id;
  canvas.style.cursor = id ? 'pointer' : 'default';
  refreshGlow();
}
function onClick(id, node) {
  if (EDIT) { sel = node; hud(); return; }
  pinnedId = id;
  show(id || null);
  markNav(id);
  refreshGlow();
  focusOn(id);
}

// Selección propia por raycast: no depende de que cada grupo tenga eventos configurados en Spline
const rc = [app._controls, app._eventManager].map((o) => o && (o.eventContext || o.context || Object.values(o).find((v) => v && v.raycaster))).find(Boolean)?.raycaster;
if (rc && cam) {
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    rc.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, app._scene.activeCamera);
    const hit = rc.intersectObject(app._scene, true).find((h) => h.object.isMesh && h.object.visible);
    return hit ? { node: hit.object, id: idFor(hit.object) } : { node: null, id: null };
  };
  let down = null, lastMove = 0;
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    down = null;
    const p = pick(e); onClick(p.id, p.node);
  });
  canvas.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (e.buttons || now - lastMove < 70) return;
    lastMove = now;
    onHover(pick(e).id);
  });
  canvas.addEventListener('pointerleave', () => onHover(null));
} else {
  app.addEventListener('mouseHover', (e) => onHover(e.target && idFor(e.target)));
  app.addEventListener('mouseDown', (e) => onClick(e.target && idFor(e.target), three(e.target)));
}

// ---- Puntos interactivos: marcan qué objetos se pueden pulsar
const SPOTS = { whiteboard: 'Work', computer: 'Projects', diploma: 'Education', travel: 'Experiences', turntable: 'Hobbies', phone: 'Contact' };
const spots = [];
if (cam) {
  const V = cam.position.constructor, v = new V();
  for (const id in SPOTS) {
    const pos = new V();
    if (!centerOf(id, pos)) continue;
    const b = document.createElement('button');
    b.className = 'hotspot'; b.innerHTML = `<span>${SPOTS[id]}</span>`;
    b.addEventListener('mouseenter', () => onHover(id));
    b.addEventListener('mouseleave', () => onHover(null));
    b.addEventListener('click', () => onClick(id, findNode(id)));
    document.body.appendChild(b);
    spots.push({ id, pos, b });
  }
  frameHooks.push(() => {
    for (const s of spots) {
      v.copy(s.pos).project(app._scene.activeCamera);
      const vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
      s.b.style.opacity = vis ? '' : 0; s.b.style.pointerEvents = vis ? 'auto' : 'none';
      s.b.style.left = ((v.x * 0.5 + 0.5) * canvas.clientWidth) + 'px';
      s.b.style.top = ((-v.y * 0.5 + 0.5) * canvas.clientHeight) + 'px';
      s.b.classList.toggle('active', s.id === pinnedId);
    }
  });
}

// ---- Modo noche: oscurece la web y la escena, y enciende lámparas y pantalla
const modeBtn = document.getElementById('mode');
// Los materiales de Spline son shaders por capas (sin color/emissive), así que el efecto
// se hace con un filtro sobre el canvas y halos de luz proyectados sobre los objetos.
const sceneLights = [];
app._scene.traverse((o) => { if (o.isLight && o.color) sceneLights.push({ o, i: o.intensity, c: o.color.clone() }); });
const glows = [];
if (cam) {
  const V = cam.position.constructor;
  const byName = (names) => { const out = []; app._scene.traverse((o) => { if (names.includes(norm(o.name))) out.push(o); }); return out; };
  const mk = (names, cls) => {
    const node = byName(names)[0]; if (!node) return;
    const mn = new V(1e9, 1e9, 1e9), mx = new V(-1e9, -1e9, -1e9), w = new V();
    node.traverse((o) => { if (o.isMesh) { o.getWorldPosition(w); mn.min(w); mx.max(w); } });
    if (mx.x < mn.x) return;
    const el = document.createElement('div'); el.className = 'nglow ' + cls;
    document.body.appendChild(el);
    const pos = new V((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, (mn.z + mx.z) / 2);
    if (cls === 'lamp') { // la bombilla es la esfera de la lámpara
      node.traverse((o) => { if (o.isMesh && o.name === 'Sphere 2') o.getWorldPosition(pos); });
    }
    glows.push({ el, pos });
  };
  mk(['lamp'], 'lamp'); mk(['lavalamp'], 'lava'); mk(['screen code'], 'screen'); mk(['window'], 'win');
  const gv = new V();
  frameHooks.push(() => {
    for (const g of glows) {
      gv.copy(g.pos).project(app._scene.activeCamera);
      g.el.style.left = ((gv.x * 0.5 + 0.5) * canvas.clientWidth) + 'px';
      g.el.style.top = ((-gv.y * 0.5 + 0.5) * canvas.clientHeight) + 'px';
    }
  });
}
let night = localStorage.getItem('portfolio-night');
night = night === null ? (new Date().getHours() >= 19 || new Date().getHours() < 7) : night === '1';
let nightK = night ? 1 : 0, nightRunning = false;
function nightTick() {
  const target = night ? 1 : 0;
  nightK += (target - nightK) * 0.06;
  if (Math.abs(target - nightK) < 0.003) nightK = target;
  for (const l of sceneLights) {
    l.o.intensity = l.i * (1 - 0.65 * nightK);
    l.o.color.setRGB(l.c.r * (1 - 0.35 * nightK), l.c.g * (1 - 0.25 * nightK), Math.min(1, l.c.b * (1 + 0.1 * nightK)));
  }
  const s = canvas.style;
  s.filter = nightK ? `brightness(${1 - 0.42 * nightK}) saturate(${1 - 0.2 * nightK}) hue-rotate(${-8 * nightK}deg)` : '';
  document.documentElement.style.setProperty('--nk', nightK.toFixed(3));
  app.requestRender?.();
  if (nightK !== target) requestAnimationFrame(nightTick); else nightRunning = false;
}
function applyNight() {
  document.documentElement.classList.toggle('night', night);
  modeBtn.textContent = night ? '☀' : '☾';
  if (!nightRunning) { nightRunning = true; requestAnimationFrame(nightTick); }
}
modeBtn.addEventListener('click', () => { night = !night; localStorage.setItem('portfolio-night', night ? '1' : '0'); applyNight(); });
applyNight();

addEventListener('scroll', () => scrollTo(0, 0));
