/* ---------- connection state ---------- */
// MODE 'claude': shared database inside Claude · 'peer': direct browser connections on the website
const MODE = window.claude && window.claude.use ? 'claude' : 'peer';
let db = null, room = null, user = null, ME = null, NET = 'wait';
let peer = null, conns = {}, hostConn = null, retryT = null, RESUME_HOST = null, HASHCODE = '';
let G = null, CODE = null, LOCAL = false, VIEW = null, AUTO = true, TAB = 'crew';
let unG = null, unA = null, unO = null, OPEN = [], RESUME = null;
let queue = [], inflight = null, lastRej = 0, pendingJoin = false, sel = null, commMode = false, timedOut = 0;
const W = { busy: false, dirty: false };
function who() { return LOCAL ? VIEW : ME; }
function amHost() { return LOCAL || (G && G.host === ME); }

function hostApply(a, actor, seq) {
  const s = clone(G);
  s.seq = s.seq || {};
  if (seq != null) s.seq[actor] = seq;
  try { E.apply(s, a, actor); }
  catch (e) { if (seq == null) { toast(e.message); return; } s.rej = { u: actor, m: e.message, at: Date.now() }; }
  s.v = (G.v || 0) + 1;
  G = s;
  if (LOCAL && AUTO) autoView();
  render(); persist();
}
function redact(s, u) {
  if (s.phase === 'end' || s.phase === 'lobby') return s;
  const r = clone(s);
  if (r.hands) for (const p of Object.keys(r.hands)) if (p !== u) r.hands[p] = r.hands[p].map(() => 'X0');
  if (r.sos && r.sos.sel) for (const p of Object.keys(r.sos.sel)) if (p !== u) r.sos.sel[p] = 'X0';
  if (r.comms) for (const p of Object.keys(r.comms)) { const c = r.comms[p]; if (c.hv && p !== u) c.c = c.c[0] + '0'; }
  return r;
}
function broadcast(extra) {
  for (const [u, c] of Object.entries(conns)) if (c.open) { try { c.send(extra || { t: 'st', s: redact(G, u) }); } catch (e) { } }
}
function persist() {
  if (LOCAL || !CODE) return;
  if (MODE === 'peer') { if (G && G.host === ME) { LS.set('sr-host', JSON.stringify(G)); broadcast(); } return; }
  if (!db) return;
  if (W.busy) { W.dirty = true; return; }
  W.busy = true;
  (async () => {
    try { do { W.dirty = false; const snap = clone(G); await db.doc('games/' + CODE).set(snap); if (room) room.emit('st', { code: CODE, v: snap.v }).catch(() => { }); } while (W.dirty); }
    catch (e) { toast('Speichern hat nicht geklappt – versuche es gleich nochmal.'); }
    W.busy = false;
  })();
}
function send(a) {
  if (!G) return;
  if (LOCAL) return hostApply(a, VIEW, null);
  if (G.host === ME) return hostApply(a, ME, null);
  queue.push(a); pump();
}
function pump() {
  if (inflight || !queue.length || !G) return;
  const a = queue.shift(), seq = ((G.seq || {})[ME] || 0) + 1;
  inflight = { seq, a, t: Date.now() };
  shipInflight();
}
function shipInflight() {
  if (!inflight) return;
  inflight.t = Date.now();
  if (MODE === 'peer') { if (hostConn && hostConn.open) hostConn.send({ t: 'act', seq: inflight.seq, a: inflight.a }); return; }
  db.doc(`games/${CODE}/act/${ME}`).set({ seq: inflight.seq, a: inflight.a, at: Date.now() }).catch(() => { });
  if (room) room.emit('act', { code: CODE, seq: inflight.seq, a: inflight.a, u: ME }).catch(() => { });
}
function processAct(actor, seq, a) {
  if (!G || LOCAL || G.host !== ME || !actor || typeof seq !== 'number' || !a) return;
  if (seq <= ((G.seq || {})[actor] || 0)) return;
  hostApply(a, actor, seq);
}
function onState() {
  if (pendingJoin && G) { pendingJoin = false; if (!G.seats.includes(ME)) send({ type: 'join', nick: LS.get('tc-nick') || 'Taucher', av: myAv() }); }
  if (MODE === 'peer') { /* host gets moves over direct connections */ }
  else if (G.host === ME && !unA) {
    unA = db.collection(`games/${CODE}/act`).onSnapshot(q => q.docs.forEach(d => { const x = d.data() || {}; processAct(d.id, x.seq, x.a); }), () => { unA = null; });
    if (inflight) { const f = inflight; inflight = null; hostApply(f.a, ME, f.seq); }
  } else if (G.host !== ME && unA) { unA(); unA = null; }
  if (inflight && ((G.seq || {})[ME] || 0) >= inflight.seq) {
    if (G.rej && G.rej.u === ME && G.rej.at > lastRej) { lastRej = G.rej.at; toast(G.rej.m); }
    inflight = null; pump();
  }
  render();
}
/* ---------- direct connections (website) ---------- */
const peerId = code => 'silentreef-' + code.toLowerCase();
function loadPeer() {
  return window.Peer ? Promise.resolve() : new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
}
function hostPeer(code, onOk, onTaken) {
  if (peer) peer.destroy();
  conns = {};
  peer = new Peer(peerId(code));
  peer.on('open', onOk);
  peer.on('connection', c => {
    c.on('data', m => onHostData(c, m));
    c.on('close', () => { if (c.u && conns[c.u] === c) delete conns[c.u]; });
  });
  peer.on('error', e => { if (e.type === 'unavailable-id') onTaken(); else if (e.type !== 'peer-unavailable') toast('Verbindungsproblem (' + e.type + ').'); });
  peer.on('disconnected', () => { try { if (!peer.destroyed) peer.reconnect(); } catch (e) { } });
}
function onHostData(c, m) {
  if (!m || typeof m !== 'object' || !G) return;
  if (m.t === 'hello' && typeof m.u === 'string') {
    c.u = m.u.slice(0, 40); conns[c.u] = c;
    const pl = G.players[c.u];
    if (!G.seats.includes(c.u) || !pl || pl.nick !== m.nick || pl.av !== m.av) {
      const s = clone(G);
      try { E.apply(s, { type: 'join', nick: m.nick, av: m.av }, c.u); s.v = G.v + 1; G = s; render(); persist(); }
      catch (e) { c.send({ t: 'err', m: e.message }); }
    }
    c.send({ t: 'st', s: redact(G, c.u) });
    return;
  }
  if (m.t === 'act' && c.u) processAct(c.u, m.seq, m.a);
}
function clientConnect(code) {
  if (peer) peer.destroy();
  peer = new Peer();
  peer.on('open', () => dial(code));
  peer.on('error', e => {
    if (e.type === 'peer-unavailable') { if (!G) { toast('Keine offene Gruppe mit diesem Code – ist der Gastgeber online?'); goHome(); } else redial(code); }
    else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) toast('Keine Verbindung zum Vermittlungsserver – prüfe dein Internet.');
  });
  peer.on('disconnected', () => { try { if (!peer.destroyed) peer.reconnect(); } catch (e) { } });
}
function dial(code) {
  if (!peer || peer.destroyed || CODE !== code) return;
  hostConn = peer.connect(peerId(code), { reliable: true });
  hostConn.on('open', () => { hostConn.send({ t: 'hello', u: ME, nick: LS.get('tc-nick') || 'Taucher', av: myAv() }); if (inflight) shipInflight(); render(); });
  hostConn.on('data', m => {
    if (!m) return;
    if (m.t === 'st' && m.s && m.s.fmt === 2) { if (!G || m.s.v >= G.v || m.s.code !== G.code) { G = m.s; onState(); } }
    else if (m.t === 'err') toast(m.m);
    else if (m.t === 'bye') { toast('Der Gastgeber hat die Gruppe aufgelöst.'); LS.set('tc-code', ''); goHome(); }
  });
  hostConn.on('close', () => { if (CODE === code && peer && !peer.destroyed) { render(); redial(code); } });
}
function redial(code) { clearTimeout(retryT); retryT = setTimeout(() => dial(code), 3000); }
function resumeHost() {
  const g = RESUME_HOST; if (!g) return;
  let tries = 0;
  const go = () => hostPeer(g.code, () => { CODE = g.code; G = g; LOCAL = false; RESUME_HOST = null; history.replaceState(null, '', '#' + g.code); render(); }, () => { if (++tries < 12) { toast('Gruppe wird wieder geöffnet …'); setTimeout(go, 5000); } else toast('Der Code ist noch belegt. Versuche es in einer Minute nochmal.'); });
  go();
}
function linkFor(code) { return location.origin + location.pathname + '#' + code; }

function openGame(code) {
  if (MODE === 'peer') {
    CODE = code; G = null; LOCAL = false; queue = []; inflight = null; pendingJoin = false;
    LS.set('tc-code', code); render();
    loadPeer().then(() => clientConnect(code)).catch(() => toast('Die Verbindungs-Bibliothek konnte nicht geladen werden.'));
    return;
  }
  if (unG) unG(); if (unA) { unA(); unA = null; }
  CODE = code; G = null; LOCAL = false; queue = []; inflight = null;
  LS.set('tc-code', code);
  render();
  const t = setTimeout(() => { if (!G) toast('Die Gruppe antwortet noch nicht …'); }, 10000);
  unG = db.doc('games/' + code).onSnapshot(snap => {
    clearTimeout(t);
    if (!snap.exists) { toast(G ? 'Diese Tauchgruppe gibt es nicht mehr.' : 'Keine Gruppe mit diesem Code gefunden.'); pendingJoin = false; goHome(); return; }
    const d = snap.data();
    if (d.fmt !== 2) { toast('Diese Gruppe stammt aus einer alten Version. Bitte neu gründen.'); goHome(); return; }
    if (!G || d.v >= G.v) { G = clone(d); onState(); }
  }, () => toast('Verbindung zur Gruppe verloren.'));
}
function refetch() {
  if (!db || !CODE || LOCAL) return;
  db.doc('games/' + CODE).get().then(s => { if (s.exists) { const d = s.data(); if (G && d.v > G.v) { G = clone(d); onState(); } } }).catch(() => { });
}
function goHome() {
  if (unG) unG(); if (unA) unA(); unG = unA = null;
  clearTimeout(retryT); if (peer) { try { peer.destroy(); } catch (e) { } } peer = null; conns = {}; hostConn = null;
  G = null; CODE = null; LOCAL = false; queue = []; inflight = null; sel = null; commMode = false;
  render();
}
const WORDS = ['WAL', 'HAI', 'ROCHEN', 'QUALLE', 'KORALLE', 'KRAKE', 'MUSCHEL', 'DELFIN', 'ROBBE', 'SEESTERN', 'AAL', 'BARSCH', 'MANTA', 'ORCA'];
async function createGame() {
  const nk = saveNick(); if (!nk) return;
  if (MODE === 'peer') {
    try { await loadPeer(); } catch (e) { return toast('Die Verbindungs-Bibliothek konnte nicht geladen werden.'); }
    const tryCode = () => {
      const code = WORDS[Math.floor(Math.random() * WORDS.length)] + (100 + Math.floor(Math.random() * 900));
      hostPeer(code, () => { CODE = code; LOCAL = false; G = E.newGame(code, ME, nk, myAv()); LS.set('sr-host', JSON.stringify(G)); LS.set('tc-code', code); history.replaceState(null, '', '#' + code); render(); }, tryCode);
    };
    return tryCode();
  }
  let code;
  for (let i = 0; i < 6; i++) { code = WORDS[Math.floor(Math.random() * WORDS.length)] + (10 + Math.floor(Math.random() * 90)); const s = await db.doc('games/' + code).get(); if (!s.exists) break; }
  const g = E.newGame(code, ME, nk, myAv());
  try { await db.doc('games/' + code).set(g); } catch (e) { toast('Konnte die Gruppe nicht anlegen. Hast du Bearbeitungsrechte?'); return; }
  openGame(code);
}
function joinGame(code) {
  const nk = saveNick(); if (!nk) return;
  code = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!code) return toast('Bitte einen Code eingeben.');
  pendingJoin = true; openGame(code);
}
function saveNick() {
  const el = $('#nick'); const v = (el ? el.value : LS.get('tc-nick') || '').trim().slice(0, 18);
  if (!v) { toast('Wähle zuerst deinen Namen.'); el && el.focus(); return ''; }
  LS.set('tc-nick', v); return v;
}
function startLocal(n) {
  const ids = ['L1', 'L2', 'L3', 'L4', 'L5'].slice(0, n), names = ['Ada', 'Ben', 'Cleo', 'Dana', 'Emil'], avs = [myAv(), 'axolotl', 'crab', 'clownfish', 'turtle'];
  const g = E.newGame('PROBE', ids[0], LS.get('tc-nick') || names[0], avs[0]);
  ids.slice(1).forEach((p, i) => E.apply(g, { type: 'join', nick: names[i + 1], av: avs[i + 1] }, p));
  LOCAL = true; CODE = 'PROBE'; G = g; VIEW = ids[0]; AUTO = true; render();
}
function autoView() {
  if (!G) return;
  if (G.phase === 'play') VIEW = G.seats[G.turn];
  else if (G.phase === 'assign' && G.pick && G.pick.order) VIEW = G.pick.order[G.pick.i % G.pick.order.length];
  else if (G.phase === 'assign' && G.pick && G.pick.give) VIEW = G.captain;
  else if (G.phase === 'sos') VIEW = G.seats.find(q => !G.sos.sel[q]) || VIEW;
}

