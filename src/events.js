/* ---------- clicks & inputs ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) { if (e.target.id === 'modal') closeModal(); return; }
  const act = el.dataset.act, me = who();
  switch (act) {
    case 'close': return closeModal();
    case 'rules': return modal(rulesH());
    case 'menu': return modal(menuH());
    case 'mute': MUTED = !MUTED; LS.set('sr-mute', MUTED ? '1' : '0'); if (!MUTED) SFX.pop(); return render();
    case 'pickav': { LS.set('tc-av', el.dataset.av); const n = $('#nick'); if (n) LS.set('tc-nick', n.value.trim().slice(0, 18)); SFX.bubbles(); return render(); }
    case 'setav': LS.set('tc-av', el.dataset.av); SFX.bubbles(); return send({ type: 'av', av: el.dataset.av });
    case 'create': return createGame();
    case 'joincode': return joinGame($('#jcode').value);
    case 'join': return joinGame(el.dataset.code);
    case 'resume': { const c = RESUME; RESUME = null; return MODE === 'peer' ? joinGame(c) : openGame(c); }
    case 'resumehost': if (saveNick()) resumeHost(); return;
    case 'copylink': { const l = linkFor(G.code); try { navigator.clipboard.writeText(l).then(() => toast('Link kopiert!'), () => toast(l)); } catch (er) { toast(l); } return; }
    case 'local': return startLocal(+$('#lnum').value);
    case 'home': closeModal(); return goHome();
    case 'leave': if (!LOCAL) send({ type: 'leave' }); LS.set('tc-code', ''); return setTimeout(goHome, 300);
    case 'dissolve': if (MODE === 'peer') { broadcast({ t: 'bye' }); LS.set('sr-host', ''); } else if (db && CODE) db.doc('games/' + CODE).delete().catch(() => { }); LS.set('tc-code', ''); return setTimeout(goHome, 300);
    case 'kick': return send({ type: 'kick', pid: el.dataset.p });
    case 'seat': return send({ type: 'seat', pid: el.dataset.p, dir: +el.dataset.d });
    case 'start': return send({ type: 'start' });
    case 'mode': return send({ type: 'cfg', cfg: { mode: el.dataset.v } });
    case 'mission': return send({ type: 'cfg', cfg: { mission: +el.dataset.m } });
    case 'view': VIEW = el.dataset.p; AUTO = false; sel = null; commMode = false; return render();
    case 'pick': return send({ type: 'pick', i: +el.dataset.i });
    case 'drop': return send({ type: 'drop', i: +el.dataset.i });
    case 'givesel': sel = { give: +el.dataset.i }; return render();
    case 'give': { if (!sel || sel.give == null) return; const i = sel.give; sel = null; return send({ type: 'give', i, pid: el.dataset.p }); }
    case 'ready': sel = null; return send({ type: 'ready' });
    case 'pass': return send({ type: 'pass' });
    case 'pred': { const v = $('#pr' + el.dataset.i); return send({ type: 'pred', i: +el.dataset.i, n: v ? +v.value : 0 }); }
    case 'comm': commMode = !commMode; sel = null; return render();
    case 'sos': return modal(`<h2>Signalboje steigen lassen?</h2><p>Jeder gibt eine Karte (keine Krake) an einen Nachbarn weiter. Im Tauchbuch zählt das als zusätzlicher Versuch.</p><div class="row"><button class="btn pri" data-act="sosgo" data-d="L">An den linken Nachbarn</button><button class="btn" data-act="sosgo" data-d="R">An den rechten Nachbarn</button></div>`);
    case 'sosgo': closeModal(); return send({ type: 'sos', dir: el.dataset.d });
    case 'soscancel': return send({ type: 'sosCancel' });
    case 'playsel': if (sel && sel.c) { const c = sel.c; sel = null; return send({ type: 'play', c }); } return;
    case 'card': {
      const c = el.dataset.c;
      if (commMode) { commMode = false; return send({ type: 'comm', c }); }
      if (G.phase === 'sos') return send({ type: 'sosPick', c });
      if (G.phase !== 'play' || G.seats[G.turn] !== me) return;
      if (!E.legal(G, me).includes(c)) { SFX.tick(); return toast('Du musst die ausgespielte Farbe bedienen.', 2400, 1); }
      if (sel && sel.c === c) { sel = null; return send({ type: 'play', c }); }
      sel = { c }; SFX.tick(); return render();
    }
    case 'grab': SFX.pop(); return send({ type: 'grab', id: +el.dataset.id });
    case 'stack': { const p = el.dataset.p, ts = G.tricks.map((t, i) => [t, i]).filter(([t]) => t.w === p); return modal(`<h2>Stiche von ${esc(E.nick(G, p))}</h2>${ts.length ? ts.map(([t, i]) => `<div class="row" style="margin:6px 0"><b style="min-width:70px">Stich ${i + 1}</b>${t.cards.map(z => cardH(z.c, 'mini', 'tabindex="-1" title="' + esc(E.nick(G, z.p)) + '"')).join('')}</div>`).join('') : '<p>Noch keine Stiche gewonnen.</p>'}`); }
    case 'lasttrick': return modal(`<h2>Letzter Stich</h2><div class="row">${G.last.cards.map(z => `<div style="display:grid;justify-items:center;gap:4px">${cardH(z.c, 'tbl', 'tabindex="-1"')}<small>${esc(E.nick(G, z.p))}${z.p === G.last.w ? ' ✓' : ''}</small></div>`).join('')}</div>`);
    case 'retry': return send({ type: 'retry', keep: el.dataset.k === '1' });
    case 'next': return send({ type: 'next' });
    case 'tolobby': closeModal(); return send({ type: 'lobby' });
    case 'redraw': closeModal(); return send({ type: 'redraw' });
    case 'redeal': closeModal(); return send({ type: 'redeal' });
    case 'abort': closeModal(); return send({ type: 'abort' });
    case 'takehost': { closeModal(); const s = clone(G); try { E.apply(s, { type: 'host' }, ME); } catch (er) { return toast(er.message); } s.v = G.v + 1; G = s; onState(); persist(); return; }
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.act === 'auto') { AUTO = t.checked; if (AUTO) autoView(); return render(); }
  if (t.dataset.act === 'cfgtimer') return send({ type: 'cfg', cfg: { timer: t.checked } });
  if (t.dataset.act === 'cfgfree') return send({ type: 'cfg', cfg: { freeSel: t.checked } });
  if (t.id === 'fd') return send({ type: 'cfg', cfg: { diff: +t.value } });
  if (t.id === 'fc') return send({ type: 'cfg', cfg: { comm: t.value } });
  if (t.id === 'ft') return send({ type: 'cfg', cfg: { freeTimer: +t.value } });
  if (t.id === 'nick') LS.set('tc-nick', t.value.trim().slice(0, 18));
});
document.addEventListener('input', e => { if (e.target.id === 'fd') { const v = $('#fdv'); if (v) v.textContent = e.target.value; } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closePad(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Enter' && e.target.id === 'jcode') joinGame(e.target.value);
});
/* ---------- clocks: timer, retries, random events, passers-by ---------- */
let nextEv = Date.now() + 40000 + Math.random() * 40000, nextPasser = Date.now() + 30000 + Math.random() * 30000, lastTick = 0;
setInterval(() => {
  if (!G) return;
  if (G.timer && G.phase === 'play') {
    const left = G.timer.end - Date.now(), el = $('#tmr');
    if (el) { el.textContent = fmtT(left); el.classList.toggle('low', left < 30000); }
    if (left < 10500 && left > 0 && Math.floor(left / 1000) !== lastTick) { lastTick = Math.floor(left / 1000); SFX.tick(); }
    if (left < 0 && amHost() && timedOut !== G.timer.end) { timedOut = G.timer.end; hostApply({ type: 'timeout' }, LOCAL ? VIEW : ME, null); }
  }
}, 500);
setInterval(() => {
  if (inflight && Date.now() - inflight.t > 6000) shipInflight();
  if (!G) return;
  const live = G.phase === 'play' || G.phase === 'assign';
  if (amHost() && live) {
    const actor = LOCAL ? VIEW : ME;
    if (G.ev && G.ev.on && Date.now() > G.ev.until) hostApply({ type: 'despawn', id: G.ev.id }, actor, null);
    else if (!(G.ev && G.ev.on) && Date.now() > nextEv) { nextEv = Date.now() + 70000 + Math.random() * 60000; hostApply({ type: 'spawn', kind: Math.random() < .2 ? 'chest' : 'pearl', x: 12 + Math.random() * 76, y: 22 + Math.random() * 30 }, actor, null); }
  }
  if (live && Date.now() > nextPasser) { nextPasser = Date.now() + 50000 + Math.random() * 50000; passer(); }
}, 2000);
