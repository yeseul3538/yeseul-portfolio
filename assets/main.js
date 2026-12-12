/* Yeseul You — 포트폴리오 2026
   2) 메뉴  3) 첫화면 실 연출  6) 프로젝트 목록  7) 프로젝트 팝업  8) 사이드 프로젝트  9) 바닥글 연도 */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* 2) 메뉴 — 스크롤 상태, 먹색 구간 위 흰 글자, 현재 섹션 표시 */
  var nav = $('#nav');
  var hero = $('#hero');
  var contact = $('#contact');   /* 메뉴가 흰 글자로 바뀌는 먹색 구간 */
  var navLinks = $$('.nav-links a');
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); }).concat(contact);

  function onScroll() {
    var y = window.scrollY;
    var probe = y + 40;
    nav.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('on-dark', probe >= contact.offsetTop && probe < contact.offsetTop + contact.offsetHeight);
    var pos = y + window.innerHeight * 0.35;
    var current = '';
    sections.forEach(function (s) { if (s && s.offsetTop <= pos) current = '#' + s.id; });
    navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === current); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* 모바일 메뉴 — 상단 메뉴 링크를 복사해 만듭니다 */
  var burger = $('#burger');
  var mobileMenu = $('#mobileMenu');
  navLinks.concat($('.nav-cta')).forEach(function (a) {
    var m = a.cloneNode(true);
    m.className = '';
    m.addEventListener('click', function () { setMenu(false); });
    mobileMenu.appendChild(m);
  });
  function setMenu(open) {
    mobileMenu.classList.toggle('open', open);
    nav.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }
  burger.addEventListener('click', function () { setMenu(!mobileMenu.classList.contains('open')); });

  /* 3) 첫화면 배경 실 — 페이지가 열리면 한 번 저절로 진행 (스크롤과 무관)
        ① 초록·회색 두 가닥이 꼬인 끈이 오른쪽 빈 공간에서 고리를 지으며 그려짐
        ② 꼬임이 풀려 두 가닥으로 벌어졌다가 한 가닥으로 합쳐지며, 성과 카드 위에 놓인 실로 정렬
           (넓은 화면: 왼쪽 끝은 살짝 처지고 오른쪽 끝은 꼬임이 있던 위쪽으로 들려, 멈춘 화면에서도 '풀린 실'로 보임)
        ③ 각 카드로 내려가는 짧은 선과 점이 그려짐
        움직이는 동안 끈 모양은 '늘어나지 않음 + 급하게 꺾이지 않음' 규칙(rope)으로 정함 */
  var hsvg = hero && $('.hero-thread', hero);
  if (hsvg) {
    var NS = 'http://www.w3.org/2000/svg', N = 900, C1 = '#145c43', C2 = '#a3a39b', CREAM = '#f2f2ee';
    var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var lerp = function (a2, b2, t) { return a2 + (b2 - a2) * t; };
    var mk = function (tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); (parent || hsvg).appendChild(e); return e; };
    var toD = function (P) { var d = 'M'; for (var i = 0; i < P.length; i++) d += (i ? 'L' : '') + P[i][0].toFixed(1) + ' ' + P[i][1].toFixed(1); return d; };
    var resample = function (pts, n) {
      var L = [0], i, j = 0, out = [];
      for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      for (i = 0; i < n; i++) { var d = L[L.length - 1] * i / (n - 1); while (j < L.length - 2 && L[j + 1] < d) j++;
        var t = (d - L[j]) / ((L[j + 1] - L[j]) || 1); out.push([lerp(pts[j][0], pts[j + 1][0], t), lerp(pts[j][1], pts[j + 1][1], t)]); }
      return out;
    };
    var bez = function (p0, p1, p2, n) { var o = []; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t;
      o.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); } return o; };
    var smooth = function (P, w, passes) { for (var k = 0; k < passes; k++) { var o = [];
      for (var i = 0; i < P.length; i++) { var sx = 0, sy = 0, c = 0; for (var j = Math.max(0, i - w); j <= Math.min(P.length - 1, i + w); j++) { sx += P[j][0]; sy += P[j][1]; c++; } o.push([sx / c, sy / c]); }
      o[0] = P[0]; o[P.length - 1] = P[P.length - 1]; P = o; } return P; };
    var rope = {
      M: 450,
      down: function (P) { var o = []; for (var j = 0; j < rope.M; j++) o.push(P[Math.round(j * (P.length - 1) / (rope.M - 1))]); return o; },
      step: function (P, T, rmin) {
        var M = P.length, j, it;
        for (j = 0; j < M; j++) { P[j][0] += (T[j][0] - P[j][0]) * 0.32; P[j][1] += (T[j][1] - P[j][1]) * 0.32; }
        var pin = function () { P[0] = T[0].slice(); P[M - 1] = T[M - 1].slice(); }; pin();
        for (it = 0; it < 6; it++) {
          for (j = 0; j < M - 1; j++) { var rest = Math.hypot(T[j + 1][0] - T[j][0], T[j + 1][1] - T[j][1]), dx = P[j + 1][0] - P[j][0], dy = P[j + 1][1] - P[j][1], d = Math.hypot(dx, dy) || 1e-4, f = (d - rest) / d * 0.5;
            P[j][0] += dx * f; P[j][1] += dy * f; P[j + 1][0] -= dx * f; P[j + 1][1] -= dy * f; }
          for (j = 1; j < M - 1; j++) { var ax = P[j][0] - P[j - 1][0], ay = P[j][1] - P[j - 1][1], bx = P[j + 1][0] - P[j][0], by = P[j + 1][1] - P[j][1];
            var la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), turn = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)), mt = ((la + lb) / 2) / rmin;
            if (turn > mt) { var k3 = 0.5 * (turn - mt) / turn; P[j][0] += ((P[j - 1][0] + P[j + 1][0]) / 2 - P[j][0]) * k3; P[j][1] += ((P[j - 1][1] + P[j + 1][1]) / 2 - P[j][1]) * k3; } }
          pin();
        }
      },
      smoothD: function (P) { var d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
        for (var j = 1; j < P.length - 1; j++) d += 'Q' + P[j][0].toFixed(1) + ' ' + P[j][1].toFixed(1) + ' ' + ((P[j][0] + P[j + 1][0]) / 2).toFixed(1) + ' ' + ((P[j][1] + P[j + 1][1]) / 2).toFixed(1);
        var e = P[P.length - 1]; return d + 'L' + e[0].toFixed(1) + ' ' + e[1].toFixed(1); }
    };
    var G = null;
    var build = function () {
      var W = hero.clientWidth, H = hero.clientHeight, hr = hero.getBoundingClientRect();
      hsvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); while (hsvg.firstChild) hsvg.removeChild(hsvg.firstChild);
      var cards = $$('.hero-card', hero).map(function (c) { var r = c.getBoundingClientRect(); return { x: r.left - hr.left, y: r.top - hr.top, w: r.width, h: r.height }; });
      if (!cards.length) return;
      // 카드가 세로로 쌓이는 폭(태블릿·모바일)에서는 카드 왼쪽을 따라 내려가는 세로선 모양
      var narrow = W < 760 || (cards.length > 1 && cards[1].y > cards[0].y + 4), tablet = narrow && W >= 760;
      var lead = $('.hero-lead', hero).getBoundingClientRect(), lx = lead.right - hr.left;
      // 완성 모양 — 넓은 화면: 첫 카드 왼쪽 끝(살짝 처진 실 끝)에서 카드 위를 지나, 마지막 카드 오른쪽 끝에서 위로 들리며 끝남
      //             좁은 화면: 왼쪽에서 들어와 카드 왼쪽을 따라 내려감 (+ 카드로 이어지는 짧은 선)
      var yL = narrow ? null : cards[0].y - 26, fin;
      if (narrow) { var xL = Math.max(8, cards[0].x - 14); fin = [[-20, cards[0].y - 22], [xL - 12, cards[0].y - 22], [xL, cards[0].y - 10], [xL, cards[cards.length - 1].y + cards[cards.length - 1].h / 2]]; }
      else {
        var x0 = cards[0].x, xR = cards[cards.length - 1].x + cards[cards.length - 1].w;
        fin = bez([x0 + 2, yL + 14], [x0 + 8, yL], [x0 + 44, yL], 14).concat(bez([xR - 52, yL], [xR + 2, yL], [xR + 10, yL - 38], 14));
      }
      fin = resample(fin, N);
      // 시작 모양: 오른쪽 빈 공간(모바일은 제목 오른쪽 위, 태블릿은 글 오른쪽)에서 고리 두 개를 지은 꼬인 끈
      var ax0 = narrow ? (tablet ? Math.max(W * 0.45, Math.min(lx + 24, W * 0.7)) : W * 0.45) : Math.max(lx + 40, W * 0.56), ax1 = W * 0.98, ay0 = narrow ? H * 0.06 : H * 0.14, ay1 = narrow ? cards[0].y - 40 : yL - 30;
      var raw = [fin[0].slice()], cx, cy, rr;
      var add = function (x, y) { raw.push([x, y]); };
      add(ax0 - 60, ay1); add(ax0 + (ax1 - ax0) * 0.2, lerp(ay0, ay1, 0.75));
      cx = ax0 + (ax1 - ax0) * 0.32; cy = lerp(ay0, ay1, 0.55); rr = Math.min(ax1 - ax0, ay1 - ay0) * 0.16;
      for (var k = 0; k <= 40; k++) { var th = Math.PI * 0.5 + k / 40 * Math.PI * 2; add(cx + rr * Math.cos(th) * 1.3, cy - rr * Math.sin(th)); }
      add(ax0 + (ax1 - ax0) * 0.55, lerp(ay0, ay1, 0.3));
      cx = ax0 + (ax1 - ax0) * 0.7; cy = lerp(ay0, ay1, 0.45); rr *= 0.85;
      for (k = 0; k <= 40; k++) { th = Math.PI * 1.5 - k / 40 * Math.PI * 2; add(cx + rr * Math.cos(th), cy + rr * Math.sin(th) * 1.2); }
      add(ax0 + (ax1 - ax0) * 0.9, lerp(ay0, ay1, 0.75)); add(W + 30, ay0);
      var tang = resample(smooth(resample(raw, N), 6, 3), N), mid = smooth(tang.map(function (q) { return q.slice(); }), 30, 5);
      var tw = narrow ? 1.6 : 2, op = narrow ? 0.5 : 0.7;
      G = { W: W, H: H, N: N, tang: tang, mid: mid, fin: fin, tr: narrow ? 2.2 : 3, tp: narrow ? 16 : 22, sep: narrow ? 14 : 26, rmin: narrow ? 6 : 8,
        bB: mk('path', { stroke: C2, 'stroke-width': tw, opacity: op }), bA: mk('path', { stroke: C1, 'stroke-width': tw, opacity: op }),
        ticks: (narrow ? cards.map(function (c) { return [[fin[N - 1][0], c.y + c.h / 2], [c.x, c.y + c.h / 2]]; })
                       : cards.map(function (c) { return [[c.x + c.w / 2, yL], [c.x + c.w / 2, c.y]]; })).map(function (t) {
          var e = mk('path', { d: toD(t), stroke: C1, 'stroke-width': tw, opacity: op }); var l = e.getTotalLength(); e.style.strokeDasharray = l + ' ' + l; e.style.strokeDashoffset = l; e._l = l; return e; }),
        dots: [], clip: null };
      G.dots = (narrow ? cards.map(function (c) { return [c.x, c.y + c.h / 2]; }) : cards.map(function (c) { return [c.x + c.w / 2, c.y]; })).map(function (q) {
        return mk('circle', { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: narrow ? 3 : 3.5, fill: C1, stroke: CREAM, 'stroke-width': 2.5, opacity: 0 }); });
      var cp = mk('clipPath', { id: 'heroThreadClip' }, mk('defs', {})); G.clip = mk('rect', { x: -40, y: -40, width: 0, height: H + 80 }, cp);
      G.bA.setAttribute('clip-path', 'url(#heroThreadClip)'); G.bB.setAttribute('clip-path', 'url(#heroThreadClip)');
      G.PA = G.PB = null;
    };
    var render = function (t) {   // t: 0~1 전체 진행
      if (!G) return;
      var N2 = G.N, i, draw = ease(clamp01(t / 0.3)), pm = clamp01((t - 0.36) / 0.44), C = [], qs = [], qb = [];
      G.clip.setAttribute('width', ((G.W + 80) * draw).toFixed(1));
      for (i = 0; i < N2; i++) {
        var q = ease(clamp01((pm - 0.35 * i / N2) / 0.65)); qs.push(q); qb.push(ease(clamp01((pm - 0.35 * i / N2 - 0.07) / 0.65)));
        var q1 = ease(clamp01(q * 2)), q2 = ease(clamp01(q * 2 - 1));
        C.push([lerp(lerp(G.tang[i][0], G.mid[i][0], q1), G.fin[i][0], q2), lerp(lerp(G.tang[i][1], G.mid[i][1], q1), G.fin[i][1], q2)]);
      }
      var A = [], B = [], arc = 0, bump = function (x) { return Math.pow(Math.sin(Math.PI * x), 1.3); };
      for (i = 0; i < N2; i++) {
        var a0 = C[Math.max(0, i - 8)], a1 = C[Math.min(N2 - 1, i + 8)], nx = -(a1[1] - a0[1]), ny = a1[0] - a0[0], ln = Math.hypot(nx, ny) || 1;
        if (i) arc += Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]);
        var ph = arc / G.tp * 6.2832 * (1 - qs[i]) - qs[i] * 18.85, o = Math.sin(ph) * G.tr * (1 - qs[i]);
        var sa = G.sep * bump(qs[i]) * (1 + 0.35 * Math.sin(arc / 90 + qs[i] * 8)), sb = G.sep * (bump(qb[i]) + (qb[i] > 0.5 ? 0.22 * Math.sin(2 * Math.PI * qb[i]) : 0));
        nx /= ln; ny /= ln; A.push([C[i][0] + nx * (o + sa), C[i][1] + ny * (o + sa)]); B.push([C[i][0] - nx * (o + sb), C[i][1] - ny * (o + sb)]);
      }
      if (pm <= 0 || pm >= 1) { G.PA = G.PB = null; G.bA.setAttribute('d', toD(A)); G.bB.setAttribute('d', toD(B)); }
      else {
        var TA = rope.down(A), TB = rope.down(B);
        if (!G.PA) { G.PA = TA.map(function (q3) { return q3.slice(); }); G.PB = TB.map(function (q3) { return q3.slice(); }); }
        rope.step(G.PA, TA, G.rmin); rope.step(G.PB, TB, G.rmin);
        G.bA.setAttribute('d', rope.smoothD(G.PA)); G.bB.setAttribute('d', rope.smoothD(G.PB));
      }
      var tk = clamp01((t - 0.82) / 0.12);
      G.ticks.forEach(function (e) { e.style.strokeDashoffset = (e._l * (1 - tk)).toFixed(1); e.style.visibility = tk > 0 ? '' : 'hidden'; });
      var dp = clamp01((t - 0.9) / 0.1).toFixed(2);
      G.dots.forEach(function (c) { c.setAttribute('opacity', dp); });
    };
    var T0 = null, DUR = 3600, tNow = reduceMotion ? 1 : 0;
    var loop = function (ts) { if (T0 === null) T0 = ts; tNow = clamp01((ts - T0) / DUR); render(tNow); if (tNow < 1) requestAnimationFrame(loop); };
    var start = function () { build(); if (reduceMotion) render(1); else setTimeout(function () { requestAnimationFrame(loop); }, 250); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
    var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { build(); render(tNow < 1 ? tNow : 1); }, 150); });
  }

  /* 6) 프로젝트 목록 — 첫화면 카드(data-go)를 누르면 해당 프로젝트로 스크롤하고 포커스 */
  var cards = $$('.work-card');
  $$('[data-go]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var c = cards[parseInt(a.dataset.go, 10) || 0];
      if (!c) return;
      e.preventDefault();
      c.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      c.focus({ preventScroll: true });
    });
  });

  /* 7) 프로젝트 팝업 — 카드의 work-side(머리글) + work-detail(본문)을 보여줌 */
  var modal = $('#modal');
  var modalBody = $('#modalBody');
  var modalClose = $('#modalClose');
  var modalPanel = $('.modal-panel', modal);
  var lastFocused = null;

  /* 팝업 공통: 내용을 채우고 열기. 닫으면 연 버튼(카드)으로 포커스를 돌려줌 */
  function showModal(opener, content) {
    lastFocused = opener;
    dropDeck();
    modalBody.innerHTML = '';
    modalBody.appendChild(content);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalPanel.scrollTop = 0;
    modalClose.focus();
  }

  function openModal(card, opener) {
    var content = document.createDocumentFragment();
    var head = $('.work-side', card).cloneNode(true);
    $('h3', head).id = 'modalTitle';
    head.classList.add('has-deck');
    content.appendChild(head);
    var body = document.createElement('div');
    body.innerHTML = $('.work-detail', card).innerHTML;
    var made = buildDeck(body);
    content.appendChild(made.el);
    showModal(opener || card, content);
    startDeck(made);
  }

  function closeModal() {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    dropDeck();
    hideToast();
    modalBody.innerHTML = '';
    if (lastFocused) lastFocused.focus({ preventScroll: true });
  }

  /* 7-0) 쌓이는 카드 — 프로젝트 팝업 본문을 구역별 카드로 묶음. 스크롤하면 다음 카드가 앞 카드를 덮고, 지나간 카드는 제목 줄만 위에 남음.
          카드는 문제 정의·목표·역할 → 소제목(.d-label)마다 하나씩 → 결과(.d-note.accent) 순서로 자동으로 나뉨
          제목 줄을 누르면 그 카드로 이동. 화면이 좁거나 낮으면 제목을 쌓지 않고 지금 카드의 제목 한 줄만 남김 */
  var deck = null;
  var deckWatch = window.ResizeObserver ? new ResizeObserver(function () { layoutDeck(); }) : null;

  function buildDeck(body) {
    var el = document.createElement('div'), heads = [], bodies = [];
    el.className = 'deck';
    var add = function (title) {
      var i = heads.length, h = document.createElement('h4'), btn = document.createElement('button'), box = document.createElement('div');
      h.className = 'deck-head'; h.style.zIndex = 100 + i;
      btn.type = 'button'; btn.textContent = title; h.appendChild(btn);
      box.className = 'deck-body'; box.style.zIndex = i;
      el.appendChild(h); el.appendChild(box);
      heads.push(h); bodies.push(box);
    };
    add('문제 정의·목표·역할');
    Array.prototype.slice.call(body.children).forEach(function (node) {
      if (node.matches('.d-label')) { add(node.textContent.trim()); return; }
      if (node.matches('.d-note.accent')) {   /* 상자 안 제목은 카드 제목 줄로 옮김 */
        var title = $('h4', node);
        add(title.textContent.trim());
        node.removeChild(title);
      }
      bodies[bodies.length - 1].appendChild(node);
    });
    return { el: el, heads: heads, bodies: bodies, tops: [], step: 0, h: 0 };
  }

  function startDeck(made) {
    deck = made;
    layoutDeck();
    if (deckWatch) { deckWatch.observe(modalPanel); deck.bodies.forEach(function (b) { deckWatch.observe(b); }); }
  }
  function dropDeck() {
    deck = null;
    if (deckWatch) deckWatch.disconnect();
    modal.classList.remove('deck-single');
  }

  /* 카드마다 멈출 자리를 계산. 화면보다 긴 카드는 끝까지 읽은 뒤에 멈춤 */
  function layoutDeck() {
    if (!deck) return;
    var view = modalPanel.clientHeight;
    var stacked = window.innerWidth > 760 && deck.heads.length * 40 <= view * 0.35;   /* 쌓인 제목이 팝업 높이의 35%를 넘지 않을 때만 */
    modal.classList.toggle('deck-single', !stacked);
    var h = deck.h = deck.heads[0].offsetHeight, y = deck.el.offsetTop;
    deck.step = stacked ? h : 0;
    deck.heads.forEach(function (head, i) {
      var box = deck.bodies[i], size = box.offsetHeight;
      deck.tops[i] = y; y += h + size;
      head.style.top = i * deck.step + 'px';
      box.style.top = Math.min(i * deck.step + h, view - size) + 'px';
    });
    markDeck();
  }

  /* 지금 읽는 카드의 제목 줄을 표시 */
  function markDeck() {
    if (!deck) return;
    var y = modalPanel.scrollTop, view = modalPanel.clientHeight, now = 0;
    deck.tops.forEach(function (top, i) { if (top - y <= Math.max(i * deck.step, view * 0.4)) now = i; });
    if (y > 0 && y + view >= modalPanel.scrollHeight - 2) now = deck.tops.length - 1;
    deck.heads.forEach(function (head, i) {
      head.classList.toggle('is-on', i === now);
      if (i === now) head.firstChild.setAttribute('aria-current', 'true'); else head.firstChild.removeAttribute('aria-current');
    });
  }
  modalPanel.addEventListener('scroll', markDeck, { passive: true });

  function goToCard(i, smooth) {
    modalPanel.scrollTo({ top: deck.tops[i] - i * deck.step, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
  }
  /* 카드 안의 한 칸이 제목 줄 바로 아래에 오도록 이동. 카드 끝부분이면 다음 카드에 가리지 않는 데까지만 */
  function goToPart(el, smooth) {
    var box = el.closest('.deck-body'), i = deck ? deck.bodies.indexOf(box) : -1;
    if (i < 0) return;
    var scale = modalPanel.getBoundingClientRect().height / modalPanel.offsetHeight;   /* 팝업이 열리며 커지는 중이면 1보다 작음 */
    var inside = (el.getBoundingClientRect().top - box.getBoundingClientRect().top) / scale;
    var first = deck.tops[i] - i * deck.step, last = deck.tops[i] + deck.h + box.offsetHeight - modalPanel.clientHeight;
    modalPanel.scrollTo({ top: Math.min(first + inside - 24, Math.max(first, last)), behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
  }
  modalBody.addEventListener('click', function (e) {
    var head = e.target.closest('.deck-head');
    if (head && deck) goToCard(deck.heads.indexOf(head), true);
  });

  /* Tab으로 이동한 칸이 다른 카드에 덮여 있으면 보이는 자리로 스크롤 */
  var byTab = false;
  modal.addEventListener('keydown', function (e) { byTab = e.key === 'Tab'; });
  modal.addEventListener('pointerdown', function () { byTab = false; });
  modalBody.addEventListener('focusin', function (e) {
    var el = e.target, box = byTab && deck && el.closest('.deck-body');
    if (!box) return;
    requestAnimationFrame(function () {
      if (!deck || document.activeElement !== el) return;
      var i = deck.bodies.indexOf(box), r = el.getBoundingClientRect(), p = modalPanel.getBoundingClientRect();
      var next = deck.heads[i + 1];
      var bottom = next ? Math.min(p.bottom, next.getBoundingClientRect().top) : p.bottom;
      if (r.top < p.top + i * deck.step + deck.h || r.bottom > bottom) goToPart(el);
    });
  });

  /* 열린 팝업 안에서 class 이름이 같은 칸으로 이동하고, 그 안의 첫 입력(없으면 문서 이름)에 포커스 */
  function jumpTo(name, smooth) {
    var box = $('.' + name, modalBody);
    if (!box) return;
    goToPart(box, smooth);
    var first = $('input:checked', box) || $('.spec-name', box);
    if (first) first.focus({ preventScroll: true });
  }

  /* 문서(template)를 팝업에 띄움. 닫으면 opener(처음 누른 카드)로 포커스가 돌아감 */
  function openDoc(btn, opener) {
    var tpl = document.getElementById(btn.dataset.doc);
    if (tpl) showModal(opener, tpl.content.cloneNode(true));
  }

  cards.forEach(function (card) {
    card.addEventListener('click', function (e) {
      var docBtn = e.target.closest('[data-doc]');   /* 카드 안 [정의서 보기]: 프로젝트 팝업을 거치지 않고 문서로 바로 */
      if (docBtn) { openDoc(docBtn, card); return; }
      openModal(card);
      var jumpBtn = e.target.closest('[data-jump]');   /* 카드 안 [프로토타입 보기]: 팝업을 열고 그 칸으로 바로 */
      if (jumpBtn) jumpTo(jumpBtn.dataset.jump);
    });
    card.addEventListener('keydown', function (e) {
      if (e.target !== card) return;   /* 카드 안 버튼에서 누른 키는 그 버튼이 처리 */
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card); }
    });
  });

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); setMenu(false); }
  });

  /* 7-1) 핵심 역량·도구의 프로젝트 이름 링크(a.ref): 목록으로 내려가지 않고 그 프로젝트 팝업을 바로 엶.
          닫으면 누른 링크로 포커스가 돌아가 읽던 자리에서 이어 봄 */
  $$('a.ref').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var card = document.getElementById(a.getAttribute('href').slice(1));
      if (!card || !card.classList.contains('work-card')) return;
      e.preventDefault();
      openModal(card, a);
    });
  });

  /* 7-2) 주소 끝에 #project-04처럼 붙여 보낸 링크로 들어오면 그 프로젝트 팝업을 바로 띄움 */
  var hashCard = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (hashCard && hashCard.classList.contains('work-card')) {
    hashCard.scrollIntoView({ block: 'center' });
    openModal(hashCard);
  }

  /* 8) 사이드 프로젝트 — 처음 펼칠 때만 iframe 로드 */
  var spToggle = $('#spToggle');
  var spPanel = $('#spPanel');
  var spFrame = $('#spFrame');
  spToggle.addEventListener('click', function () {
    var open = spPanel.hidden;
    spPanel.hidden = !open;
    if (open && !spFrame.getAttribute('src')) spFrame.src = spFrame.dataset.src;
    spToggle.setAttribute('aria-expanded', String(open));
  });

  /* 8-1) 사이드 프로젝트 기획서 — 버튼을 누르면 template 내용을 프로젝트 팝업에 띄움 */
  var spPlanBtn = $('#spPlanBtn');
  var spPlanTpl = $('#spPlanTpl');
  if (spPlanBtn && spPlanTpl) {
    spPlanBtn.addEventListener('click', function () {
      showModal(spPlanBtn, spPlanTpl.content.cloneNode(true));
    });
  }
  /* 8-1-1) 기획 문서 바로 보기(프로젝트 섹션 머리): 정의서(data-doc)·기획서(data-plan)는 문서를 바로 띄우고,
            data-card는 그 프로젝트 팝업을 열어 data-label과 같은 이름의 카드(예: 05 '개발 명세서')로 이동 */
  var docIndex = $('.doc-index');
  if (docIndex) {
    docIndex.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.doc) { openDoc(btn, btn); return; }
      if (btn.hasAttribute('data-plan') && spPlanTpl) { showModal(btn, spPlanTpl.content.cloneNode(true)); return; }
      var card = document.getElementById(btn.dataset.card || '');
      if (!card) return;
      openModal(card, btn);
      deck.heads.forEach(function (h, i) { if (h.textContent === btn.dataset.label) goToCard(i); });
    });
  }

  /* 8-2) 프로젝트 팝업 안 문서: [정의서 보기](data-doc)는 같은 팝업에 template 문서를 띄우고,
     [돌아가기](data-doc-back)는 해당 프로젝트 팝업으로 되돌림. 닫으면 처음 누른 카드로 포커스가 돌아감 */
  modalBody.addEventListener('click', function (e) {
    var docBtn = e.target.closest('[data-doc]');
    if (docBtn) { openDoc(docBtn, lastFocused); return; }
    var jumpBtn = e.target.closest('[data-jump]');
    if (jumpBtn) { jumpTo(jumpBtn.dataset.jump, true); return; }
    var backBtn = e.target.closest('[data-doc-back]');
    if (backBtn) {
      var card = document.getElementById(backBtn.dataset.docBack);
      if (card) openModal(card);
    }
  });

  /* 기획서 목차: 주소창 해시를 바꾸지 않고 팝업 안에서만 해당 구역으로 이동 */
  modalBody.addEventListener('click', function (e) {
    var a = e.target.closest('.plan-toc a');
    if (!a) return;
    var target = $(a.getAttribute('href'), modalBody);
    if (!target) return;
    e.preventDefault();
    modalPanel.scrollTo({ top: target.offsetTop - 24, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* 8-3) 05 계산기 프로토타입 — 값을 바꿀 때마다 다시 계산하고 고객 안내 문자를 고쳐 씀. 처음 화면의 값은 index.html에 적혀 있음
          월 CMS 기준: 잔여 개월 × 월 CMS ÷ 1.1   |   장비 대금 기준: 잔여 개월 × 장비 대금 ÷ 약정월 (1.1로 나누지 않음)
          추가 청구분은 어느 쪽이든 그대로 더함. 원 미만은 반올림 */
  var won = function (n) { return Math.round(n).toLocaleString('ko-KR') + '원'; };
  var digits = function (s) { return s.replace(/[^0-9]/g, ''); };

  /* 금액 칸: 숫자만 남기고 천 단위 쉼표를 넣음(최대 7자리). 커서는 오른쪽에 남은 숫자 개수를 기준으로 제자리에 둠 */
  function formatAmount(el) {
    var rest = digits(el.value.slice(el.selectionEnd)).length;
    var d = digits(el.value).replace(/^0+/, '').slice(0, 7);
    var v = d ? (+d).toLocaleString('ko-KR') : '', pos = v.length;
    el.value = v;
    while (rest > 0 && pos > 0) { pos--; if (v[pos] !== ',') rest--; }
    if (v[pos - 1] === ',') pos--;   /* 쉼표 바로 뒤에서 지우면 커서가 제자리에 멈추므로 쉼표 앞으로 */
    el.setSelectionRange(pos, pos);
  }

  function updateCalc(form, changed) {
    var f = form.elements, range = f.used, kind = $('input[name="kind"]:checked', form);
    var term = +kind.dataset.term, byCms = kind.dataset.base === 'cms';
    var out = function (k, text) { $('[data-out="' + k + '"]', form).textContent = text; };

    if (changed === 'cms' || changed === 'price' || changed === 'extra') formatAmount(f[changed]);
    if (changed === 'month') {   /* 개월 수를 직접 입력: 약정보다 크면 약정 개월로 맞춤 */
      var m = digits(f.month.value);
      if (m) range.value = Math.min(+m, term);
      f.month.value = m && range.value;
    }
    if (changed === 'used') f.month.value = range.value;
    if (+range.max !== term) {   /* 약정 길이가 다른 유형으로 바꾸면 해지 시점의 비율을 유지 (36개월 중 18 → 12개월 중 6) */
      var keep = Math.round(range.value / range.max * term);
      range.max = term; range.value = keep;
      if (f.month.value) f.month.value = keep;
    }

    var amount = f[byCms ? 'cms' : 'price'], unitName = byCms ? '월 CMS' : '장비 대금';
    var used = +range.value, left = term - used, unit = +digits(amount.value), extra = +digits(f.extra.value);
    var ready = f.month.value !== '' && unit > 0;
    var base = byCms ? left * unit : left * unit / term;
    var net = Math.round(byCms ? base * 10 / 11 : base);   /* × 10 ÷ 11 은 ÷ 1.1 과 같음 */
    var total = net + extra;
    var step = left + '개월 × ' + won(unit) + (byCms ? '' : ' ÷ ' + term + '개월');

    $$('[data-for]', form).forEach(function (s) { s.hidden = s.dataset.for !== kind.dataset.base; });
    range.style.setProperty('--p', used / term);
    range.setAttribute('aria-valuetext', '약정 ' + term + '개월 중 ' + used + '개월 납부');
    f.month.classList.toggle('is-empty', f.month.value === '');
    amount.parentNode.classList.toggle('is-empty', !unit);
    $('.calc-copy', form).disabled = !ready;
    out('term', '약정 ' + term + '개월');
    out('left', f.month.value === '' ? '' : '잔여 ' + left + '개월');

    if (!ready) {
      var need = f.month.value === '' ? '납부 개월을' : unitName + (byCms ? '를' : '을');
      out('total', '–'); out('msg', need + ' 입력해 주세요');
      ['r1', 'r2', 'r3', 'r4'].forEach(function (k) { out(k, '–'); });
      out('sms', need + ' 입력하면 안내 문자가 여기에 정리됩니다.');
      return;
    }
    out('total', won(total));
    out('msg', left ? '부가세 제외 금액' : extra ? '약정을 모두 채워 추가 청구분만 남음' : '약정을 모두 채워 위약금 없음');
    out('r1', term + ' − ' + used + ' = ' + left + '개월');
    out('r2', step + ' = ' + won(base));
    out('r3', byCms ? won(base) + ' ÷ 1.1 = ' + won(net) : '장비 대금 기준이라 나누지 않음');
    out('r4', extra ? '+ ' + won(extra) + ' (그대로 더함)' : '없음');

    var lines = ['[해지 위약금 안내]', '안녕하세요, 사장님.', '문의하신 해지 위약금 산정 내역입니다.', '',
      (!left && extra ? '예상 청구 금액: ' : '예상 위약금: ') + won(total) + (total ? ' (부가세 제외)' : ''), '',
      '· 계약 유형: ' + $('b', kind.parentNode).textContent,
      '· 납부 개월: 약정 ' + term + '개월 중 ' + used + '개월',
      '· 잔여 개월: ' + left + '개월'];
    if (left) lines.push('· ' + unitName + ': ' + won(unit), '· 계산: ' + step + (byCms ? ' ÷ 1.1' : '') + ' = ' + won(net));
    else lines.push('· 약정 기간을 모두 채워 위약금이 없습니다.');
    if (extra) lines.push('· 추가 청구분: ' + won(extra));
    if (left) lines.push('', '차회 납부 내역에 따라 금액이 달라질 수 있습니다.');
    out('sms', lines.join('\n'));

    if (changed === 'kind') ['r2', 'r3'].forEach(function (k) {
      var dd = $('[data-out="' + k + '"]', form);
      dd.classList.remove('is-changed'); void dd.offsetWidth; dd.classList.add('is-changed');
    });
  }

  /* 토스트: 팝업 아래쪽에 잠깐 떴다가 사라지는 알림. 다시 부르면 처음부터 다시 뜸 */
  var toast = $('#toast'), toastTimer = 0;
  function showToast(text, ms, isFail) {
    hideToast();
    void toast.offsetWidth;
    toast.textContent = text;
    toast.classList.toggle('is-fail', !!isFail);
    toast.classList.add('is-on');
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, ms);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    toast.classList.remove('is-on');
    toast.textContent = '';
  }

  /* 문자 내용 복사. 브라우저가 클립보드 기능을 막으면(파일을 직접 연 경우 등) 임시 글칸을 선택해 복사 */
  function copyText(text, done) {
    var fallback = function () {
      var t = document.createElement('textarea'), back = document.activeElement, ok = false;
      t.value = text; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(t); t.select();
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      t.remove(); if (back) back.focus({ preventScroll: true });
      done(ok);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    else fallback();
  }
  modalBody.addEventListener('input', function (e) {
    var form = e.target.closest('.calc-form');
    if (form) updateCalc(form, e.target.name);
  });
  modalBody.addEventListener('click', function (e) {
    var btn = e.target.closest('.calc-copy');
    if (!btn) return;
    copyText($('.calc-sms', btn.closest('.calc-form')).textContent, function (ok) {
      if (ok) showToast('문자 내용을 복사했습니다', 2400);
      else showToast('복사하지 못했습니다. 문자 내용을 직접 선택해 주세요', 5000, true);
    });
  });
  modalBody.addEventListener('submit', function (e) { if (e.target.closest('.calc-form')) e.preventDefault(); });

  /* 9) 바닥글 연도 — 공개하는 해에 맞춰 자동으로 바뀜 */
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
})();
