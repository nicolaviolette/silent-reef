/* ---------- sound (Web Audio, no files) ---------- */
let AC = null, MUTED = false; try { MUTED = localStorage.getItem('sr-mute') === '1'; } catch (e) { }
const ac = () => { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; };
document.addEventListener('pointerdown', () => { if (!MUTED) ac(); }, { passive: true });
function noise(t0, dur, f, q, vol, type = 'bandpass', f2, att = 0) {
  const a = AC, n = Math.ceil(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0), an = Math.max(1, Math.floor(a.sampleRate * att));
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2) * Math.min(1, i / an);
  const s = a.createBufferSource(); s.buffer = b; const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur); fl.Q.value = q;
  const g = a.createGain(); g.gain.value = vol; s.connect(fl).connect(g).connect(a.destination); s.start(t0);
}
function tone(t0, f, dur, type = 'sine', vol = .2, f2, lp) {
  const a = AC, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  let node = o.connect(g); if (lp) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; node = node.connect(fl); }
  node.connect(a.destination); o.start(t0); o.stop(t0 + dur + .05);
}
const flick = (t, p = 1, v = 1) => { noise(t, .035, 2600 * p, .9, .2 * v, 'bandpass', 4300 * p); noise(t, .022, 650 * p, 1, .12 * v, 'lowpass'); };
const snd = fn => () => { if (MUTED) return; const a = ac(); if (!a) return; try { fn(a.currentTime); } catch (e) { } };
const blub = (t, f = 1) => tone(t, 260 * f, .14, 'sine', .14, 620 * f);
const SFX = {
  card: snd(t => { noise(t, .28, 3800, .5, .16, 'bandpass', 6500, .1); tone(t + .05, 300, .1, 'sine', .05, 180); }),
  riffle: snd(t => { let d = 0; for (let i = 0; i < 18; i++) { flick(t + d, .75 + i * .028, .55 + i * .02); d += .026 - i * .0009; } }),
  ding: snd(t => { tone(t, 880, .6, 'sine', .2); tone(t + .08, 1320, .5, 'sine', .09); }),
  trick: snd(t => { noise(t, .5, 900, 1.2, .18, 'bandpass', 2600, .05); tone(t + .32, 660, .25, 'triangle', .12); tone(t + .42, 990, .3, 'triangle', .1); }),
  task: snd(t => { [784, 988, 1319].forEach((f, i) => tone(t + i * .09, f, .35, 'triangle', .16)); blub(t + .3, 1.6); }),
  fanfare: snd(t => { [523, 659, 784, 1047].forEach((f, i) => tone(t + i * .14, f, i === 3 ? .9 : .2, 'triangle', .22)); tone(t + .56, 659, .9, 'triangle', .1); tone(t + .56, 784, .9, 'triangle', .1); for (let i = 0; i < 8; i++) blub(t + .7 + i * .09, 1 + Math.random()); }),
  fail: snd(t => { [392, 370, 349].forEach((f, i) => tone(t + i * .42, f, .4, 'sawtooth', .13, null, 1400)); tone(t + 1.26, 330, 1.3, 'sawtooth', .13, 250, 1100); }),
  turn: snd(t => { tone(t, 1046, .25, 'sine', .12); tone(t + .12, 1568, .4, 'sine', .08); }),
  tick: snd(t => tone(t, 1250, .05, 'square', .04)),
  pop: snd(t => { tone(t, 700, .09, 'sine', .12, 1100); tone(t + .05, 1300, .08, 'sine', .06, 1700); }),
  bubbles: snd(t => { for (let i = 0; i < 6; i++) blub(t + i * .07 + Math.random() * .03, .8 + Math.random() * .9); }),
  whoosh: snd(t => noise(t, .7, 900, 1.2, .22, 'bandpass', 2600, .05)),
  paper: snd(t => { for (let i = 0; i < 5; i++) noise(t + i * .05 + Math.random() * .03, .05, 3000 + Math.random() * 2000, 1, .25, 'highpass'); }),
  bonk: snd(t => { tone(t, 190, .22, 'sine', .3, 70); noise(t, .12, 2400, 1, .3, 'bandpass'); tone(t + .1, 900, .3, 'sine', .08, 300); }),
  scare: snd(t => { tone(t, 60, .5, 'sawtooth', .35, 40, 900); noise(t, .35, 1200, .6, .5, 'lowpass'); [880, 932, 1245].forEach(f => tone(t, f, .45, 'sawtooth', .07, f * 1.3, 5000)); }),
  chime: snd(t => { [0, .25, .5].forEach((d, i) => { tone(t + d, [988, 1319, 1568][i], .9, 'sine', .14); }); }),
  laugh: snd(t => { [620, 590, 560, 530, 500].forEach((f, i) => { tone(t + i * .11, f, .09, 'triangle', .14, f * .8, 2400); noise(t + i * .11, .06, 1800, 1, .08); }); }),
  shock: snd(t => { tone(t, 280, .45, 'sine', .16, 1300); noise(t + .02, .3, 2500, .7, .12, 'bandpass', 5000, .05); }),
  angry: snd(t => { tone(t, 95, .6, 'sawtooth', .16, 80, 600); tone(t, 101, .6, 'sawtooth', .12, 84, 600); }),
  sad: snd(t => { tone(t, 466, .45, 'sawtooth', .1, 440, 900); tone(t + .45, 415, .8, 'sawtooth', .1, 330, 800); }),
  think: snd(t => { tone(t, 210, 1, 'sine', .14, 230); }),
  sly: snd(t => { tone(t, 700, .08, 'triangle', .12); tone(t + .12, 820, .08, 'triangle', .12); tone(t + .26, 400, .5, 'sine', .12, 1400); }),
  wink: snd(t => { tone(t, 1760, .35, 'sine', .1); tone(t + .07, 2640, .3, 'sine', .06); }),
  happy: snd(t => { for (let i = 0; i < 9; i++) noise(t + i * .085 + Math.random() * .02, .05, 1400 + Math.random() * 900, .8, .5); }),
  pearl: snd(t => { [1319, 1568, 2093, 2637].forEach((f, i) => tone(t + i * .06, f, .5, 'sine', .1)); }),
};
const EMOTES = [['😂', 'laugh'], ['😱', 'shock'], ['😡', 'angry'], ['😢', 'sad'], ['🤔', 'think'], ['😏', 'sly'], ['😉', 'wink'], ['👏', 'happy']];
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function toast(text, ms = 3200, bad) { const box = document.getElementById('toasts'); const d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = text; box.appendChild(d); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => d.remove(), ms); }
const vibe = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };

/* underwater confetti: bubbles, little fish and stars */
function confetti(ms = 3600) {
  if (reducedMotion()) return;
  const cv = document.createElement('canvas'); Object.assign(cv.style, { position: 'fixed', inset: 0, zIndex: 70, pointerEvents: 'none' }); document.body.appendChild(cv);
  const W = cv.width = innerWidth, H = cv.height = innerHeight, x = cv.getContext('2d'), cols = ['#ff5a45', '#2f8cff', '#25b863', '#ffc531', '#c79bff', '#ffffff'];
  const ps = Array.from({ length: 150 }, () => ({ x: Math.random() * W, y: H + Math.random() * H * .5, vx: Math.random() * 2 - 1, vy: -(2 + Math.random() * 4.5), r: Math.random() * 6.28, vr: Math.random() * .2 - .1, s: 6 + Math.random() * 10, c: cols[Math.floor(Math.random() * cols.length)], k: Math.random() }));
  const t0 = performance.now();
  (function fr(t) { x.clearRect(0, 0, W, H); ps.forEach(p => { p.x += p.vx + Math.sin((t - t0) / 300 + p.r) * .8; p.y += p.vy; p.vy *= .995; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r);
      if (p.k < .45) { x.strokeStyle = 'rgba(220,250,255,.85)'; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, p.s * .6, 0, 6.28); x.stroke(); }
      else if (p.k < .75) { x.fillStyle = p.c; x.beginPath(); x.ellipse(0, 0, p.s, p.s * .5, 0, 0, 6.28); x.fill(); x.beginPath(); x.moveTo(p.s * .8, 0); x.lineTo(p.s * 1.5, -p.s * .5); x.lineTo(p.s * 1.5, p.s * .5); x.fill(); }
      else { x.fillStyle = p.c; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, rr = i % 2 ? p.s * .35 : p.s * .8; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.fill(); }
      x.restore(); });
    if (t - t0 < ms) requestAnimationFrame(fr); else cv.remove(); })(t0);
}
function emoBubble(x, y, emo) { const b = document.createElement('div'); b.className = 'emo-bubble'; b.textContent = emo; b.style.left = x + 'px'; b.style.top = y + 'px'; document.body.appendChild(b); setTimeout(() => b.remove(), 2500); }
/* fly an element clone from one screen rect to another */
function flyEl(html, from, to, ms = 520, rot = 0, scale = 1) {
  if (!from || !to || reducedMotion()) return sleep(0);
  const wrap = document.createElement('div'); wrap.innerHTML = html; const el = wrap.firstElementChild; el.classList.add('flyc');
  Object.assign(el.style, { left: from.x + 'px', top: from.y + 'px', transform: 'translate(-50%,-50%)' });
  document.body.appendChild(el);
  const dx = to.x - from.x, dy = to.y - from.y;
  const an = el.animate([{ transform: 'translate(-50%,-50%) scale(1) rotate(0deg)' }, { transform: `translate(calc(-50% + ${dx * .5}px), calc(-50% + ${dy * .5 - 60}px)) scale(${(1 + scale) / 2 + .15}) rotate(${rot / 2}deg)`, offset: .5 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${scale}) rotate(${rot}deg)` }], { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
  return new Promise(r => { an.onfinish = () => { el.remove(); r(); }; });
}
const center = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };

/* ---------- dive slate: draw a note, send as message in a bottle or throw a pufferfish ---------- */
const NCOL = ['#f4f1e8', '#ffd23f', '#ff7a59', '#7ee0ff'], NW = [4, 10];
function drawStrokes(ctx, st, W, H, upto) {
  const sc = W / 1000; let left = upto === undefined ? Infinity : upto; ctx.lineCap = ctx.lineJoin = 'round';
  for (const s of st) { if (left <= 0) break; const n = (s.length - 2) / 2; ctx.strokeStyle = NCOL[s[0]] || NCOL[0]; ctx.lineWidth = NW[s[1]] * sc * 1.6; ctx.beginPath(); ctx.moveTo(s[2] * sc, s[3] * H / 750);
    if (n === 1) ctx.lineTo(s[2] * sc + .1, s[3] * H / 750);
    for (let k = 1; k < n && left > 0; k++, left--) ctx.lineTo(s[2 + k * 2] * sc, s[3 + k * 2] * H / 750); ctx.stroke(); left--; }
}
function noteThumb(st) { const c = document.createElement('canvas'); c.width = 240; c.height = 180; const x = c.getContext('2d'); x.fillStyle = '#2e4a3c'; x.fillRect(0, 0, 240, 180); drawStrokes(x, st, 240, 180); return c.toDataURL('image/png'); }
let PAD = null;
function openPad(targets, onSend, preset) {
  closePad();
  if (!targets.length) { toast('Es ist noch niemand zum Anschreiben da.'); return; }
  const d = document.createElement('div'); d.id = 'pad';
  d.innerHTML = `<div class="padbox"><div class="row" style="justify-content:space-between"><h3 style="font-size:22px">Tauchertafel</h3><button class="btn sm" data-padx aria-label="Schließen">✕</button></div>
   <div><label>An wen?</label><div class="padto">${targets.map(t => `<button type="button" data-pto="${esc(t.id)}">${t.av}<span>${esc(t.name)}</span></button>`).join('')}</div></div>
   <div class="padpaper"><canvas></canvas><div class="padhint">Mal oder schreib etwas mit Finger oder Maus …<br><small>Alle sehen die Tafel im Chat. Keine Karten verraten!</small></div></div>
   <div class="row">${NCOL.map((c, i) => `<button type="button" class="pcol ${i ? '' : 'on'}" data-pc="${i}" style="--c:${c}" aria-label="Farbe ${i + 1}"></button>`).join('')}<button type="button" class="btn sm" data-pw>dünn</button><button type="button" class="btn sm" data-pu>↶ zurück</button><button type="button" class="btn sm" data-pclr>löschen</button></div>
   <div class="row"><button type="button" class="btn pri" data-ps="bottle" disabled><svg viewBox="0 0 48 48"><use href="#s-bottle"/></svg>Als Flaschenpost schicken</button><button type="button" class="btn pri" data-ps="puffer" disabled><svg viewBox="0 0 48 48"><use href="#s-puffer"/></svg>Mit Kugelfisch werfen</button></div></div>`;
  document.body.appendChild(d);
  const cv = d.querySelector('canvas'), ctx = cv.getContext('2d');
  PAD = { el: d, to: preset || (targets.length === 1 ? targets[0].id : null), st: [], c: 0, w: 0 };
  const upd = () => { const ok = PAD.to !== null && PAD.st.length > 0; d.querySelectorAll('[data-ps]').forEach(b => b.disabled = !ok); d.querySelectorAll('[data-pto]').forEach(b => b.classList.toggle('on', b.dataset.pto === PAD.to)); };
  const redraw = () => { ctx.clearRect(0, 0, cv.width, cv.height); drawStrokes(ctx, PAD.st, cv.width, cv.height); d.querySelector('.padhint').hidden = PAD.st.length > 0; upd(); };
  const fit = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.width * .75 * dpr); redraw(); };
  requestAnimationFrame(fit);
  let cur = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1000, Math.round((e.clientX - r.left) / r.width * 1000))), Math.max(0, Math.min(750, Math.round((e.clientY - r.top) / r.width * 1000)))]; };
  const total = () => PAD.st.reduce((a, s) => a + s.length, 0);
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); if (total() > 7000 || PAD.st.length >= 280) { toast('Die Tafel ist voll!', 1500); return; } cur = [PAD.c, PAD.w, ...pos(e)]; PAD.st.push(cur); redraw(); });
  cv.addEventListener('pointermove', e => { if (!cur) return; const [x, y] = pos(e), n = cur.length; if (Math.abs(x - cur[n - 2]) + Math.abs(y - cur[n - 1]) < 5 || total() > 7800) return; cur.push(x, y); redraw(); });
  const up = () => { cur = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  d.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-padx]') || t === d) return closePad();
    const p = t.closest('[data-pto]'); if (p) { PAD.to = p.dataset.pto; return upd(); }
    const c = t.closest('[data-pc]'); if (c) { PAD.c = +c.dataset.pc; d.querySelectorAll('[data-pc]').forEach(b => b.classList.toggle('on', b === c)); return; }
    const w = t.closest('[data-pw]'); if (w) { PAD.w = 1 - PAD.w; w.textContent = PAD.w ? 'dick' : 'dünn'; return; }
    if (t.closest('[data-pu]')) { PAD.st.pop(); return redraw(); }
    if (t.closest('[data-pclr]')) { PAD.st = []; return redraw(); }
    const s = t.closest('[data-ps]'); if (s && !s.disabled) { const to = PAD.to, st = PAD.st, kind = s.dataset.ps; closePad(); onSend(to, kind, st); }
  });
  upd();
}
function closePad() { if (PAD) { PAD.el.remove(); PAD = null; } }
async function showNote(m, scare, fromPt) {
  const old = document.getElementById('scare'); if (old) old.remove();
  const box = document.createElement('div'); box.id = 'scare'; document.body.appendChild(box);
  const puff = m.kind === 'puffer';
  if (scare && !reducedMotion()) {
    const ob = document.createElement('div'); ob.className = 'flyer'; ob.style.width = ob.style.height = '64px'; ob.innerHTML = `<svg viewBox="0 0 48 48"><use href="#s-${puff ? 'puffer' : 'bottle'}"/></svg>`; box.appendChild(ob);
    const f = fromPt || { x: innerWidth / 2, y: -60 }, x1 = innerWidth / 2 - 32, y1 = innerHeight / 2 - 32;
    SFX.whoosh();
    await new Promise(res => { ob.animate([{ transform: `translate(${f.x - 32}px,${f.y - 32}px) scale(.6) rotate(0deg)` }, { transform: `translate(${(f.x + x1) / 2}px,${Math.min(f.y, y1) - 90}px) scale(1.8) rotate(${puff ? 360 : 25}deg)`, offset: .55 }, { transform: `translate(${x1}px,${y1}px) scale(${puff ? Math.max(innerWidth, innerHeight) / 30 : 4}) rotate(${puff ? 720 : -10}deg)` }], { duration: puff ? 800 : 1100, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }).onfinish = res; });
    if (puff) { SFX.scare(); box.classList.add('flash'); document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 500); vibe(250); } else SFX.bubbles();
    ob.remove();
  }
  const pp = document.createElement('div'); pp.className = 'slate';
  pp.innerHTML = `<div class="nh">${m.av || ''}<div><b>${esc(m.name)}</b><br><small>${puff ? 'hat dich mit einem Kugelfisch abgeworfen!' : 'hat dir eine Flaschenpost geschickt'}</small></div></div><canvas></canvas><small style="text-align:center;color:#d6e8dc">tippen zum Schließen</small>`;
  box.appendChild(pp); box.onclick = () => box.remove();
  const cv = pp.querySelector('canvas'); SFX.paper();
  await sleep(scare ? 500 : 0); if (!cv.isConnected) return;
  const rr = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(rr.width * dpr); cv.height = Math.round(rr.width * .75 * dpr);
  const ctx = cv.getContext('2d'), tot = m.d.reduce((a, s) => a + (s.length - 2) / 2 + 1, 0), dur = scare ? Math.min(2600, 500 + tot * 6) : 0, t0 = performance.now();
  const step = () => { if (!cv.isConnected) return; const k = dur ? Math.min(1, (performance.now() - t0) / dur) : 1; ctx.clearRect(0, 0, cv.width, cv.height); drawStrokes(ctx, m.d, cv.width, cv.height, Math.ceil(tot * k)); if (k < 1) requestAnimationFrame(step); };
  step();
  if (scare) setTimeout(() => box.remove(), 30000);
}
function throwArc(kind, a, b) {
  if (!a || !b || reducedMotion()) return sleep(0);
  const el = document.createElement('div'); el.className = 'flyer'; el.innerHTML = `<svg viewBox="0 0 48 48"><use href="#s-${kind === 'puffer' ? 'puffer' : 'bottle'}"/></svg>`; document.body.appendChild(el);
  const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - (kind === 'puffer' ? 200 : 120), N = 24, kf = [];
  for (let i = 0; i <= N; i++) { const t = i / N, x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x, y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y + (kind === 'bottle' ? Math.sin(t * Math.PI * 3) * 10 : 0);
    kf.push({ transform: `translate(${x - 23}px,${y - 23}px) rotate(${kind === 'puffer' ? t * 900 : Math.sin(t * 12) * 20}deg) scale(${1 + Math.sin(t * Math.PI) * .5})` }); }
  const an = el.animate(kf, { duration: kind === 'puffer' ? 900 : 1300, easing: 'linear', fill: 'forwards' });
  return new Promise(r => { an.onfinish = () => { el.remove(); r(); }; });
}

/* ---------- passers-by: turtle with one-liners ---------- */
const TURTLE = ['Psst … wer hat eigentlich Krake 4?', 'Ich zähl nicht mit. Ehrlich.', 'Nicht reden, nur winken!', 'Blubb.', 'Habt ihr meine Taucherbrille gesehen?', 'Langsam ist auch schnell.', 'Ich hab schon 150 Jahre Tauchgänge. Ihr?', 'Die Koralle 9 sieht man von hier oben super …', 'Ich wette auf den Wal.', 'Nicht vergessen: auftauchen ist auch eine Option.'];
let passerOn = false;
function passer() {
  if (passerOn || reducedMotion() || document.hidden) return;
  passerOn = true; const ltr = Math.random() < .5, y = 14 + Math.random() * 40;
  const d = document.createElement('div'); d.className = 'passer';
  d.innerHTML = `<svg width="110" height="64" viewBox="0 0 120 70" style="${ltr ? '' : 'transform:scaleX(-1)'}"><use href="#s-turtle"/></svg><span class="say" style="order:${ltr ? 1 : -1}">${esc(TURTLE[Math.floor(Math.random() * TURTLE.length)])}</span>`;
  d.style.top = y + 'vh'; document.body.appendChild(d);
  const w = 420, an = d.animate([{ transform: `translateX(${ltr ? -w : innerWidth}px)` }, { transform: `translateX(${ltr ? innerWidth : -w}px)` }], { duration: 22000, easing: 'linear' });
  an.onfinish = () => { d.remove(); passerOn = false; };
}
