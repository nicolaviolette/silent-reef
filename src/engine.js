/* Silent Reef engine: pure game logic on a plain-JSON state */
const E = (() => {
const COLS = ['P', 'B', 'G', 'Y'];
const CN = { P: 'Koralle', B: 'Welle', G: 'Tang', Y: 'Stern', S: 'Krake' };
const col = c => c[0];
const val = c => +c.slice(1);
const isS = c => c[0] === 'S';
const cname = c => CN[col(c)] + ' ' + val(c);
const rnd = n => Math.floor(Math.random() * n);
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function fullDeck() { const d = []; for (const c of COLS) for (let v = 1; v <= 9; v++) d.push(c + v); for (let v = 1; v <= 4; v++) d.push('S' + v); return d; }
const ORDER = { P: 0, B: 1, G: 2, Y: 3, S: 4 };
const sortHand = h => h.sort((a, b) => ORDER[col(a)] - ORDER[col(b)] || val(a) - val(b));

/* ---------- evaluation context ---------- */
function ctx(s) {
  const n = s.seats.length, T = Math.floor(40 / n);
  const wonBy = {}, tw = {};
  s.seats.forEach(p => tw[p] = 0);
  s.tricks.forEach(t => { tw[t.w]++; t.cards.forEach(x => wonBy[x.c] = t.w); });
  const remain = [];
  s.seats.forEach(p => s.hands[p].forEach(c => remain.push(c)));
  return { s, n, T, H: Math.floor(T / 2), tricks: s.tricks, final: s.tricks.length === T, R: T - s.tricks.length, wonBy, tw, remain, capt: s.captain, hands: s.hands };
}
const D = 'done', F = 'fail', O = null;
const won = (x, p) => Object.keys(x.wonBy).filter(c => x.wonBy[c] === p);
const cnt = (x, p, f) => won(x, p).filter(f).length;
const avail = (x, f) => x.remain.filter(f).length;
const mine = (x, p) => x.tricks.map((t, i) => t.w === p ? i : -1).filter(i => i >= 0);
const pcard = (t, p) => (t.cards.find(z => z.p === p) || {}).c;
const isC = c => !isS(c);
const vIs = v => c => isC(c) && val(c) === v;
const cIs = (...cs) => c => cs.includes(col(c));
const runs = idx => { let best = 0, cur = 0, prev = -2; for (const i of idx) { cur = i === prev + 1 ? cur + 1 : 1; best = Math.max(best, cur); prev = i; } return best; };
const nb = (x, p, d) => { const i = x.s.seats.indexOf(p), n = x.s.seats.length; return x.s.seats[(i + d + n) % n]; };
const csum = cs => cs.filter(isC).reduce((a, c) => a + val(c), 0);

/* ---------- task builders ---------- */
const winCards = list => (x, p) => {
  for (const c of list) { const w = x.wonBy[c]; if (w !== undefined && w !== p) return F; }
  if (list.every(c => x.wonBy[c] === p)) return D;
  if (list.some(c => x.wonBy[c] === undefined && !x.remain.includes(c))) return F;
  return O;
};
const valueSet = vs => (x, p) => {
  if (vs.every(v => cnt(x, p, vIs(v)) > 0)) return D;
  if (vs.some(v => cnt(x, p, vIs(v)) === 0 && !avail(x, vIs(v)))) return F;
  return O;
};
const avoid = f => (x, p) => cnt(x, p, f) > 0 ? F : (x.final || !avail(x, f) ? D : O);
const noLead = f => (x, p) => {
  if (x.tricks.some(t => t.lead === p && f(t.cards[0].c))) return F;
  return x.final || !x.hands[p].some(f) ? D : O;
};
const leadOnce = f => (x, p) => x.tricks.some(t => t.lead === p && f(t.cards[0].c)) ? D : (x.hands[p].some(f) ? O : F);
const winWith = v => (x, p) => {
  if (x.tricks.some(t => t.w === p && vIs(v)(pcard(t, p)))) return D;
  return x.hands[p].some(vIs(v)) ? O : F;
};
const winWithAlso = (using, other) => (x, p) => {
  if (x.tricks.some(t => t.w === p && vIs(using)(pcard(t, p)) && t.cards.some(z => z.p !== p && vIs(other)(z.c)))) return D;
  return x.hands[p].some(vIs(using)) ? O : F;
};
const krakeOnKrake = (x, p) => {
  if (x.tricks.some(t => t.w === p && t.cards.filter(z => isS(z.c)).length >= 2)) return D;
  return x.hands[p].some(isS) && x.remain.filter(isS).length >= 2 ? O : F;
};
const trickProp = f => (x, p) => x.tricks.some(t => t.w === p && f(t.cards.map(z => z.c), x)) ? D : O;
const trickAt = fi => (x, p) => { const i = fi(x); if (x.tricks.length <= i) return O; return x.tricks[i].w === p ? D : F; };
const exactTricks = kf => (x, p, t) => {
  const k = typeof kf === 'number' ? kf : t.pred; if (k == null) return O;
  const m = x.tw[p]; if (m > k || m + x.R < k) return F; return x.final ? (m === k ? D : F) : O;
};
const cardCount = (f, k, exact) => (x, p) => {
  const m = cnt(x, p, f), a = avail(x, f);
  if (exact) { if (m > k || m + a < k) return F; if (m === k && (!a || x.final)) return D; return O; }
  if (m >= k) return D; if (m + a < k) return F; return O;
};
const both = (...fs) => (x, p, t) => { const r = fs.map(f => f(x, p, t)); return r.includes(F) ? F : r.every(z => z === D) ? D : O; };
const finalOnly = f => (x, p) => x.final ? (f(x, p) ? D : F) : O;
const nbCmp = (d, mode) => (x, p) => {
  const m = x.tw[p], o = x.tw[nb(x, p, d)], R = x.R;
  if (mode === 'more') { if (m > o + R) return D; if (m + R <= o) return F; }
  if (mode === 'fewer') { if (m + R < o) return D; if (m >= o + R) return F; }
  if (x.final) return mode === 'equal' ? (m === o && m > 0 ? D : F) : F;
  if (mode === 'equal' && Math.abs(m - o) > R) return F;
  return O;
};

/* id, text, short label, difficulty [3,4,5 players], evaluator, flags */
const TASKS = [
  ['a1', 'Ich gewinne Tang 2.', 'Tang 2', [1, 1, 1], winCards(['G2'])],
  ['a2', 'Ich gewinne Stern 7.', 'Stern 7', [1, 1, 1], winCards(['Y7'])],
  ['a3', 'Ich gewinne Welle 9.', 'Welle 9', [1, 1, 1], winCards(['B9'])],
  ['a4', 'Ich gewinne Koralle 5.', 'Koralle 5', [1, 1, 1], winCards(['P5'])],
  ['a5', 'Ich gewinne Krake 2.', 'Krake 2', [1, 1, 2], winCards(['S2'])],
  ['a6', 'Ich gewinne Koralle 1 und Stern 9.', 'Koralle 1 + Stern 9', [2, 2, 3], winCards(['P1', 'Y9'])],
  ['a7', 'Ich gewinne Welle 3 und Tang 8.', 'Welle 3 + Tang 8', [2, 2, 3], winCards(['B3', 'G8'])],
  ['a8', 'Ich gewinne Stern 2 und Welle 6.', 'Stern 2 + Welle 6', [2, 3, 3], winCards(['Y2', 'B6'])],
  ['a9', 'Ich gewinne Tang 4, Tang 5 und Tang 6.', 'Tang 4, 5, 6', [3, 3, 4], winCards(['G4', 'G5', 'G6'])],
  ['a10', 'Ich gewinne alle vier 1er.', 'alle 1er', [3, 4, 4], winCards(['P1', 'B1', 'G1', 'Y1'])],
  ['a11', 'Ich gewinne alle vier 7er.', 'alle 7er', [4, 4, 5], winCards(['P7', 'B7', 'G7', 'Y7'])],
  ['a12', 'Ich gewinne eine 1, eine 5 und eine 9 (Farbe egal).', 'eine 1, 5 und 9', [2, 3, 3], valueSet([1, 5, 9])],
  ['a13', 'Ich gewinne Krake 1 und Krake 2.', 'Krake 1 + 2', [3, 3, 3], winCards(['S1', 'S2'])],
  ['b1', 'Ich gewinne keine Welle.', 'keine Welle', [2, 2, 2], avoid(cIs('B'))],
  ['b2', 'Ich gewinne keinen Stern.', 'kein Stern', [2, 2, 2], avoid(cIs('Y'))],
  ['b3', 'Ich gewinne keine Koralle und keinen Tang.', 'keine Koralle, kein Tang', [3, 3, 3], avoid(cIs('P', 'G'))],
  ['b4', 'Ich gewinne keine Krake.', 'keine Krake', [1, 1, 1], avoid(isS)],
  ['b5', 'Ich gewinne keine 7.', 'keine 7', [1, 1, 2], avoid(vIs(7))],
  ['b6', 'Ich gewinne keine 2 und keine 4.', 'keine 2, keine 4', [2, 2, 3], avoid(c => vIs(2)(c) || vIs(4)(c))],
  ['b7', 'Ich gewinne keine Karte mit 6 oder mehr (Kraken zählen nicht).', 'nichts ab 6', [3, 3, 4], avoid(c => isC(c) && val(c) >= 6)],
  ['c1', 'Ich eröffne nie einen Stich mit Welle oder Stern.', 'nie Welle/Stern eröffnen', [2, 2, 1], noLead(cIs('B', 'Y'))],
  ['c2', 'Ich eröffne nie einen Stich mit einer 9.', 'nie mit 9 eröffnen', [1, 1, 1], noLead(vIs(9))],
  ['c3', 'Ich eröffne mindestens einmal einen Stich mit einer Krake.', 'mit Krake eröffnen', [2, 2, 2], leadOnce(isS)],
  ['d1', 'Ich gewinne einen Stich mit einer 4.', 'Stich mit einer 4', [2, 3, 3], winWith(4)],
  ['d2', 'Ich gewinne einen Stich mit einer 1.', 'Stich mit einer 1', [3, 4, 5], winWith(1)],
  ['d3', 'Ich gewinne einen Stich mit einer 8, in dem auch eine 9 liegt.', '8 sticht neben einer 9', [2, 2, 3], winWithAlso(8, 9)],
  ['d4', 'Ich gewinne einen Stich, in dem zwei Kraken liegen.', 'Stich mit 2 Kraken', [2, 2, 3], krakeOnKrake],
  ['e1', 'Ich gewinne einen Stich mit mindestens drei verschiedenen Farben (keine Kraken).', 'Stich mit 3 Farben', [2, 3, 3], trickProp(cs => cs.every(isC) && new Set(cs.map(col)).size >= 3)],
  ['e2', 'Ich gewinne einen Stich, in dem alle Karten dieselbe Farbe haben.', 'Stich in einer Farbe', [2, 3, 4], trickProp(cs => cs.every(isC) && new Set(cs.map(col)).size === 1)],
  ['e3', 'Ich gewinne einen Stich, in dem zwei Karten dieselbe Zahl haben.', 'Stich mit Zahlen-Paar', [2, 2, 3], trickProp(cs => { const v = cs.filter(isC).map(val); return new Set(v).size < v.length; })],
  ['e4', 'Ich gewinne einen Stich mit zwei direkt aufeinanderfolgenden Zahlen (z. B. 4 und 5).', 'Stich mit Zahlenfolge', [2, 1, 1], trickProp(cs => { const v = cs.filter(isC).map(val); return v.some(a => v.includes(a + 1)); })],
  ['e5', 'Ich gewinne einen Stich, dessen Summe durch 5 teilbar ist (keine Kraken).', 'Summe durch 5', [2, 2, 2], trickProp(cs => cs.every(isC) && csum(cs) % 5 === 0)],
  ['e6', 'Ich gewinne einen Stich, in dem genau eine Krake liegt.', 'Stich mit 1 Krake', [2, 2, 2], trickProp(cs => cs.filter(isS).length === 1)],
  ['e7', 'Ich gewinne einen Stich, in dem nur Zahlen bis 4 liegen (keine Kraken).', 'Stich nur bis 4', [2, 3, 4], trickProp(cs => cs.every(c => isC(c) && val(c) <= 4))],
  ['f1', 'Ich gewinne den zweiten Stich.', '2. Stich', [1, 1, 1], trickAt(() => 1)],
  ['f2', 'Ich gewinne den vorletzten Stich.', 'vorletzter Stich', [2, 2, 2], trickAt(x => x.T - 2)],
  ['f3', 'Ich gewinne den ersten Stich, aber nicht den zweiten.', '1. ja, 2. nein', [2, 2, 2], (x, p) => { if (x.tricks.length && x.tricks[0].w !== p) return F; if (x.tricks.length > 1) return x.tricks[1].w !== p ? D : F; return O; }],
  ['f4', 'Ich gewinne keinen der letzten 3 Stiche.', 'nicht die letzten 3', [2, 2, 2], (x, p) => mine(x, p).some(i => i >= x.T - 3) ? F : (x.final ? D : O)],
  ['f5', 'Ich gewinne mindestens einen Stich in der ersten und einen in der zweiten Hälfte.', 'je Hälfte ein Stich', [2, 2, 3], (x, p) => { const m = mine(x, p), a = m.some(i => i < x.H), b = m.some(i => i >= x.H); if (a && b) return D; if (!a && x.tricks.length >= x.H) return F; return O; }],
  ['f6', 'Ich gewinne Stiche nur in der zweiten Hälfte (mindestens einen).', 'nur 2. Hälfte', [2, 3, 3], (x, p) => { const m = mine(x, p); if (m.some(i => i < x.H)) return F; return x.final ? (m.length ? D : F) : O; }],
  ['g1', 'Ich gewinne genau 3 Stiche.', 'genau 3 Stiche', [2, 2, 3], exactTricks(3)],
  ['g2', 'Ich gewinne genau 3 Stiche, aber nie zwei hintereinander.', '3 Stiche, nie 2 in Folge', [3, 3, 4], (x, p) => { const m = mine(x, p); if (m.length > 3 || runs(m) >= 2 || m.length + x.R < 3) return F; return x.final ? (m.length === 3 ? D : F) : O; }],
  ['g3', 'Ich gewinne mindestens ein Drittel aller Stiche.', 'ein Drittel der Stiche', [3, 4, 5], (x, p) => { const k = Math.ceil(x.T / 3), m = x.tw[p]; if (m >= k) return D; return m + x.R < k ? F : O; }],
  ['g4', 'Ich gewinne höchstens einen Stich.', 'höchstens 1 Stich', [2, 1, 1], (x, p) => x.tw[p] > 1 ? F : (x.final ? D : O)],
  ['g5', 'Ich sage vor dem ersten Stich offen an, wie viele Stiche ich gewinne – und treffe genau.', 'Ansage', [3, 2, 2], exactTricks(), 'open'],
  ['h1', 'Ich gewinne mehr Stiche als mein linker Nachbar.', 'mehr als links', [2, 1, 1], nbCmp(1, 'more')],
  ['h2', 'Ich gewinne weniger Stiche als mein rechter Nachbar.', 'weniger als rechts', [2, 1, 1], nbCmp(-1, 'fewer')],
  ['h3', 'Ich gewinne genauso viele Stiche wie mein linker Nachbar (mindestens einen).', 'gleich viele wie links', [3, 3, 3], nbCmp(1, 'equal')],
  ['i1', 'Ich gewinne mindestens 4 Wellen.', 'mind. 4 Wellen', [2, 3, 3], cardCount(cIs('B'), 4)],
  ['i2', 'Ich gewinne genau 3 Sterne.', 'genau 3 Sterne', [3, 3, 4], cardCount(cIs('Y'), 3, 1)],
  ['i3', 'Ich gewinne mindestens 3 Tang und keine Koralle.', '3 Tang, keine Koralle', [3, 4, 4], both(cardCount(cIs('G'), 3), avoid(cIs('P')))],
  ['i4', 'Ich gewinne mindestens 2 Kraken.', 'mind. 2 Kraken', [3, 3, 4], cardCount(isS, 2)],
  ['i5', 'Ich gewinne von jeder Farbe mindestens zwei Karten.', 'je Farbe 2 Karten', [3, 4, 5], (x, p) => { let all = true; for (const c of COLS) { const f = cIs(c), m = cnt(x, p, f); if (m >= 2) continue; all = false; if (m + avail(x, f) < 2) return F; } return all ? D : O; }],
  ['i6', 'Ich gewinne mehr gerade als ungerade Zahlen (Kraken zählen nicht).', 'mehr gerade als ungerade', [2, 2, 2], finalOnly((x, p) => cnt(x, p, c => isC(c) && val(c) % 2 === 0) > cnt(x, p, c => isC(c) && val(c) % 2 === 1))],
  ['i7', 'Ich gewinne mehr Karten über 5 als unter 5 (Kraken zählen nicht).', 'mehr über 5 als unter 5', [2, 2, 2], finalOnly((x, p) => cnt(x, p, c => isC(c) && val(c) > 5) > cnt(x, p, c => isC(c) && val(c) < 5))],
  ['i8', 'Ich gewinne genau zwei 3er.', 'genau zwei 3er', [2, 3, 3], cardCount(vIs(3), 2, 1)],
  ['j1', 'Meine gewonnenen Zahlen ergeben zusammen höchstens 20 (mindestens ein Stich).', 'Summe höchstens 20', [3, 3, 3], (x, p) => { const s = csum(won(x, p)); if (s > 20) return F; return x.final ? (x.tw[p] ? D : F) : O; }],
  ['j2', 'Meine gewonnenen Zahlen ergeben zusammen mindestens 70.', 'Summe mind. 70', [3, 4, 5], (x, p) => { const s = csum(won(x, p)); if (s >= 70) return D; return s + csum(x.remain) < 70 ? F : O; }],
  ['k1', 'Ich gewinne keine Krake, aber mindestens 2 Stiche.', '2 Stiche, keine Krake', [2, 2, 3], (x, p) => { if (cnt(x, p, isS) || x.tw[p] + x.R < 2) return F; if (x.tw[p] >= 2 && (x.final || !avail(x, isS))) return D; return x.final ? F : O; }],
  ['k2', 'Ich gewinne Krake 3 im ersten oder zweiten Stich.', 'Krake 3 früh', [3, 3, 3], (x, p) => { const i = x.tricks.findIndex(t => t.cards.some(z => z.c === 'S3')); if (i < 0) return x.tricks.length >= 2 || !x.remain.includes('S3') ? F : O; return i < 2 && x.tricks[i].w === p ? D : F; }],
  ['l1', 'Ich gewinne zweimal direkt hintereinander mit einer Karte derselben Farbe.', '2× in Folge, gleiche Farbe', [3, 3, 4], (x, p) => { for (let i = 1; i < x.tricks.length; i++) { const a = x.tricks[i - 1], b = x.tricks[i]; if (a.w === p && b.w === p && col(pcard(a, p)) === col(pcard(b, p))) return D; } return O; }],
  ['l2', 'Ich gewinne einen Stich, den ich eröffnet habe, und einen, den ich nicht eröffnet habe.', 'eigener + fremder Stich', [1, 2, 2], (x, p) => { const a = x.tricks.some(t => t.w === p && t.lead === p), b = x.tricks.some(t => t.w === p && t.lead !== p); return a && b ? D : O; }],
  ['l3', 'Ich gewinne keinen Stich, den ich selbst eröffnet habe.', 'nie den eigenen Stich', [2, 2, 2], (x, p) => x.tricks.some(t => t.w === p && t.lead === p) ? F : (x.final ? D : O)],
];
const TK = {};
TASKS.forEach(([id, t, s, d, ev, pred], i) => TK[id] = { id, t, s, d, ev, pred: pred || null, i });
const taskText = id => TK[id].t;
const taskShort = id => TK[id].s;
const diff = (id, n) => TK[id].d[Math.min(5, Math.max(3, n)) - 3];

/* ---------- crew conditions ---------- */
const RULES = {
  jeder: { t: 'Am Ende hat jeder Taucher mindestens einen Stich gewonnen.', s: 'Jeder mind. 1 Stich', ev: x => { const z = x.s.seats.filter(p => !x.tw[p]).length; if (z > x.R) return F; return x.final ? (z ? F : D) : O; } },
  folge: { t: 'Niemand gewinnt zwei Stiche direkt hintereinander.', s: 'Nie 2 Stiche in Folge', ev: x => { for (let i = 1; i < x.tricks.length; i++) if (x.tricks[i].w === x.tricks[i - 1].w) return F; return x.final ? D : O; } },
  leiter: { t: 'Der Leittaucher gewinnt keinen einzigen Stich.', s: 'Leittaucher stichfrei', ev: x => x.tw[x.capt] ? F : (x.final ? D : O) },
  gleich: { t: 'Am Ende liegen alle Taucher höchstens einen Stich auseinander.', s: 'Stiche gleich verteilt', ev: x => { const v = x.s.seats.map(p => x.tw[p]), mx = Math.max(...v), mn = Math.min(...v); if (mx - mn - x.R > 1) return F; return x.final ? (mx - mn <= 1 ? D : F) : O; } },
};

/* ---------- expedition: 30 dives ---------- */
const M = [null,
  { d: 2 }, { d: 3 }, { d: 4 }, { d: 4, comm: 'trueb' }, { d: 5 },
  { d: 5, dist: 'leiter' }, { d: 6 }, { d: 3, rule: 'jeder' }, { d: 6, comm: 'luft' }, { d: 7 },
  { d: 6, dist: 'rueck' }, { d: 4, rule: 'folge' }, { d: 7, from: 2 }, { d: 8, timer: 240 }, { d: 8, comm: 'trueb' },
  { d: 5, rule: 'leiter' }, { d: 9 }, { d: 9, dist: 'zufall' }, { d: 9, comm: 'sicht' }, { d: 6, rule: 'gleich' },
  { d: 10, first: 1 }, { d: 10, comm: 'sicht' }, { d: 11, dist: 'leiter', comm: 'luft' }, { d: 8, timer: 180, comm: 'sicht' }, { d: 12, comm: 'sicht' },
  { d: 8, rule: 'jeder', comm: 'trueb' }, { d: 13 }, { d: 13, dist: 'rueck', comm: 'sicht' }, { d: 11, comm: 'stille' }, { d: 15, comm: 'sicht' },
];
const DIST = {
  leiter: 'Der Leittaucher teilt alle Aufträge zu, ohne die Karten der anderen zu kennen.',
  rueck: 'Der Leittaucher wählt seinen Auftrag zuletzt.',
  zufall: 'Die Aufträge werden zufällig verteilt.',
  frei: 'Freie Wahl: Sprecht euch offen ab, ohne Karten zu verraten.',
};
const COMM = { normal: 'Handzeichen normal', trueb: 'Trübes Wasser: Zahl bleibt verdeckt', luft: 'Knappe Luft: wenige gemeinsame Handzeichen', stille: 'Stille: keine Handzeichen', sicht: 'Wechselnde Sicht: Zufallskarte entscheidet' };
const COMMS = { normal: 'Handzeichen', trueb: 'Trübes Wasser', luft: 'Knappe Luft', stille: 'Stille', sicht: 'Wechselnde Sicht' };

function missionCfg(s) {
  const c = s.cfg;
  if (c.mode === 'free') return { d: c.diff, comm: c.comm || 'normal', dist: c.freeSel ? 'frei' : 'pick', timer: c.freeTimer || 0 };
  const m = Object.assign({ comm: 'normal', dist: 'pick' }, M[c.mission]);
  if (m.timer && !c.timer) { m.d += 2; m.timer = 0; }
  if (c.freeSel && m.dist === 'pick') m.dist = 'frei';
  return m;
}

/* ---------- state ---------- */
function newGame(code, hostId, nick, av) {
  return { fmt: 2, v: 1, code, host: hostId, open: true, created: Date.now(), phase: 'lobby',
    players: { [hostId]: { nick, av: av || 'd0' } }, seats: [hostId], seq: {},
    cfg: { mode: 'camp', mission: 1, diff: 5, comm: 'normal', freeSel: false, timer: true, freeTimer: 0 },
    book: {}, stats: { free: 0, freeWon: 0 }, log: [] };
}
const nick = (s, p) => (s.players[p] || {}).nick || 'Taucher';
const log = (s, t) => { s.log.push({ t, at: Date.now() }); if (s.log.length > 40) s.log.shift(); chatPush(s, { sys: 1, t }); };
const err = m => { throw new Error(m); };
const bookKey = s => s.cfg.mode === 'free' ? 'free' : String(s.cfg.mission);

function drawTasks(s, mc) {
  const n = s.seats.length, pool = shuffle(TASKS.map(t => t[0])), out = []; let sum = 0;
  for (const id of pool) { if (sum === mc.d) break; const d = diff(id, n); if (sum + d <= mc.d) { out.push(id); sum += d; } }
  return out;
}
function deal(s) {
  const n = s.seats.length, d = shuffle(fullDeck());
  s.hands = {}; s.seats.forEach(p => s.hands[p] = []);
  d.forEach((c, i) => s.hands[s.seats[i % n]].push(c));
  s.seats.forEach(p => sortHand(s.hands[p]));
  s.captain = s.seats.find(p => s.hands[p].includes('S4'));
}
function startAttempt(s, keep) {
  const mc = missionCfg(s), key = bookKey(s);
  s.mc = mc;
  deal(s);
  const ids = keep && s.tasks ? s.tasks.map(t => t.id) : drawTasks(s, mc);
  s.tasks = ids.map(id => ({ id, owner: null, st: null, pred: null }));
  s.rule = mc.rule || null; s.ruleSt = null;
  s.tricks = []; s.trick = []; s.last = null; s.comms = {}; s.used = {}; s.sos = null; s.sosUsed = false;
  s.timer = null; s.result = null; s.pick = null;
  let comm = mc.comm; s.terrain = null;
  if (comm === 'sicht') { let c; do { c = fullDeck()[rnd(36)]; } while (isS(c)); s.terrain = c; comm = val(c) <= 4 ? 'normal' : val(c) <= 7 ? 'trueb' : 'luft'; }
  s.comm = comm; s.pool = comm === 'luft' ? Math.max(1, Math.floor(s.seats.length / 2)) : 0;
  s.book[key] = s.book[key] || { att: 0, done: false, sos: false };
  s.book[key].att++;
  if (s.cfg.mode === 'free') s.stats.free++;
  s.turn = s.seats.indexOf(s.captain);
  log(s, `Neuer Tauchgang: ${nick(s, s.captain)} ist Leittaucher (hat Krake 4).`);
  if (s.terrain) log(s, `Wechselnde Sicht: ${cname(s.terrain)} gezogen → ${COMMS[comm]}.`);
  beginAssign(s);
}
function beginAssign(s) {
  const mc = s.mc;
  s.tasks.forEach(t => { t.owner = null; t.st = null; t.pred = null; });
  if (!s.tasks.length) return beginPlay(s);
  s.phase = 'assign';
  const ci = s.seats.indexOf(s.captain);
  const rot = s.seats.slice(ci).concat(s.seats.slice(0, ci));
  if (mc.dist === 'frei') { s.pick = { free: true }; return; }
  if (mc.dist === 'leiter') { s.pick = { give: true }; return; }
  if (mc.dist === 'zufall') {
    shuffle(s.tasks).forEach((t, i) => t.owner = rot[i % rot.length]);
    log(s, 'Die Aufträge wurden zufällig verteilt.');
    return beginPlay(s);
  }
  s.pick = { order: mc.dist === 'rueck' ? rot.slice(1).concat(rot[0]) : rot, i: 0, passes: 0 };
}
function afterAssigned(s) {
  if (s.tasks.some(t => !t.owner)) return;
  s.pick = null;
  beginPlay(s);
}
function beginPlay(s) {
  s.phase = 'play';
  s.turn = s.seats.indexOf(s.captain);
  if (s.mc.timer) s.timer = { end: Date.now() + s.mc.timer * 1000, sec: s.mc.timer };
  log(s, 'Alle Aufträge verteilt. Abtauchen!');
  evaluate(s);
}

/* ---------- legality ---------- */
function legal(s, p) {
  const h = s.hands[p] || [];
  if (!s.trick.length) return h.slice();
  const led = col(s.trick[0].c), f = h.filter(c => col(c) === led);
  return f.length ? f : h.slice();
}
function winner(trick) {
  const subs = trick.filter(z => isS(z.c));
  const pool = subs.length ? subs : trick.filter(z => col(z.c) === col(trick[0].c));
  return pool.reduce((a, b) => val(b.c) > val(a.c) ? b : a).p;
}
function commPos(hand, c) {
  if (isS(c) || !hand.includes(c)) return null;
  const same = hand.filter(z => col(z) === col(c)).map(val);
  if (same.length === 1) return 'mid';
  if (val(c) === Math.max(...same)) return 'top';
  if (val(c) === Math.min(...same)) return 'low';
  return null;
}
function canComm(s, p) {
  if (s.phase !== 'play' || s.trick.length || s.comm === 'stille') return false;
  if (s.tasks.some(t => TK[t.id].pred && t.pred == null)) return false;
  if (s.mc.first && s.tricks.length > 0) return false;
  if (s.mc.from && s.tricks.length < s.mc.from) return false;
  if (s.comm === 'luft') return s.pool > 0 && !(s.comms[p] && !s.comms[p].played);
  return !s.used[p];
}

/* ---------- evaluate ---------- */
function evaluate(s) {
  if (s.phase !== 'play' || s.trick.length) return;
  const x = ctx(s);
  let fail = null;
  for (const t of s.tasks) {
    if (t.st) continue;
    let r = TK[t.id].ev(x, t.owner, t);
    if (!r && x.final) r = F;
    t.st = r;
    if (r === F && !fail) fail = `${nick(s, t.owner)}: „${taskText(t.id)}“ ist gescheitert.`;
    if (r === D) { log(s, `✓ ${nick(s, t.owner)}: ${taskShort(t.id)} erfüllt.`); fx(s, { k: 'task', p: t.owner, ok: 1, tid: t.id }); }
    if (r === F) fx(s, { k: 'task', p: t.owner, ok: 0, tid: t.id });
  }
  if (s.rule && !s.ruleSt) {
    let r = RULES[s.rule].ev(x); if (!r && x.final) r = F;
    s.ruleSt = r; if (r === F && !fail) fail = 'Bedingung verletzt: ' + RULES[s.rule].t;
  }
  if (fail) return end(s, false, fail);
  if (s.tasks.every(t => t.st === D) && (!s.rule || s.ruleSt === D)) return end(s, true, 'Alle Aufträge erfüllt!');
  if (x.final) end(s, false, 'Die Karten sind ausgespielt.');
}
function end(s, win, why) {
  s.phase = 'end'; s.result = { win, why }; s.timer = null;
  const b = s.book[bookKey(s)];
  if (win && b) b.done = true;
  if (win && s.cfg.mode === 'free') s.stats.freeWon++;
  fx(s, { k: win ? 'win' : 'lose' });
  log(s, win ? 'Geschafft! ' + why : 'Gescheitert. ' + why);
}

/* ---------- chat, effects, stats ---------- */
function chatPush(s, m) { s.chat = s.chat || []; m.at = Date.now(); s.cn = (s.cn || 0) + 1; m.id = s.cn; s.chat.push(m); if (s.chat.length > 60) s.chat.shift(); }
function fx(s, e) { s.fxn = (s.fxn || 0) + 1; e.id = s.fxn; e.at = Date.now(); s.fx = (s.fx || []).concat(e).slice(-8); return e.id; }
function stat(s, p, k, n = 1) { s.stat = s.stat || {}; s.stat[p] = s.stat[p] || {}; s.stat[p][k] = (s.stat[p][k] || 0) + n; }
function cleanStrokes(d) {
  if (!Array.isArray(d)) return []; const out = []; let tot = 0;
  for (const st of d.slice(0, 300)) { if (!Array.isArray(st) || st.length < 4) continue; const a = st.slice(0, 2000).map(v => Math.max(0, Math.min(1000, Math.round(+v || 0)))); a[0] = Math.min(3, a[0]); a[1] = Math.min(1, a[1]); if (a.length % 2) a.pop(); tot += a.length; if (tot > 8000) break; out.push(a); }
  return out;
}

/* ---------- actions ---------- */
const AVS = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'ray', 'shark', 'whale', 'axolotl', 'octopus', 'seahorse', 'crab', 'clownfish', 'turtle'];
function apply(s, a, p) {
  const inGame = s.seats.includes(p), isHost = p === s.host;
  const need = c => { if (!c) err('Das geht gerade nicht.'); };
  switch (a.type) {
    case 'join': {
      const nk = String(a.nick || 'Taucher').slice(0, 18), av = AVS.includes(a.av) ? a.av : 'd0';
      if (inGame) { s.players[p].nick = nk; s.players[p].av = av; return; }
      if (s.phase !== 'lobby') err('Die Gruppe ist schon abgetaucht.');
      if (s.seats.length >= 5) err('Die Gruppe ist voll (max. 5).');
      s.players[p] = { nick: nk, av }; s.seats.push(p); log(s, `${nk} ist an Bord.`); return;
    }
    case 'av': need(inGame && AVS.includes(a.av)); s.players[p].av = a.av; return;
    case 'leave': need(inGame && s.phase === 'lobby' && !isHost);
      s.seats = s.seats.filter(q => q !== p); log(s, `${nick(s, p)} ist von Bord gegangen.`); return;
    case 'kick': need(isHost && s.phase === 'lobby' && a.pid !== p);
      s.seats = s.seats.filter(q => q !== a.pid); return;
    case 'seat': { need(isHost && s.phase === 'lobby'); const i = s.seats.indexOf(a.pid), j = i + a.dir; need(i >= 0 && j >= 0 && j < s.seats.length); [s.seats[i], s.seats[j]] = [s.seats[j], s.seats[i]]; return; }
    case 'cfg': need(isHost && s.phase === 'lobby');
      Object.assign(s.cfg, a.cfg); s.cfg.diff = Math.max(1, Math.min(25, +s.cfg.diff || 1)); s.cfg.mission = Math.max(1, Math.min(30, +s.cfg.mission || 1)); return;
    case 'start': need(isHost && s.phase === 'lobby');
      if (s.seats.length < 3) err('Ihr braucht mindestens 3 Taucher.');
      s.open = false; return startAttempt(s, false);
    case 'pick': {
      need(s.phase === 'assign' && s.pick && !s.pick.give);
      const t = s.tasks[a.i]; need(t && !t.owner);
      if (s.pick.free) { t.owner = p; return; }
      need(s.pick.order[s.pick.i % s.pick.order.length] === p);
      t.owner = p; s.pick.i++; s.pick.passes = 0;
      log(s, `${nick(s, p)} nimmt: ${taskShort(t.id)}`);
      return afterAssigned(s);
    }
    case 'give': {
      need(s.phase === 'assign' && s.pick && s.pick.give && p === s.captain && s.seats.includes(a.pid));
      const t = s.tasks[a.i]; need(t);
      t.owner = a.pid; log(s, `${nick(s, p)} gibt „${taskShort(t.id)}“ an ${nick(s, a.pid)}.`); return;
    }
    case 'drop': { need(s.phase === 'assign' && s.pick && s.pick.free); const t = s.tasks[a.i]; need(t && t.owner === p); t.owner = null; return; }
    case 'ready': need(s.phase === 'assign' && s.pick && (s.pick.free || s.pick.give) && p === s.captain && s.tasks.every(t => t.owner)); return afterAssigned(s);
    case 'pass': {
      need(s.phase === 'assign' && s.pick && s.pick.order && s.pick.order[s.pick.i % s.pick.order.length] === p);
      const open = s.tasks.filter(t => !t.owner), ord = s.pick.order.length;
      if (!(open.length < ord)) err('Passen geht nur, wenn weniger Aufträge als Taucher übrig sind.');
      if (s.pick.passes >= ord - 1) err('Alle anderen haben schon gepasst – du musst nehmen.');
      s.pick.i++; s.pick.passes++; log(s, `${nick(s, p)} passt.`); return;
    }
    case 'pred': {
      const t = s.tasks[a.i]; need(t && t.owner === p && TK[t.id].pred && s.phase === 'play' && !s.tricks.length && !s.trick.length);
      const k = Math.max(0, Math.min(13, Math.floor(+a.n))); need(!isNaN(k)); t.pred = k;
      log(s, `${nick(s, p)} sagt an: ${k} Stiche.`); return;
    }
    case 'comm': {
      need(inGame && canComm(s, p));
      const pos = commPos(s.hands[p], a.c); if (!pos) err('Das geht nur mit deiner höchsten, einzigen oder niedrigsten Karte einer Farbe (keine Krake).');
      s.comms[p] = { c: a.c, pos, hv: s.comm === 'trueb', played: false };
      if (s.comm === 'luft') s.pool--; else s.used[p] = true;
      log(s, `${nick(s, p)} gibt ein Handzeichen.`); return;
    }
    case 'sos': {
      need(s.phase === 'play' && inGame && !s.tricks.length && !s.trick.length && !Object.keys(s.comms).length && !s.sosUsed);
      s.phase = 'sos'; s.sos = { dir: a.dir === 'R' ? -1 : 1, sel: {} }; log(s, `${nick(s, p)} lässt die Signalboje steigen: Jeder gibt eine Karte weiter.`); return;
    }
    case 'sosPick': {
      need(s.phase === 'sos' && inGame && s.hands[p].includes(a.c) && !isS(a.c));
      s.sos.sel[p] = a.c;
      if (s.seats.every(q => s.sos.sel[q])) {
        const n = s.seats.length;
        s.seats.forEach(q => s.hands[q] = s.hands[q].filter(c => c !== s.sos.sel[q]));
        s.seats.forEach((q, i) => s.hands[s.seats[(i + s.sos.dir + n) % n]].push(s.sos.sel[q]));
        s.seats.forEach(q => sortHand(s.hands[q]));
        s.sos = null; s.sosUsed = true; s.phase = 'play';
        const b = s.book[bookKey(s)]; if (b && !b.sos) { b.sos = true; b.att++; }
        log(s, 'Karten weitergegeben. Weiter geht’s!');
      }
      return;
    }
    case 'sosCancel': need(s.phase === 'sos'); s.sos = null; s.phase = 'play'; return;
    case 'play': {
      need(s.phase === 'play' && s.seats[s.turn] === p);
      if (s.tasks.some(t => TK[t.id].pred && t.pred == null)) err('Erst muss die Stich-Ansage eingetragen werden.');
      if (!legal(s, p).includes(a.c)) err('Du musst die ausgespielte Farbe bedienen.');
      s.hands[p] = s.hands[p].filter(c => c !== a.c);
      s.trick.push({ p, c: a.c });
      if (s.comms[p] && s.comms[p].c === a.c) s.comms[p].played = true;
      if (s.trick.length === s.seats.length) {
        const w = winner(s.trick);
        const t = { lead: s.trick[0].p, cards: s.trick, w };
        s.tricks.push(t); s.last = t; s.trick = [];
        s.turn = s.seats.indexOf(w);
        log(s, `Stich ${s.tricks.length} geht an ${nick(s, w)}.`);
        evaluate(s);
      } else s.turn = (s.turn + 1) % s.seats.length;
      return;
    }
    case 'timeout': need(s.phase === 'play' && s.timer && Date.now() > s.timer.end); return end(s, false, 'Die Luft ist aufgebraucht – Zeit abgelaufen.');
    case 'abort': need(inGame && (s.phase === 'play' || s.phase === 'assign' || s.phase === 'sos')); return end(s, false, `${nick(s, p)} hat den Tauchgang abgebrochen.`);
    case 'redraw': need(inGame && s.phase === 'assign'); s.tasks = drawTasks(s, s.mc).map(id => ({ id, owner: null, st: null, pred: null })); log(s, 'Neue Aufträge gezogen (zählt nicht als Versuch).'); return beginAssign(s);
    case 'redeal': need(inGame && s.phase === 'assign'); deal(s); log(s, `Neu gemischt. ${nick(s, s.captain)} ist Leittaucher.`); return beginAssign(s);
    case 'retry': need(inGame && s.phase === 'end'); return startAttempt(s, !!a.keep);
    case 'next': need(inGame && s.phase === 'end' && s.cfg.mode === 'camp' && s.cfg.mission < 30); s.cfg.mission++; return startAttempt(s, false);
    case 'lobby': need(isHost); s.phase = 'lobby'; s.open = true; s.result = null; return;
    case 'host': need(inGame); s.host = p; log(s, `${nick(s, p)} ist jetzt Gastgeber.`); return;
    case 'chat': {
      need(s.players[p]);
      const text = String(a.text || '').replace(/\s+/g, ' ').trim().slice(0, 200); if (!text) return;
      s.lastc = s.lastc || {}; if (Date.now() - (s.lastc[p] || 0) < 600) err('Nicht so schnell!'); s.lastc[p] = Date.now();
      chatPush(s, { p, t: text }); return;
    }
    case 'react': { need(s.players[p] && Number.isInteger(a.i) && a.i >= 0 && a.i < 8); stat(s, p, 'react'); fx(s, { k: 'react', p, i: a.i }); return; }
    case 'note': {
      need(inGame && s.seats.includes(a.to) && a.to !== p && (a.kind === 'bottle' || a.kind === 'puffer'));
      const d = cleanStrokes(a.d); if (!d.length) err('Die Tafel ist leer.');
      s.lastn = s.lastn || {}; if (Date.now() - (s.lastn[p] || 0) < 2500) err('Kurz durchatmen …'); s.lastn[p] = Date.now();
      stat(s, p, a.kind === 'puffer' ? 'throw' : 'bottle'); if (a.kind === 'puffer') stat(s, a.to, 'hit');
      const id = fx(s, { k: 'note', p, to: a.to, kind: a.kind, d });
      chatPush(s, { p, note: id, to: a.to, kind: a.kind }); return;
    }
    case 'spawn': { need(isHost && (s.phase === 'play' || s.phase === 'assign') && !(s.ev && s.ev.on)); s.evn = (s.evn || 0) + 1; s.ev = { id: s.evn, on: true, kind: a.kind === 'chest' ? 'chest' : 'pearl', x: Math.max(8, Math.min(92, +a.x || 50)), y: Math.max(12, Math.min(70, +a.y || 40)), until: Date.now() + 22000 }; fx(s, { k: 'spawn', ev: s.ev }); return; }
    case 'grab': {
      need(inGame && s.ev && s.ev.on && s.ev.id === a.id);
      s.ev.on = false; const n = s.ev.kind === 'chest' ? 3 : 1; s.pearls = s.pearls || {}; s.pearls[p] = (s.pearls[p] || 0) + n; stat(s, p, 'pearl', n);
      fx(s, { k: 'grab', p, id: a.id, n, kind: s.ev.kind }); chatPush(s, { sys: 1, t: `${nick(s, p)} hat ${n === 1 ? 'eine Perle' : 'eine Schatztruhe mit 3 Perlen'} geschnappt!` }); return;
    }
    case 'despawn': { need(isHost && s.ev && s.ev.on && s.ev.id === a.id); s.ev.on = false; fx(s, { k: 'gone', id: a.id, kind: s.ev.kind }); return; }
    default: err('Unbekannte Aktion.');
  }
}

return { COLS, CN, col, val, isS, cname, TASKS, TK, taskText, taskShort, diff, RULES, M, DIST, COMM, COMMS, AVS, missionCfg, newGame, apply, legal, commPos, canComm, winner, nick, ctx, startAttempt };
})();
if (typeof module !== 'undefined') module.exports = E;
