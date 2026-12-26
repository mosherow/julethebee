// When the book goes on sale, paste the shop link here and the button becomes "Order the book".
const ORDER_URL = '';
// Where sign-ups go on the public site: paste a form service's address (Formspree, for example).
// On this Mac, server.py saves them to a file instead.
const SIGNUP_URL = '';
const LOCAL = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.local$/.test(location.hostname);

const $ = (s, r = document) => r.querySelector(s);
const main = $('#page'), svg = $('.line'), bee = $('.bee'), intro = $('.intro');
const motion = document.documentElement.classList.contains('motion');
const NS = 'http://www.w3.org/2000/svg';
const STEP = 7, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- the ink line: one stroke from the logo to the email box ---------- */
let S = [], segs = [], shown = [], cur = 0, tgt = 0, small = false;

const rect = el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
// position of a point (0..1) inside an object-fit: cover photo
function inPhoto(img, u, v) {
  const r = rect(img), nw = +img.getAttribute('width'), nh = +img.getAttribute('height');
  const k = Math.max(r.w / nw, r.h / nh), [px, py] = getComputedStyle(img).objectPosition.split(' ').map(parseFloat);
  return [r.x + (r.w - nw * k) * px / 100 + u * nw * k, r.y + (r.h - nh * k) * py / 100 + v * nh * k];
}
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

function waypoints() {
  const W = main.clientWidth, vh = innerHeight, P = [];
  const at = (x, y, key) => P.push({ x, y, key });
  const wm = rect($('.wordmark')), strip = rect($('.strip')), little = rect($('.little')), lot = rect($('.lot'));
  const ah = rect($('.about h2')), pasta = rect($('.pasta')), fig = rect($('.about figure'));
  const bh = rect($('.back h2')), bp = rect($('.back-photo')), bk = rect($('.book')), b3 = rect($('.stage'));
  const jr = rect($('.join-row')), jimg = rect($('.join>img')), f = rect($('.big .field'));
  // whisking: loops that widen as they travel
  const whisk = (x, y, r, n, dx) => { for (let i = 0; i <= n * 6; i++) { const a = Math.PI / 2 - i / 6 * 2 * Math.PI; at(x + dx * i / 6 + Math.cos(a) * r, y + Math.sin(a) * r * .8 - r * .8); } };

  at(wm.x + wm.w * .325, wm.y + wm.h * .17, vh * .5 + 8);
  if (small) {
    at(W * .8, wm.y + wm.h * .1); at(W * .93, wm.y + wm.h * 1.2);
    at(W + 30, strip.y + strip.h + 20, strip.y + strip.h + 30);
    at(W * .74, little.y - 40); at(W * .6, little.y + 34);
    whisk(W * .56, little.y + little.h + vh * .12, 30, 3, 34);
    at(W * .9, lot.y - 40, lot.y - 20); at(W * .93, lot.y + lot.h * .5); at(W * .7, lot.y + lot.h + 30, lot.y + lot.h + 40);
    at(W * .12, ah.y - 24); at(-30, ah.y + ah.h * .6); at(W * .06, pasta.y + 40, pasta.y + 40);
    at(W * .04, pasta.y + pasta.h * .6); at(-40, fig.y); at(-40, fig.y + fig.h + 10);
    at(W * .4, fig.y + fig.h + 56, fig.y + fig.h + 30); at(W * .93, bh.y - 20); at(W * .95, bh.y + bh.h * .6);
  } else {
    at(wm.x + wm.w * .75, wm.y - 6); at(W * .665, wm.y + wm.h * .45);
    at(W * .675, strip.y * .7); at(W * .61, strip.y + 6); at(W * .53, strip.y + strip.h, strip.y + strip.h);
    at(W * .5, little.y - vh * .1); at(W * .3, little.y - 6);
    whisk(W * .3, little.y + vh * .17, 66, 5, 62);
    at(W * .78, little.y + 30); at(W * .95, lot.y - 10, lot.y + 10);
    at(W * .955, lot.y + lot.h * .5); at(W * .8, lot.y + lot.h + 50, lot.y + lot.h + 50);
    at(W * .42, ah.y - 6); at(W * .1, ah.y + 22); at(W * .02, ah.y + ah.h * .55); at(W * .06, ah.y + ah.h + 70, ah.y + ah.h + 60);
    at(W * .42, ah.y + ah.h + 110); at(W * .44, pasta.y + pasta.h * .85); at(fig.x + fig.w + 60, fig.y + fig.h * .5);
    at(fig.x + fig.w + 80, fig.y + fig.h - 60, fig.y + fig.h - 60);
    at(W * .72, bh.y - vh * .06); at(W * .93, bh.y + bh.h * .35); at(W * .8, bh.y + bh.h * .85, bh.y + bh.h * .85);
  }
  const lap = $('.back-photo img');
  at(W * .5, bp.y - 26); at(W * .22, bp.y - 10);
  at(...inPhoto(lap, .115, .3), bp.y + bp.h * .5);          // what she's laughing at
  at(-70, bp.y + bp.h * .42); at(-90, bp.y + bp.h * .8);
  at(W * .1, bk.y + vh * .08, bk.y + vh * .1);
  at(b3.x + b3.w * .5, b3.y - (small ? 46 : 64), b3.y + b3.h * .3); // over the top of the book
  if (small) { at(W * .95, b3.y + b3.h * .4); at(W * .9, b3.y + b3.h + vh * .07); at(W * .3, b3.y + b3.h + vh * .06); at(-40, bk.y + bk.h - 200); at(W * .3, bk.y + bk.h - 40, bk.y + bk.h - 40); }
  else { at(W * .53, b3.y + b3.h * .1); at(W * .8, bk.y + vh * .07); at(W * .97, b3.y + b3.h * .5); at(W * .8, bk.y + bk.h - vh * .09); at(W * .55, bk.y + bk.h - 50, bk.y + bk.h - 50); }
  at(W * .45, jimg.y + jimg.h * .5);                        // slips behind the photo
  const y = f.y + f.h - 2;
  at(W * (small ? .12 : .45), jr.y + (small ? 12 : 30), jr.y);
  if (small) { at(-26, jr.y + 60); at(-24, y - 40); at(f.x + 20, y); }
  else { at(W * .455, y - 50); at(f.x + 24, y); }
  at(f.x + f.w * .45, y);
  const btn = rect($('.big button')); at(btn.x - (small ? 62 : 90), y - 1); at(btn.x - (small ? 34 : 52), y - (small ? 38 : 50), y + 60);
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
      if (carry >= STEP) { S.push(p); carry = 0; }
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
  const base = small ? 5 : 8, bk = rect($('.book')), strip = rect($('.strip')), heroEnd = strip.y, frag = document.createDocumentFragment();
  const edge = S.map((p, i) => {
    const q = S[Math.min(i + 1, S.length - 1)], o = S[Math.max(i - 1, 0)], l = Math.hypot(q.x - o.x, q.y - o.y) || 1;
    const w = base * (.72 + .3 * Math.sin(i * .041) + .18 * Math.sin(i * .11 + 2)) / 2, n = [-(q.y - o.y) / l, (q.x - o.x) / l];
    const a = w + (rnd() - .5) * base * .3, b = w + (rnd() - .5) * base * .3;
    return [p.x + n[0] * a, p.y + n[1] * a, p.x - n[0] * b, p.y - n[1] * b, n, w];
  });
  segs = []; shown = [];
  for (let i = 0; i < S.length - 1; i++) {
    const e = edge[i], g = edge[i + 1], j = () => (rnd() - .5) * base * .32;
    const mid = (k, s) => { const w = (e[5] + g[5]) / 2 + j(); return [(S[i].x + S[i + 1].x) / 2 + s * e[4][0] * w, (S[i].y + S[i + 1].y) / 2 + s * e[4][1] * w]; };
    const p = document.createElementNS(NS, 'path'), f = v => v.toFixed(1);
    const pts = [[e[0], e[1]], mid(0, 1), [g[0], g[1]], [g[2], g[3]], mid(0, -1), [e[2], e[3]]];
    p.setAttribute('d', 'M' + pts.map(q => q.map(f).join(' ')).join('L') + 'Z');
    const c = S[i].y > bk.y && S[i].y < bk.y + bk.h ? '#fff' : '#000';
    p.setAttribute('fill', c); p.setAttribute('stroke', c); p.setAttribute('stroke-width', .6);
    p.style.display = 'none'; p.off = (small && S[i].y < heroEnd + strip.h) || i < 14;
    frag.append(p); segs.push(p); shown.push(false);
  }
  svg.append(frag);
  from = 0; to = segs.length; aim();
}
let from = 0, to = 0;
function ink(n) { // solid up to a gap behind the bee, then dots, as in the logo
  const solid = n - (small ? 9 : 14), dots = n - (small ? 4 : 6);
  const a = Math.max(0, Math.min(from, Math.floor(solid) - 2)), b = Math.min(segs.length, Math.max(to, Math.ceil(dots) + 1));
  for (let i = a; i < b; i++) {
    const on = !segs[i].off && (i < solid || (i < dots && i % 3 === 0));
    if (on !== shown[i]) { segs[i].style.display = on ? '' : 'none'; shown[i] = on; }
  }
  from = Math.floor(solid) - 2; to = Math.ceil(dots) + 1;
}
function aim() {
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
const drawBook = inker($('.cover-b canvas'));

function playIntro() {
  if (!motion || scrollY > 40 || location.hash) { intro.classList.add('done'); return; }
  const hero = $('.hero'), b = $('.intro-b'), draw = inker(b);
  const vb = VB;
  const w = Math.min(innerWidth * .78, innerHeight * .72 * vb.w / vb.h), k = w / vb.w, h = vb.h * k;
  const x0 = (innerWidth - w) / 2, y0 = (innerHeight - h) / 2;
  Object.assign(b.style, { width: w + 'px', height: h + 'px', left: x0 + 'px', top: y0 + 'px' });
  hero.classList.add('playing'); hold = true;
  let start = 0, phase = 0, lx = 0, ly = 0, sx, sy;
  const D = 2500, M = 1000, ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const finish = () => {
    if (phase === 2) return; phase = 2; hold = false; px = bx; py = by;
    hero.classList.remove('playing'); intro.classList.add('reveal', 'done');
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
      const x = sx + (S[0].x - sx) * v, y = sy + (S[0].y - sy) * v;
      place(x, y, x - lx, y - ly, t); lx = x; ly = y; bx = x; by = y;
      if (e > D + M) return finish();
    }
    requestAnimationFrame(step);
  })(performance.now());
}

/* ---------- scroll: book turns and its B gets inked ---------- */
const book = $('.book3d'), stage = $('.stage');
function onScroll() {
  aim();
  const r = stage.getBoundingClientRect(), v = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
  if (motion) { book.style.setProperty('--ry', 46 - v * 44 + 'deg'); }
  drawBook(motion ? clamp((v - .22) / .33, 0, 1) : 1);
}

/* ---------- sign-up ---------- */
const list = $('.big'), bookBtn = $('#book-btn');
if (ORDER_URL) { bookBtn.href = ORDER_URL; bookBtn.textContent = 'Order the book'; }
else bookBtn.addEventListener('click', e => {
  e.preventDefault(); list.elements.book.checked = true;
  list.scrollIntoView({ block: 'center', behavior: motion ? 'smooth' : 'auto' });
  list.elements.email.focus({ preventScroll: true });
});
document.querySelectorAll('.signup').forEach(f => f.addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('.msg', f), input = f.elements.email, btn = $('button', f), bad = 'That email doesn’t look right. Check it and try again.';
  const fail = m => { msg.textContent = m; input.setAttribute('aria-invalid', 'true'); input.focus(); };
  if (!input.value.trim() || !input.checkValidity()) return fail(bad);
  if (!LOCAL && !SIGNUP_URL) { // never pretend an address was saved
    msg.innerHTML = 'The list opens soon. Until then, find me at <a href="https://www.instagram.com/jule.thebee">@jule.thebee</a>.';
    return;
  }
  btn.disabled = true; msg.textContent = '';
  try {
    const book = !!f.elements.book?.checked;
    const r = await fetch(LOCAL ? '/api/subscribe' : SIGNUP_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email: input.value, book }) });
    if (r.status === 422) return fail(bad);
    if (!r.ok) throw 0;
    input.removeAttribute('aria-invalid'); input.value = '';
    msg.textContent = book ? 'You’re on the list, and in line for the book.' : 'You’re on the list.';
    loop();
  } catch { fail('That didn’t go through. Try again in a moment.'); }
  finally { btn.disabled = false; }
}));

/* ---------- go ---------- */
const settle = () => { if (motion) return; cur = tgt = S.length - 1; ink(S.length + 20); const p = S[S.length - 1]; place(p.x, p.y, 0, 0, 0); };
function init() {
  build(); onScroll(); cur = tgt;
  if (motion) { playIntro(); requestAnimationFrame(frame); } else settle();
  addEventListener('scroll', onScroll, { passive: true });
  let w = main.clientWidth, h = main.offsetHeight, timer;
  new ResizeObserver(() => {
    if (main.clientWidth === w && main.offsetHeight === h) return;
    clearTimeout(timer); timer = setTimeout(() => { w = main.clientWidth; h = main.offsetHeight; build(); onScroll(); cur = tgt; settle(); }, 150);
  }).observe(main);
}
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(init);
