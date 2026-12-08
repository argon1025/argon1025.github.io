// hero-b: 시안 B · 타이틀 빼꼼
// 세 캐릭터(스티커)가 STUDIWORK 글자 뒤에 숨어 머리만 내민다. 올리면(탭하면) 쑥 올라와 손 흔들듯 기운다.
// 층은 h1.hero-title 안에 넣어 메인 스크롤 연출(이동·흐림)을 그대로 물려받고, 글자(.fit-in)가 앞에서 가린다.
(function () {
  'use strict';
  var V = window.SWHeroVariants = window.SWHeroVariants || {};

  // 캐릭터별 자리(글자 번호: S0 T1 U2 D3 I4 W5 O6 R7 K8)와 자세.
  // rest = 평소 글자 윗선 위로 보이는 비율(그림 상자 기준, 머리 꼭대기~코), tilt = 기본 기울기(deg)
  var CFG = {
    bruce: { ch: 1, rest: 0.56, tilt: -6, phase: 0 },
    jenny: { ch: 4, rest: 0.49, tilt: 4, phase: 2.1 },
    neo: { ch: 6, rest: 0.56, tilt: -4, phase: 4.3 }
  };
  var FALLBACK_X = [0.16, 0.47, 0.72];
  var HEAD = 0.05;    // 그림 상자 안 머리 꼭대기 (비율)
  var CUT = 0.93;     // 스티커 실루엣을 평평하게 자르는 높이 (그림 아래 끝이 열려 있어 그 위에서 자른다)
  var HIDE = -0.16;   // 완전히 숨은 상태
  var DEPTH = 0.08;   // 글자 윗선 아래로 보여 줄 깊이 (em). 그 아래는 잘라 글자 사이 틈으로 몸이 새지 않게 한다
  var FADE = 0.1;     // 잘리는 선 위로 어둠에 스며들듯 흐려지는 폭 (em). 글자 사이 틈에서 단면이 딱 끊겨 보이지 않게
  var PROX = 0.07;    // 포인터가 가까우면 더 올라오는 양
  var TOP_ROOM = 52;  // 올라왔을 때 머리 위로 남길 여백 (px)

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function el(tag, cls, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  }

  function hexRgb(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    var n = m ? parseInt(m[1], 16) : 0xffffff;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // 제곱 유클리드 거리 변환 (Felzenszwalb). f: 특징 0, 나머지 큰 값. 제자리에서 바꾼다.
  function edt1(f, n, d, v, z) {
    var k = 0;
    v[0] = 0;
    z[0] = -Infinity;
    z[1] = Infinity;
    for (var q = 1; q < n; q++) {
      var s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      }
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = Infinity;
    }
    k = 0;
    for (q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
    }
  }

  function edt(f, w, h) {
    var n = Math.max(w, h);
    var g = new Float64Array(n);
    var d = new Float64Array(n);
    var v = new Int32Array(n);
    var z = new Float64Array(n + 1);
    var x;
    var y;
    for (x = 0; x < w; x++) {
      for (y = 0; y < h; y++) g[y] = f[y * w + x];
      edt1(g, h, d, v, z);
      for (y = 0; y < h; y++) f[y * w + x] = d[y];
    }
    for (y = 0; y < h; y++) {
      var o = y * w;
      for (x = 0; x < w; x++) g[x] = f[o + x];
      edt1(g, w, d, v, z);
      for (x = 0; x < w; x++) f[o + x] = d[x];
    }
  }

  // 스티커 바탕: 아바타 잉크 면을 캔버스에 그리고, 위·왼쪽·오른쪽 가장자리에서 바깥을 채워(아래는 평평한 단면)
  // 안쪽 전체를 실루엣으로 만든 뒤, 거리장으로 넓혀 흰 바탕 + 멤버 색 테두리를 칠한다. 멤버당 한 번만 한다.
  function buildSticker(svg, color, res) {
    var fillEl = svg.querySelector('.sw-avatar-fill');
    if (!fillEl || typeof Path2D === 'undefined') return null;
    var pad = Math.ceil(res * 0.07);
    var W = res + pad * 2;
    var cv = document.createElement('canvas');
    cv.width = W;
    cv.height = W;
    var c2 = cv.getContext('2d', { willReadFrequently: true });
    if (!c2) return null;
    var path = new Path2D(fillEl.getAttribute('d'));
    var k = res / 1024;
    c2.setTransform(k, 0, 0, k, pad, pad);
    c2.fillStyle = '#000';
    c2.strokeStyle = '#000';
    c2.fill(path, 'evenodd');
    c2.lineWidth = 16;          // 1024 단위. 선 사이 작은 틈을 메워 바깥 채우기가 새지 않게
    c2.lineJoin = 'round';
    c2.stroke(path);
    c2.setTransform(1, 0, 0, 1, 0, 0);
    var px = c2.getImageData(0, 0, W, W).data;
    var N = W * W;
    var lim = Math.round(pad + res * CUT) * W;
    var out = new Uint8Array(N);
    var q = new Int32Array(N);
    var qt = 0;
    var seed = function (i) {
      if (i < lim && !out[i] && px[i * 4 + 3] < 128) {
        out[i] = 1;
        q[qt++] = i;
      }
    };
    var i;
    for (i = 0; i < W; i++) seed(i);
    for (i = 0; i * W < lim; i++) {
      seed(i * W);
      seed(i * W + W - 1);
    }
    for (var qh = 0; qh < qt; qh++) {
      i = q[qh];
      var x = i % W;
      if (x > 0) seed(i - 1);
      if (x < W - 1) seed(i + 1);
      if (i >= W) seed(i - W);
      seed(i + W);
    }
    var f = new Float64Array(N);
    for (i = 0; i < N; i++) f[i] = i < lim && !out[i] ? 0 : 1e20;
    edt(f, W, W);
    var b1 = res * 0.02;   // 흰 여백
    var b2 = res * 0.054;  // 색 테두리 바깥 끝
    var rgb = hexRgb(color);
    var img = c2.createImageData(W, W);
    var d = img.data;
    for (i = 0; i < N; i++) {
      if (f[i] > (b2 + 1) * (b2 + 1)) continue;
      var dist = Math.sqrt(f[i]);
      var a = clamp(b2 - dist + 0.5, 0, 1);
      if (!a) continue;
      var w = clamp(b1 - dist + 0.5, 0, 1);
      var o = i * 4;
      d[o] = rgb[0] + (255 - rgb[0]) * w;
      d[o + 1] = rgb[1] + (255 - rgb[1]) * w;
      d[o + 2] = rgb[2] + (255 - rgb[2]) * w;
      d[o + 3] = a * 255;
    }
    c2.putImageData(img, 0, 0);
    cv.className = 'hb-sticker';
    var p = (pad / res * 100).toFixed(3) + '%';
    var size = ((1 + 2 * pad / res) * 100).toFixed(3) + '%';
    cv.style.left = '-' + p;
    cv.style.top = '-' + p;
    cv.style.width = size;
    cv.style.height = size;
    return cv;
  }

  V.b = {
    name: 'B · 타이틀 빼꼼',
    desc: '세 캐릭터가 STUDIWORK 글자 뒤에 숨어 머리만 내밀고, 올리거나 탭하면 쑥 올라와 손을 흔든다.',
    mount: function (ctx) {
      var hero = ctx.hero;
      var title = ctx.title;
      var chars = ctx.chars || [];
      var Avatar = ctx.Avatar;
      var gsap = ctx.gsap;
      var ST = ctx.ScrollTrigger;
      var reduce = !!ctx.reduce;
      var fitIn = title && title.firstElementChild;
      if (!hero || !title || !fitIn || !Avatar || !gsap) return null;
      var root = document.documentElement;

      var layer = el('span', 'hb-layer');
      layer.setAttribute('aria-hidden', 'true');
      title.appendChild(layer);

      var figs = ctx.members.map(function (m, i) {
        var cfg = CFG[m.id] || { ch: -1, rest: 0.5, tilt: 0, phase: i * 2 };
        var peek = el('span', 'hb-peek', layer);
        peek.style.setProperty('--c', m.color);
        peek.setAttribute('data-id', m.id);
        var fig = el('span', 'hb-fig', peek);
        var art = el('span', 'hb-art', fig);
        var svg = Avatar.create(m.id, { variant: 'sweep' });
        art.appendChild(svg);
        var hit = el('span', 'hb-hit', fig);
        return {
          m: m, cfg: cfg, i: i, peek: peek, fig: fig, art: art, svg: svg, hit: hit,
          chip: null, sticker: null, res: 0, on: false,
          st: { enter: 0, sink: 0, rise: 0, prox: 0, wave: 0 }
        };
      });

      // ------------------------------------------------------------ 치수
      var s = 100;          // 그림 상자 한 변 (px)
      var ext = 0;          // h1 위로 늘린 영역 (캐릭터가 h1 overflow에 잘리지 않게)
      var POP = 0.8;
      var LIFT = 0;
      var capCache = { font: '', cap: 0.72 };

      function capRatio() {
        var cs = getComputedStyle(title);
        var font = cs.fontWeight + ' 100px ' + cs.fontFamily;
        if (capCache.font === font) return capCache.cap;
        var cap = 0.72;
        try {
          var c2 = document.createElement('canvas').getContext('2d');
          c2.font = font;
          var mt = c2.measureText('T');
          if (mt.actualBoundingBoxAscent > 0) cap = mt.actualBoundingBoxAscent / 100;
        } catch (e) { /* 기본값 */ }
        capCache = { font: font, cap: cap };
        return cap;
      }

      // 글자 상자 위에서 기준선까지 (px): 같은 글꼴·행간의 보이지 않는 줄에 높이 0 표식을 놓아 잰다
      function baseline() {
        var p = el('span', 'hb-probe', title);
        p.appendChild(document.createTextNode('T'));
        var mark = el('i', '', p);
        var y = mark.offsetTop;
        title.removeChild(p);
        return y;
      }

      // 캐릭터가 올라올 자리 위쪽에 겹치는 요소(상단 줄, 목차)의 아래 끝 (hero 기준)
      function ceilingAt(x0, x1) {
        var top = 0;
        var obs = [hero.querySelector('.hero-top')];
        var mid = hero.querySelector('.hero-mid');
        if (mid) obs = obs.concat(Array.prototype.slice.call(mid.children));
        obs.forEach(function (o) {
          if (!o || !o.offsetHeight || o.offsetParent !== hero) return;
          var l = o.offsetLeft;
          var r = l + o.offsetWidth;
          if (r > x0 && l < x1) top = Math.max(top, o.offsetTop + o.offsetHeight);
        });
        return top;
      }

      function measure() {
        var fs = parseFloat(getComputedStyle(title).fontSize) || 100;
        var vw = root.clientWidth;
        var narrow = vw <= 768;
        POP = narrow ? 0.84 : 0.8;
        LIFT = narrow ? 0.1 : 0;
        var tw = title.clientWidth;
        // 글자 윗선 (h1 위 끝 기준). ext는 padding-top과 음수 margin이 상쇄해 hero 기준 위치는 바뀌지 않는다
        var capInH1 = fitIn.offsetTop + (chars[0] ? chars[0].offsetTop : 0) + baseline() - capRatio() * fs;
        var capHero = title.offsetTop + capInH1;
        var target = narrow ? Math.max(fs * 1.05, Math.min(140, vw * 0.3)) : fs * 1.3;
        var xs = figs.map(function (f) {
          var c = chars[f.cfg.ch];
          return c ? fitIn.offsetLeft + c.offsetLeft + c.offsetWidth / 2 : tw * FALLBACK_X[f.i];
        });
        // 올라왔을 때 머리가 목차나 상단 줄에 닿지 않도록 크기를 줄인다
        var room = Infinity;
        xs.forEach(function (x) {
          var half = Math.max(target * 0.24, 44);
          var ceil = ceilingAt(title.offsetLeft + x - half, title.offsetLeft + x + half);
          room = Math.min(room, capHero - ceil);
        });
        s = Math.round(clamp((room - TOP_ROOM) / (POP - HEAD), target * 0.55, target));
        var newExt = Math.ceil(s * (POP + 0.08) + TOP_ROOM);
        capInH1 += newExt - ext;
        ext = newExt;
        title.style.setProperty('--hb-ext', ext + 'px');
        layer.style.height = (capInH1 + DEPTH * fs).toFixed(1) + 'px';
        layer.style.setProperty('--hb-fade', (FADE * fs).toFixed(1) + 'px');
        figs.forEach(function (f, i) {
          var x = clamp(xs[i], s * 0.4, tw - s * 0.4);
          f.peek.style.left = (x - s / 2).toFixed(1) + 'px';
          f.peek.style.top = capInH1.toFixed(1) + 'px';
          f.peek.style.width = s + 'px';
          f.peek.style.height = s + 'px';
        });
        stickers();
        if (reduce) renderAll(0);
      }

      // ------------------------------------------------------------ 스티커 바탕 (크기가 크게 늘 때만 다시 만든다)
      var stickerTimer = 0;
      function stickers(now) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        var need = clamp(Math.round(s * dpr / 32) * 32, 192, 768);
        var todo = figs.filter(function (f) { return !f.res || need > f.res * 1.25; });
        if (!todo.length) return;
        if (!now && figs.every(function (f) { return f.res; })) {
          clearTimeout(stickerTimer);
          stickerTimer = setTimeout(function () { stickers(true); }, 250);
          return;
        }
        todo.forEach(function (f) {
          var cv = null;
          try {
            cv = buildSticker(f.svg, f.m.color, need);
          } catch (e) { cv = null; }
          f.res = need;
          if (f.sticker) f.sticker.remove();
          f.sticker = cv;
          if (cv) f.fig.insertBefore(cv, f.art);
          f.fig.classList.toggle('is-flat', !cv);
        });
      }

      // ------------------------------------------------------------ 그리기
      var sinkTrig = !reduce && ST ? ST.create({
        trigger: hero,
        start: 'top top',
        end: function () { return '+=' + Math.round(hero.offsetHeight * 0.22); },
        invalidateOnRefresh: true
      }) : null;
      var pointer = null;

      function render(f, time) {
        var st = f.st;
        var c = f.cfg;
        var rest = c.rest + LIFT;
        var base = rest + st.prox * PROX;
        var h = base + st.rise * (POP - base);
        var vis = st.enter * (1 - st.sink);
        var bob = reduce ? 0 : Math.sin(time * 1.6 + c.phase) * 0.012;
        h = HIDE + (h + bob - HIDE) * vis;
        var wave = st.wave > 0 && st.wave < 1 ? Math.sin(st.wave * Math.PI * 5) * 7 * (1 - st.wave) : 0;
        var rot = c.tilt * (1 - 0.55 * st.rise) + wave + (reduce ? 0 : Math.sin(time * 1.1 + c.phase * 1.3) * 1.1);
        f.fig.style.transform = 'translate3d(0,' + (-h * 100).toFixed(3) + '%,0) rotate(' + rot.toFixed(2) + 'deg)';
      }

      function renderAll(time) {
        figs.forEach(function (f) { render(f, time); });
      }

      function frame(time) {
        var sinkTo = sinkTrig ? sinkTrig.progress : 0;
        // 위치를 모두 읽은 뒤 쓴다
        var near = figs.map(function (f) {
          if (!pointer) return 0;
          var r = f.peek.getBoundingClientRect();
          var dx = pointer.x - (r.left + r.width / 2);
          var dy = pointer.y - (r.top - s * 0.2);
          var t = clamp(1 - Math.sqrt(dx * dx + dy * dy) / (s * 1.3), 0, 1);
          return t * t * (3 - 2 * t);
        });
        figs.forEach(function (f, i) {
          var st = f.st;
          st.sink += (sinkTo - st.sink) * 0.3;
          if (Math.abs(sinkTo - st.sink) < 1e-4) st.sink = sinkTo;
          st.prox += (near[i] - st.prox) * 0.1;
          render(f, time);
        });
      }

      var running = false;
      var onScreen = true;
      function setRun() {
        var want = onScreen && !reduce;
        if (want === running) return;
        running = want;
        if (want) gsap.ticker.add(frame);
        else gsap.ticker.remove(frame);
      }
      if (typeof IntersectionObserver !== 'undefined') {
        new IntersectionObserver(function (es) {
          onScreen = es[es.length - 1].isIntersecting;
          setRun();
        }).observe(hero);
      }

      // ------------------------------------------------------------ 상호작용
      function pop(f, on) {
        if (f.on === on) return;
        f.on = on;
        f.peek.classList.toggle('is-on', on);
        if (f.chip) f.chip.classList.toggle('hb-on', on);
        if (reduce) {
          f.st.rise = on ? 1 : 0;
          render(f, 0);
          return;
        }
        gsap.to(f.st, { rise: on ? 1 : 0, duration: on ? 0.6 : 0.55, ease: on ? 'back.out(1.6)' : 'power3.inOut', overwrite: 'auto' });
        if (on) wave(f);
      }

      function wave(f) {
        if (reduce) return;
        gsap.fromTo(f.st, { wave: 0 }, { wave: 1, duration: 1.1, ease: 'none', overwrite: 'auto' });
      }

      var lastType = 'mouse';
      var isMouse = function (e) { return e.pointerType === 'mouse' || e.pointerType === 'pen'; };
      var toggle = function (f) {
        figs.forEach(function (g) { pop(g, g === f ? !f.on : false); });
      };

      figs.forEach(function (f) {
        f.hit.addEventListener('pointerenter', function (e) { if (isMouse(e)) pop(f, true); });
        f.hit.addEventListener('pointerleave', function (e) { if (isMouse(e)) pop(f, false); });
        f.hit.addEventListener('click', function () {
          if (lastType === 'touch') toggle(f);
          else wave(f);
        });
      });

      // 아래 칩에 올리거나 탭해도 해당 캐릭터가 올라온다
      Array.prototype.forEach.call(hero.querySelectorAll('.chip'), function (chip) {
        var name = chip.textContent.trim().toLowerCase();
        var f = figs.filter(function (g) { return g.m.name.toLowerCase() === name; })[0];
        if (!f) return;
        f.chip = chip;
        chip.style.setProperty('--hb-c', f.m.color);
        chip.addEventListener('pointerenter', function (e) { if (isMouse(e)) pop(f, true); });
        chip.addEventListener('pointerleave', function (e) { if (isMouse(e)) pop(f, false); });
        chip.addEventListener('click', function () { if (lastType === 'touch') toggle(f); });
      });

      document.addEventListener('pointerdown', function (e) {
        lastType = e.pointerType || 'mouse';
        if (isMouse(e)) return;
        var t = e.target;
        if (t && t.closest && (t.closest('.hb-hit') || t.closest('.chip'))) return;
        figs.forEach(function (g) { pop(g, false); });
      }, { passive: true, capture: true });

      if (!reduce) {
        hero.addEventListener('pointermove', function (e) {
          pointer = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null;
        }, { passive: true });
        hero.addEventListener('pointerleave', function () { pointer = null; }, { passive: true });
      }

      // ------------------------------------------------------------ 크기 변화
      // 메인의 fitAll이 먼저 등록돼 있어 resize·글꼴 로드 때 글자 크기가 바뀐 뒤 여기서 다시 잰다
      window.addEventListener('resize', measure);
      if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', measure);
      if (ST && ST.addEventListener) ST.addEventListener('refresh', measure);

      measure();
      renderAll(0);
      setRun();

      return {
        // 인트로가 있으면 메인이 이 타임라인을 글자가 올라오는 시점에 끼워 넣고, 없으면 바로 재생된다
        enter: function () {
          if (reduce) {
            figs.forEach(function (f) {
              f.st.enter = 1;
              Avatar.show(f.svg);
            });
            renderAll(0);
            return null;
          }
          var tl = gsap.timeline();
          figs.forEach(function (f, i) {
            var at = 0.3 + i * 0.16;
            var draw = Avatar.draw ? Avatar.draw(f.svg, { duration: 0.85, fillDuration: 0.15 }) : null;
            if (draw) tl.add(draw, at - 0.05);
            tl.to(f.st, { enter: 1, duration: 0.95, ease: 'back.out(1.8)' }, at)
              .fromTo(f.st, { wave: 0 }, { wave: 1, duration: 1.1, ease: 'none', immediateRender: false }, at + 0.25);
          });
          return tl;
        }
      };
    }
  };
})();
