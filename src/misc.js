function missionInfo(m) {
  const x = E.M[m], b = [];
  b.push(`Schwierigkeit ${x.d}`);
  if (x.comm && x.comm !== 'normal') b.push(E.COMM[x.comm]);
  if (x.dist) b.push(E.DIST[x.dist]);
  if (x.from) b.push(`Handzeichen erst ab dem ${x.from + 1}. Stich.`);
  if (x.first) b.push('Handzeichen nur vor dem 1. Stich.');
  if (x.timer) b.push(`Luftvorrat: ${Math.floor(x.timer / 60)}:${String(x.timer % 60).padStart(2, '0')} min (ohne Zeitlimit: Schwierigkeit +2)`);
  if (x.rule) b.push('Bedingung: ' + E.RULES[x.rule].t);
  return b;
}
/* ---------- rules & reference ---------- */
function rulesH() {
  const n = G ? Math.max(3, G.seats.length) : 4;
  const rows = E.TASKS.map(([id]) => `<tr><td>${esc(E.taskText(id))}</td><td class="n">${E.TK[id].d.join(' / ')}</td></tr>`).join('');
  const ms = Array.from({ length: 30 }, (_, i) => `<tr><td class="n">${i + 1}</td><td>${missionInfo(i + 1).map(esc).join(' · ')}</td></tr>`).join('');
  return `<h2>So spielt ihr Silent Reef</h2>
  <p>Ihr gewinnt oder verliert gemeinsam. Jeder Tauchgang bringt Aufträge, die ihr durch geschicktes Stechen erfüllt. Über eure Karten dürft ihr nicht sprechen – nur Handzeichen verraten ein wenig.</p>
  <h3>Karten &amp; Stiche</h3><ul>
   <li>40 Karten: vier Farben – Koralle, Welle, Tang und Stern – mit den Zahlen 1–9, dazu vier Kraken mit 1–4. Alle Karten werden verteilt (zu dritt bleibt am Ende eine übrig).</li>
   <li>Wer Krake 4 hält, ist Leittaucher: Er wählt zuerst einen Auftrag und spielt den ersten Stich aus.</li>
   <li>Die ausgespielte Farbe muss bedient werden. Wer nicht bedienen kann, spielt eine beliebige Karte – auch eine Krake.</li>
   <li>Es gewinnt die höchste Karte der ausgespielten Farbe. Liegt eine Krake im Stich, gewinnt die höchste Krake. Wer den Stich gewinnt, spielt als Nächstes aus.</li></ul>
  <h3>Aufträge</h3><ul>
   <li>Es werden Aufträge gezogen, bis ihre Schwierigkeit (für eure Spielerzahl) genau den Wert des Tauchgangs ergibt.</li>
   <li>Reihum wählt jeder einen Auftrag, bis alle vergeben sind. Passen geht nur, wenn weniger Aufträge als Spieler übrig sind.</li>
   <li>Ihr seht jederzeit, wer welche Aufträge hat: am Platz jedes Spielers und in der Übersicht „Aufträge“.</li>
   <li>Scheitert ein Auftrag, scheitert der Tauchgang. Sind alle erfüllt, ist er sofort geschafft. Zahl-Aufträge meinen Farbkarten, Kraken zählen nicht als Zahl.</li></ul>
  <h3>Handzeichen</h3><ul>
   <li>Einmal pro Versuch, immer vor einem Stich: Zeige eine Farbkarte, die deine höchste (▲), einzige (●) oder niedrigste (▼) dieser Farbe ist. Kraken kann man nicht zeigen. Die Karte bleibt auf deiner Hand.</li>
   <li>Trübes Wasser: Man sieht Farbe und Zeichen, aber nicht die Zahl. Knappe Luft: Die Gruppe hat nur halb so viele Handzeichen wie Spieler. Stille: keine Handzeichen. Wechselnde Sicht: eine Zufallskarte entscheidet (1–4 normal, 5–7 trübes Wasser, 8–9 knappe Luft).</li></ul>
  <h3>Signalboje</h3><p>Vor dem ersten Stich und bevor jemand ein Handzeichen gibt, könnt ihr die Signalboje steigen lassen: Jeder gibt eine Karte (keine Krake) an einen Nachbarn weiter. Im Tauchbuch zählt das als zusätzlicher Versuch.</p>
  <h3>Am Bildschirm</h3><p>Karte antippen wählt sie aus, nochmal antippen oder den Knopf drücken spielt sie. Über jeder Figur seht ihr ihr Handzeichen als Sprechblase, darunter ihre Aufträge als kleine Kartenbilder und den Stapel gewonnener Stiche (antippen zum Ansehen). Über das Menü könnt ihr neue Aufträge ziehen oder neu mischen, ohne dass es als Versuch zählt.</p>
  <h3>Funkkanal &amp; Spaß</h3><ul>
   <li>Rechts ist der Chat. Plaudern ist erlaubt – nur keine Karten verraten!</li>
   <li>Mit den Emojis reagiert eure Figur sichtbar. Auf der Tauchertafel malt ihr etwas und verschickt es als Flaschenpost – oder werft es mit einem Kugelfisch.</li>
   <li>Ab und zu treibt eine Perle oder eine Schatztruhe vorbei: Wer sie zuerst antippt, bekommt sie. Am Ende gibt es Auszeichnungen.</li></ul>
  <h3>Alle ${E.TASKS.length} Aufträge (Schwierigkeit bei 3 / 4 / 5 Spielern)</h3><div class="scroll"><table><thead><tr><th>Auftrag</th><th>Schw.</th></tr></thead><tbody>${rows}</tbody></table></div>
  <h3>Bedingungen für alle</h3><ul>${Object.values(E.RULES).map(r => `<li>${esc(r.t)}</li>`).join('')}</ul>
  <h3>Die Expedition: 30 Tauchgänge</h3><div class="scroll"><table><tbody>${ms}</tbody></table></div>`;
}
function menuH() {
  const me = who(), inGame = G.seats.includes(me), ph = G.phase;
  const book = G.cfg.mode === 'camp' ? Object.entries(G.book).filter(([k]) => k !== 'free').map(([k, b]) => `<tr><td class="n">${k}</td><td>${b.done ? 'geschafft' : 'offen'}</td><td class="n">${b.att}</td><td>${b.sos ? 'ja' : ''}</td></tr>`).join('') : '';
  return `<h2>Menü</h2><div class="row">
   ${inGame && ph === 'assign' ? '<button class="btn" data-act="redraw">Andere Aufträge ziehen</button><button class="btn" data-act="redeal">Neu mischen</button>' : ''}
   ${inGame && (ph === 'play' || ph === 'assign' || ph === 'sos') ? '<button class="btn" data-act="abort">Tauchgang abbrechen (Fehlversuch)</button>' : ''}
   ${amHost() ? '<button class="btn" data-act="tolobby">Zum Tauchbuch / Lobby</button>' : ''}
   ${!LOCAL && MODE === 'claude' && inGame && G.host !== ME ? '<button class="btn" data-act="takehost">Gastgeber übernehmen</button>' : ''}
   <button class="btn" data-act="home">Zur Startseite</button></div>
   ${!LOCAL && MODE === 'claude' && G.host !== ME ? '<p class="note">Gastgeber nur übernehmen, wenn der bisherige offline ist – sein Gerät verarbeitet die Züge aller.</p>' : ''}
   ${book ? `<h3>Tauchbuch</h3><div class="scroll"><table><thead><tr><th>Tauchgang</th><th>Status</th><th>Versuche</th><th>Boje</th></tr></thead><tbody>${book}</tbody></table></div>` : ''}`;
}

