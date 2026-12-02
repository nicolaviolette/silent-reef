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
const AVNAME = id => DIV[id] ? DIV[id].name : { ray: 'Rochen', shark: 'Hai', whale: 'Wal' }[id] || 'Taucher';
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
  } else {
    body = `<path d="M50 24c-4-8-10-10-14-8M50 24c4-8 10-10 14-8M50 24v-8" stroke="#bfefff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M14 60c0-20 16-32 36-32s36 12 36 32-16 26-36 26S14 80 14 60Z" fill="#3f7fd1"/><path d="M20 66c8 12 18 16 30 16s22-4 30-16" fill="#a9d2ff"/><path d="M28 72h44M32 77h36" stroke="#3f7fd1" stroke-width="2"/><circle cx="34" cy="54" r="4.5" fill="#fff"/><circle cx="66" cy="54" r="4.5" fill="#fff"/><circle cx="35" cy="55" r="2.3" fill="#10202c"/><circle cx="65" cy="55" r="2.3" fill="#10202c"/><path d="M40 64q10 7 20 0" stroke="#10202c" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="28" cy="62" r="3" fill="#ff9fb8" opacity=".7"/><circle cx="72" cy="62" r="3" fill="#ff9fb8" opacity=".7"/>`;
  }
  return `<svg class="${cls}" viewBox="0 0 100 100" role="img" aria-label="${esc(AVNAME(id))}"><defs><clipPath id="cp"><circle cx="50" cy="50" r="46"/></clipPath></defs>${bg}<g clip-path="url(#cp)">${body}</g></svg>`;
}
const myAv = () => E.AVS.includes(LS.get('tc-av')) ? LS.get('tc-av') : 'd0';
const avPicker = (cur, act) => `<div class="avs" role="radiogroup" aria-label="Figur wählen">${E.AVS.map(a => `<button type="button" class="avb ${a === cur ? 'on' : ''}" data-act="${act}" data-av="${a}" role="radio" aria-checked="${a === cur}" title="${esc(AVNAME(a))}">${avSVG(a, '#7ee0ff')}</button>`).join('')}</div>`;
