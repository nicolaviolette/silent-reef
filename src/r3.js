/* ---------- R3: tiny WebGL renderer for the swimming characters (no library needed) ---------- */
const R3 = (() => {
  const DIVERS = {
    d0: { skin: '#f3d0ae', hair: '#6b3f1f', st: 'short', mask: '#ffd23f' },
    d1: { skin: '#c88b5e', hair: '#1d1410', st: 'long', mask: '#ff6f5b' },
    d2: { skin: '#8d5a3b', hair: '#18110d', st: 'afro', mask: '#38d6c8' },
    d3: { skin: '#f6dcc4', hair: '#c4502a', st: 'bun', mask: '#9be15d' },
    d4: { skin: '#5c3a24', hair: '#16100c', st: 'bald', beard: 1, mask: '#ff9f2e' },
    d5: { skin: '#f0c9a0', hair: '#e8c45a', st: 'long', mask: '#ff7eb6' },
    d6: { skin: '#d39a6a', hair: '#9aa3ad', st: 'short', beard: 1, mask: '#5fa8ff' },
    d7: { skin: '#a86b45', hair: '#2a1a12', st: 'bun', mask: '#c79bff' },
  };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  /* ---- math (column-major 4x4) ---- */
  const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  function mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function trs(p, r, s) {
    const [x, y, z] = r, cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
    // R = Ry * Rx * Rz
    const m00 = cy * cz + sy * sx * sz, m01 = -cy * sz + sy * sx * cz, m02 = sy * cx;
    const m10 = cx * sz, m11 = cx * cz, m12 = -sx;
    const m20 = -sy * cz + cy * sx * sz, m21 = sy * sz + cy * sx * cz, m22 = cy * cx;
    return [m00 * s[0], m10 * s[0], m20 * s[0], 0, m01 * s[1], m11 * s[1], m21 * s[1], 0, m02 * s[2], m12 * s[2], m22 * s[2], 0, p[0], p[1], p[2], 1];
  }
  function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; }
  function look(e, c, u) {
    let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; let l = Math.hypot(...z); z = z.map(v => v / l);
    let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]]; l = Math.hypot(...x); x = x.map(v => v / l);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1];
  }
  function nrm(m) { // inverse-transpose of upper 3x3
    const a = m[0], b = m[4], c = m[8], d = m[1], e = m[5], f = m[9], g = m[2], h = m[6], i = m[10];
    const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C || 1e-9;
    return [A / det, B / det, C / det, -(b * i - c * h) / det, (a * i - c * g) / det, -(a * h - b * g) / det, (b * f - c * e) / det, -(a * f - c * d) / det, (a * e - b * d) / det];
  }
  const xf = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]];
  /* ---- geometry ---- */
  function sphere(seg = 22, rings = 14) { const p = [], n = [], ix = []; for (let r = 0; r <= rings; r++) { const v = r / rings * Math.PI; for (let s = 0; s <= seg; s++) { const u = s / seg * Math.PI * 2, x = Math.sin(v) * Math.cos(u), y = Math.cos(v), z = Math.sin(v) * Math.sin(u); p.push(x, y, z); n.push(x, y, z); } } for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) { const a = r * (seg + 1) + s, b = a + seg + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } return { p, n, ix }; }
  function tube(rTop, rBot, seg = 18) { // from y=0 (radius rTop) down to y=-1 (radius rBot), with caps
    const p = [], n = [], ix = [], sl = (rTop - rBot);
    for (let k = 0; k <= 1; k++) for (let s = 0; s <= seg; s++) { const u = s / seg * Math.PI * 2, r = k ? rBot : rTop, x = Math.cos(u), z = Math.sin(u); p.push(x * r, -k, z * r); const l = Math.hypot(1, sl); n.push(x / l, sl / l, z / l); }
    for (let s = 0; s < seg; s++) { const a = s, b = s + seg + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    [[0, rTop, 1], [-1, rBot, -1]].forEach(([y, r, ny]) => { const c = p.length / 3; p.push(0, y, 0); n.push(0, ny, 0); for (let s = 0; s <= seg; s++) { const u = s / seg * Math.PI * 2; p.push(Math.cos(u) * r, y, Math.sin(u) * r); n.push(0, ny, 0); } for (let s = 0; s < seg; s++) ix.push(c, c + 1 + s, c + 2 + s); });
    return { p, n, ix };
  }
  function cone(seg = 18) { const g = tube(1, 0, seg); for (let i = 1; i < g.p.length; i += 3) { g.p[i] = -g.p[i]; g.n[i] = -g.n[i]; } for (let i = 0; i < g.ix.length; i += 3) { const t = g.ix[i + 1]; g.ix[i + 1] = g.ix[i + 2]; g.ix[i + 2] = t; } return g; } // base y=0, tip y=+1
  function box() { const p = [], n = [], ix = []; const F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; F.forEach(f => { const [a, b] = f[0] ? [[0, 1, 0], [0, 0, 1]] : f[1] ? [[0, 0, 1], [1, 0, 0]] : [[1, 0, 0], [0, 1, 0]]; const c = p.length / 3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => { p.push(f[0] + a[0] * u + b[0] * v, f[1] + a[1] * u + b[1] * v, f[2] + a[2] * u + b[2] * v); n.push(...f); }); ix.push(c, c + 1, c + 2, c, c + 2, c + 3); }); return { p, n, ix }; }

  const VS = `attribute vec3 p;attribute vec3 n;uniform mat4 M;uniform mat4 VP;uniform mat3 N;varying vec3 vn;varying vec3 vw;void main(){vec4 w=M*vec4(p,1.);vw=w.xyz;vn=N*n;gl_Position=VP*w;}`;
  const FS = `precision mediump float;varying vec3 vn;varying vec3 vw;uniform vec3 col;uniform vec3 eye;uniform float glow;uniform float t;uniform float shine;
  void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;vec3 L=normalize(vec3(.35,1.,.55));float d=max(dot(n,L),0.);vec3 v=normalize(eye-vw);
  float rim=pow(1.-max(dot(n,v),0.),2.6);float sp=pow(max(dot(reflect(-L,n),v),0.),28.)*shine;
  float cau=(sin(vw.x*3.1+t*1.7)+sin(vw.z*3.7-t*1.3)+sin((vw.x+vw.y)*2.3+t*1.1))*.33;
  vec3 c=col*(.56+.62*d)+col*vec3(.12,.25,.32)*max(-n.y,0.)+vec3(.55,.88,1.)*rim*(.28+glow*.55)+sp+max(n.y,0.)*max(cau,0.)*.12+glow*.07*vec3(1.,.85,.4);
  float fog=clamp((length(vw-eye)-8.)/14.,0.,.3);c=mix(c,vec3(.05,.33,.47),fog);gl_FragColor=vec4(c,1.);}`;

  function make(canvas) {
    let gl; try { gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false }); } catch (e) { gl = null; }
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const U = {}; ['M', 'VP', 'N', 'col', 'eye', 'glow', 't', 'shine'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    const aP = gl.getAttribLocation(pr, 'p'), aN = gl.getAttribLocation(pr, 'n');
    const upload = g => { const b = { pb: gl.createBuffer(), nb: gl.createBuffer(), ib: gl.createBuffer(), cnt: g.ix.length };
      gl.bindBuffer(gl.ARRAY_BUFFER, b.pb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.p), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, b.nb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.n), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.ix), gl.STATIC_DRAW); return b; };
    const MESH = { sph: upload(sphere()), tub: upload(tube(1, 1)), tap: upload(tube(1, .7)), thn: upload(tube(1, .15)), con: upload(cone()), box: upload(box()) };
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    gl.disable(gl.CULL_FACE);
    return { gl, U, aP, aN, MESH, canvas };
  }

  /* ---- scene nodes ---- */
  const N = (mesh, col, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], kids = []) => ({ mesh, col: col ? hex(col) : null, p, s, r, kids, shine: .35 });
  const G = (p = [0, 0, 0], r = [0, 0, 0], kids = [], s = [1, 1, 1]) => N(null, null, p, s, r, kids);
  const eye = (x, y, z, sz = .05, white = '#ffffff') => G([x, y, z], [0, 0, 0], [N('sph', white, [0, 0, 0], [sz, sz, sz * .7]), N('sph', '#0c1820', [0, 0, sz * .55], [sz * .55, sz * .55, sz * .35])]);

  function diver(id, seat) {
    const d = DIVERS[id] || DIVERS.d0, suit = '#1b2a3a';
    const hair = [];
    if (d.st === 'short') hair.push(N('sph', d.hair, [0, .11, -.02], [.285, .22, .28]));
    if (d.st === 'long') hair.push(N('sph', d.hair, [0, .1, -.03], [.29, .23, .29]), N('sph', d.hair, [0, -.18, -.12], [.27, .32, .17]));
    if (d.st === 'bun') hair.push(N('sph', d.hair, [0, .11, -.02], [.285, .22, .28]), N('sph', d.hair, [0, .26, -.2], [.12, .12, .12]));
    if (d.st === 'afro') hair.push(N('sph', d.hair, [0, .12, -.05], [.38, .34, .36]));
    if (d.beard) hair.push(N('sph', d.hair, [0, -.15, .1], [.22, .15, .19]));
    const head = G([0, .82, 0], [0, 0, 0], [
      N('sph', d.skin, [0, 0, 0], [.26, .29, .26]), ...hair,
      N('sph', '#20252b', [0, .05, 0], [.275, .055, .275]),
      N('sph', d.mask, [0, .05, .17], [.23, .13, .12]),
      N('sph', '#a9ecff', [0, .05, .22], [.19, .1, .085]),
      eye(-.075, .05, .25, .035), eye(.075, .05, .25, .035),
      N('sph', '#3a3f46', [.05, -.14, .23], [.07, .045, .05]),
      N('tub', d.mask, [.24, .5, .02], [.03, .45, .03]),
      N('sph', '#ff9c9c', [-.15, -.07, .2], [.04, .025, .02]), N('sph', '#ff9c9c', [.15, -.07, .2], [.04, .025, .02]),
    ]);
    head.kind = 'head';
    const arm = side => G([side * .4, .38, 0], [0, 0, side * .55], [N('tub', suit, [0, 0, 0], [.09, .48, .09]), N('sph', '#2a2f36', [0, -.52, 0], [.1, .1, .1])]);
    const leg = side => G([side * .15, -.42, 0], [0, 0, 0], [N('tap', suit, [0, 0, 0], [.13, .55, .13]), N('box', d.mask, [0, -.62, .16], [.13, .03, .28])]);
    const L = arm(-1), R = arm(1), LL = leg(-1), RL = leg(1);
    const root = G([0, 0, 0], [0, 0, 0], [
      N('sph', suit, [0, 0, 0], [.4, .52, .3]),
      N('sph', seat, [0, .2, 0], [.41, .07, .31]),
      N('sph', seat, [0, -.25, 0], [.405, .05, .305]),
      N('tub', '#ffcf3f', [0, .5, -.3], [.13, .68, .13]), N('sph', '#c0c6cc', [0, .55, -.3], [.06, .06, .06]),
      head, L, R, LL, RL,
    ]);
    root.anim = (t, k) => { L.r[2] = -.55 - Math.sin(t * 1.6) * .25 * k; R.r[2] = .55 + Math.sin(t * 1.6) * .25 * k; L.r[0] = Math.sin(t * 1.6) * .3; R.r[0] = -Math.sin(t * 1.6) * .3; LL.r[0] = Math.sin(t * 4.2) * .35 * k; RL.r[0] = -Math.sin(t * 4.2) * .35 * k; head.r[1] = Math.sin(t * .7) * .25; head.r[0] = Math.sin(t * .9) * .08; };
    root.size = 1; root.headY = 1.15; root.bubbleAt = [.05, .68, .25];
    return root;
  }
  function ray(seat) {
    const top = '#4d7896', bel = '#dbe7ef';
    const wing = side => G([side * .45, 0, 0], [0, 0, 0], [N('sph', top, [side * .5, 0, -.05], [.62, .07, .5]), N('sph', bel, [side * .5, -.025, -.05], [.58, .05, .46])]);
    const L = wing(-1), R = wing(1);
    const tail = G([0, 0, -.6], [0, 0, 0], [N('tub', '#3f6680', [0, 0, 0], [.025, 1.2, .025], [Math.PI / 2 + .25, 0, 0])]);
    const root = G([0, 0, 0], [.38, 0, 0], [
      N('sph', top, [0, 0, 0], [.55, .16, .7]), N('sph', bel, [0, -.05, 0], [.52, .12, .66]),
      N('sph', seat, [0, .1, -.1], [.18, .06, .22]),
      L, R, tail,
      N('sph', top, [-.2, -.02, .72], [.07, .05, .16], [0, 0, .3]), N('sph', top, [.2, -.02, .72], [.07, .05, .16], [0, 0, -.3]),
      eye(-.22, .12, .5, .07), eye(.22, .12, .5, .07),
      N('sph', '#2b3f50', [0, -.02, .66], [.14, .03, .05]),
    ]);
    root.anim = (t, k) => { L.r[2] = Math.sin(t * 2.1) * .45 * k; R.r[2] = -Math.sin(t * 2.1) * .45 * k; tail.r[1] = Math.sin(t * 1.5) * .3; };
    root.size = 1.1; root.headY = .7; root.bubbleAt = [0, .1, .65];
    return root;
  }
  function shark(seat) {
    const g = '#7f92a6', w = '#eef3f7';
    const tail = G([0, 0, -.9], [0, 0, 0], [N('sph', g, [0, 0, -.12], [.13, .16, .3]), N('con', g, [0, .02, -.32], [.03, .5, .16], [-.55, 0, 0]), N('con', g, [0, -.02, -.32], [.03, .3, .12], [Math.PI + .55, 0, 0])]);
    const fin = side => G([side * .28, -.12, .3], [0, 0, 0], [N('con', g, [0, 0, 0], [.18, .38, .03], [.3, 0, side * -1.75])]);
    const root = G([0, 0, 0], [0, 0, 0], [
      N('sph', g, [0, 0, 0], [.34, .36, 1.0]), N('sph', w, [0, -.13, .08], [.27, .22, .88]),
      N('con', g, [0, .28, -.05], [.04, .5, .26], [-.35, 0, 0]),
      N('sph', seat, [0, .22, -.42], [.12, .05, .14]),
      tail, fin(-1), fin(1),
      eye(-.2, .1, .66, .065), eye(.2, .1, .66, .065),
      N('sph', '#6a2230', [0, -.15, .8], [.17, .045, .1]),
      N('box', '#ffffff', [0, -.12, .86], [.12, .015, .02]),
      N('sph', '#6d8093', [-.22, .02, .45], [.01, .07, .02]), N('sph', '#6d8093', [.22, .02, .45], [.01, .07, .02]),
    ]);
    root.anim = (t, k) => { tail.r[1] = Math.sin(t * 2.6) * .45 * k; root.kids[0].r[1] = -Math.sin(t * 2.6) * .04; };
    root.size = 1.05; root.headY = .75; root.bubbleAt = [0, -.1, .85]; root.turn = 1;
    return root;
  }
  function whale(seat) {
    const b = '#3f7fd1', l = '#b5d8ff';
    const fl = side => G([side * .72, -.25, .35], [0, 0, 0], [N('sph', b, [side * .22, 0, 0], [.42, .06, .2], [0, side * .4, 0])]);
    const L = fl(-1), R = fl(1);
    const tail = G([0, .05, -1.05], [0, 0, 0], [N('sph', b, [0, 0, -.2], [.28, .25, .45]), N('sph', b, [-.32, .05, -.62], [.42, .05, .2], [0, -.35, 0]), N('sph', b, [.32, .05, -.62], [.42, .05, .2], [0, .35, 0])]);
    const root = G([0, 0, 0], [0, 0, 0], [
      N('sph', b, [0, 0, 0], [.78, .66, 1.22]), N('sph', l, [0, -.25, .12], [.64, .42, 1.1]),
      N('sph', seat, [0, .55, -.1], [.2, .08, .25]),
      L, R, tail,
      eye(-.5, .08, .8, .09), eye(.5, .08, .8, .09),
      N('sph', '#1f3d66', [0, -.18, 1.12], [.32, .035, .08]),
      N('sph', '#ff9fb8', [-.45, -.08, .9], [.08, .05, .03]), N('sph', '#ff9fb8', [.45, -.08, .9], [.08, .05, .03]),
      N('sph', '#2c5fa3', [0, .64, .35], [.07, .03, .07]),
    ]);
    root.anim = (t, k) => { tail.r[0] = Math.sin(t * 1.5) * .32 * k; L.r[2] = Math.sin(t * 1.5) * .3; R.r[2] = -Math.sin(t * 1.5) * .3; };
    root.size = 1.3; root.headY = .95; root.bubbleAt = [0, .7, .35]; root.turn = 1; root.spout = 1;
    return root;
  }

  function axolotl(seat) {
    const pk = '#ff9fc0', dk = '#ff3f72', bel = '#ffd0df';
    const gill = (side, k) => G([side * .38, .18 + k * .1 - .1, .2], [0, 0, side * (.9 - k * .45)], [N('tap', dk, [0, 0, 0], [.035, .32, .035], [0, 0, side * -1.2]), N('sph', dk, [side * .28, .1, 0], [.06, .05, .05]), N('sph', dk, [side * .18, .05, 0], [.05, .04, .04])]);
    const gills = [0, 1, 2].flatMap(k => [gill(-1, k), gill(1, k)]);
    const leg = (x, z) => G([x, -.25, z], [0, 0, 0], [N('tap', pk, [0, 0, 0], [.06, .22, .06], [0, 0, x > 0 ? -.5 : .5])]);
    const tail = G([0, 0, -.7], [0, 0, 0], [N('sph', pk, [0, 0, -.25], [.12, .2, .4]), N('sph', bel, [0, .1, -.3], [.03, .14, .38])]);
    const head = G([0, .05, .45], [0, 0, 0], [N('sph', pk, [0, 0, 0], [.4, .3, .32]), ...gills, eye(-.2, .1, .26, .05, '#1a1a1a'), eye(.2, .1, .26, .05, '#1a1a1a'), N('sph', '#c44a6e', [0, -.08, .3], [.16, .02, .03]), N('sph', '#ff9ab5', [-.25, -.05, .22], [.05, .03, .02]), N('sph', '#ff9ab5', [.25, -.05, .22], [.05, .03, .02])]);
    const root = G([0, 0, 0], [-.45, 0, 0], [N('sph', pk, [0, 0, 0], [.26, .24, .6]), N('sph', bel, [0, -.1, .05], [.2, .15, .5]), N('sph', seat, [0, .2, -.1], [.1, .05, .2]), head, tail, leg(-.2, .25), leg(.2, .25), leg(-.2, -.3), leg(.2, -.3)]);
    root.anim = (t, k) => { tail.r[1] = Math.sin(t * 2.2) * .5 * k; head.r[1] = Math.sin(t * 1.1) * .15; gills.forEach((g, i) => { g.r[0] = Math.sin(t * 3 + i) * .25; }); };
    root.size = .8; root.headY = .55; root.bubbleAt = [0, .25, .7];
    return root;
  }
  function octopus(seat) {
    const c = '#b85cff', l = '#d9a8ff';
    const arms = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 + .2, col = i % 2 ? c : '#a94cf0';
      const segs = Array.from({ length: 6 }, (_, s) => N('sph', s === 5 ? l : col, [0, 0, 0], [.1 - s * .012, .1 - s * .012, .1 - s * .012]));
      const g = G([Math.cos(a) * .26, -.22, Math.sin(a) * .26], [0, -a, 0], segs); g.segs = segs; return g; });
    const mantle = G([0, .25, 0], [0, 0, 0], [N('sph', c, [0, .1, -.05], [.45, .55, .45]), N('sph', l, [-.2, .45, .1], [.08, .06, .06]), N('sph', l, [.25, .3, .15], [.06, .05, .05]), N('sph', seat, [0, .5, -.2], [.12, .05, .12])]);
    const root = G([0, 0, 0], [0, 0, 0], [mantle, ...arms, eye(-.18, .2, .38, .1), eye(.18, .2, .38, .1), N('sph', '#7a2aa8', [0, .02, .42], [.08, .03, .03])]);
    root.anim = (t, k) => { arms.forEach((g, i) => { let x = 0, y = 0, ang = -1.25; g.segs.forEach((sg, s) => { sg.p = [x, y, 0]; ang += .32 + Math.sin(t * 2.2 + i * .9 + s * .5) * .18 * k; x += Math.cos(ang) * .12 * (1 - s * .07); y -= Math.sin(-ang) * -.12 * (1 - s * .07) * -1; }); }); mantle.s[1] = 1 + Math.sin(t * 2) * .05; };
    root.size = 1.05; root.headY = .95; root.bubbleAt = [0, .1, .42];
    return root;
  }
  function seahorse(seat) {
    const c = '#ffb02e', d = '#f08a00';
    const tailSeg = Array.from({ length: 7 }, (_, i) => { const a = i * .55; return N('sph', i % 2 ? c : d, [Math.sin(a) * .15 * (i / 3), -.5 - i * .1 + (i > 3 ? (i - 3) * .06 : 0), -Math.cos(a) * .05 + (i > 3 ? (i - 3) * .07 : 0)], [.13 - i * .014, .1, .13 - i * .014]); });
    const fin = G([0, 0, -.18], [0, 0, 0], [N('sph', '#ffe08a', [0, 0, -.05], [.03, .16, .1])]);
    const head = G([0, .5, .05], [-.4, 0, 0], [N('sph', c, [0, 0, 0], [.17, .18, .18]), N('tub', c, [0, -.02, .12], [.05, .26, .05], [Math.PI / 2 - .2, 0, 0]), N('con', d, [0, .14, -.06], [.05, .14, .05], [-.4, 0, 0]), eye(-.12, .04, .08, .045), eye(.12, .04, .08, .045)]);
    const root = G([0, 0, 0], [0, 0, 0], [N('sph', c, [0, .15, 0], [.2, .32, .2]), N('sph', '#ffe08a', [0, .1, .1], [.13, .25, .12]), N('sph', c, [0, -.25, -.03], [.16, .25, .16]), N('sph', seat, [0, .22, -.18], [.06, .12, .04]), ...tailSeg, fin, head]);
    root.anim = (t, k) => { fin.r[1] = Math.sin(t * 9) * .5 * k; head.r[0] = -.4 + Math.sin(t * 1.2) * .1; };
    root.size = 1.15; root.headY = .85; root.bubbleAt = [0, .48, .45]; root.turn = 1;
    return root;
  }
  function crab(seat) {
    const c = '#ff5a3c', l = '#ffa07a';
    const claw = side => G([side * .42, .02, .22], [0, 0, 0], [N('sph', c, [side * .08, .07, .05], [.07, .07, .07]), N('sph', c, [side * .16, .14, .1], [.07, .07, .07]), N('sph', c, [side * .26, .24, .16], [.17, .13, .12]), N('sph', l, [side * .33, .31, .22], [.07, .05, .06])]);
    const L = claw(-1), R = claw(1);
    const legs = []; [-1, 1].forEach(sd => [0, 1, 2].forEach(k => legs.push(G([sd * .42, -.05, .05 - k * .17], [0, 0, 0], [N('thn', c, [0, 0, 0], [.04, .4, .04], [0, 0, sd * -.9])]))));
    const stalk = side => G([side * .12, .18, .25], [0, 0, 0], [N('tub', c, [0, .18, 0], [.025, .18, .025]), eye(0, .22, .02, .06)]);
    const root = G([0, 0, 0], [0, 0, 0], [N('sph', c, [0, 0, 0], [.5, .22, .36]), N('sph', l, [0, -.08, .05], [.42, .14, .3]), N('sph', seat, [0, .18, -.05], [.15, .05, .12]), N('sph', '#b8321e', [0, -.02, .35], [.12, .03, .03]), L, R, ...legs, stalk(-1), stalk(1)]);
    root.anim = (t, k) => { L.r[2] = Math.sin(t * 3) * .25 * k; R.r[2] = -Math.sin(t * 3 + 1) * .25 * k; L.kids[3].p[1] = .31 + Math.max(0, Math.sin(t * 6)) * .06; R.kids[3].p[1] = .31 + Math.max(0, Math.sin(t * 6 + 2)) * .06; legs.forEach((g, i) => g.r[0] = Math.sin(t * 5 + i) * .15); };
    root.size = .6; root.headY = .65; root.bubbleAt = [0, .1, .4];
    return root;
  }
  function clownfish(seat) {
    const o = '#ff7a1a', w = '#ffffff', b = '#1d1d1d';
    const band = z => [N('sph', b, [0, 0, z], [.31, .37, .08]), N('sph', w, [0, 0, z], [.315, .375, .06])];
    const tail = G([0, 0, -.55], [0, 0, 0], [N('sph', o, [0, 0, -.18], [.04, .28, .2]), N('sph', b, [0, 0, -.33], [.035, .26, .05])]);
    const fin = side => G([side * .25, -.08, .15], [0, 0, 0], [N('sph', o, [side * .12, 0, -.05], [.14, .03, .1])]);
    const F1 = fin(-1), F2 = fin(1);
    const root = G([0, 0, 0], [0, 0, 0], [N('sph', o, [0, 0, 0], [.3, .36, .6]), ...band(.28), ...band(-.05), ...band(-.38), N('sph', o, [0, .35, -.05], [.03, .14, .3]), N('sph', seat, [0, .3, .18], [.08, .04, .08]), tail, F1, F2, eye(-.17, .08, .44, .075), eye(.17, .08, .44, .075), N('sph', '#c4401a', [0, -.12, .56], [.07, .03, .03])]);
    root.anim = (t, k) => { tail.r[1] = Math.sin(t * 4) * .45 * k; F1.r[1] = Math.sin(t * 7) * .5; F2.r[1] = -Math.sin(t * 7) * .5; };
    root.size = .85; root.headY = .6; root.bubbleAt = [0, -.1, .6]; root.turn = 1;
    return root;
  }
  function turtle(seat) {
    const g = '#3f9a62', s = '#7cc893', sh = '#2c6e48';
    const flip = (x, z, front) => G([x, -.05, z], [0, 0, 0], [N('sph', s, [x > 0 ? .22 : -.22, 0, 0], [front ? .32 : .2, .05, front ? .14 : .12], [0, x > 0 ? .4 : -.4, 0])]);
    const FL = flip(-.45, .3, 1), FR = flip(.45, .3, 1), BL = flip(-.38, -.35), BR = flip(.38, -.35);
    const head = G([0, .02, .62], [0, 0, 0], [N('sph', s, [0, 0, .12], [.2, .17, .22]), eye(-.12, .06, .28, .05), eye(.12, .06, .28, .05), N('sph', '#2e5e3e', [0, -.05, .32], [.08, .02, .02])]);
    const plates = [[0, .3, 0], [-.22, .24, .15], [.22, .24, .15], [-.22, .24, -.18], [.22, .24, -.18]].map(p => N('sph', sh, p, [.15, .06, .14]));
    const root = G([0, 0, 0], [0, 0, 0], [N('sph', g, [0, .05, 0], [.55, .3, .62]), N('sph', '#e8d9a8', [0, -.1, 0], [.5, .12, .56]), ...plates, N('sph', seat, [0, .34, 0], [.08, .04, .08]), head, FL, FR, BL, BR]);
    root.anim = (t, k) => { const a = Math.sin(t * 1.8) * .5 * k; FL.r[2] = a; FR.r[2] = -a; FL.r[1] = a * .5; FR.r[1] = -a * .5; BL.r[1] = -a * .4; BR.r[1] = a * .4; head.r[1] = Math.sin(t * .8) * .25; };
    root.size = .8; root.headY = .6; root.bubbleAt = [0, .05, .9]; root.turn = 1;
    return root;
  }
  const MODELS = { ray, shark, whale, axolotl, octopus, seahorse, crab, clownfish, turtle };
  const build = (av, seat) => MODELS[av] ? MODELS[av](seat) : diver(av, seat);
  const turns = av => { const n = MODELS[av]; return !!(n && n('#fff').turn); };

  /* ---- renderer instance ---- */
  function view(canvas, opts = {}) {
    const ctx = make(canvas); if (!ctx) return null;
    const { gl, U, aP, aN, MESH } = ctx;
    const chars = new Map(); let VP = I(), EYE = [0, 1.4, 7.5], last = 0, W = 1, H = 1;
    const cam = opts.cam || { eye: [0, 1.5, 7.6], at: [0, .55, 0], fov: .62 };
    const bubbles = [];
    function set(list) { // [{id, av, color, pos:[x,y,z], yaw, scale}]
      const keep = new Set();
      list.forEach((c, i) => {
        keep.add(c.id); let e = chars.get(c.id);
        const key = c.av + c.color;
        if (!e || e.key !== key) { e = { key, node: build(c.av, c.color), ph: i * 1.7 + Math.random(), fx: null, fxT: 0, glow: 0 }; chars.set(c.id, e); }
        e.pos = c.pos; e.yaw = c.yaw || 0; e.scale = c.scale || 1; e.active = !!c.active; e.mood = c.mood || 0;
      });
      [...chars.keys()].forEach(k => { if (!keep.has(k)) chars.delete(k); });
    }
    function pulse(id, kind) { const e = chars.get(id); if (e) { e.fx = kind; e.fxT = 0; } }
    function worldOf(e, t) {
      let y = e.pos[1] + Math.sin(t * 1.1 + e.ph) * .09, x = e.pos[0] + Math.sin(t * .45 + e.ph) * .05, rx = 0, rz = Math.sin(t * .8 + e.ph) * .04, ry = e.yaw + Math.sin(t * .5 + e.ph) * .12, s = e.scale;
      if (e.fx) { const u = e.fxT;
        if (e.fx === 'jump') { y += Math.sin(Math.min(1, u / .7) * Math.PI) * .55; ry += Math.min(1, u / .7) * Math.PI * 2; }
        if (e.fx === 'shake') { x += Math.sin(u * 60) * .08 * Math.max(0, 1 - u / .6); rz += Math.sin(u * 45) * .15 * Math.max(0, 1 - u / .6); }
        if (e.fx === 'cheer') { y += Math.abs(Math.sin(u * 9)) * .25 * Math.max(0, 1 - u / 1.4); s *= 1 + Math.sin(Math.min(1, u / .3) * Math.PI) * .12; }
        if (e.fx === 'sad') { y -= Math.min(1, u / .6) * .25 * Math.max(0, 1 - (u - 1.4) / .6); rx += .3 * Math.min(1, u / .6) * Math.max(0, 1 - (u - 1.4) / .6); }
        if (e.fx === 'nod') { rx += Math.sin(u * 14) * .18 * Math.max(0, 1 - u / .8); }
        if (u > 2) e.fx = null; }
      if (e.mood < 0) y -= .15;
      return { m: trs([x, y, e.pos[2]], [rx, ry, rz], [s, s, s]), y };
    }
    function draw(node, parent, glow) {
      const m = mul(parent, trs(node.p, node.r, node.s));
      if (node.mesh) {
        const b = MESH[node.mesh];
        gl.uniformMatrix4fv(U.M, false, m); gl.uniformMatrix3fv(U.N, false, nrm(m)); gl.uniform3fv(U.col, node.col); gl.uniform1f(U.glow, glow); gl.uniform1f(U.shine, node.shine);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.pb); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(aP);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.nb); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(aN);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib); gl.drawElements(gl.TRIANGLES, b.cnt, gl.UNSIGNED_SHORT, 0);
      }
      node.kids.forEach(k => draw(k, m, glow));
    }
    const bub = { mesh: 'sph', col: hex('#d9f6ff'), p: [0, 0, 0], s: [1, 1, 1], r: [0, 0, 0], kids: [], shine: 1 };
    function frame(t) {
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      W = canvas.clientWidth; H = canvas.clientHeight;
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const asp = w / h, fov = cam.fov * (asp < 1 ? 1.25 : 1);
      EYE = cam.eye; VP = mul(persp(fov, asp, .1, 40), look(cam.eye, cam.at, [0, 1, 0]));
      gl.uniformMatrix4fv(U.VP, false, VP); gl.uniform3fv(U.eye, EYE); gl.uniform1f(U.t, t);
      const dt = Math.min(.05, t - last || 0); last = t;
      chars.forEach((e, id) => {
        if (e.fx) e.fxT += dt;
        e.glow += ((e.active ? .55 + Math.sin(t * 4) * .2 : 0) - e.glow) * Math.min(1, dt * 6);
        const k = e.active ? 1.5 : 1;
        e.node.anim(t + e.ph, k);
        const W0 = worldOf(e, t); e.m = W0.m;
        draw(e.node, W0.m, e.glow);
        if (Math.random() < dt * (e.node.spout ? .6 : 1.1)) { const p = xf(W0.m, e.node.bubbleAt); bubbles.push({ x: p[0], y: p[1], z: p[2], v: .5 + Math.random() * .4, r: .025 + Math.random() * .035, age: 0, w: Math.random() * 6 }); }
      });
      for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.age += dt; b.y += b.v * dt; b.x += Math.sin(b.age * 4 + b.w) * .004; if (b.age > 3.5) { bubbles.splice(i, 1); continue; } bub.s = [b.r, b.r, b.r]; bub.p = [b.x, b.y, b.z]; draw(bub, I(), .4); }
    }
    function screen(id, local = [0, 0, 0]) { // canvas-relative CSS pixels of a point in the character's local space
      const e = chars.get(id); if (!e || !e.m) return null;
      const wp = xf(e.m, local), c = xf(VP, wp); if (c[3] <= 0) return null;
      return { x: (c[0] / c[3] * .5 + .5) * W, y: (1 - (c[1] / c[3] * .5 + .5)) * H };
    }
    function head(id) { const e = chars.get(id); return e ? screen(id, [0, e.node.headY, 0]) : null; }
    function feet(id) { const e = chars.get(id); return e ? screen(id, [0, -(e.node.size * .85), 0]) : null; }
    return { set, frame, pulse, head, feet, screen, canvas, has: id => chars.has(id) };
  }
  return { view, DIVERS, turns };
})();
