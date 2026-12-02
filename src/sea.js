/* ---------- the living sea ---------- */
(() => {
  let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const F = document.getElementById('fishes'), Bb = document.getElementById('bubs');
  const add = html => F.insertAdjacentHTML('beforeend', html);
  const fishCols = ['#ff8a3d', '#ffd23f', '#5fd0ff', '#ff7eb6', '#9cf0c9', '#c8a6ff'];
  const school = Array.from({ length: 11 }, (_, i) => `<svg width="22" height="11" style="position:absolute;left:${(i % 4) * 26 + r() * 8}px;top:${Math.floor(i / 4) * 16 + r() * 6}px;color:#2b7896"><use href="#fish1"/></svg>`).join('');
  add(`<div class="swim" style="top:18%;animation-duration:58s;animation-delay:-20s"><span class="bob" style="position:relative;width:120px;height:60px">${school}</span></div>`);
  add(`<div class="swim r" style="top:58%;animation-duration:70s;animation-delay:-48s"><span class="bob" style="position:relative;width:120px;height:60px">${school.replaceAll('#2b7896', '#21698a')}</span></div>`);
  add(`<div class="swim r" style="top:30%;animation-duration:95s;animation-delay:-30s;opacity:.5"><span class="bob" style="animation-duration:6s"><svg width="260" height="120" style="color:#0a3a57"><use href="#manta"/></svg></span></div>`);
  for (let i = 0; i < 20; i++) {
    const near = i % 3 === 0, size = near ? 70 + r() * 50 : 30 + r() * 34, top = 8 + r() * 70;
    const c = fishCols[i % fishCols.length], dir = r() < .5 ? '' : ' r', sym = i % 4 === 1 ? 'fish2' : 'fish1';
    const op = near ? .95 : .55, dur = (near ? 26 : 40) + r() * 30, del = -r() * dur;
    const tint = near ? c : `color-mix(in srgb,${c} 45%,#0d5f84)`;
    add(`<div class="swim${dir}" style="top:${top}%;animation-duration:${dur.toFixed(1)}s;animation-delay:${del.toFixed(1)}s;opacity:${op}"><span class="bob" style="animation-duration:${(2.4 + r() * 2).toFixed(1)}s"><svg width="${size.toFixed(0)}" height="${(size * (sym === 'fish2' ? .9 : .5)).toFixed(0)}" style="color:${tint}"><use href="#${sym}"/></svg></span></div>`);
  }
  [[14, 40, '#ff9fd0'], [84, 50, '#b7a0ff']].forEach(([x, y, c], i) => add(`<div class="jelly" style="left:${x}%;top:${y}%;opacity:.55;animation-delay:${-i * 9}s"><svg width="38" height="70" style="color:${c}"><use href="#jel"/></svg></div>`));
  let bh = '';
  for (let i = 0; i < 18; i++) { const s = 4 + r() * 12; bh += `<i class="bub" style="left:${(r() * 100).toFixed(1)}%;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;animation-duration:${(9 + r() * 10).toFixed(1)}s;animation-delay:${(-r() * 18).toFixed(1)}s"></i>`; }
  for (let i = 0; i < 14; i++) { const s = 6 + r() * 16, x = i % 2 ? 6 + r() * 6 : 88 + r() * 6; bh += `<i class="bub" style="left:${x.toFixed(1)}%;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;animation-duration:${(5 + r() * 2).toFixed(1)}s;animation-delay:${(-(i % 7) * .25).toFixed(2)}s"></i>`; }
  Bb.innerHTML = bh;
  let sh = ''; for (let i = 0; i < 40; i++) { const sz = 1.5 + r() * 2.5; sh += `<i class="snow" style="left:${(r() * 100).toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;opacity:${(.3 + r() * .5).toFixed(2)};animation-duration:${(28 + r() * 30).toFixed(0)}s;animation-delay:${(-r() * 50).toFixed(0)}s"></i>`; }
  document.getElementById('snow').innerHTML = sh;
})();
