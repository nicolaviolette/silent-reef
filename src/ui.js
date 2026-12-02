/* ---------- task pictures: cards and icons instead of dry text ---------- */
const VZ = {
  a1: 'W c:G2', a2: 'W c:Y7', a3: 'W c:B9', a4: 'W c:P5', a5: 'W c:S2', a6: 'W c:P1 c:Y9', a7: 'W c:B3 c:G8', a8: 'W c:Y2 c:B6', a9: 'W c:G4 c:G5 c:G6', a10: 'W c:P1 c:B1 c:G1 c:Y1', a11: 'W c:P7 c:B7 c:G7 c:Y7', a12: 'W n:1 n:5 n:9', a13: 'W c:S1 c:S2',
  b1: 'W x s:B', b2: 'W x s:Y', b3: 'W x s:P x s:G', b4: 'W x k', b5: 'W x n:7', b6: 'W x n:2 x n:4', b7: 'W x n:6 t:…9',
  c1: 'L x s:B x s:Y', c2: 'L x n:9', c3: 'L k t:1×',
  d1: 'T t:mit n:4', d2: 'T t:mit n:1', d3: 'T n:8 t:sticht n:9', d4: 'T k k',
  e1: 'T s:P s:B s:G', e2: 'T s:G s:G s:G', e3: 'T n:5 n:5', e4: 'T n:4 n:5', e5: 'T t:Σ_÷_5', e6: 'T t:genau k', e7: 'T n:1 t:– n:4',
  f1: 'T t:2.', f2: 'T t:vorletzter', f3: 'T t:1._✓ t:2._✗', f4: 'x T t:letzte_3', f5: 'T t:½_+ T t:½', f6: 'T t:nur_2._Hälfte',
  g1: 'T t:=_3', g2: 'T t:=_3 x T T', g3: 'T t:≥_⅓', g4: 'T t:≤_1', g5: 'T t:=_Ansage',
  h1: 'T t:> <', h2: 'T t:< >', h3: 'T t:= <',
  i1: 'W t:≥4 s:B', i2: 'W t:=3 s:Y', i3: 'W t:≥3 s:G x s:P', i4: 'W t:≥2 k', i5: 'W t:2× s:P s:B s:G s:Y', i6: 'W t:gerade_>_ungerade', i7: 'W t:über_5_>_unter_5', i8: 'W t:=2 n:3',
  j1: 'W t:Σ_≤_20', j2: 'W t:Σ_≥_70', k1: 'T t:≥2 x k', k2: 'W c:S3 t:früh',
  l1: 'T T t:gleiche_Farbe', l2: 'L T t:+_fremder T', l3: 'x L T',
};
const mc = (k, v = '') => `<span class="card k-${k}"><span class="v">${v}</span>${k === 'N' ? '' : `<svg><use href="#s-${k}"/></svg>`}</span>`;
function tv(id) {
  const toks = (VZ[id] || '').split(' '); let out = '', x = false;
  for (const tk of toks) {
    if (tk === 'x') { x = true; continue; }
    let h = '';
    if (tk === 'W') h = '<svg class="ic"><use href="#s-win"/></svg>';
    else if (tk === 'L') h = '<svg class="ic"><use href="#s-lead"/></svg>';
    else if (tk === 'T') h = '<svg class="ic"><use href="#s-trick"/></svg>';
    else if (tk === '<') h = '<svg class="ic"><use href="#s-left"/></svg>';
    else if (tk === '>') h = '<svg class="ic"><use href="#s-right"/></svg>';
    else if (tk === 'k') h = mc('S');
    else if (tk.startsWith('c:')) h = mc(tk[2], tk.slice(3));
    else if (tk.startsWith('s:')) h = mc(tk[2]);
    else if (tk.startsWith('n:')) h = mc('N', tk.slice(2));
    else if (tk.startsWith('t:')) h = `<span class="tt">${esc(tk.slice(2).replace(/_/g, ' '))}</span>`;
    out += x ? `<span class="x">${h}</span>` : h; x = false;
  }
  return `<span class="tv">${out}</span>`;
}

/* ---------- helpers for the table ---------- */
const seatColor = p => SEATC[G.seats.indexOf(p)] || '#fff';
const twon = p => G.tricks.filter(t => t.w === p).length;
const stw = p => { const k = twon(p); return k + (k === 1 ? ' Stich' : ' Stiche'); };
const avOf = (p, cls) => avSVG((G.players[p] || {}).av || 'd0', seatColor(p), cls);
const POS = { top: '▲ höchste', mid: '● einzige', low: '▼ niedrigste' };
const pearlsOf = p => (G.pearls || {})[p] || 0;
function fmtT(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function curActor() {
  if (!G) return null;
  if (G.phase === 'play') return G.seats[G.turn];
  if (G.phase === 'assign' && G.pick && G.pick.order) return G.pick.order[G.pick.i % G.pick.order.length];
  if (G.phase === 'assign' && G.pick && G.pick.give) return G.captain;
  return null;
}
function others() { const me = who(), mi = G.seats.indexOf(me); return mi < 0 ? G.seats.slice() : G.seats.slice(mi + 1).concat(G.seats.slice(0, mi)); }
function chipH(t, extra = '') {
  const n = G.seats.length, st = t.st === 'done' ? 'done' : t.st === 'fail' ? 'fail' : '';
  const pred = E.TK[t.id].pred && t.pred != null ? ` (${t.pred})` : '';
  return `<div class="tchip ${st} ${extra}" data-tid="${t.id}" title="${esc(E.taskText(t.id) + pred)}"><span class="d">${E.diff(t.id, n)}</span>${tv(t.id)}<span class="lb">${esc(E.taskShort(t.id))}${pred}</span></div>`;
}
function taskH(t, i, opts = {}) {
  const me = who(), n = G.seats.length, k = E.TK[t.id];
  const st = t.st === 'done' ? 'done' : t.st === 'fail' ? 'fail' : '';
  let pred = '';
  if (k.pred) {
    if (t.pred != null) pred = `<span class="ow">Ansage: ${t.pred} Stiche</span>`;
    else if (t.owner === me && G.phase === 'play' && !G.tricks.length && !G.trick.length) pred = `<span class="pred"><input type="number" min="0" max="13" id="pr${i}" value="1" aria-label="Anzahl Stiche"><span class="btn sm" role="button" tabindex="0" data-act="pred" data-i="${i}">Ansagen</span></span>`;
    else if (t.owner) pred = '<span class="ow">wartet auf Ansage …</span>';
  }
  const own = opts.owner && t.owner ? `<span class="ow">${avOf(t.owner)}${esc(E.nick(G, t.owner))}</span>` : '';
  const stl = st === 'done' ? '<span class="ow">erfüllt</span>' : st === 'fail' ? '<span class="ow">gescheitert</span>' : '';
  return `<div class="tk ${st} ${opts.cls || ''}" data-tid="${t.id}" ${opts.attrs || ''}><span class="d">${E.diff(t.id, n)}</span>${tv(t.id)}<span>${esc(E.taskText(t.id))}</span>${own}${pred}${stl}</div>`;
}
function hintH(p) {
  const cm = G.comms && G.comms[p]; if (!cm || cm.played) return '';
  return `${ico('s-hand')}${cardH(cm.c, 'mini', 'tabindex="-1"', cm.hv && G.phase !== 'end')}<span class="pos">${POS[cm.pos]}</span>`;
}
function stackH(p) { const k = twon(p); return `<button type="button" class="tstack" data-act="stack" data-p="${esc(p)}" title="Gewonnene Stiche ansehen"><span class="pile">${Array.from({ length: Math.max(1, Math.min(4, k)) }, (_, i) => `<i style="transform:translate(${i * 2}px,${-i * 2}px) rotate(${(i % 2 ? 6 : -4)}deg);${k ? '' : 'opacity:.25'}"></i>`).join('')}</span>${stw(p)}</button>`; }

/* ---------- render ---------- */
function render() {
  const app = $('#app');
  document.body.classList.toggle('chaton', !!G);
  const prevRects = captureRects();
  if (!G) renderHome(app);
  else if (G.phase === 'lobby') renderLobby(app);
  else renderGame(app);
  syncChat();
  requestAnimationFrame(() => { placeOverlays(); afterRender(prevRects); });
}
function renderHome(app) {
  const can = NET === 'ok';
  app.innerHTML = `<section class="home">
  <header class="brand"><div><h1>Silent Reef</h1><p><b style="color:var(--acc2)">Das Spiel der Handzeichen.</b> Das kooperative Unterwasser-Stichspiel für 3–5 Spieler. Ihr gewinnt genau die Stiche, die eure Aufträge verlangen – und verständigt euch nur mit Handzeichen, Flaschenpost und gelegentlich einem Kugelfisch.</p></div></header>
  <div class="hgrid">
   <div class="panel"><h2>Abtauchen</h2>
    <label for="nick">Dein Name</label><input type="text" id="nick" maxlength="18" autocomplete="nickname" value="${esc(LS.get('tc-nick') || '')}">
    <label style="margin-top:14px">Deine Figur</label>
    <div class="pickrow"><div class="av3d" id="homebox"></div>${avPicker(myAv(), 'pickav')}</div>
    <button class="btn pri w" data-act="create" ${can ? '' : 'disabled'}>Neue Tauchgruppe gründen</button>
    <label for="jcode" style="margin-top:16px">Code einer Gruppe</label>
    <div class="row"><input type="text" id="jcode" placeholder="z. B. KRAKE427" style="flex:1" value="${esc(HASHCODE)}"><button class="btn" data-act="joincode" ${can ? '' : 'disabled'}>Beitreten</button></div>
    ${RESUME_HOST ? `<button class="btn w" data-act="resumehost">Deine Gruppe ${esc(RESUME_HOST.code)} wieder öffnen</button>` : ''}
    ${RESUME ? `<button class="btn w" data-act="resume">Wieder verbinden mit ${esc(RESUME)}</button>` : ''}
    <p class="note">${NET === 'ok' ? 'Online bereit. Jeder spielt am eigenen Gerät und sieht nur seine Karten.' : NET === 'wait' ? 'Verbinde mit dem Meeresgrund …' : (MODE === 'peer' ? 'Online-Spiel gerade nicht erreichbar – prüfe dein Internet. Der Probetauchgang funktioniert trotzdem.' : 'Online-Spiel ist in dieser Ansicht nicht verfügbar (angemeldet und als Bearbeiter eingeladen sein). Der Probetauchgang funktioniert trotzdem.')}</p>
   </div>
   ${MODE === 'claude' ? '<div class="panel"><h2>Offene Gruppen</h2><ul class="olist" id="olist"></ul></div>' : `<div class="panel"><h2>Online mit Freunden</h2><ol style="margin:0;padding-left:20px;display:grid;gap:8px;color:#d6eef6">
     <li>Name und Figur wählen, dann <b>Neue Tauchgruppe gründen</b>.</li>
     <li>Den Einladungslink aus der Lobby an deine Freunde schicken.</li>
     <li>Sie öffnen den Link, wählen Name und Figur und tippen <b>Beitreten</b>.</li>
     <li>Wer gründet, ist Gastgeber: Sein Tab muss während des Spiels offen bleiben.</li></ol>
     ${HASHCODE ? `<p class="note" style="color:var(--acc2)">Du wurdest in die Gruppe ${esc(HASHCODE)} eingeladen – Name eintragen und beitreten.</p>` : ''}</div>`}
   <div class="panel"><h2>Probetauchgang</h2><p style="margin:0;color:var(--mut)">Alle Plätze an diesem Gerät – ideal, um die Regeln kennenzulernen. Die Sicht springt automatisch zu dem, der dran ist.</p>
    <label for="lnum" style="margin-top:14px">Anzahl Spieler</label><select id="lnum"><option>3</option><option selected>4</option><option>5</option></select>
    <button class="btn w" data-act="local">Probetauchgang starten</button>
    <button class="btn w" data-act="rules">Spielregeln &amp; alle Aufträge</button>
   </div>
  </div></section>`;
  renderOpen();
}
function renderOpen() {
  const ul = $('#olist'); if (!ul) return;
  if (NET !== 'ok') { ul.innerHTML = '<li>Online-Gruppen erscheinen hier, sobald die Verbindung steht.</li>'; return; }
  const list = OPEN.filter(g => g.fmt === 2 && Date.now() - (g.created || 0) < 864e5);
  ul.innerHTML = list.length ? list.map(g => `<li><span><b>${esc(g.code)}</b><br><span style="font-size:14px;color:var(--mut)">${esc(E.nick(g, g.host))} · ${g.seats.length}/5 Spieler</span></span><button class="btn sm" data-act="join" data-code="${esc(g.code)}">Beitreten</button></li>`).join('') : '<li>Noch keine offene Gruppe. Gründe eine und schicke deinen Freunden den Code.</li>';
}
function renderLobby(app) {
  const me = who(), host = amHost(), c = G.cfg, n = G.seats.length, myP = G.players[me] || {};
  const players = G.seats.map((p, i) => `<li>${avSVG(G.players[p].av, SEATC[i], 'a')}<span class="nm">${esc(E.nick(G, p))}${p === me ? ' (du)' : ''}</span>${pearlsOf(p) ? `<span class="pearl"><i></i>${pearlsOf(p)}</span>` : ''}${p === G.host ? '<span class="chip">Gastgeber</span>' : ''}
    ${host && !LOCAL ? `<button class="btn sm" data-act="seat" data-p="${esc(p)}" data-d="-1" aria-label="Platz nach vorne" ${i ? '' : 'disabled'}>▲</button>${p !== G.host ? `<button class="btn sm" data-act="kick" data-p="${esc(p)}">Entfernen</button>` : ''}` : ''}</li>`).join('');
  const mb = Array.from({ length: 30 }, (_, i) => { const m = i + 1, b = G.book[m], x = E.M[m]; const sp = x.rule || x.dist || x.timer || x.from || x.first || (x.comm && x.comm !== 'normal'); return `<button class="mbtn ${b && b.done ? 'done' : ''} ${c.mission === m ? 'sel' : ''}" data-act="mission" data-m="${m}" ${host ? '' : 'disabled'} aria-label="Tauchgang ${m}">${m}${sp ? '<i></i>' : ''}</button>`; }).join('');
  const bk = G.book[c.mission];
  const camp = `<div class="mgrid">${mb}</div><p class="note" style="margin:0 0 10px">Grün = geschafft · Punkt = Sonderregel</p>
   <div class="mdet"><div class="big">Tauchgang ${c.mission} · ${depth(c.mission)}</div>
    ${missionInfo(c.mission).map(t => `<div>${esc(t)}</div>`).join('')}
    ${bk ? `<div style="color:var(--mut)">Versuche bisher: ${bk.att}${bk.done ? ' · geschafft' : ''}${bk.sos ? ' · Signalboje genutzt' : ''}</div>` : ''}
    ${E.M[c.mission].timer ? `<label class="tog"><input type="checkbox" data-act="cfgtimer" ${c.timer ? 'checked' : ''} ${host ? '' : 'disabled'}> Mit Zeitlimit spielen</label>` : ''}
   </div>`;
  const free = `<div class="mdet">
    <label for="fd">Schwierigkeit der Aufträge: <b id="fdv">${c.diff}</b></label><input type="range" id="fd" min="1" max="20" value="${c.diff}" ${host ? '' : 'disabled'}>
    <label for="fc">Handzeichen-Regel</label><select id="fc" ${host ? '' : 'disabled'}>${['normal', 'trueb', 'luft', 'sicht', 'stille'].map(k => `<option value="${k}" ${c.comm === k ? 'selected' : ''}>${esc(E.COMM[k])}</option>`).join('')}</select>
    <label for="ft">Luftvorrat (Zeitlimit)</label><select id="ft" ${host ? '' : 'disabled'}>${[[0, 'ohne'], [180, '3 Minuten'], [300, '5 Minuten'], [480, '8 Minuten']].map(([v, t]) => `<option value="${v}" ${+c.freeTimer === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
    <div style="color:var(--mut)">Freie Partien: ${G.stats.free} · davon geschafft: ${G.stats.freeWon}</div></div>`;
  app.innerHTML = `<section class="lobby"><div class="aquarium" id="aqua" style="grid-column:1/-1">${G.seats.map(p => `<span class="aqname" data-pid="${esc(p)}" style="border:1.5px solid ${seatColor(p)}">${esc(E.nick(G, p))}</span>`).join('')}</div>
   <div class="panel"><h2>Tauchgruppe <span class="code">${esc(G.code)}</span></h2>
    <p class="note">${LOCAL ? 'Probetauchgang: alle Plätze werden an diesem Gerät gespielt.' : MODE === 'peer' ? 'Schick deinen Freunden diesen Link. Sie wählen Name und Figur und treten bei.' : 'Deine Freunde öffnen das Spiel über deinen geteilten Link, wählen Name und Figur und treten mit diesem Code bei.'}</p>
    ${!LOCAL && MODE === 'peer' ? `<div class="row" style="margin-top:8px"><input type="text" readonly value="${esc(linkFor(G.code))}" aria-label="Einladungslink" style="flex:1"><button class="btn" data-act="copylink">Link kopieren</button></div>${amHost() ? '<p class="note">Du bist Gastgeber: Lass diesen Tab während des Spiels offen.</p>' : ''}` : ''}
    <ul class="plist">${players}</ul>
    <p class="note">Sitzordnung = Spielreihenfolge im Uhrzeigersinn. ${n < 3 ? `Noch ${3 - n} Spieler bis zum Start.` : 'Bereit zum Abtauchen.'}</p>
    ${G.seats.includes(me) ? `<label style="margin-top:14px">Deine Figur</label>${avPicker(myP.av, 'setav')}` : ''}
    <div class="row" style="margin-top:14px">${host ? `<button class="btn pri" data-act="start" ${n >= 3 ? '' : 'disabled'}>Abtauchen!</button>` : '<span class="chip">Der Gastgeber startet den Tauchgang.</span>'}
     <button class="btn" data-act="rules">Regeln</button>
     <button class="btn" data-act="${host && !LOCAL ? 'dissolve' : 'leave'}">${host && !LOCAL ? 'Gruppe auflösen' : 'Verlassen'}</button></div>
   </div>
   <div class="panel"><h2>Tauchbuch</h2>
    <div class="seg" role="group" aria-label="Spielmodus"><button class="${c.mode === 'camp' ? 'on' : ''}" data-act="mode" data-v="camp" ${host ? '' : 'disabled'}>Expedition (30 Tauchgänge)</button><button class="${c.mode === 'free' ? 'on' : ''}" data-act="mode" data-v="free" ${host ? '' : 'disabled'}>Freies Spiel</button></div>
    ${c.mode === 'camp' ? camp : free}
    <label class="tog"><input type="checkbox" data-act="cfgfree" ${c.freeSel ? 'checked' : ''} ${host ? '' : 'disabled'}> Freie Auftragswahl (offen absprechen, ohne Karten zu verraten)</label>
   </div></section>`;
}
function renderGame(app) {
  const me = who(), inGame = G.seats.includes(me);
  const camp = G.cfg.mode === 'camp', bk = G.book[camp ? String(G.cfg.mission) : 'free'] || { att: 1 };
  const chips = [
    camp ? `<span class="chip">${depth(G.cfg.mission)}</span>` : '',
    `<span class="chip">Schwierigkeit ${G.mc.d}</span>`,
    `<span class="chip">${ico('s-hand')}${esc(E.COMMS[G.comm])}${G.comm === 'luft' ? ` · ${G.pool} übrig` : ''}</span>`,
    G.terrain ? `<span class="chip">Sicht-Karte: ${esc(E.cname(G.terrain))}</span>` : '',
    `<span class="chip">Versuch ${bk.att}</span>`,
    G.rule ? `<span class="chip" title="${esc(E.RULES[G.rule].t)}" style="${G.ruleSt === 'fail' ? 'border-color:var(--bad)' : G.ruleSt === 'done' ? 'border-color:var(--ok)' : 'border-color:var(--acc2)'}">Bedingung: ${esc(E.RULES[G.rule].s)}</span>` : '',
    G.timer ? `<span class="chip">${ico('s-clk')}<span class="timer" id="tmr">${fmtT(G.timer.end - Date.now())}</span></span>` : '',
    MODE === 'peer' && !LOCAL && !amHost() && !(hostConn && hostConn.open) ? '<span class="chip" style="border-color:var(--bad)">Verbindung wird hergestellt …</span>' : '',
  ].join('');
  const viewSw = LOCAL ? `<div class="view">Sicht: ${G.seats.map(p => `<button class="${p === VIEW ? 'on' : ''}" data-act="view" data-p="${p}">${esc(E.nick(G, p))}</button>`).join('')}<label class="tog" style="min-height:34px"><input type="checkbox" data-act="auto" ${AUTO ? 'checked' : ''}> automatisch</label></div>` : '';
  app.innerHTML = `<div class="game">
   <header class="bar"><h2>${camp ? `Tauchgang ${G.cfg.mission}` : 'Freies Spiel'}</h2>${chips}<span class="sp"></span>${viewSw}<button class="btn sm" data-act="mute" aria-label="Ton an/aus">${ico(MUTED ? 's-mute' : 's-snd')}</button><button class="btn sm" data-act="rules">Regeln</button><button class="btn sm" data-act="menu">Menü</button></header>
   ${stageH()}
   ${inGame ? meH(me) : '<section class="me"><p class="sub" style="grid-column:1/-1">Du schaust zu. Neue Spieler können in der Lobby einsteigen.</p></section>'}
  </div>`;
}
function stageH() {
  const me = who(), act = curActor();
  const tags = others().map(p => {
    const own = G.tasks.filter(t => t.owner === p);
    return `<div class="tag" data-pid="${esc(p)}">${RV ? '' : avOf(p, 'ava2d')}
      <div class="plate ${act === p ? 'turn' : ''}" style="--sc:${seatColor(p)}">${esc(E.nick(G, p))}${p === G.captain ? '<svg aria-label="Leittaucher"><use href="#s-cap"/></svg>' : ''}${pearlsOf(p) ? `<span class="pearl"><i></i>${pearlsOf(p)}</span>` : ''}</div>
      <div class="meta">${stackH(p)}<span>${G.hands[p].length} Karten</span>${G.phase === 'sos' ? (G.sos.sel[p] ? '<span>bereit</span>' : '<span>wählt …</span>') : ''}</div></div>
      ${own.length ? `<div class="tside" data-spid="${esc(p)}">${own.map(t => chipH(t)).join('')}</div>` : ''}
      ${hintH(p) ? `<div class="hint" data-hpid="${esc(p)}">${hintH(p)}</div>` : ''}`;
  }).join('');
  const ev = G.ev && G.ev.on ? `<button class="ev" data-act="grab" data-id="${G.ev.id}" style="left:${G.ev.x}%;top:${G.ev.y}%" aria-label="${G.ev.kind === 'chest' ? 'Schatztruhe' : 'Perle'} schnappen"><svg viewBox="0 0 64 64"><use href="#s-${G.ev.kind === 'chest' ? 'chest' : 'pearl'}"/></svg></button>` : '';
  const last = !G.trick.length && G.last && G.phase === 'play' ? `<button class="chip lastlbl" data-act="lasttrick">Letzter Stich: ${esc(E.nick(G, G.last.w))}</button>` : '';
  return `<section class="stage" id="stagebox" aria-label="Spielfeld">${tags}${hudH()}${ev}${last}${overH()}</section>`;
}
function hudH() {
  if (G.phase !== 'play' && G.phase !== 'sos') return '';
  const me = who(), n = G.seats.length;
  if (G.phase === 'sos') return `<div class="hud"><div class="prompt">Signalboje!</div><p class="sub">Jeder wählt unten eine Karte (keine Krake), die ${G.sos.dir === 1 ? 'an den linken' : 'an den rechten'} Nachbarn geht.${G.sos.sel[me] ? ' Du bist bereit.' : ''}</p><button class="btn sm" data-act="soscancel" style="pointer-events:auto">Zurücknehmen</button></div>`;
  const cur = G.seats[G.turn], mine = cur === me, waitPred = G.tasks.some(t => E.TK[t.id].pred && t.pred == null);
  const prompt = waitPred ? 'Erst die Stich-Ansage eintragen' : mine ? (commMode ? 'Tippe die Karte für dein Handzeichen' : 'Du bist dran!') : `${esc(E.nick(G, cur))} ist dran`;
  const sub = G.trick.length ? `Ausgespielt: ${esc(E.CN[G.trick[0].c[0]])} – Farbe bedienen, Kraken stechen.` : `Stich ${G.tricks.length + 1} von ${Math.floor(40 / n)}.${E.canComm(G, me) ? ' Vor dem Stich darfst du ein Handzeichen geben.' : ''}`;
  const slots = G.trick.map(z => `<div class="tslot" data-p="${esc(z.p)}">${cardH(z.c, 'tbl', 'tabindex="-1"')}<span style="color:${seatColor(z.p)}">${esc(E.nick(G, z.p))}</span></div>`).join('');
  return `<div class="hud"><div class="prompt">${prompt}</div><p class="sub">${sub}</p><div class="trick" id="trick">${slots}</div></div>`;
}
function overH() {
  const me = who();
  if (G.phase === 'assign') {
    if (G.pick.give) {
      const isCap = me === G.captain, gi = sel && sel.give != null ? sel.give : null;
      return `<div class="over"><h2>Aufträge zuteilen</h2><p class="sub">${esc(E.DIST.leiter)} ${isCap ? 'Tippe einen Auftrag, dann den Spieler.' : `${esc(E.nick(G, G.captain))} teilt zu.`}</p>
       <div class="tasks">${G.tasks.map((t, i) => taskH(t, i, { owner: 1, cls: isCap ? 'pickable' + (gi === i ? ' picked' : '') : '', attrs: isCap ? `data-act="givesel" data-i="${i}" role="button" tabindex="0"` : '' })).join('')}</div>
       ${isCap && gi != null ? `<div class="row" style="justify-content:center">${G.seats.map(p => `<button class="btn sm" data-act="give" data-p="${esc(p)}">${esc(E.nick(G, p))}</button>`).join('')}</div>` : ''}
       ${isCap ? `<button class="btn pri" data-act="ready" ${G.tasks.every(t => t.owner) ? '' : 'disabled'}>Alles verteilt – los!</button>` : ''}</div>`;
    }
    if (G.pick.free) {
      return `<div class="over"><h2>Freie Auftragswahl</h2><p class="sub">Sprecht euch ab, ohne Karten zu verraten. Tippe einen Auftrag zum Nehmen, deinen eigenen zum Zurücklegen.</p>
       <div class="tasks">${G.tasks.map((t, i) => taskH(t, i, { owner: 1, cls: !t.owner || t.owner === me ? 'pickable' : 'taken', attrs: !t.owner ? `data-act="pick" data-i="${i}" role="button" tabindex="0"` : t.owner === me ? `data-act="drop" data-i="${i}" role="button" tabindex="0"` : '' })).join('')}</div>
       ${me === G.captain ? `<button class="btn pri" data-act="ready" ${G.tasks.every(t => t.owner) ? '' : 'disabled'}>Alles verteilt – los!</button>` : `<p class="sub">${esc(E.nick(G, G.captain))} (Leittaucher) startet, sobald alles verteilt ist.</p>`}</div>`;
    }
    const cur = G.pick.order[G.pick.i % G.pick.order.length], mine = cur === me;
    const canPass = mine && G.tasks.filter(t => !t.owner).length < G.pick.order.length;
    return `<div class="over"><h2>${mine ? 'Du wählst einen Auftrag' : esc(E.nick(G, cur)) + ' wählt'}</h2>
     <p class="sub">${G.mc.dist === 'rueck' ? 'Der Leittaucher wählt diesmal zuletzt.' : 'Der Leittaucher beginnt, dann reihum.'} Die Zahl zeigt die Schwierigkeit.</p>
     <div class="tasks">${G.tasks.map((t, i) => taskH(t, i, { owner: 1, cls: t.owner ? 'taken' : mine ? 'pickable' : '', attrs: !t.owner && mine ? `data-act="pick" data-i="${i}" role="button" tabindex="0"` : '' })).join('')}</div>
     ${canPass ? '<button class="btn" data-act="pass">Passen</button>' : ''}</div>`;
  }
  if (G.phase === 'end') {
    const r = G.result, camp = G.cfg.mode === 'camp';
    const rev = r.win ? '' : `<div style="display:grid;gap:6px;justify-items:start;width:100%"><b>Restliche Karten</b>${G.seats.map(p => `<div class="row"><b style="min-width:70px">${esc(E.nick(G, p))}</b>${G.hands[p].map(c => cardH(c, 'mini', 'tabindex="-1"')).join('')}</div>`).join('')}</div>`;
    return `<div class="over ${r.win ? 'win' : 'lose'}"><h2>${r.win ? 'Geschafft!' : 'Gescheitert'}</h2><p style="margin:0">${esc(r.why)}</p>
      ${awardsH()}
      <div class="row" style="justify-content:center">${r.win && camp && G.cfg.mission < 30 ? '<button class="btn pri" data-act="next">Nächster Tauchgang</button>' : ''}
      <button class="btn ${r.win ? '' : 'pri'}" data-act="retry" data-k="1">Nochmal, gleiche Aufträge</button><button class="btn" data-act="retry" data-k="0">Nochmal, neue Aufträge</button>${amHost() ? '<button class="btn" data-act="tolobby">Zum Tauchbuch</button>' : ''}</div>${rev}</div>`;
  }
  return '';
}
function awardsH() {
  const st = G.stat || {}, best = (k) => { let w = null, n = 0; G.seats.forEach(p => { const v = (st[p] || {})[k] || 0; if (v > n) { n = v; w = p; } }); return w ? [w, n] : null; };
  const A = [['pearl', 'Perlentaucher', n => `${n} Perlen`], ['throw', 'Kugelfisch-Sniper', n => `${n}× geworfen`], ['hit', 'Meistgetroffen', n => `${n}× erwischt`], ['bottle', 'Flaschenpost-Poet', n => `${n} Flaschen`], ['react', 'Drama-Fisch', n => `${n} Reaktionen`]];
  const out = A.map(([k, t, f]) => { const b = best(k); return b ? `<div class="award"><b>${t}</b>${esc(E.nick(G, b[0]))} · ${f(b[1])}</div>` : ''; }).join('');
  return out ? `<div class="awards">${out}</div>` : '';
}
function meH(me) {
  const hand = G.hands[me] || [], play = G.phase === 'play', myTurn = play && G.seats[G.turn] === me;
  const legal = myTurn ? E.legal(G, me) : [];
  const sosPick = G.phase === 'sos' && !G.sos.sel[me];
  const own = G.tasks.map((t, j) => [t, j]).filter(([t]) => t.owner === me);
  const cls = c => {
    if (commMode) return E.commPos(hand, c) ? 'ok' : 'no';
    if (sosPick) return E.isS(c) ? 'no' : 'ok';
    if (myTurn) return legal.includes(c) ? 'ok' + (sel && sel.c === c ? ' sel' : '') : 'no';
    return '';
  };
  const canSos = play && !G.tricks.length && !G.trick.length && !Object.keys(G.comms).length && !G.sosUsed;
  const btns = [
    play && E.canComm(G, me) ? `<button class="btn sm ${commMode ? 'pri' : ''}" data-act="comm">${ico('s-hand')}${commMode ? 'Abbrechen' : 'Handzeichen geben'}</button>` : '',
    myTurn && sel && sel.c ? `<button class="btn sm pri" data-act="playsel">${esc(E.cname(sel.c))} ausspielen</button>` : '',
    canSos ? `<button class="btn sm" data-act="sos">${ico('s-sos')}Signalboje</button>` : '',
  ].join('');
  const mid = (hand.length - 1) / 2;
  const myHint = hintH(me);
  return `<section class="me ${myTurn ? 'turn' : ''}">
   <div class="mecol">${RV2 ? '<div class="av3d" id="mebox"></div>' : avOf(me, 'av3d')}<span class="nm">${esc(E.nick(G, me))}</span>${me === G.captain ? `<span class="chip">${ico('s-cap')}Leittaucher</span>` : ''}${pearlsOf(me) ? `<span class="pearl"><i></i>${pearlsOf(me)} Perlen</span>` : ''}${stackH(me)}</div>
   <div style="display:grid;gap:8px;align-content:start"><div class="mebar">${myHint ? `<div class="hint" style="position:relative">${myHint}</div>` : ''}<span style="flex:1"></span>${btns}</div>
   ${own.length ? `<div class="mytasks">${own.map(([t, j]) => taskH(t, j)).join('')}</div>` : '<p class="note" style="margin:0">Du hast keine Aufträge – hilf den anderen!</p>'}</div>
   <div class="fanwrap"><div class="fan ${myTurn ? 'turn' : ''}" id="hand">${hand.map((c, i) => cardH(c, cls(c), `data-act="card" style="--r:${((i - mid) * 2.6).toFixed(1)}deg;--y:${((i - mid) ** 2 * 0.9).toFixed(1)}px"`)).join('')}</div></div></section>`;
}

/* ---------- 3D: who swims where ---------- */
let RV = null, RV2 = null;
try { RV = R3.view(document.getElementById('gl'), { cam: { eye: [0, 1.2, 6.6], at: [0, .15, 0], fov: .6 } }); } catch (e) { RV = null; }
try { RV2 = R3.view(document.getElementById('gl2'), { cam: { eye: [0, .45, 4.4], at: [0, .25, 0], fov: .56 } }); } catch (e) { RV2 = null; }
const SCALE = { ray: 1, shark: .95, whale: .8, axolotl: 1.15, octopus: .9, seahorse: 1.35, crab: 1.35, clownfish: 1.15, turtle: 1.05 };
function slotFor(av, j, k, spread = 1) {
  const box = $('#stagebox') || $('#aqua'), narrow = box && box.clientWidth < 620;
  const a = k === 1 ? 0 : (-1 + 2 * j / (k - 1)) * (k === 2 ? .7 : .95) * spread;
  const x = Math.sin(a) * (narrow ? 1.9 : 3.4), z = -Math.cos(a) * 1.2 + .2, turn = R3.turns(av);
  const lift = narrow && k > 2 && j % 2 ? .55 : 0;
  const s = (SCALE[av] || 1) * (narrow ? .62 : .82) * (av[0] === 'd' ? .9 : 1);
  return { pos: [x, (av === 'ray' ? 1.45 : av === 'whale' ? 1.5 : av === 'axolotl' ? 1.15 : av === 'crab' ? 1.6 : 1.4) + lift, z], yaw: turn ? (x < -.3 ? .95 : x > .3 ? -.95 : .7) : -x * .1, scale: s };
}
function sync3d() {
  if (RV) {
    let list = [];
    if (G && G.phase === 'lobby') list = G.seats.map((p, j) => { const av = G.players[p].av, k = G.seats.length; const s = slotFor(av, j, k, 1); s.pos = [(k === 1 ? 0 : (-1 + 2 * j / (k - 1))) * Math.min(3.6, k * .95), av === 'whale' ? .75 : .55, 0]; return { id: p, av, color: seatColor(p), ...s }; });
    else if (G) { const o = others(), act = curActor(); list = o.map((p, j) => ({ id: p, av: G.players[p].av, color: seatColor(p), active: act === p, ...slotFor(G.players[p].av, j, o.length) })); }
    RV.set(list);
  }
  if (RV2) {
    const me = who(), av = G && G.players[me] ? G.players[me].av : myAv();
    const c = G && G.seats.includes(me) ? seatColor(me) : '#7ee0ff';
    RV2.set([{ id: 'me', av, color: c, pos: [0, av === 'whale' ? .45 : av === 'crab' ? .6 : .3, 0], yaw: R3.turns(av) ? .8 : 0, scale: (SCALE[av] || 1) * (av === 'whale' ? 1 : .95), active: G && curActor() === me }]);
  }
}
function fitCanvas(cv, el) {
  if (!el) { cv.style.display = 'none'; return false; }
  const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) { cv.style.display = 'none'; return false; }
  Object.assign(cv.style, { display: 'block', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  return true;
}
function placeOverlays() {
  if (!G) return;
  const box = $('#stagebox') || $('#aqua'); if (!box) return;
  const W0 = box.clientWidth, H0 = box.clientHeight;
  if (G.phase === 'lobby') { box.querySelectorAll('.aqname').forEach(el => { const f = RV && RV.feet(el.dataset.pid); if (f) el.style.transform = `translate(${f.x - el.offsetWidth / 2}px,${Math.min(H0 - 24, f.y + 4)}px)`; }); return; }
  const o = others();
  box.querySelectorAll('.tag').forEach(el => {
    const p = el.dataset.pid; let f = RV && RV.feet(p);
    if (!f) { const j = o.indexOf(p), s = slotFor('d0', j, o.length); f = { x: W0 * (.5 + s.pos[0] / 8.2), y: H0 * .18 }; }
    const w = el.offsetWidth, x = Math.max(4, Math.min(W0 - w - 4, f.x - w / 2)), y = Math.max(0, Math.min(H0 - el.offsetHeight - 4, f.y));
    el.style.transform = `translate(${x}px,${y}px)`;
  });
  box.querySelectorAll('.tside[data-spid]').forEach(el => {
    const p = el.dataset.spid, w = el.offsetWidth, h = el.offsetHeight;
    let c = RV && RV.screen(p, [0, .15, 0]), edge = RV && RV.screen(p, [.75, .15, 0]);
    if (!c) { const t = box.querySelector(`.tag[data-pid="${CSS.escape(p)}"]`); const r = t && t.getBoundingClientRect(), b = box.getBoundingClientRect(); c = r ? { x: r.left - b.left + r.width / 2, y: r.top - b.top - 40 } : { x: 0, y: 0 }; edge = { x: c.x + 50 }; }
    if (W0 < 620) { const t = box.querySelector(`.tag[data-pid="${CSS.escape(p)}"]`); if (t) { const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(t.style.transform || ''); if (m) { const tx = +m[1] + t.offsetWidth / 2 - w / 2, ty = +m[2] + t.offsetHeight + 2; el.style.transform = `translate(${Math.max(2, Math.min(W0 - w - 2, tx))}px,${Math.min(H0 - h - 2, ty)}px)`; return; } } }
    const dx = Math.max(34, Math.abs(edge.x - c.x)) + 6;
    let x = c.x + dx; if (x + w > W0 - 4) x = c.x - dx - w;
    x = Math.max(4, Math.min(W0 - w - 4, x));
    el.style.transform = `translate(${x}px,${Math.max(4, Math.min(H0 - h - 4, c.y - h / 2))}px)`;
  });
  box.querySelectorAll('.hint[data-hpid]').forEach(el => {
    const p = el.dataset.hpid; let h = RV && RV.head(p);
    if (!h) { const t = box.querySelector(`.tag[data-pid="${CSS.escape(p)}"]`); const r = t && t.getBoundingClientRect(), b = box.getBoundingClientRect(); h = r ? { x: r.left - b.left + r.width / 2, y: r.top - b.top } : { x: 0, y: 0 }; }
    const w = el.offsetWidth, x = Math.max(4, Math.min(W0 - w - 4, h.x - w / 2)), y = Math.max(4, h.y - el.offsetHeight - 14);
    el.style.transform = `translate(${x}px,${y}px)`;
  });
}
let T0 = performance.now();
function loop(now) {
  const t = (now - T0) / 1000;
  if (!document.hidden) {
    if (RV) { const el = $('#stagebox') || $('#aqua'); if (fitCanvas(RV.canvas, el)) { RV.frame(t); placeOverlays(); } }
    if (RV2) { const el = $('#mebox') || $('#homebox'); if (fitCanvas(RV2.canvas, el)) RV2.frame(t); }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
// screen point of a player (for flying cards, bubbles, throws)
function ptOf(p, where = 'head') {
  if (!G) return null;
  if (p === who()) { const el = $('#mebox') || $('.mecol'); const c = center(el); return c; }
  const box = $('#stagebox'); if (!box) return null; const b = box.getBoundingClientRect();
  const q = RV && (where === 'head' ? RV.head(p) : RV.feet(p));
  if (q) return { x: b.left + q.x, y: b.top + q.y };
  return center(box.querySelector(`.tag[data-pid="${CSS.escape(p)}"]`));
}

/* ---------- animations driven by state changes ---------- */
let PREV = null, FXSEEN = -1, GAMEKEY = null;
function captureRects() {
  const r = {}; document.querySelectorAll('#trick .tslot').forEach(el => { r[el.dataset.p] = center(el.querySelector('.card')); });
  const h = {}; document.querySelectorAll('#hand .card').forEach(el => { h[el.dataset.c] = center(el); });
  return { trick: r, hand: h };
}
function snap() { return G ? { code: G.code, phase: G.phase, trick: G.trick ? G.trick.map(z => z.p + ':' + z.c) : [], tricks: G.tricks ? G.tricks.length : 0, turn: curActor(), att: G.book && G.book[G.cfg.mode === 'free' ? 'free' : String(G.cfg.mission)] ? G.book[G.cfg.mode === 'free' ? 'free' : String(G.cfg.mission)].att : 0, last: G.last } : null; }
function afterRender(rects) {
  sync3d();
  const cur = snap(), prev = PREV; PREV = cur;
  if (!G) { FXSEEN = -1; GAMEKEY = null; return; }
  const me = who();
  if (GAMEKEY !== G.code) { GAMEKEY = G.code; FXSEEN = Math.max(0, ...(G.fx || []).map(f => f.id)); return; }
  if (prev && prev.code === cur.code) {
    // new deal
    if (cur.phase !== 'lobby' && prev.phase !== cur.phase && (prev.phase === 'lobby' || prev.phase === 'end') && cur.tricks === 0) dealFx();
    // a card was played
    const added = cur.trick.filter(k => !prev.trick.includes(k));
    added.forEach(k => { const [p, c] = k.split(':'); const slot = document.querySelector(`#trick .tslot[data-p="${CSS.escape(p)}"] .card`); const from = p === me ? (rects.hand[c] || ptOf(p)) : ptOf(p, 'head'); if (slot && from) { slot.style.visibility = 'hidden'; flyEl(cardH(c, 'tbl'), from, center(slot), 480, Math.random() * 30 - 15).then(() => { slot.style.visibility = ''; }); } SFX.card(); });
    // a trick was completed: cards fly to the winner's pile
    if (cur.tricks > prev.tricks && G.last) {
      const w = G.last.w, to = w === me ? center(document.querySelector('.mecol .tstack')) : center(document.querySelector(`.tag[data-pid="${CSS.escape(w)}"] .tstack`)) || ptOf(w);
      const midPt = center($('#trick')) || center($('#stagebox'));
      G.last.cards.forEach((z, i) => { const from = rects.trick[z.p] || (z.p === me ? rects.hand[z.c] : ptOf(z.p, 'head')) || midPt; setTimeout(() => flyEl(cardH(z.c, 'tbl'), from, to, 650, 360 + i * 40, .35), 250 + i * 90); });
      setTimeout(() => SFX.trick(), 300);
      if (RV && w !== me) setTimeout(() => RV.pulse(w, 'cheer'), 700); else if (RV2 && w === me) setTimeout(() => RV2.pulse('me', 'cheer'), 700);
    }
    if (cur.turn === me && prev.turn !== me && cur.phase === 'play') { SFX.turn(); vibe(30); if (RV2) RV2.pulse('me', 'nod'); }
  }
  playFx();
}
function dealFx() {
  SFX.riffle();
  const c0 = center($('#stagebox')); if (!c0) return;
  const targets = others().map(p => ptOf(p, 'feet')).concat([center($('#hand'))]).filter(Boolean);
  targets.forEach((to, i) => { for (let k = 0; k < 3; k++) setTimeout(() => flyEl('<div class="back"></div>', c0, to, 420, 200, .8), i * 90 + k * 160); });
}
function playFx() {
  const list = (G.fx || []).filter(f => f.id > FXSEEN); if (!list.length) return;
  FXSEEN = Math.max(...list.map(f => f.id));
  const me = who(), pulse = (p, k) => { if (p === me) RV2 && RV2.pulse('me', k); else RV && RV.pulse(p, k); };
  list.forEach(f => {
    if (Date.now() - (f.at || 0) > 20000) return;
    if (f.k === 'react') { const [emo, mood] = EMOTES[f.i] || []; const p = ptOf(f.p, 'head'); if (p) emoBubble(p.x, p.y, emo); pulse(f.p, mood === 'sad' ? 'sad' : mood === 'angry' ? 'shake' : 'jump'); SFX.pop(); setTimeout(() => (SFX[mood] || (() => { }))(), 120); }
    else if (f.k === 'note') {
      const pl = G.players[f.p] || {}, m = { name: pl.nick || 'Jemand', av: avSVG(pl.av || 'd0', seatColor(f.p)), kind: f.kind, d: f.d };
      if (f.to === me) showNote(m, true, ptOf(f.p, 'head'));
      else { throwArc(f.kind, ptOf(f.p, 'head'), ptOf(f.to, 'head')).then(() => { if (f.kind === 'puffer') { SFX.bonk(); pulse(f.to, 'shake'); } else { SFX.bubbles(); pulse(f.to, 'nod'); } }); }
    }
    else if (f.k === 'task') { pulse(f.p, f.ok ? 'cheer' : 'shake'); document.querySelectorAll(`[data-tid="${f.tid}"]`).forEach(el => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }); if (f.ok) { SFX.task(); if (f.p === me) toast('✓ Auftrag erfüllt: ' + E.taskShort(f.tid), 2600); } }
    else if (f.k === 'spawn') { SFX.pearl(); toast(f.ev.kind === 'chest' ? 'Eine Schatztruhe treibt vorbei – schnell antippen!' : 'Eine Perle! Wer sie zuerst antippt, bekommt sie.', 3000); }
    else if (f.k === 'grab') { SFX.pearl(); pulse(f.p, 'jump'); if (f.p === me) toast(f.n > 1 ? 'Schatztruhe! +3 Perlen' : 'Perle geschnappt!', 2400); }
    else if (f.k === 'gone') toast(f.kind === 'chest' ? 'Zu langsam – die Truhe ist in der Tiefe versunken.' : 'Zu langsam – ein Krebs hat die Perle geklaut.', 2600);
    else if (f.k === 'win') { SFX.fanfare(); confetti(); G.seats.forEach(p => setTimeout(() => pulse(p, 'jump'), Math.random() * 500)); }
    else if (f.k === 'lose') { SFX.fail(); G.seats.forEach(p => pulse(p, 'sad')); document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 500); }
  });
}

/* ---------- chat ---------- */
let CHATKEY = null, CHATSEEN = 0, UNREAD = 0;
const chatVisible = () => document.body.classList.contains('chaton') && (innerWidth > 1000 || document.body.classList.contains('chatopen'));
function chatMsgH(m) {
  const t = new Date(m.at || Date.now()), hh = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
  if (m.sys) return `<div class="cm sys">${esc(m.t)}</div>`;
  const pl = G.players[m.p] || {}, mine = m.p === who();
  let body = esc(m.t || '');
  if (m.note) { const f = (G.fx || []).find(x => x.id === m.note); const to = E.nick(G, m.to); body = `${m.kind === 'puffer' ? 'Kugelfisch auf' : 'Flaschenpost an'} ${esc(to)}${f ? `<img class="nthumb" src="${noteThumb(f.d)}" data-note="${f.id}" alt="Tafel ansehen">` : ''}`; }
  return `<div class="cm ${mine ? 'mine' : ''}">${avSVG(pl.av || 'd0', seatColor(m.p), 'a')}<div><b>${esc(pl.nick || 'Taucher')}</b><small>${hh}</small><div class="tx">${body}</div></div></div>`;
}
function syncChat() {
  const log = $('#chatLog'); if (!G) { CHATKEY = null; log.innerHTML = ''; return; }
  const msgs = G.chat || [];
  if (CHATKEY !== G.code) { CHATKEY = G.code; log.innerHTML = msgs.map(chatMsgH).join(''); CHATSEEN = msgs.length ? msgs[msgs.length - 1].id : 0; log.scrollTop = 1e9; return; }
  const fresh = msgs.filter(m => m.id > CHATSEEN); if (!fresh.length) return;
  CHATSEEN = fresh[fresh.length - 1].id;
  const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
  log.insertAdjacentHTML('beforeend', fresh.map(chatMsgH).join('')); while (log.children.length > 80) log.firstChild.remove();
  if (atBottom) log.scrollTop = 1e9;
  const foreign = fresh.filter(m => !m.sys && m.p !== who());
  if (foreign.length) {
    if (!chatVisible()) { UNREAD += foreign.length; $('#chatN').hidden = UNREAD === 0; $('#chatN').textContent = UNREAD; foreign.slice(-2).forEach(chatPop); }
    SFX.tick();
  }
}
function chatPop(m) {
  const box = $('#chatpops'), pl = G.players[m.p] || {}, d = document.createElement('div'); d.className = 'cpop';
  d.innerHTML = `${avSVG(pl.av || 'd0', seatColor(m.p))}<div><b>${esc(pl.nick || 'Taucher')}</b><div>${m.note ? (m.kind === 'puffer' ? 'wirft einen Kugelfisch!' : 'schickt eine Flaschenpost') : esc(m.t)}</div></div>`;
  d.onclick = () => { d.remove(); openChat(); };
  box.appendChild(d); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => d.remove(), 6000);
}
function openChat() { document.body.classList.add('chatopen'); UNREAD = 0; $('#chatN').hidden = true; $('#chatpops').innerHTML = ''; setTimeout(() => { $('#chatLog').scrollTop = 1e9; }, 0); }
$('#emos').innerHTML = EMOTES.map(([e], i) => `<button type="button" data-react="${i}" aria-label="Reaktion ${e}">${e}</button>`).join('');
$('#emos').addEventListener('click', e => { const b = e.target.closest('[data-react]'); if (b && G) send({ type: 'react', i: +b.dataset.react }); });
$('#chatForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatIn').value.trim(); if (!v || !G) return; $('#chatIn').value = ''; send({ type: 'chat', text: v }); });
$('#chatBtn').addEventListener('click', openChat);
$('#chatX').addEventListener('click', () => document.body.classList.remove('chatopen'));
$('#padBtn').addEventListener('click', () => {
  if (!G || !G.seats.includes(who())) return toast('Erst einer Gruppe beitreten.');
  const tg = G.seats.filter(p => p !== who()).map(p => ({ id: p, name: E.nick(G, p), av: avSVG(G.players[p].av, seatColor(p)) }));
  openPad(tg, (to, kind, d) => send({ type: 'note', to, kind, d }));
});
$('#chatLog').addEventListener('click', e => { const im = e.target.closest('[data-note]'); if (!im || !G) return; const f = (G.fx || []).find(x => x.id === +im.dataset.note); if (f) { const pl = G.players[f.p] || {}; showNote({ name: pl.nick, av: avSVG(pl.av, seatColor(f.p)), kind: f.kind, d: f.d }, false); } });
addEventListener('resize', () => { if (chatVisible()) { UNREAD = 0; $('#chatN').hidden = true; } });
