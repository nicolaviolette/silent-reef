/* ---------- connect ---------- */
if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => LOCAL ? { G, VIEW } : {});
const hd = window.claude && window.claude.hot && window.claude.hot.data;
if (hd && hd.G && hd.G.fmt === 2) { G = hd.G; VIEW = hd.VIEW; LOCAL = true; CODE = 'PROBE'; }
render();
(async () => {
  if (MODE === 'peer') {
    ME = LS.get('sr-uid') || ('u' + Math.random().toString(36).slice(2, 12)); LS.set('sr-uid', ME);
    const hm = location.hash.match(/^#([A-Z]+[0-9]+)$/); if (hm) HASHCODE = hm[1];
    try { const g = JSON.parse(LS.get('sr-host') || 'null'); if (g && g.fmt === 2 && g.host === ME) RESUME_HOST = g; } catch (e) { }
    const lastC = LS.get('tc-code'); if (lastC && !(RESUME_HOST && RESUME_HOST.code === lastC) && lastC !== HASHCODE) RESUME = lastC;
    try { await loadPeer(); NET = 'ok'; } catch (e) { NET = 'off'; }
    if (!G) render();
    return;
  }
  const use = n => window.claude && window.claude.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  try {
    [db, user] = await Promise.all([use('db'), use('user')]);
    if (!db || !user) { NET = 'off'; if (!G) render(); return; }
    ME = await user.id();
    if (!ME) { NET = 'off'; if (!G) render(); return; }
    if (!LS.get('tc-nick')) { try { const p = await user.me(); if (p && p.name) LS.set('tc-nick', p.name.split(' ')[0].slice(0, 18)); } catch (e) { } }
    NET = 'ok';
    unO = db.collection('games').where('open', '==', true).limit(30).onSnapshot(q => { OPEN = q.docs.map(d => d.data()).filter(Boolean); renderOpen(); }, () => { });
    const lastC = LS.get('tc-code');
    if (lastC) db.doc('games/' + lastC).get().then(s => { if (s.exists && s.data().fmt === 2 && (s.data().seats || []).includes(ME)) { RESUME = lastC; if (!G) render(); } }).catch(() => { });
    if (!G) render();
    room = await use('room');
    if (room) {
      room.on('act', m => { const d = m.data || {}; if (d.code === CODE) processAct(m.by || d.u, d.seq, d.a); }, () => { });
      room.on('st', m => { const d = m.data || {}; if (G && !LOCAL && d.code === CODE && d.v > G.v) refetch(); }, () => { });
    }
  } catch (e) { NET = 'off'; if (!G) render(); }
})();
