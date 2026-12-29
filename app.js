// When her Substack exists, paste its address here: the footer entry becomes a live link.
const SUBSTACK_URL = '';
// Where sign-ups go on the public site: paste a form service's address (Formspree, for example).
// On this Mac, server.py saves them to a file instead.
const SIGNUP_URL = '';
const LOCAL = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.local$/.test(location.hostname);

const $ = (s, r = document) => r.querySelector(s);
const main = $('#page'), svg = $('.line'), bee = $('.bee'), intro = $('.intro');
const motion = document.documentElement.classList.contains('motion');
const NS = 'http://www.w3.org/2000/svg';
const STEP = 3.5, K = 7 / STEP, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- the ink line: one stroke from the logo to the email box ---------- */
let S = [], segs = [], shown = [], cur = 0, tgt = 0, small = false;

const rect = el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
// position of a point (0..1) inside an object-fit: cover photo
function inPhoto(img, u, v) {
  const r = rect(img), nw = +img.getAttribute('width'), nh = +img.getAttribute('height');
  const k = Math.max(r.w / nw, r.h / nh), [px, py] = getComputedStyle(img).objectPosition.split(' ').map(parseFloat);
  return [r.x + (r.w - nw * k) * px / 100 + u * nw * k, r.y + (r.h - nh * k) * py / 100 + v * nh * k];
}
// where the sign-up bar sits in the page itself (on computers it sticks to the screen while the photo scrolls)
const stripRect = () => { const s = rect($('.strip')), h = rect($('.hero')); return { ...s, y: h.y + h.h - s.h }; };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

function waypoints() {
  const W = main.clientWidth, vh = innerHeight, P = [];
  let silver = false;
  const at = (x, y, key) => P.push({ x, y, key, silver });
  const wm = rect($('.wordmark')), strip = stripRect(), little = rect($('.little')), lot = rect($('.lot'));
  const ah = rect($('.about h2')), pasta = rect($('.pasta')), fig = rect($('.about figure')), bio = rect($('.bio')), bt = rect($('.bio h2')), bb = bio.y + bio.h;
  const bp = rect($('.back-photo')), bk = rect($('.back')), bh = { y: bk.y, h: bp.y - bk.y };  // the gap above the photo
  const jr = rect($('.join-row')), jimg = rect($('.join>img')), f = rect($('.big .field'));
  // the whisk, in one unbroken silver line. x, y is the tip of the wires; it slants down to the end of the handle.
  // The bee comes in at the tip and down the middle, loops each wire, draws around the handle,
  // then finishes the middle line through the handle and leaves off its end.
  // Each wire is [half-width, length, droop], all a little different so it looks drawn by hand.
  const whisk = (x, y, len, tilt, wires) => {
    const c = Math.cos(tilt), s = Math.sin(tilt), neck = .57, h = .025, top = .043, cap = .05, PI = Math.PI;
    const p = (u, v) => at(x + (u * c - v * s) * len, y + (u * s + v * c) * len);
    const span = 1 - cap - neck - .02;
    // half a turn around the collar, on the handle side (1) or the wire side (-1)
    const turn = (u, v0, v1, side, k) => { for (let i = 1; i < 6; i++) { const a = i / 6 * PI; p(u + side * Math.sin(a) * h * k, (v0 + v1) / 2 + (v0 - v1) / 2 * Math.cos(a)); } };
    p(-.03, 0); silver = true;
    for (let i = 0; i <= 10; i++) { const t = i / 10; p(t * neck, .007 * Math.sin(t * 5)); }
    turn(neck, 0, h, 1, 1);
    wires.forEach(([w, l, d], n) => {
      const nk = neck - n * .007;
      for (let i = 0; i <= 48; i++) {
        const f = i / 48 * 2 * PI, out = Math.sin(f / 2);
        p(nk - neck * l * (1 - Math.cos(f)) / 2, h * Math.cos(f / 2) + w / .77 * Math.sin(f) * out + d * out ** 2 + .005 * Math.sin(f * 3 + n * 2) * out);
      }
      if (n < wires.length - 1) turn(nk, -h, h, 1, 1.2 + n * .35);
    });
    for (let i = 1; i <= 8; i++) { const t = i / 8; p(neck + .02 + t * span, -h + (h - top) * t - .007 * Math.sin(t * PI) ** 2); }
    for (let i = 1; i < 12; i++) { const a = -PI / 2 + i / 12 * PI; p(1 - cap + Math.cos(a) * cap, Math.sin(a) * top); }
    for (let i = 0; i <= 8; i++) { const t = i / 8; p(1 - cap - t * span, top + (h - top) * t + .012 * Math.sin(t * PI) ** 2); }
    turn(neck, h, 0, -1, .8);
    for (let i = 0; i <= 8; i++) { const t = i / 8; p(neck + t * (1 - neck), -.005 * Math.sin(t * 6)); }
    silver = false;
  };
  const lr = document.createRange(); lr.selectNodeContents($('.little')); const lx = lr.getBoundingClientRect().right;  // where "whisking." ends

  const bw = bee.offsetWidth;
  if (small) { // the bee rests at the tip of the last "e"
    at(wm.x + wm.w * .997 + bw * .42, wm.y + wm.h * .735 - bw * .22, vh * .5 + 8);
    at(W * .95, wm.y + wm.h * 1.5);
    at(W + 30, strip.y + strip.h + 20, strip.y + strip.h + 30);
    const tilt = .86, x = lx + 21, len = (W - 16 - x) / Math.cos(tilt), y = little.y + little.h / 2 - len * .31, sb = strip.y + strip.h;  // the line stays below the opening screen
    at(x + len * .36, sb + 22); at(x + len * .1, sb + 10); at(x - len * .02, sb + 12); at(x - len * .07, (sb + 12 + y) / 2); at(x - len * .05, y - len * .04);
    whisk(x, y, len, tilt, [[.18, 1, .004], [.112, .915, .014], [.05, .965, -.012]]);
    at(W * .955, lot.y + 10, lot.y + 10); at(W * .94, lot.y + lot.h * .5); at(W * .7, lot.y + lot.h + 30, lot.y + lot.h + 40);
    at(W * .12, ah.y - 24); at(-30, ah.y + ah.h * .6); at(W * .06, pasta.y + 40, pasta.y + 40);
    at(W * .04, pasta.y + pasta.h * .6); at(-40, fig.y); at(-40, fig.y + fig.h + 10);
    at(W * .4, fig.y + fig.h + 56, fig.y + fig.h + 30); at(W * .85, bt.y - 50); at(W + 50, bt.y + 20, bt.y + 20);  // off the edge while the story is read
    at(W + 50, bb - 20, bb - 20); at(W * .93, bb + 50); at(W * .95, bh.y + bh.h * .6);
  } else {
    at(wm.x + wm.w * .325, wm.y + wm.h * .17, vh * .5 + 8);
    at(wm.x + wm.w * .75, wm.y - 6); at(W * .665, wm.y + wm.h * .45);
    const fx = rect($('.strip form')).x;  // stay left of the email box
    at(W * .675, strip.y * .7); at(Math.min(W * .61, fx - 10), strip.y + 4); at(Math.min(W * .53, fx - 28), strip.y + strip.h, strip.y + strip.h);
    const tilt = .7, len = Math.min(W * .42, 560), x = lx + len * .24, y = little.y + little.h / 2 - len * .29;
    at(x + len * .3, y - len * .1, little.y - 150); at(x + len * .11, y - len * .14); at(x, y - len * .135); at(x - len * .06, y - len * .095); at(x - len * .06, y - len * .045);
    whisk(x, y, len, tilt, [[.17, 1, .003], [.118, .93, .012], [.066, .975, -.012]].filter((w, i) => len > 400 || i !== 1));
    at(x + len * .83, y + len * .69); at(x + len * .92, y + len * .735); at(x + len * 1.05, y + len * .755); at(W * .9, lot.y - 24); at(W * .955, lot.y + 40, lot.y - 40);
    at(W * .955, lot.y + lot.h * .5); at(W * .8, lot.y + lot.h + 50, lot.y + lot.h + 50);
    at(W * .42, ah.y - 6); at(W * .1, ah.y + 22); at(W * .02, ah.y + ah.h * .55); at(W * .06, ah.y + ah.h + 70, ah.y + ah.h + 60);
    at(W * .42, ah.y + ah.h + 110); at(W * .44, pasta.y + pasta.h * .85); const gx = (fig.x + fig.w + bt.x) / 2;  // down between the portrait and the story, then under it
    at(gx + 6, bt.y - 20); at(gx - 8, (bt.y + bb) / 2); at(gx, bb - 14, bb - 14); at(bt.x + 60, bb + 56);
    at(W * .72, bh.y - vh * .06); at(W * .93, bh.y + bh.h * .35); at(W * .8, bh.y + bh.h * .85, bh.y + bh.h * .85);
  }
  const lap = $('.back-photo img');
  at(W * .5, bp.y - 26); at(W * .22, bp.y - 10);
  at(...inPhoto(lap, small ? .19 : .115, .3), bp.y + bp.h * .5);          // what she's smiling at
  at(-70, bp.y + bp.h * .42); at(-90, bp.y + bp.h * .8);
  const g = bp.y + bp.h, gh = jimg.y - g;                   // drifts across the gap between the photos
  at(W * .1, g + gh * .4, g + gh * .3); at(W * .42, g + gh * .66); at(W * .74, g + gh * .3); at(W * .9, g + gh * .52);
  at(W * .72, g + gh * .84, g + gh * .84);
  at(W * .45, jimg.y + jimg.h * .5);                        // slips behind the photo
  const y = f.y + f.h - 2;
  at(W * (small ? .12 : .45), jr.y + (small ? 12 : 30), jr.y);
  if (small) { at(-26, jr.y + 60); at(-24, y - 40); at(f.x + 20, y); }
  else { at(W * .455, y - 50); at(f.x + 24, y); }
  at(f.x + f.w * .45, y);
  const btn = rect($('.big button')), r = btn.x + btn.w;
  if (small || btn.x - f.x < 260) { at(r - 30, y); at(r - 14, y - 14); at(r - (small ? 24 : 16), btn.y - (small ? 15 : 32), y + 60); }  // passes behind the button and lands on top of it
  else { at(btn.x - 90, y - 1); at(btn.x - 52, y - 50, y + 60); }
  return P;
}

function build() {
  const W = main.clientWidth, vh = innerHeight; small = W <= 760; seed = 7;
  const P = waypoints(), H = main.offsetHeight;
  svg.setAttribute('width', W); svg.setAttribute('height', H); svg.textContent = '';
  S = [];
  let len = 0, carry = 0, last = P[0];
  const keys = [[0, P[0].key]];
  S.push({ x: P[0].x, y: P[0].y });
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [P[Math.max(i - 1, 0)], P[i], P[i + 1], P[Math.min(i + 2, P.length - 1)]];
    const bc = Math.hypot(c.x - b.x, c.y - b.y) || 1;
    // tangents limited by segment length so tight turns never overshoot
    const tan = (p, q, r) => { const l1 = Math.hypot(q.x - p.x, q.y - p.y) || bc, l2 = Math.hypot(r.x - q.x, r.y - q.y) || bc, k = bc / (l1 + l2); return [(r.x - p.x) * k, (r.y - p.y) * k]; };
    const [m1, m2] = [tan(a, b, c), tan(b, c, d)], n = Math.ceil(bc / 3) + 4;
    for (let j = 1; j <= n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = 3 * t2 - 2 * t3, h3 = t3 - t2;
      const p = { x: h0 * b.x + h1 * m1[0] + h2 * c.x + h3 * m2[0], y: h0 * b.y + h1 * m1[1] + h2 * c.y + h3 * m2[1] };
      const ds = Math.hypot(p.x - last.x, p.y - last.y); len += ds; carry += ds; last = p;
      if (carry >= STEP) { p.silver = b.silver && c.silver; S.push(p); carry = 0; }
    }
    if (c.key != null) keys.push([S.length - 1, c.key]);
  }
  // scroll key per sample: linear between keyed waypoints, always increasing
  const max = H - vh, end = max + vh * .8;
  keys[keys.length - 1][1] = Math.min(keys[keys.length - 1][1], end);
  for (let i = 1; i < keys.length; i++) keys[i][1] = Math.max(keys[i][1], keys[i - 1][1] + 1);
  for (let i = 1; i < keys.length; i++) for (let j = keys[i - 1][0]; j <= keys[i][0]; j++) {
    const t = (j - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0] || 1); S[j].k = keys[i - 1][1] + t * (keys[i][1] - keys[i - 1][1]);
  }
  // rough, dry-brush segments in the style of the logo stroke
  const base = small ? 5 : 8, strip = stripRect(), heroEnd = strip.y, frag = document.createDocumentFragment();
  const edge = S.map((p, i) => {
    const q = S[Math.min(i + 1, S.length - 1)], o = S[Math.max(i - 1, 0)], l = Math.hypot(q.x - o.x, q.y - o.y) || 1;
    const wave = .3 * Math.sin(i / K * .041) + .18 * Math.sin(i / K * .11 + 2);
    const w = base * (p.silver ? .52 + wave * .45 : .72 + wave) / 2, n = [-(q.y - o.y) / l, (q.x - o.x) / l];
    const rough = base * (p.silver ? .12 : .2), a = w + (rnd() - .5) * rough, b = w + (rnd() - .5) * rough;
    return [p.x + n[0] * a, p.y + n[1] * a, p.x - n[0] * b, p.y - n[1] * b, n, w];
  });
  // brushed silver: light catches the wire where it turns, with a slow shimmer along it
  const sheen = (i, n) => { const v = Math.round(164 + 34 * Math.abs(n[0] * .5 - n[1] * .87) * Math.sin(i / K * .07 + 1) + 16 * Math.sin(i / K * .19) + (rnd() - .5) * 12); return `rgb(${v - 5},${v},${v + 6})`; };
  segs = []; shown = [];
  for (let i = 0; i < S.length - 1; i++) {
    const e = edge[i], g = edge[i + 1], j = () => (rnd() - .5) * base * (S[i].silver ? .12 : .2);
    const mid = (k, s) => { const w = (e[5] + g[5]) / 2 + j(); return [(S[i].x + S[i + 1].x) / 2 + s * e[4][0] * w, (S[i].y + S[i + 1].y) / 2 + s * e[4][1] * w]; };
    const p = document.createElementNS(NS, 'path'), f = v => v.toFixed(1);
    const pts = [[e[0], e[1]], mid(0, 1), [g[0], g[1]], [g[2], g[3]], mid(0, -1), [e[2], e[3]]];
    p.setAttribute('d', 'M' + pts.map(q => q.map(f).join(' ')).join('L') + 'Z');
    const c = S[i].silver ? sheen(i, e[4]) : '#000';
    p.setAttribute('fill', c); p.setAttribute('stroke', c); p.setAttribute('stroke-width', .6);
    p.style.display = 'none'; p.off = (small && S[i].y < heroEnd + strip.h) || i < 14 * K;
    frag.append(p); segs.push(p); shown.push(false);
  }
  svg.append(frag);
  from = 0; to = segs.length; aim();
}
let from = 0, to = 0;
function ink(n) { // solid up to a gap behind the bee, then dots, as in the logo
  const solid = n - (small ? 9 : 14) * K, dots = n - (small ? 4 : 6) * K;
  const a = Math.max(0, Math.min(from, Math.floor(solid) - 2)), b = Math.min(segs.length, Math.max(to, Math.ceil(dots) + 1));
  for (let i = a; i < b; i++) {
    const on = !segs[i].off && (i < solid || (i < dots && Math.floor(i / K) % 3 === 0));
    if (on !== shown[i]) { segs[i].style.display = on ? '' : 'none'; shown[i] = on; }
  }
  from = Math.floor(solid) - 2; to = Math.ceil(dots) + 1;
}
function aim() {
  $('.hero').classList.toggle('moved', scrollY > 40);
  const max = main.offsetHeight - innerHeight || 1, s = clamp(scrollY, 0, max), y = s + innerHeight * (.5 + .3 * s / max);
  let a = 0, b = S.length - 1;
  while (a < b) { const m = (a + b) >> 1; S[m].k < y ? a = m + 1 : b = m; }
  tgt = a && S[a].k > S[a - 1].k ? a - 1 + clamp((y - S[a - 1].k) / (S[a].k - S[a - 1].k), 0, 1) : a;
}

/* ---------- the bee ---------- */
let bx = 0, by = 0, flip = 1, tilt = 0, loopT = -1, hold = false;
function place(x, y, dx, dy, t) {
  const sp = Math.hypot(dx, dy), dir = sp > .6 && Math.abs(dx) > .35 * sp ? Math.sign(dx) : Math.sign(flip) || 1;
  flip += (dir - flip) * .16; if (Math.abs(flip) < .12) flip = .12 * dir;
  const want = sp > .6 ? clamp(Math.atan2(dy, Math.abs(dx)) * 57.3 + 25, -45, 70) * .7 : 0;
  tilt += (want - tilt) * .12;
  if (loopT >= 0) { const a = loopT / 48 * Math.PI * 2; x += Math.sin(a) * 60; y -= (1 - Math.cos(a)) * 55; if (++loopT > 48) loopT = -1; }
  const w = bee.offsetWidth, bob = Math.sin(t / 260) * 4;
  bee.style.transform = `translate(${x - w / 2}px,${y - w * .42 + bob}px) scaleX(${flip}) rotate(${tilt}deg)`;
}
const loop = () => { if (motion && loopT < 0) loopT = 0; };
bee.addEventListener('click', loop);

let px = 0, py = 0, prev = 0;
function frame(t) {
  const dt = Math.min(.12, (t - prev) / 1000 || .016); prev = t;
  if (!hold && S.length) {
    const d = (tgt - cur) * (1 - Math.exp(-dt * 7)); cur = clamp(cur + d, 0, S.length - 1);
    const i = Math.min(Math.floor(cur), S.length - 2), f = cur - i;
    bx = S[i].x + (S[i + 1].x - S[i].x) * f; by = S[i].y + (S[i + 1].y - S[i].y) * f;
    ink(cur); place(bx, by, bx - px, by - py, t); px = bx; py = by;
  }
  requestAnimationFrame(frame);
}

/* ---------- intro: the bee writes the B, then settles on the name ---------- */
// The B is revealed on a canvas: a pen stroke grows along the letter and the real ink is kept only where
// the pen has been. (Used instead of an animated SVG mask, whose ink only showed up at the end on an iPhone.)
const VB = { x: -4, y: 305, w: 1256, h: 1042 };
const pen = $('#pen'), PEN = pen.getTotalLength();
const penPath = new Path2D(pen.getAttribute('d')), inkPath = new Path2D($('#b-ink').getAttribute('d'));
function inker(cv) {
  const ctx = cv.getContext('2d'), art = document.createElement('canvas'), actx = art.getContext('2d');
  const scaled = c => c.setTransform(cv.width / VB.w, 0, 0, cv.height / VB.h, -VB.x * cv.width / VB.w, -VB.y * cv.height / VB.h);
  let last = -1;
  return v => {
    const r = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.offsetWidth * r), h = Math.round(cv.offsetHeight * r);
    if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) {
      cv.width = art.width = w; cv.height = art.height = h; last = -1;
      scaled(actx); actx.fill(inkPath, 'evenodd');
    }
    if (v === last) return; last = v;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h);
    if (v <= 0) return;
    if (v < 1) {
      scaled(ctx); ctx.lineWidth = 50; ctx.lineCap = ctx.lineJoin = 'round';
      ctx.setLineDash([PEN * v, PEN * 2]); ctx.stroke(penPath);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-in';
    }
    ctx.drawImage(art, 0, 0);
  };
}

function playIntro() {
  if (!motion || scrollY > 40 || location.hash) { intro.classList.add('done'); return; }
  const hero = $('.hero'), b = $('.intro-b'), draw = inker(b);
  const vb = VB;
  const w = Math.min(innerWidth * .78, innerHeight * .72 * vb.w / vb.h), k = w / vb.w, h = vb.h * k;
  const x0 = (innerWidth - w) / 2, y0 = (innerHeight - h) / 2;
  Object.assign(b.style, { width: w + 'px', height: h + 'px', left: x0 + 'px', top: y0 + 'px' });
  hero.classList.add('playing'); hold = true;
  let start = 0, phase = 0, lx = 0, ly = 0, sx, sy;
  const D = 2500, M = 1000, E = small ? 700 : 0, ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const finish = () => {
    if (phase === 2) return; phase = 2; hold = false; px = bx; py = by;
    hero.classList.remove('playing', 'writing'); intro.classList.add('reveal', 'done');
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(e => removeEventListener(e, finish));
  };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(e => addEventListener(e, finish, { passive: true }));
  const pt = q => [x0 + (q.x - vb.x) * k, y0 + (q.y - vb.y) * k];
  draw(0);
  (function step(t) {
    if (phase === 2) return;
    start ||= t; const e = t - start;
    if (e < D) {
      const v = 1 - (1 - e / D) ** 1.7, L = v * PEN;
      draw(v);
      let [x, y] = pt(pen.getPointAtLength(Math.min(PEN, L + 50 / k)));
      if (L + 50 / k > PEN) { const over = L + 50 / k - PEN; x += over * k * .7; y -= over * k * .8; }
      place(x, y, x - lx, y - ly, t); lx = x; ly = y; sx = x; sy = y;
    } else {
      if (!phase) { phase = 1; draw(1); intro.classList.add('reveal'); }
      const v = ease(Math.min(1, (e - D) / M)), wm = rect($('.wordmark')), q = wm.w / 722;
      const tx = wm.x + (216.4 - 215) * q, ty = wm.y + (438.9 - 436) * q, s = 653 * q / w;
      b.style.transform = `translate(${(tx - x0) * v}px,${(ty - y0) * v}px) scale(${1 + (s - 1) * v})`;
      // where the bee lands: on phones, at the start of "ee", which it then writes to its resting place
      const ex = small ? wm.x + wm.w * .72 : S[0].x, ey = small ? wm.y + wm.h * .74 : S[0].y;
      let x = sx + (ex - sx) * v, y = sy + (ey - sy) * v;
      if (E && e > D + M) {
        hero.classList.add('writing');
        const w = Math.min(1, (e - D - M) / E); x = ex + (S[0].x - ex) * w; y = ey + (S[0].y - ey) * w - Math.sin(w * Math.PI * 2) ** 2 * 9;
      }
      place(x, y, x - lx, y - ly, t); lx = x; ly = y; bx = x; by = y;
      if (e > D + M + E) return finish();
    }
    requestAnimationFrame(step);
  })(performance.now());
}

/* ---------- substack placeholder ---------- */
if (SUBSTACK_URL) {
  const a = $('.substack');
  a.href = SUBSTACK_URL; a.target = '_blank'; a.rel = 'noopener'; $('span', a).textContent = 'Something’s cooking on...';
}

/* ---------- sign-up ---------- */
document.querySelectorAll('.signup').forEach(f => f.addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('.msg', f), input = f.elements.email, btn = $('button', f), bad = 'That email doesn’t look right. Check it and try again.';
  const fail = m => { msg.textContent = m; input.setAttribute('aria-invalid', 'true'); input.focus(); };
  if (!input.value.trim() || !input.checkValidity()) return fail(bad);
  if (!LOCAL && !SIGNUP_URL) { // never pretend an address was saved
    msg.innerHTML = 'The list opens soon. Until then, find me at <a href="https://www.instagram.com/julethebee">@julethebee</a>.';
    return;
  }
  btn.disabled = true; msg.textContent = '';
  try {
    const r = await fetch(LOCAL ? '/api/subscribe' : SIGNUP_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email: input.value }) });
    if (r.status === 422) return fail(bad);
    if (!r.ok) throw 0;
    input.removeAttribute('aria-invalid'); input.value = '';
    msg.textContent = 'You’re on the list.';
    loop();
  } catch { fail('That didn’t go through. Try again in a moment.'); }
  finally { btn.disabled = false; }
}));

/* ---------- scroll cue ---------- */
$('.cue').addEventListener('click', e => { e.preventDefault(); $('#more').scrollIntoView(); }); // no #more in the address, so a reload still plays the intro

/* ---------- go ---------- */
const settle = () => { if (motion) return; cur = tgt = S.length - 1; ink(S.length + 20); const p = S[S.length - 1]; place(p.x, p.y, 0, 0, 0); };
function init() {
  build(); aim(); cur = tgt;
  if (motion) { playIntro(); requestAnimationFrame(frame); } else settle();
  addEventListener('scroll', aim, { passive: true });
  let w = main.clientWidth, h = main.offsetHeight, timer;
  new ResizeObserver(() => {
    if (main.clientWidth === w && main.offsetHeight === h) return;
    clearTimeout(timer); timer = setTimeout(() => { w = main.clientWidth; h = main.offsetHeight; build(); aim(); cur = tgt; settle(); }, 150);
  }).observe(main);
}
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(init);
