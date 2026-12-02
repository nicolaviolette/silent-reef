/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
const SEATC = ['#ffb347', '#7ee0ff', '#ff7eb6', '#b9f27c', '#c7a6ff'];
const depth = m => (m * 340).toLocaleString('de-DE') + ' m';
const ico = id => `<svg class="ico"><use href="#${id}"/></svg>`;
const cardH = (c, cls = '', attrs = '', hideV) => { const k = c[0], v = hideV ? '?' : c.slice(1); return `<button type="button" class="card k-${k} ${cls}" data-c="${hideV ? '' : esc(c)}" aria-label="${hideV ? esc(E.CN[k]) + ', Zahl verdeckt' : esc(E.cname(c))}" ${attrs}><span class="v">${v}</span><svg><use href="#s-${k}"/></svg><span class="v2">${v}</span></button>`; };
function modal(html) { $('#mbox').innerHTML = html + '<div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-act="close">Schließen</button></div>'; $('#modal').classList.add('on'); }
function closeModal() { $('#modal').classList.remove('on'); }
