/* AirSky Plus: favorites, daily/recent, 2P, toolbar menu, Lite+ Ultra, profile, repair, extras */
(function () { var P = (window.HTMLDialogElement || {}).prototype; if (P && !P.showModal) { P.showModal = function () { this.setAttribute('open', ''); this.style.display = 'block'; }; P.close = function () { this.removeAttribute('open'); this.style.display = 'none'; }; } })();
document.addEventListener('DOMContentLoaded', () => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ls = localStorage;
const get = (k, d) => { try { const v = JSON.parse(ls.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const set = (k, v) => { try { ls.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('Not enough storage space'); return false; } };
const toast = m => window.showToast && window.showToast(m);
const dl = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const gameFrame = $('#game-frame'), gameWin = $('#game-window');
const mainCards = () => $$('#games-section > .games-grid .game-card[data-url]');
const info = c => ({ title: ((c.querySelector('p,h3') || {}).textContent || '').trim() || 'Game', url: c.dataset.url, img: (c.querySelector('img') ? c.querySelector('img').getAttribute('src') : '') || '' });
const makeCard = g => { const d = document.createElement('div'); d.className = 'game-card'; d.dataset.url = g.url; const i = document.createElement('img'); i.src = g.img; i.alt = g.title; i.loading = 'lazy'; const p = document.createElement('p'); p.textContent = g.title; d.append(i, p); return d; };
const resizeImg = (file, max, q, type) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL(type || 'image/jpeg', q)); }; im.onerror = no; im.src = r.result; }; r.onerror = no; r.readAsDataURL(file); });

/* ---------- Settings UI ---------- */
const sx = document.createElement('div');
sx.innerHTML = `<h2>Performance & Extras</h2>
<div class="setting-group"><label for="lite-toggle">Lite+ Ultra (older devices)</label><div class="plus-row"><input type="checkbox" id="lite-toggle"><span>Turns off liquid glass, animations, background animation, card hover effects and game shuffling.</span></div></div>
<div class="setting-group"><label for="glass-strength">Liquid glass strength</label><input type="range" id="glass-strength" min="0" max="100" step="5"></div>
<div class="setting-group"><label>Background image</label><div class="plus-row"><input type="file" id="bg-image-input" accept="image/*"><button type="button" id="bg-image-clear" class="import-btn">Remove</button></div></div>
<div class="setting-group"><label>Home menu</label><div class="plus-row"><input type="checkbox" id="show-recent-toggle"><span>Show recently played</span></div><div class="plus-row"><input type="checkbox" id="show-daily-toggle"><span>Show daily game</span></div></div>
<div class="setting-group" id="p2-section"><label>2 player keybinds (Player 2)</label><div id="p2-binds" class="plus-binds"></div><small>Player 1 keeps the game's normal keys. Click a key to change it.</small></div>`;
const anchor = $$('#settings-modal .modal-content h2').find(h => /System Changes/.test(h.textContent));
anchor && anchor.before(...sx.childNodes);

/* ---------- Lite+ Ultra / glass / background image ---------- */
const LITE_IDS = ['glass-toggle', 'bg-style-select', 'card-border-style-select', 'disable-shuffle-toggle', 'glass-strength'];
function applyLite(on, byUser) {
  document.body.classList.toggle('lite-ultra', on);
  LITE_IDS.forEach(id => { const e = document.getElementById(id); if (e) e.disabled = on; });
  if (on) {
    if (byUser) set('airsky_lite_prev', { shuffle: ls.getItem('disableShuffle'), glass: ls.getItem('hub_glass'), border: ls.getItem('cardBorderPreset') });
    ls.setItem('hub_glass', 'false'); ls.setItem('disableShuffle', 'true'); ls.setItem('cardBorderPreset', 'solid');
    $$('.liquid-glass-active').forEach(e => e.classList.remove('liquid-glass-active'));
    window.BackgroundEngine && BackgroundEngine.setEffect('none');
    const g = $('#glass-toggle'), s = $('#disable-shuffle-toggle'), b = $('#bg-style-select'); if (g) g.checked = false; if (s) s.checked = true; if (b) b.value = 'none';
  } else if (byUser) {
    const p = get('airsky_lite_prev', null);
    if (p) { ['disableShuffle:shuffle', 'hub_glass:glass', 'cardBorderPreset:border'].forEach(x => { const [k, f] = x.split(':'); p[f] == null ? ls.removeItem(k) : ls.setItem(k, p[f]); }); const s = $('#disable-shuffle-toggle'); if (s) s.checked = ls.getItem('disableShuffle') === 'true'; }
  }
}
const lite = $('#lite-toggle'); const weak = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2 || !(window.CSS && CSS.supports) || !window.IntersectionObserver;
if (ls.getItem('airsky_lite') === null && weak) { set('airsky_lite', true); setTimeout(() => toast('Lite+ Ultra turned on for this device. You can change it in Settings.'), 800); }
lite.checked = get('airsky_lite', false); applyLite(lite.checked, false);
lite.onchange = () => { set('airsky_lite', lite.checked); applyLite(lite.checked, true); toast(lite.checked ? 'Lite+ Ultra on' : 'Lite+ Ultra off. Reload to bring back animations.'); };
const gs = $('#glass-strength'); gs.value = get('airsky_glass', 100);
const applyGlass = () => document.documentElement.style.setProperty('--glass-k', gs.value / 100);
applyGlass(); gs.oninput = () => { applyGlass(); set('airsky_glass', +gs.value); };
const applyBg = () => { const d = ls.getItem('airsky_bg_img'); document.body.style.backgroundImage = d ? `url("${d}")` : ''; document.body.classList.toggle('has-bg-image', !!d); };
applyBg();
$('#bg-image-input').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { ls.setItem('airsky_bg_img', await resizeImg(f, 1920, 0.8)); applyBg(); toast('Background image set'); } catch (x) { toast('Could not use that image'); } };
$('#bg-image-clear').onclick = () => { ls.removeItem('airsky_bg_img'); applyBg(); };

/* ---------- Home: daily, favorites, recent ---------- */
const favs = () => new Set(get('airsky_favs', []));
const sr = $('#show-recent-toggle'), sd = $('#show-daily-toggle');
sr.checked = get('airsky_show_recent', true); sd.checked = get('airsky_show_daily', true);
sr.onchange = () => { set('airsky_show_recent', sr.checked); renderHome(); }; sd.onchange = () => { set('airsky_show_daily', sd.checked); renderHome(); };
function addStars() { $$('.fav-star').forEach(s => s.remove()); }
function renderHome() {
  let box = $('#home-extras'); if (!box) { box = document.createElement('div'); box.id = 'home-extras'; $('#games-section').prepend(box); }
  box.innerHTML = '';
  const all = mainCards().map(info), f = favs();
  const sec = (title, list) => { if (!list.length) return; const w = document.createElement('section'); const h = document.createElement('h2'); h.className = 'home-h'; h.textContent = title; const g = document.createElement('div'); g.className = 'games-grid home-row'; list.forEach(x => g.appendChild(makeCard(x))); w.append(h, g); box.appendChild(w); };
  if (sd.checked && all.length) { let s = Math.floor(Date.now() / 864e5) + 1, a = all.slice(); const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } sec('Daily games', a.slice(0, 5)); }
  sec('Favorites', all.filter(g => f.has(g.url)));
  if (sr.checked) sec('Recently played', get('airsky_recent', []).slice(0, 5));
  window.initGameCards && window.initGameCards(); addStars();
}

/* ---------- Game window: recent, suggestions, 2P, toolbar menu ---------- */
let curUrl = '', curTitle = '', p2on = false, f2 = null, rec = null, fpsOn = false;
const binds = Object.assign({ up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', action: 'KeyU' }, get('airsky_p2keys', {}));
const LABEL = { up: 'Up', down: 'Down', left: 'Left', right: 'Right', action: 'Action' };
const TARGET = { up: ['ArrowUp', 38], down: ['ArrowDown', 40], left: ['ArrowLeft', 37], right: ['ArrowRight', 39], action: [' ', 32] };
function renderBinds() {
  const w = $('#p2-binds'); w.innerHTML = '';
  Object.keys(LABEL).forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bind-btn'; b.textContent = `${LABEL[k]}: ${binds[k].replace('Key', '')}`;
    b.onclick = () => { b.textContent = `${LABEL[k]}: press a key…`; const h = e => { e.preventDefault(); e.stopPropagation(); if (e.code !== 'Escape') { binds[k] = e.code; set('airsky_p2keys', binds); } window.removeEventListener('keydown', h, true); renderBinds(); }; window.addEventListener('keydown', h, true); };
    w.appendChild(b); });
}
renderBinds();
function fire(win, type, key, code, kc) {
  try { const d = win.document, ev = new win.KeyboardEvent(type, { key, code, bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: () => kc }); Object.defineProperty(ev, 'which', { get: () => kc });
    (d.activeElement && d.activeElement !== d.body ? d.activeElement : d.body).dispatchEvent(ev); } catch (e) {}
}
function route(e) {
  if (!p2on || !e.isTrusted || !f2) return;
  const dir = Object.keys(binds).find(k => binds[k] === e.code);
  if (dir) { e.preventDefault(); e.stopImmediatePropagation(); fire(f2.contentWindow, e.type, TARGET[dir][0], TARGET[dir][0] === ' ' ? 'Space' : TARGET[dir][0], TARGET[dir][1]); }
  else if (e.view !== gameFrame.contentWindow) { e.preventDefault(); fire(gameFrame.contentWindow, e.type, e.key, e.code, e.keyCode); }
}
window.addEventListener('keydown', route, true); window.addEventListener('keyup', route, true);
const cursorOn = () => { const c = $('#custom-cursor-follower'); return c && getComputedStyle(c).display !== 'none'; };
function hookFrame(f) {
  try { const w = f.contentWindow, d = w.document; if (!d) return;
    w.addEventListener('mousemove', e => { const r = f.getBoundingClientRect(); window.handleCursorMovement && handleCursorMovement({ clientX: e.clientX + r.left, clientY: e.clientY + r.top }); });
    if (cursorOn()) { const s = d.createElement('style'); s.textContent = '*{cursor:none!important}'; (d.head || d.documentElement).appendChild(s); }
    ['keydown', 'keyup'].forEach(t => w.addEventListener(t, route, true)); w.addEventListener('keydown', shotKey, true); w.addEventListener('keyup', shotKey, true); } catch (e) { /* cross-origin game: not hookable */ }
}
gameFrame.addEventListener('load', () => hookFrame(gameFrame));
function suggest() {
  let s = $('#game-suggestions'); if (!s) { s = document.createElement('div'); s.id = 'game-suggestions'; gameWin.appendChild(s); }
  s.innerHTML = '<span>More games</span>';
  const pool = mainCards().map(info).filter(g => g.url !== curUrl && g.img).sort(() => Math.random() - 0.5).slice(0, 10);
  pool.forEach(g => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sug'; const i = document.createElement('img'); i.src = g.img; i.alt = ''; const t = document.createElement('small'); t.textContent = g.title; b.append(i, t); b.onclick = () => { window.closeGameWindow(); window.openGame(g.url, g.title); }; s.appendChild(b); });
}
const _open = window.openGame, _close = window.closeGameWindow;
window.openGame = (url, title) => {
  curUrl = url; curTitle = title || 'Game';
  const c = mainCards().find(x => x.dataset.url === url), g = { title: curTitle, url, img: c ? info(c).img : '' };
  set('airsky_recent', [g, ...get('airsky_recent', []).filter(x => x.url !== url)].slice(0, 5));
  stop2P(); _open(url, title); suggest(); setTimeout(renderHome, 0);
};
window.closeGameWindow = () => { stop2P(); setFps(false); _close(); };
function start2P() { const c = $('.iframe-container'); c.classList.add('split'); f2 = document.createElement('iframe'); f2.id = 'game-frame-2'; f2.setAttribute('allow', gameFrame.getAttribute('allow') || ''); f2.setAttribute('allowfullscreen', 'true'); f2.addEventListener('load', () => hookFrame(f2)); f2.src = curUrl; c.appendChild(f2); p2on = true; window.focus(); toast('2 player on. Player 2 keys are in Settings.'); }
function stop2P() { if (f2) f2.remove(); f2 = null; p2on = false; const c = $('.iframe-container'); c && c.classList.remove('split'); mark(); }
function setFps(on) { fpsOn = on; let b = $('#fps-box'); if (!on) { b && b.remove(); return; } b = document.createElement('div'); b.id = 'fps-box'; gameWin.appendChild(b); let n = 0, t = performance.now(); (function loop(now) { if (!fpsOn) return; n++; if (now - t >= 500) { b.textContent = Math.round(n * 1000 / (now - t)) + ' FPS'; n = 0; t = now; } requestAnimationFrame(loop); })(t); }
async function toggleRec() {
  if (rec) { rec.stop(); return; }
  try { const s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, preferCurrentTab: true }), chunks = []; rec = new MediaRecorder(s);
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onstop = () => { s.getTracks().forEach(t => t.stop()); dl(new Blob(chunks, { type: 'video/webm' }), `airsky-${Date.now()}.webm`); rec = null; mark(); toast('Recording saved'); };
    s.getVideoTracks()[0].onended = () => rec && rec.stop(); rec.start(); mark(); toast('Recording started'); } catch (e) { rec = null; toast('Screen recording was blocked or is not supported here'); }
}
async function shot() { window.__inShot = true; try { await shot0(); } finally { setTimeout(() => { window.__inShot = false; }, 500); } }
async function shot0() {
  try { const s = await navigator.mediaDevices.getDisplayMedia({ video: true, preferCurrentTab: true }), v = document.createElement('video'); v.srcObject = s; await v.play(); await new Promise(r => setTimeout(r, 300));
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); s.getTracks().forEach(t => t.stop()); c.toBlob(b => dl(b, `airsky-${Date.now()}.png`)); toast('Screenshot saved'); } catch (e) { toast('Screenshot was blocked or is not supported here'); }
}
const tr = $('.toolbar-right'), menu = document.createElement('div'), more = document.createElement('button');
tr.style.position = 'relative'; more.type = 'button'; more.className = 'tool-btn'; more.id = 'more-btn'; more.textContent = '⋮'; more.setAttribute('aria-label', 'More tools'); more.setAttribute('aria-haspopup', 'true');
menu.id = 'more-menu'; menu.hidden = true;
menu.innerHTML = '<button data-a="rec"></button><button data-a="shot">Screenshot</button><button data-a="p2"></button><button data-a="html">Download game HTML</button><button data-a="fps"></button><button data-a="keys">Custom keybinds</button>';
tr.prepend(more); tr.appendChild(menu);
function mark() { menu.querySelector('[data-a=rec]').textContent = rec ? '⏹ Stop recording' : '⏺ Screen recording'; menu.querySelector('[data-a=p2]').textContent = p2on ? '👥 2 player: on' : '👥 2 player mode'; menu.querySelector('[data-a=fps]').textContent = fpsOn ? '📊 FPS counter: on' : '📊 FPS counter'; }
mark();
more.onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; more.setAttribute('aria-expanded', !menu.hidden); };
document.addEventListener('click', () => { menu.hidden = true; });
menu.onclick = e => { const a = e.target.dataset.a; if (!a) return; menu.hidden = true;
  if (a === 'rec') toggleRec(); else if (a === 'shot') shot();
  else if (a === 'p2') { p2on ? stop2P() : start2P(); mark(); }
  else if (a === 'fps') { setFps(!fpsOn); mark(); }
  else if (a === 'html') fetch(curUrl).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => { dl(new Blob([t], { type: 'text/html' }), (curTitle.replace(/[^\w-]+/g, '_') || 'game') + '.html'); toast('Saved the game page. Its images and scripts are separate files.'); }).catch(() => toast("Couldn't download this game's HTML"));
  else if (a === 'keys') { const d = $('#settings-modal'); if (document.fullscreenElement) document.exitFullscreen(); d.showModal(); $('#p2-section').scrollIntoView(); } };

/* ---------- Minecraft: new-window links must not also open in-window ---------- */
$$('#minecraft-versions a[target="_blank"]').forEach(a => a.addEventListener('click', e => e.stopPropagation()));

/* ---------- Repair page ---------- */
const rp = $('#repaired-games');
rp.innerHTML = `<h2>Repair a game</h2><p class="plus-note">Pick a game and repair only that one. This clears that game's saved data in AirSky, so its progress resets.</p>
<div class="plus-row"><select id="repair-select" aria-label="Game to repair"></select><button type="button" class="button-project" id="repair-one">Repair selected game</button></div>
<h3>Fixed versions</h3><div class="plus-row"><a href="games/cookieclicker/index.html" target="_blank"><button class="button-project" type="button">Cookie Clicker (fixed)</button></a><a href="games/wbwwb/index.html" target="_blank"><button class="button-project" type="button">We Become What We Behold (fixed)</button></a></div>
<h3>Something still broken?</h3><button type="button" class="button-project" id="repair-all">Repair all games (clears everything)</button>`;
const sel = $('#repair-select');
mainCards().map(info).filter(g => /games\/[^/]+/.test(g.url)).sort((a, b) => a.title.localeCompare(b.title)).forEach(g => { const o = document.createElement('option'); o.value = g.url; o.textContent = g.title; sel.appendChild(o); });
$('#repair-one').onclick = () => {
  const url = sel.value, name = ((url.match(/games\/([^/]+)/) || [])[1] || '').toLowerCase(), title = (sel.selectedOptions[0] || {}).textContent;
  if (!name) return toast('Pick a game first');
  if (!confirm(`Repair ${title}? Its saved progress in AirSky will be cleared.`)) return;
  let n = 0; [ls, sessionStorage].forEach(st => Object.keys(st).filter(k => k.toLowerCase().includes(name) && !/^(hub_|airsky_)/.test(k)).forEach(k => { st.removeItem(k); n++; }));
  toast(`Repaired ${title} (${n} saved item${n === 1 ? '' : 's'} cleared)`); window.openGame(url, title);
};
$('#repair-all').onclick = () => window.clearData && clearData();

/* ---------- Profile page ---------- */
const prof = $('#profile-tab');
const initial = () => (ls.getItem('hub_name') || 'P')[0].toUpperCase();
const fallbackAv = () => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#1f2d5a"/><text x="50" y="66" font-size="52" text-anchor="middle" fill="#fff" font-family="sans-serif">${initial()}</text></svg>`);
const avSrc = () => ls.getItem('hub_avatar') || 'system/Images/default-avatar.png';
function renderProfile() {
  if (!prof) return; const main = $('main'); if (prof.parentElement !== main) main.prepend(prof);
  const xp = parseInt(ls.getItem('airsky_xp')) || 0, lvl = Math.floor(xp / 100) + 1, name = ls.getItem('hub_name') || 'Player 1';
  prof.innerHTML = `<div class="profile-page"><button type="button" class="profile-back">← Back to games</button>
  <div class="profile-hero"><img id="pp-avatar" alt="Your profile picture"><div><h2></h2><p>Level ${lvl} · ${xp} XP</p><div class="pp-bar"><div style="width:${xp % 100}%"></div></div><small>${100 - (xp % 100)} XP to level ${lvl + 1}</small></div></div>
  <div class="pp-stats"><div><b>${mainCards().length}</b><span>Games</span></div><div><b>${favs().size}</b><span>Favorites</span></div><div><b>${sessionStorage.getItem('airsky_session_played') || 0}</b><span>Played today</span></div></div>
  <div class="plus-row"><input id="username-input-profile" type="text" maxlength="24" placeholder="New username" aria-label="New username"><button type="button" class="button-project" id="pp-save">Save name</button></div>
  <div class="plus-row"><input type="file" id="pp-file" accept="image/*" hidden><button type="button" class="button-project" id="pp-upload">Change picture</button></div></div>`;
  prof.querySelector('h2').textContent = name;
  const im = $('#pp-avatar', prof); im.onerror = () => { im.onerror = null; im.src = fallbackAv(); }; im.src = avSrc();
  $('.profile-back', prof).onclick = () => $('.nav-item[data-target="games-section"]').click();
  $('#pp-save', prof).onclick = () => { const v = $('#username-input-profile', prof).value.trim(); if (!v) return toast('Type a name first'); ls.setItem('hub_name', v); const w = $('#welcome-text'); if (w) w.innerText = `Welcome, ${v}!`; toast('Name updated'); renderProfile(); };
  $('#pp-upload', prof).onclick = () => $('#pp-file', prof).click();
  $('#pp-file', prof).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { ls.setItem('hub_avatar', await resizeImg(f, 256, 0.85)); const m = $('#main-avatar-btn'); if (m) m.src = avSrc(); setStoreAvatar(); renderProfile(); toast('Profile picture updated'); } catch (x) { toast('Could not use that image'); } };
}
const mainAv = $('#main-avatar-btn'); if (mainAv) { mainAv.addEventListener('click', renderProfile); mainAv.addEventListener('error', () => { mainAv.onerror = null; mainAv.src = fallbackAv(); }); }
$$('.nav-item').forEach(b => b.addEventListener('click', () => { if (prof) { prof.style.display = 'none'; prof.classList.remove('active'); } }));

/* ---------- Cursor store avatar ---------- */
function setStoreAvatar() {
  const h = $('#cursor-store-tab .store-header'); if (!h) return; let i = $('#store-avatar'); if (!i) { i = document.createElement('img'); i.id = 'store-avatar'; i.alt = 'Your profile picture'; i.onerror = () => { i.onerror = null; i.src = fallbackAv(); }; h.prepend(i); } i.src = avSrc();
}
setStoreAvatar(); $$('.nav-item[data-target="cursor-store-tab"]').forEach(b => b.addEventListener('click', setStoreAvatar));

/* ---------- Sidebar position applies instantly ---------- */
const sp = $('#sidebar-pos-select'); if (sp) sp.addEventListener('change', () => document.body.setAttribute('data-side', sp.value));

/* ---------- Custom cursor stays in front (top layer) ---------- */
const cf = $('#custom-cursor-follower');
if (cf && cf.showPopover) {
  cf.setAttribute('popover', 'manual');
  const raise = force => { try { if (getComputedStyle(cf).display === 'none') return; if (force && cf.matches(':popover-open')) cf.hidePopover(); if (!cf.matches(':popover-open')) cf.showPopover(); } catch (e) {} };
  new MutationObserver(() => raise(false)).observe(cf, { attributes: true, attributeFilter: ['style'] });
  const sm = HTMLDialogElement.prototype.showModal; HTMLDialogElement.prototype.showModal = function () { sm.call(this); raise(true); };
  raise(false);
}

/* ---------- Folder bug guard (cancelled / empty names) ---------- */
if (window.GameManagement && GameManagement.createFolder) { const cf0 = GameManagement.createFolder.bind(GameManagement); GameManagement.createFolder = n => { n = (n || '').trim(); if (n) return cf0(n); }; }


/* ===== Round 3 ===== */
window.renderHome = renderHome;
/* --- extra settings: tab disguise, about:blank, window-switch cover --- */
const tabBlock = document.createElement('div');
tabBlock.innerHTML = `<div class="setting-group"><label for="tab-title">Tab title</label><input type="text" id="tab-title" placeholder="AirSky Hub" maxlength="60"></div>
<div class="setting-group"><label for="tab-icon">Tab icon (favicon)</label><div class="plus-row"><input type="file" id="tab-icon" accept="image/*"><button type="button" id="tab-reset" class="import-btn">Reset title & icon</button></div></div>
<div class="setting-group"><label>about:blank</label><div class="plus-row"><button type="button" id="tab-blank" class="import-btn">Open AirSky in about:blank</button></div><small>Opens AirSky inside an about:blank tab, using your title and icon.</small></div>
<div class="setting-group"><label for="shot-toggle">Black out on screenshot</label><div class="plus-row"><input type="checkbox" id="shot-toggle"><span>Turns the screen black when a screenshot shortcut is pressed (Print Screen, Win+Shift+S, Cmd+Shift+3/4/5). Press any key or click to bring it back. Phones can't be detected, and AirSky's own Screenshot tool is not blacked out.</span></div></div>
<div class="setting-group"><label for="panic-toggle">Cover screen when switching windows</label><div class="plus-row"><input type="checkbox" id="panic-toggle"><span>When you Alt+Tab away, the screen is covered with happy-background.png. It clears when you come back.</span></div></div>`;
const mcBox = $('#settings-modal .modal-content'), saveBtn = $('#save-settings');
if (mcBox) mcBox.insertBefore(tabBlock, saveBtn);
const tabCfg = () => get('airsky_tab', {});
function applyTab(doc) { const t = tabCfg(); if (t.title) doc.title = t.title; if (t.icon) { $$('link[rel*="icon"]', doc).forEach(l => l.remove()); const l = doc.createElement('link'); l.rel = 'icon'; l.href = t.icon; doc.head.appendChild(l); } }
applyTab(document);
const tt = $('#tab-title'); tt.value = tabCfg().title || '';
tt.oninput = () => { const t = tabCfg(); t.title = tt.value.trim(); set('airsky_tab', t); document.title = t.title || 'AirSky Hub'; };
$('#tab-icon').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const t = tabCfg(); t.icon = await resizeImg(f, 64, 0.92, 'image/png'); set('airsky_tab', t); applyTab(document); toast('Tab icon updated'); } catch (x) { toast('Could not use that image'); } };
$('#tab-reset').onclick = () => { ls.removeItem('airsky_tab'); toast('Reset. Reloading…'); setTimeout(() => location.reload(), 600); };
$('#tab-blank').onclick = () => {
  const w = window.open('about:blank', '_blank'); if (!w) return toast('Popup blocked. Allow popups for AirSky and try again.');
  const d = w.document; d.title = tabCfg().title || document.title; applyTab(d); d.body.style.cssText = 'margin:0;height:100vh;overflow:hidden';
  const f = d.createElement('iframe'); f.src = location.href; f.setAttribute('allow', 'autoplay; fullscreen; gamepad; pointer-lock'); f.style.cssText = 'border:0;width:100%;height:100%'; d.body.appendChild(f);
};
const cover = document.createElement('img'); cover.id = 'panic-cover'; cover.src = 'happy-background.png'; cover.alt = ''; cover.hidden = true; document.body.appendChild(cover);
const pt = $('#panic-toggle'); pt.checked = get('airsky_panic', false); pt.onchange = () => set('airsky_panic', pt.checked);
const showCover = () => { if (!get('airsky_panic', false)) return; cover.hidden = false; try { cover.setAttribute('popover', 'manual'); if (!cover.matches(':popover-open')) cover.showPopover(); } catch (e) {} };
const hideCover = () => { try { if (cover.matches(':popover-open')) cover.hidePopover(); } catch (e) {} cover.hidden = true; };
window.addEventListener('blur', () => setTimeout(() => { if (!document.hasFocus()) showCover(); }, 0));
window.addEventListener('focus', hideCover);
document.addEventListener('visibilitychange', () => { document.hidden ? showCover() : (document.hasFocus() && hideCover()); });

/* --- settings categories --- */
(function () {
  if (!mcBox) return;
  const CATS = [['general', 'General'], ['games', 'Games'], ['look', 'Appearance'], ['perf', 'Performance'], ['tab', 'Tab & Privacy'], ['data', 'Data']];
  const RULES = [['tab', ['cloak-toggle', 'tab-title', 'tab-icon', 'tab-blank', 'panic-toggle', 'shot-toggle']], ['perf', ['lite-toggle']], ['look', ['avatar-upload', 'cursor-upload', 'theme-select', 'glass-toggle', 'glass-strength', 'color-input', 'bg-style-select', 'card-border-style-select', 'bg-image-input']], ['games', ['disable-shuffle-toggle', 'hidden-games-list', 'show-recent-toggle', 'show-daily-toggle', 'p2-binds']], ['data', ['export-data-btn', 'import-data-btn', 'clear-data-btn']], ['general', ['username-input', 'high-contrast-toggle', 'sidebar-pos-select']]];
  const kids = [].slice.call(mcBox.children);
  kids.forEach(el => {
    if (el.tagName === 'H2') { el.classList.add('cat-off', 'cat-h'); return; }
    if (el.id === 'save-settings') { el.dataset.cat = 'all'; return; }
    let cat = 'general';
    for (let i = 0; i < RULES.length; i++) { if (RULES[i][1].some(id => el.id === id || el.querySelector('#' + id))) { cat = RULES[i][0]; break; } }
    el.dataset.cat = cat;
  });
  const bar = document.createElement('div'); bar.id = 'settings-cats'; bar.setAttribute('role', 'tablist');
  const show = c => { kids.forEach(el => { if (el.dataset.cat) el.classList.toggle('cat-off', el.dataset.cat !== c && el.dataset.cat !== 'all'); }); $$('button', bar).forEach(b => { const on = b.dataset.c === c; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); mcBox.scrollTop = 0; };
  CATS.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.dataset.c = c[0]; b.textContent = c[1]; b.setAttribute('role', 'tab'); b.onclick = () => show(c[0]); bar.appendChild(b); });
  mcBox.prepend(bar); window.showSettingsCat = show; show('general');
})();
const _keysMenu = $('#more-menu [data-a=keys]'); if (_keysMenu) _keysMenu.addEventListener('click', () => window.showSettingsCat && showSettingsCat('games'));

/* --- profile pictures in the store (bought with XP, like cursors) --- */
const AVATARS = [['ramadan', 'RANADAN 2027', '🌙', '#0f7939', 60], ['newyear', 'NEW YEAR 2027', '🎉', '#801e1a', 60], ['fox', 'Fox', '🦊', '#ff8a3d', 60], ['panda', 'Panda', '🐼', '#8fb5a1', 60], ['robot', 'Robot', '🤖', '#5b6cff', 90], ['alien', 'Alien', '👾', '#7a3cff', 90], ['dragon', 'Dragon', '🐲', '#2fa36b', 120], ['ghost', 'Ghost', '👻', '#9aa4c4', 120], ['rocket', 'Rocket', '🚀', '#ff4d6d', 150], ['crown', 'Crown', '👑', '#d4a017', 200]]
  .map(a => ({ id: 'av-' + a[0], name: a[1], cost: a[4], uri: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${a[3]}"/><text x="50" y="68" font-size="56" text-anchor="middle">${a[2]}</text></svg>`) }));
const sg = $('#cursor-store-tab .store-grid');
if (sg) {
  const head = document.createElement('div'); head.className = 'store-header'; head.innerHTML = '<h2>Profile Pictures</h2><p>Spend XP on a new profile picture.</p>';
  const grid = document.createElement('div'); grid.className = 'store-grid'; grid.id = 'avatar-grid';
  AVATARS.forEach(a => { const c = document.createElement('div'); c.className = 'store-card'; c.id = 'item-' + a.id;
    const pv = document.createElement('div'); pv.className = 'cursor-preview-box'; const im = document.createElement('img'); im.src = a.uri; im.alt = a.name + ' profile picture'; im.width = 56; im.height = 56; im.className = 'store-avatar-img'; pv.appendChild(im);
    const h = document.createElement('h3'); h.textContent = a.name; const cost = document.createElement('p'); cost.className = 'cost-tag'; cost.textContent = a.cost + ' XP';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'buy-btn'; b.onclick = () => buyAvatar(a); c.append(pv, h, cost, b); grid.appendChild(c); });
  sg.after(head, grid);
}
function renderAvatars() { const un = get('airsky_avatars', []), cur = ls.getItem('hub_avatar'); AVATARS.forEach(a => { const b = $('#item-' + a.id + ' .buy-btn'); if (!b) return; const own = un.indexOf(a.id) > -1; b.textContent = own ? (cur === a.uri ? 'Equipped' : 'Equip') : 'Purchase'; b.className = 'buy-btn' + (own ? ' unlocked' : ''); }); }
function equipAvatar(uri) { ls.setItem('hub_avatar', uri); const m = $('#main-avatar-btn'); if (m) m.src = uri; setStoreAvatar(); renderAvatars(); toast('Profile picture equipped!'); }
function buyAvatar(a) {
  const un = get('airsky_avatars', []); if (un.indexOf(a.id) > -1) return equipAvatar(a.uri);
  const xp = parseInt(ls.getItem('airsky_xp')) || 0; if (xp < a.cost) return toast('Insufficient XP balance available!');
  ls.setItem('airsky_xp', xp - a.cost); un.push(a.id); set('airsky_avatars', un);
  window.updateXPDisplay && updateXPDisplay(); window.updateProfileUI && updateProfileUI(); const bal = $('#store-xp-balance'); if (bal) bal.textContent = xp - a.cost; equipAvatar(a.uri);
}
renderAvatars(); $$('.nav-item[data-target="cursor-store-tab"]').forEach(b => b.addEventListener('click', renderAvatars));

/* --- touch: hold a game card to open its menu --- */
(function () {
  let t = null, fired = false, x0 = 0, y0 = 0;
  document.addEventListener('touchstart', e => { const c = e.target.closest && e.target.closest('.game-card[data-url]'); if (!c || e.touches.length !== 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; fired = false;
    t = setTimeout(() => { fired = true; c.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x0, clientY: y0 })); if (navigator.vibrate) navigator.vibrate(15); }, 500); }, { passive: true });
  document.addEventListener('touchmove', e => { if (!t) return; const p = e.touches[0]; if (Math.abs(p.clientX - x0) > 10 || Math.abs(p.clientY - y0) > 10) { clearTimeout(t); t = null; } }, { passive: true });
  ['touchend', 'touchcancel'].forEach(n => document.addEventListener(n, () => { clearTimeout(t); t = null; if (fired) setTimeout(() => { fired = false; }, 450); }, { passive: true }));
  document.addEventListener('click', e => { if (fired && e.target.closest && e.target.closest('.game-card')) { e.stopPropagation(); e.preventDefault(); } }, true);
})();

/* --- touch devices: hide the custom cursor; watch: crown scrolling --- */
if (window.matchMedia && matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
if (/Watch/i.test(navigator.userAgent) || Math.min(screen.width, window.innerWidth) <= 260) {
  document.body.classList.add('watch');
  window.addEventListener('wheel', e => { const c = $('.content-wrapper'), s = (c && c.scrollHeight > c.clientHeight) ? c : document.scrollingElement; if (s) { s.scrollTop += e.deltaY; e.preventDefault(); } }, { passive: false });
}


/* --- black out on screenshot shortcuts --- */
const bo = document.createElement('div'); bo.id = 'shot-blackout'; bo.hidden = true; document.body.appendChild(bo);
const st = $('#shot-toggle'); st.checked = get('airsky_shot', false); st.onchange = () => set('airsky_shot', st.checked);
let boAt = 0;
function hideBlackout() { try { if (bo.matches(':popover-open')) bo.hidePopover(); } catch (e) {} bo.hidden = true; }
function blackout() {
  if (!get('airsky_shot', false) || window.__inShot) return;
  if (bo.hidden) boAt = Date.now();
  bo.hidden = false; try { bo.setAttribute('popover', 'manual'); if (!bo.matches(':popover-open')) bo.showPopover(); } catch (e) {}
}
function shotKey(e) {
  if (e.key === 'PrintScreen' || (e.metaKey && e.shiftKey)) { blackout(); return; }
  // any other key brings the screen back (short grace period so the shortcut itself doesn't dismiss it)
  if (!bo.hidden && e.type === 'keydown' && !e.repeat && Date.now() - boAt > 600) { e.preventDefault(); e.stopPropagation(); hideBlackout(); }
}
bo.addEventListener('click', hideBlackout); bo.addEventListener('touchstart', hideBlackout, { passive: true });
window.addEventListener('keydown', shotKey, true); window.addEventListener('keyup', shotKey, true);

renderHome();
});