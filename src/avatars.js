/* ---------- avatars: divers with different faces, ray, shark, whale ---------- */
const DIV = {
  d0: { skin: '#f3d0ae', hair: '#6b3f1f', st: 'short', mask: '#ffd23f', name: 'Taucherin Kurzhaar' },
  d1: { skin: '#c88b5e', hair: '#1d1410', st: 'long', mask: '#ff6f5b', name: 'Taucherin Langhaar' },
  d2: { skin: '#8d5a3b', hair: '#18110d', st: 'afro', mask: '#38d6c8', name: 'Taucher Locken' },
  d3: { skin: '#f6dcc4', hair: '#c4502a', st: 'bun', mask: '#9be15d', name: 'Taucherin Dutt' },
  d4: { skin: '#5c3a24', hair: '#16100c', st: 'bald', beard: 1, mask: '#ff9f2e', name: 'Taucher Bart' },
  d5: { skin: '#f0c9a0', hair: '#e8c45a', st: 'long', mask: '#ff7eb6', name: 'Taucherin blond' },
  d6: { skin: '#d39a6a', hair: '#9aa3ad', st: 'short', beard: 1, mask: '#5fa8ff', name: 'Taucher grau' },
  d7: { skin: '#a86b45', hair: '#2a1a12', st: 'bun', mask: '#c79bff', name: 'Taucher Zopf' },
};
const AVNAME = id => DIV[id] ? DIV[id].name : { ray: 'Rochen', shark: 'Hai', whale: 'Wal', axolotl: 'Axolotl', octopus: 'Oktopus', seahorse: 'Seepferdchen', crab: 'Krabbe', clownfish: 'Clownfisch', turtle: 'Schildkröte' }[id] || 'Taucher';
function avSVG(id, ring, cls = '') {
  ring = ring || '#7ee0ff';
  const bg = `<circle cx="50" cy="50" r="48" fill="#0b3a58" stroke="${ring}" stroke-width="4"/>`;
  let body = '';
  const d = DIV[id];
  if (d) {
    const hairBack = d.st === 'long' ? `<path d="M27 44c0-18 10-27 23-27s23 9 23 27v22c-6 4-12 5-12 5H39s-6-1-12-5Z" fill="${d.hair}"/>` : d.st === 'afro' ? `<circle cx="50" cy="38" r="27" fill="${d.hair}"/>` : '';
    const hairTop = d.st === 'short' ? `<path d="M30 40c0-14 9-21 20-21s20 7 20 21c-5-6-12-9-20-9s-15 3-20 9Z" fill="${d.hair}"/>`
      : d.st === 'long' ? `<path d="M30 40c0-14 9-21 20-21s20 7 20 21c-8-8-14-10-20-10s-12 2-20 10Z" fill="${d.hair}"/>`
      : d.st === 'bun' ? `<circle cx="50" cy="16" r="8" fill="${d.hair}"/><path d="M30 40c0-14 9-21 20-21s20 7 20 21c-5-6-12-9-20-9s-15 3-20 9Z" fill="${d.hair}"/>`
      : d.st === 'afro' ? '' : '';
    const beard = d.beard ? `<path d="M31 50c2 14 9 20 19 20s17-6 19-20c-4 5-10 7-19 7s-15-2-19-7Z" fill="${d.hair}"/>` : '';
    body = `${hairBack}<path d="M14 100c2-20 16-30 36-30s34 10 36 30Z" fill="#132636"/><path d="M22 90c10-8 46-8 56 0" stroke="${ring}" stroke-width="4" fill="none"/><rect x="43" y="60" width="14" height="12" fill="${d.skin}"/>
      <ellipse cx="50" cy="46" rx="20" ry="23" fill="${d.skin}"/>${hairTop}${beard}
      <path d="M30 43h-4M70 43h4" stroke="#222" stroke-width="3"/>
      <rect x="30" y="35" width="40" height="17" rx="7" fill="rgba(190,240,255,.55)" stroke="${d.mask}" stroke-width="3.5"/>
      <circle cx="42" cy="43" r="2.6" fill="#10202c"/><circle cx="58" cy="43" r="2.6" fill="#10202c"/><path d="M34 39l5-2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <path d="M71 44V20" stroke="${d.mask}" stroke-width="4" stroke-linecap="round"/><path d="M71 44c0 12-6 14-13 14" stroke="${d.mask}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="44" y="55" width="13" height="6" rx="3" fill="#2a2f36"/>`;
  } else if (id === 'ray') {
    body = `<path d="M50 26c12 0 30 10 44 30-14 0-28 4-36 14l-8 22-8-22c-8-10-22-14-36-14 14-20 32-30 44-30Z" fill="#6d93b0"/><path d="M50 40c8 0 16 6 22 16-8 2-14 6-18 12h-8c-4-6-10-10-18-12 6-10 14-16 22-16Z" fill="#c9dbe8"/><circle cx="42" cy="44" r="5" fill="#fff"/><circle cx="58" cy="44" r="5" fill="#fff"/><circle cx="43" cy="45" r="2.4" fill="#10202c"/><circle cx="57" cy="45" r="2.4" fill="#10202c"/><path d="M44 56q6 5 12 0" stroke="#10202c" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M50 90v8" stroke="#6d93b0" stroke-width="3" stroke-linecap="round"/>`;
  } else if (id === 'shark') {
    body = `<path d="M50 14l12 24H38Z" fill="#7d8fa3"/><ellipse cx="50" cy="56" rx="34" ry="28" fill="#7d8fa3"/><path d="M18 62c8 14 20 21 32 21s24-7 32-21c-10 6-20 8-32 8s-22-2-32-8Z" fill="#eef3f7"/><circle cx="36" cy="48" r="5.5" fill="#fff"/><circle cx="64" cy="48" r="5.5" fill="#fff"/><circle cx="37" cy="49" r="2.8" fill="#10202c"/><circle cx="63" cy="49" r="2.8" fill="#10202c"/><path d="M30 64q20 12 40 0" fill="#7a1f2b"/><path d="M32 64l4 5 4-4 4 5 4-5 4 5 4-5 4 4 4-5" stroke="#fff" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M22 52l-6-2M22 57l-6 0" stroke="#5d6d80" stroke-width="2" stroke-linecap="round"/>`;
  } else if (id === 'axolotl') {
    body = `<g stroke="#ff5f8f" stroke-width="5" stroke-linecap="round"><path d="M22 40l-12-8M20 50l-14-2M22 60l-12 6M78 40l12-8M80 50l14-2M78 60l12 6"/></g><ellipse cx="50" cy="52" rx="30" ry="24" fill="#ffb6cb"/><ellipse cx="50" cy="62" rx="20" ry="10" fill="#ffd9e4"/><circle cx="38" cy="46" r="4" fill="#1a1a1a"/><circle cx="62" cy="46" r="4" fill="#1a1a1a"/><circle cx="39" cy="45" r="1.3" fill="#fff"/><circle cx="63" cy="45" r="1.3" fill="#fff"/><path d="M40 58q10 7 20 0" stroke="#c44a6e" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="56" r="4" fill="#ff8fb0" opacity=".7"/><circle cx="70" cy="56" r="4" fill="#ff8fb0" opacity=".7"/>`;
  } else if (id === 'octopus') {
    body = `<g fill="none" stroke="#a94cf0" stroke-width="8" stroke-linecap="round"><path d="M30 66c-8 8-6 18 2 20M42 70c-4 10 0 18 6 18M58 70c4 10 0 18-6 18M70 66c8 8 6 18-2 20"/></g><ellipse cx="50" cy="44" rx="27" ry="28" fill="#b85cff"/><circle cx="40" cy="48" r="7" fill="#fff"/><circle cx="60" cy="48" r="7" fill="#fff"/><circle cx="41" cy="49" r="3.4" fill="#10202c"/><circle cx="61" cy="49" r="3.4" fill="#10202c"/><path d="M45 60q5 4 10 0" stroke="#5a1f80" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="40" cy="30" r="3" fill="#d9a8ff"/><circle cx="58" cy="26" r="2.4" fill="#d9a8ff"/>`;
  } else if (id === 'seahorse') {
    body = `<path d="M52 22c12 0 18 8 16 16l10 2-10 6c-2 10-6 16-8 26 0 8 8 10 6 16-2 6-12 6-14-2" fill="none" stroke="#ffb02e" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 40c-6 6-6 14 0 18" stroke="#ffe08a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M54 16l4-6 4 6 4-5 2 8" fill="#f08a00"/><circle cx="58" cy="30" r="3.6" fill="#10202c"/><circle cx="59" cy="29" r="1.2" fill="#fff"/>`;
  } else if (id === 'crab') {
    body = `<g stroke="#ff5a3c" stroke-width="5" stroke-linecap="round"><path d="M26 62l-12 8M26 68l-12 12M74 62l12 8M74 68l12 12M34 46l-10-14M66 46l10-14M44 40v-10M56 40v-10"/></g><circle cx="20" cy="28" r="10" fill="#ff5a3c"/><circle cx="80" cy="28" r="10" fill="#ff5a3c"/><path d="M14 22l6 6M86 22l-6 6" stroke="#ffa07a" stroke-width="3"/><ellipse cx="50" cy="60" rx="28" ry="18" fill="#ff5a3c"/><ellipse cx="50" cy="66" rx="20" ry="8" fill="#ffa07a"/><circle cx="44" cy="28" r="5" fill="#fff"/><circle cx="56" cy="28" r="5" fill="#fff"/><circle cx="44" cy="28" r="2.4" fill="#10202c"/><circle cx="56" cy="28" r="2.4" fill="#10202c"/><path d="M44 62q6 5 12 0" stroke="#b8321e" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  } else if (id === 'clownfish') {
    body = `<path d="M80 50l14-14v28Z" fill="#ff7a1a" stroke="#1d1d1d" stroke-width="2"/><ellipse cx="48" cy="50" rx="34" ry="24" fill="#ff7a1a"/><path d="M30 28c-4 14-4 30 0 44M50 26c-3 16-3 32 0 48M68 30c-3 12-3 28 0 40" stroke="#fff" stroke-width="7" fill="none"/><circle cx="24" cy="46" r="5" fill="#fff"/><circle cx="23" cy="46" r="2.6" fill="#10202c"/><path d="M14 56q5 3 9 0" stroke="#c4401a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  } else if (id === 'turtle') {
    body = `<ellipse cx="22" cy="40" rx="12" ry="7" fill="#7cc893" transform="rotate(-30 22 40)"/><ellipse cx="78" cy="40" rx="12" ry="7" fill="#7cc893" transform="rotate(30 78 40)"/><ellipse cx="26" cy="72" rx="9" ry="6" fill="#7cc893"/><ellipse cx="74" cy="72" rx="9" ry="6" fill="#7cc893"/><ellipse cx="50" cy="58" rx="28" ry="22" fill="#3f9a62"/><path d="M38 50l12-8 12 8-4 14H42Z" fill="#2c6e48"/><circle cx="50" cy="28" r="12" fill="#7cc893"/><circle cx="45" cy="26" r="2.6" fill="#10202c"/><circle cx="55" cy="26" r="2.6" fill="#10202c"/><path d="M45 32q5 4 10 0" stroke="#2e5e3e" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  } else {
    body = `<path d="M50 24c-4-8-10-10-14-8M50 24c4-8 10-10 14-8M50 24v-8" stroke="#bfefff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M14 60c0-20 16-32 36-32s36 12 36 32-16 26-36 26S14 80 14 60Z" fill="#3f7fd1"/><path d="M20 66c8 12 18 16 30 16s22-4 30-16" fill="#a9d2ff"/><path d="M28 72h44M32 77h36" stroke="#3f7fd1" stroke-width="2"/><circle cx="34" cy="54" r="4.5" fill="#fff"/><circle cx="66" cy="54" r="4.5" fill="#fff"/><circle cx="35" cy="55" r="2.3" fill="#10202c"/><circle cx="65" cy="55" r="2.3" fill="#10202c"/><path d="M40 64q10 7 20 0" stroke="#10202c" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="28" cy="62" r="3" fill="#ff9fb8" opacity=".7"/><circle cx="72" cy="62" r="3" fill="#ff9fb8" opacity=".7"/>`;
  }
  return `<svg class="${cls}" viewBox="0 0 100 100" role="img" aria-label="${esc(AVNAME(id))}"><defs><clipPath id="cp"><circle cx="50" cy="50" r="46"/></clipPath></defs>${bg}<g clip-path="url(#cp)">${body}</g></svg>`;
}
const myAv = () => E.AVS.includes(LS.get('tc-av')) ? LS.get('tc-av') : 'd0';
const avPicker = (cur, act) => `<div class="avs" role="radiogroup" aria-label="Figur wählen">${E.AVS.map(a => `<button type="button" class="avb ${a === cur ? 'on' : ''}" data-act="${act}" data-av="${a}" role="radio" aria-checked="${a === cur}" title="${esc(AVNAME(a))}">${avSVG(a, '#7ee0ff')}</button>`).join('')}</div>`;
