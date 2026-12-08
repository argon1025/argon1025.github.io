/* STUDIWORK 프로젝트 상세 보기 — 시안 4종을 한 모듈로 제공한다.
 *   a 풀스크린 케이스 스터디 · b 라이트박스 슬라이더 · c 카드 확장(shared element) · d 사이드 드로어
 *
 *   SWDetail.open(index, { variant, from, meta, lenis, resolve, opener })
 *   SWDetail.close() · SWDetail.isOpen() · SWDetail.variants
 *
 * - DATA(프로젝트별 이미지 목록과 캡션)는 scripts/build_detail_images.py가 다시 쓴다. 그 구간은 직접 고치지 않는다.
 * - 이미지 경로는 이 스크립트 위치 기준(assets/detail/)이라 index.html과 review/detail.html 양쪽에서 그대로 쓴다.
 * - 전역 gsap이 있으면 전환에 쓰고, 없거나 prefers-reduced-motion이면 전환 없이 바로 열고 닫는다.
 * - resolve(i) → { from, meta }를 넘기면 이전·다음 프로젝트로 넘어갈 때 그 카드의 메타와 위치를 쓴다(선택).
 * - 스타일은 detail.css(클래스 접두사 swd-).
 */
(() => {
  'use strict';
  if (window.SWDetail) return;

  // @data:start — scripts/build_detail_images.py가 이 구간을 다시 쓴다
  const DATA = [
    { no: "01", slug: "pindirect", items: [
      {"file": "01-pindirect-01", "kind": "cover", "caption": "핀다이렉트 리뉴얼 · 셀프 개통"},
      {"file": "01-pindirect-02", "kind": "summary", "caption": "핀다이렉트 리뉴얼 · 셀프 개통"},
      {"file": "01-pindirect-03", "kind": "detail0", "caption": "핀다이렉트 셀프 개통"},
      {"file": "01-pindirect-04", "kind": "detail1", "caption": "핀다이렉트 주요 화면"}
    ] },
    { no: "02", slug: "kiwiplay", items: [
      {"file": "02-kiwiplay-01", "kind": "cover", "caption": "키위플레이+ 보호자 앱"},
      {"file": "02-kiwiplay-02", "kind": "summary", "caption": "키위플레이+ 보호자 앱"},
      {"file": "02-kiwiplay-03", "kind": "detail0", "caption": "키위플레이+ 하단 탭 개편"},
      {"file": "02-kiwiplay-04", "kind": "detail1", "caption": "키위플레이+ 주요 화면"}
    ] },
    { no: "03", slug: "kt-senior", items: [
      {"file": "03-kt-senior-01", "kind": "cover", "caption": "KT 맘편안폰3 시니어 앱"},
      {"file": "03-kt-senior-02", "kind": "summary", "caption": "KT 맘편안폰3 시니어 앱"},
      {"file": "03-kt-senior-03", "kind": "detail1", "caption": "KT 맘편안폰3 시니어 홈"},
      {"file": "03-kt-senior-04", "kind": "detail2", "caption": "KT 맘편안폰3 보호자 연결"}
    ] },
    { no: "04", slug: "kiinrap", items: [
      {"file": "04-kiinrap-01", "kind": "cover", "caption": "KIINRAP 랩 배틀 SNS"},
      {"file": "04-kiinrap-02", "kind": "summary", "caption": "KIINRAP 랩 배틀 SNS"},
      {"file": "04-kiinrap-03", "kind": "detail1", "caption": "KIINRAP 배틀 흐름"},
      {"file": "04-kiinrap-04", "kind": "detail2", "caption": "KIINRAP 녹음 랭킹"}
    ] },
    { no: "05", slug: "kiwi-dashboard", items: [
      {"file": "05-kiwi-dashboard-01", "kind": "cover", "caption": "키위 대시보드"},
      {"file": "05-kiwi-dashboard-02", "kind": "summary", "caption": "키위 대시보드"},
      {"file": "05-kiwi-dashboard-03", "kind": "detail1", "caption": "대시보드 실시간 지표"},
      {"file": "05-kiwi-dashboard-04", "kind": "detail2", "caption": "대시보드 품질 매출"}
    ] },
    { no: "06", slug: "little-friends", items: [
      {"file": "06-little-friends-01", "kind": "cover", "caption": "리틀프렌즈 안심알리미"},
      {"file": "06-little-friends-02", "kind": "summary", "caption": "리틀프렌즈 안심알리미"},
      {"file": "06-little-friends-03", "kind": "detail1", "caption": "리틀프렌즈 알림톡 흐름"},
      {"file": "06-little-friends-04", "kind": "detail2", "caption": "리틀프렌즈 보호자 앱"}
    ] },
    { no: "07", slug: "moji", items: [
      {"file": "07-moji-01", "kind": "cover", "caption": "모지 MOJI 브랜딩"},
      {"file": "07-moji-02", "kind": "detail1", "caption": "모지 로고"},
      {"file": "07-moji-03", "kind": "detail2", "caption": "모지 그래픽 · 앱 아이콘"}
    ] },
    { no: "08", slug: "hubl", items: [
      {"file": "08-hubl-01", "kind": "cover", "caption": "허블 HUBL 리브랜딩"},
      {"file": "08-hubl-02", "kind": "detail1", "caption": "허블 제안서 TYPE A"},
      {"file": "08-hubl-03", "kind": "detail2", "caption": "허블 제안서 TYPE B"}
    ] },
    { no: "09", slug: "avocado", items: [
      {"file": "09-avocado-01", "kind": "cover", "caption": "아보카도 단어장 앱"},
      {"file": "09-avocado-02", "kind": "detail1", "caption": "아보카도 브랜드 · 시스템"},
      {"file": "09-avocado-03", "kind": "detail2", "caption": "아보카도 시작 흐름"},
      {"file": "09-avocado-04", "kind": "detail3", "caption": "아보카도 학습 화면"}
    ] }
  ];
  // @data:end

  // index.html 카드에서 옮긴 기본 메타. open()에 meta를 넘기면 그 값이 우선한다.
  const FALLBACK = [
    { title: '핀다이렉트', sub: '서비스 리뉴얼 런칭', platform: 'Web', period: '2022.02 – 2022.08', note: ['STAGEFIVE a kakao company', '디자인 80% · UX/UI · 디자인 시스템 · 개발'], color: '#151515' },
    { title: '키위플레이+', sub: '앱 사용성 개선', platform: 'Android · iOS', period: '2021.08 – 2022.02', note: ['STAGEFIVE a kakao company', '디자인 90% · UX/UI · 프로토타이핑'], color: '#6d99ff' },
    { title: 'KT 맘편안폰3', sub: '시니어앱 사용성 개선', platform: 'Android', period: '2024.03 – 2024.08', note: ['Freelancer', '서비스 기획 90% · UI 디자인 100%'], color: '#925ef0' },
    { title: 'KIINRAP', sub: '랩 배틀 SNS', platform: 'Android · iOS', period: '2020.09 – 2020.11', note: ['IDID / Hi-Lite Records', 'UX/UI 디자인 90%'], color: '#210f08' },
    { title: '키위 대시보드', sub: '서비스 관제 웹', platform: 'Web', period: '2019.01 – 2019.05', note: ['KIWIPLUS a kakao company', '대시보드 UX/UI 100%'], color: '#4c3f20' },
    { title: '리틀프렌즈', sub: '안심알리미', platform: 'Android · iOS · Web', period: '2020.03 – 2020.06', note: ['KIWIPLUS a kakao company', '웹·앱 UX/UI 디자인 100%'], color: '#35dcd2' },
    { title: '모지 MOJI', sub: '통신 플랫폼 브랜딩', platform: 'Brand · App Icon', period: '2026', note: ['리브랜딩 제안', '브랜드 진단 · 네이밍 · 비주얼 아이덴티티'], color: '#2a2a2a' },
    { title: '허블 HUBL', sub: '통신 플랫폼 리브랜딩', platform: 'Brand · App Icon', period: '2026', note: ['리브랜딩 제안', '브랜드 진단 · 네이밍 · 비주얼 아이덴티티'], color: '#003eff' },
    { title: '아보카도', sub: '단어장 앱 브랜딩·UI', platform: 'iOS · Android', period: '2026', note: ['브랜딩 · 앱 UI/UX', 'UX 리서치 · 브랜딩 · UI 디자인 · 디자인 시스템'], color: '#151515' }
  ];

  const VARIANTS = [
    { id: 'a', name: '풀스크린 케이스 스터디' },
    { id: 'b', name: '라이트박스 슬라이더' },
    { id: 'c', name: '카드 확장' },
    { id: 'd', name: '사이드 드로어' }
  ];

  /* ---------- 기본 도구 ---------- */

  const TOTAL = DATA.length;
  const IDS = VARIANTS.map((v) => v.id);
  const BASE = (() => {
    const s = document.currentScript;
    try {
      return s && s.src ? new URL('detail/', s.src).href : 'assets/detail/';
    } catch (e) {
      return 'assets/detail/';
    }
  })();
  const media = (q) => (window.matchMedia ? window.matchMedia(q) : { matches: false });
  const reduced = media('(prefers-reduced-motion: reduce)');
  const narrow = media('(max-width: 768px)');
  const G = () => window.gsap;
  const motion = () => typeof window.gsap !== 'undefined' && !reduced.matches;
  const wrap = (i) => ((i % TOTAL) + TOTAL) % TOTAL;
  const pad2 = (n) => String(n).padStart(2, '0');
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  const ICON = {
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
  };

  // h('div', { class, text, html, onclick, ...attrs }, ...children)
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach((k) => {
        const v = props[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v; // 정적 SVG 아이콘에만 쓴다
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    kids.flat(2).forEach((c) => {
      if (c == null || c === false) return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }

  const button = (cls, label, icon, onclick) =>
    h('button', { type: 'button', class: 'swd-ib' + (cls ? ' ' + cls : ''), 'aria-label': label, title: label, html: ICON[icon], onclick });

  function usable(r) {
    return !!r && r.width > 2 && r.height > 2 && r.right > 0 && r.bottom > 0 &&
      r.left < window.innerWidth && r.top < window.innerHeight;
  }

  /* ---------- 데이터와 메타 ---------- */

  const cache = [];
  let resolver = null;

  function clean(meta) {
    const out = {};
    if (!meta) return out;
    Object.keys(meta).forEach((k) => {
      const v = meta[k];
      if (v == null || v === '' || (Array.isArray(v) && !v.length)) return;
      out[k] = v;
    });
    return out;
  }

  function lookup(i) {
    if (!resolver) return null;
    try {
      return resolver(i) || null;
    } catch (e) {
      return null;
    }
  }

  function metaOf(i) {
    if (!cache[i] && resolver) {
      const r = lookup(i);
      if (r && r.meta) cache[i] = clean(r.meta);
    }
    return Object.assign({}, FALLBACK[i], cache[i]);
  }

  function lines(note) {
    if (!note) return [];
    const list = Array.isArray(note) ? note : String(note).split(/\n|<br\s*\/?>/i);
    return list.map((s) => String(s).trim()).filter(Boolean);
  }

  function project(i) {
    const d = DATA[i];
    const m = metaOf(i);
    return {
      i,
      no: d.no,
      slug: d.slug,
      title: m.title || d.items[0].caption,
      sub: m.sub || '',
      platform: m.platform || '',
      period: m.period || '',
      note: lines(m.note),
      color: m.color || '#151515',
      items: d.items.map((it, k) => Object.assign({}, it, {
        k,
        full: BASE + it.file + '.jpg',
        thumb: BASE + it.file + '-t.jpg'
      }))
    };
  }

  /* ---------- 이미지: 썸네일을 먼저 보이고 본 이미지로 바꾼다 ---------- */

  const ready = new Set();
  const pending = new Map();

  function preload(url) {
    if (ready.has(url)) return Promise.resolve();
    if (!pending.has(url)) {
      const im = new Image();
      im.decoding = 'async';
      const loaded = new Promise((resolve, reject) => {
        im.onload = resolve;
        im.onerror = reject;
      });
      im.src = url;
      const p = loaded
        .then(() => (im.decode ? im.decode().catch(() => {}) : null))
        .then(() => {
          ready.add(url);
          pending.delete(url);
        }, (err) => {
          pending.delete(url);
          throw err;
        });
      pending.set(url, p);
    }
    return pending.get(url);
  }

  function upgrade(el) {
    const url = el.dataset.full;
    if (!url || el.dataset.state) return;
    el.dataset.state = 'loading';
    preload(url).then(() => {
      if (el.dataset.full !== url) return;
      el.src = url;
      el.classList.remove('is-thumb');
      el.dataset.state = 'full';
    }, () => {
      el.dataset.state = '';
    });
  }

  // placeholder: 썸네일 대신 먼저 보일 주소(시안 C는 이미 받아 둔 카드 이미지를 쓴다)
  function picture(item, cls, eager, placeholder) {
    const done = ready.has(item.full);
    const el = h('img', {
      class: 'swd-img' + (cls ? ' ' + cls : '') + (done ? '' : ' is-thumb'),
      src: done ? item.full : (placeholder || item.thumb),
      alt: item.caption,
      width: 2400,
      height: 1350,
      decoding: 'async',
      draggable: 'false',
      'data-k': item.k
    });
    el.dataset.full = item.full;
    if (done) el.dataset.state = 'full';
    else if (eager) upgrade(el);
    return el;
  }

  function lazy(rootEl, margin) {
    if (!('IntersectionObserver' in window)) {
      return { add: (scope) => scope.querySelectorAll('img.is-thumb').forEach(upgrade), stop() {} };
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        upgrade(e.target);
      });
    }, { root: rootEl, rootMargin: margin });
    return {
      add: (scope) => scope.querySelectorAll('img.is-thumb').forEach((el) => io.observe(el)),
      stop: () => io.disconnect()
    };
  }

  function cardSrc(el) {
    if (!el) return '';
    const im = el.tagName === 'IMG' ? el : el.querySelector('img');
    return im ? im.currentSrc || im.src : '';
  }

  /* ---------- 공통 조각 ---------- */

  const closeBtn = () => button('swd-close', '닫기', 'close', () => close());

  function counter(i) {
    return [pad2(i + 1), h('i', { text: ' / ' + pad2(TOTAL) })];
  }

  function pnav() {
    const prev = button('swd-pprev', '이전 프로젝트', 'prev', () => step(-1));
    const next = button('swd-pnext', '다음 프로젝트', 'next', () => step(1));
    return {
      el: h('div', { class: 'swd-pnav' }, prev, next),
      update(p) {
        const a = '이전 프로젝트: ' + metaOf(wrap(p.i - 1)).title;
        const b = '다음 프로젝트: ' + metaOf(wrap(p.i + 1)).title;
        prev.setAttribute('aria-label', a);
        prev.title = a;
        next.setAttribute('aria-label', b);
        next.title = b;
      }
    };
  }

  function metaList(p, cls) {
    const rows = [
      ['Platform', p.platform, ''],
      ['Period', p.period, 'swd-num'],
      ['Credit', p.note.join('\n'), ''],
      ['Images', pad2(p.items.length), 'swd-num']
    ].filter((r) => r[1]);
    return h('dl', { class: 'swd-meta' + (cls ? ' ' + cls : '') },
      rows.map((r) => h('div', null, h('dt', { class: 'swd-label', text: r[0] }), h('dd', { class: r[2], text: r[1] }))));
  }

  // 세로로 쌓는 시안(a, d)의 이미지 한 장
  function figure(p, item, cls) {
    const im = picture(item);
    im.addEventListener('click', (e) => zoom(item, e, im));
    return h('figure', { class: 'swd-fig ' + cls, style: '--swd-c:' + p.color },
      h('div', { class: 'swd-frame' }, im),
      h('figcaption', { class: 'swd-cap' },
        h('span', { class: 'swd-num swd-cap-no', text: pad2(item.k + 1) + ' / ' + pad2(p.items.length) }),
        h('span', { class: 'swd-cap-text', text: item.caption }),
        h('button', { type: 'button', class: 'swd-cap-zoom', 'aria-label': item.caption + ' 크게 보기', onclick: () => zoom(item, null, im) },
          h('span', { class: 'swd-label', text: 'Zoom' }), h('span', { html: ICON.zoom }))));
  }

  // 내용을 바꿀 때: 지금 내용을 내보내고 render 후 다시 들인다
  function fadeSwap(targets, render, dir) {
    if (!motion()) {
      render();
      return null;
    }
    return G().timeline()
      .to(targets, { autoAlpha: 0, y: -24 * dir, duration: 0.28, ease: 'power2.in' })
      .add(render)
      .fromTo(targets, { autoAlpha: 0, y: 48 * dir }, {
        autoAlpha: 1, y: 0, duration: 0.7, ease: 'expo.out', clearProps: 'opacity,visibility,transform'
      });
  }

  /* ---------- 확대 보기(모든 시안 공통) ---------- */

  const Z = { el: null, back: null, off: null };

  function zoom(item, e, imEl) {
    if (!S.root) return;
    zoomClose(true);
    const pic = picture(item, 'swd-zoom-img', true);
    const pane = h('div', { class: 'swd-zoom-pane', tabindex: '-1', 'data-lenis-prevent': '' }, pic);
    const el = h('div', { class: 'swd-zoom', role: 'dialog', 'aria-modal': 'true', 'aria-label': item.caption + ' 크게 보기' },
      pane,
      h('div', { class: 'swd-zoom-bar' },
        h('p', { class: 'swd-zoom-cap' }, h('span', { class: 'swd-num', text: pad2(item.k + 1) }), h('span', { text: item.caption })),
        h('span', { class: 'swd-label swd-zoom-hint', text: narrow.matches ? '밀어서 보기 · 탭하면 닫힘' : '드래그로 이동 · 클릭하면 닫힘' }),
        button('swd-close', '크게 보기 닫기', 'close', () => zoomClose())));
    Z.back = document.activeElement;
    S.root.appendChild(el);
    Z.el = el;

    // 누른 지점이 화면의 같은 자리에 오도록 스크롤한다(키보드로 열면 왼쪽 위부터)
    if (e && imEl && typeof e.clientX === 'number' && (e.clientX || e.clientY)) {
      const r = imEl.getBoundingClientRect();
      const fx = clamp((e.clientX - r.left) / r.width, 0, 1);
      const fy = clamp((e.clientY - r.top) / r.height, 0, 1);
      pane.scrollLeft = pic.offsetLeft + fx * pic.offsetWidth - e.clientX;
      pane.scrollTop = pic.offsetTop + fy * pic.offsetHeight - e.clientY;
    }

    let drag = null;
    let moved = false;
    const down = (ev) => {
      if (ev.pointerType !== 'mouse' || ev.button !== 0) return;
      ev.preventDefault();
      drag = { x: ev.clientX, y: ev.clientY, l: pane.scrollLeft, t: pane.scrollTop };
      moved = false;
    };
    const move = (ev) => {
      if (!drag) return;
      const dx = ev.clientX - drag.x;
      const dy = ev.clientY - drag.y;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      moved = true;
      pane.classList.add('is-drag');
      pane.scrollLeft = drag.l - dx;
      pane.scrollTop = drag.t - dy;
    };
    const up = () => {
      drag = null;
      pane.classList.remove('is-drag');
    };
    pane.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    pane.addEventListener('click', () => {
      if (moved) {
        moved = false;
        return;
      }
      zoomClose();
    });
    Z.off = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };

    pane.focus({ preventScroll: true });
    if (motion()) {
      G().fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'power1.out' });
      G().from(pic, { scale: 0.97, duration: 0.5, ease: 'expo.out' });
    }
  }

  function zoomClose(instant) {
    const el = Z.el;
    if (!el) return;
    if (Z.off) Z.off();
    const back = Z.back;
    Z.el = Z.back = Z.off = null;
    if (!instant && back && back.isConnected) back.focus({ preventScroll: true });
    if (instant || !motion()) {
      el.remove();
      return;
    }
    el.style.pointerEvents = 'none';
    G().to(el, { autoAlpha: 0, duration: 0.2, ease: 'power1.in', onComplete: () => el.remove() });
  }

  /* ---------- 시안 A: 풀스크린 케이스 스터디 ---------- */

  function viewA() {
    const no = h('span', { class: 'swd-num swd-a-no' });
    const name = h('p', { class: 'swd-a-name' });
    const info = h('span', { class: 'swd-label swd-a-info' });
    const nav = pnav();
    const fill = h('i');
    const body = h('div', { class: 'swd-a-body' });
    const scroll = h('div', { class: 'swd-a-scroll', tabindex: '-1', 'data-lenis-prevent': '' }, body);
    const head = h('header', { class: 'swd-a-head' },
      no, name, info,
      h('div', { class: 'swd-actions' }, nav.el, closeBtn()),
      h('span', { class: 'swd-a-bar', 'aria-hidden': 'true' }, fill));
    const el = h('div', { class: 'swd-a-sheet' }, head, scroll);
    const lz = lazy(scroll, '60% 0px');
    let raf = 0;

    const progress = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = scroll.scrollHeight - scroll.clientHeight;
        fill.style.transform = 'scaleX(' + (max > 0 ? clamp(scroll.scrollTop / max, 0, 1) : 0).toFixed(4) + ')';
      });
    };
    scroll.addEventListener('scroll', progress, { passive: true });

    function next(p) {
      const n = project(wrap(p.i + 1));
      return h('button', { type: 'button', class: 'swd-a-next', 'aria-label': '다음 프로젝트: ' + n.title, onclick: () => step(1) },
        h('span', { class: 'swd-a-next-top' },
          h('span', { class: 'swd-label', text: 'Next project' }),
          h('span', { class: 'swd-label swd-num', text: n.no + ' / ' + pad2(TOTAL) })),
        h('span', { class: 'swd-a-next-row' },
          h('span', { class: 'swd-a-next-text' },
            h('span', { class: 'swd-a-next-title', text: n.title }),
            h('span', { class: 'swd-a-next-sub', text: [n.sub, n.platform].filter(Boolean).join(' — ') })),
          h('span', { class: 'swd-a-next-thumb' }, h('img', { src: n.items[0].thumb, alt: '', width: 640, height: 360, draggable: 'false' })),
          h('span', { class: 'swd-a-next-go', html: ICON.go })));
    }

    function render(p) {
      no.replaceChildren(...counter(p.i));
      name.replaceChildren(h('b', { text: p.title }), p.sub ? h('span', { text: p.sub }) : null);
      info.textContent = [p.platform, p.period].filter(Boolean).join(' · ');
      nav.update(p);
      body.replaceChildren(
        h('section', { class: 'swd-a-intro' },
          h('p', { class: 'swd-label swd-a-kicker', text: 'Case study — ' + p.no }),
          h('h2', { class: 'swd-a-title', text: p.title }),
          p.sub ? h('p', { class: 'swd-a-sub', text: p.sub }) : null,
          metaList(p, 'swd-a-meta')),
        h('div', { class: 'swd-a-figs' }, p.items.map((it) => figure(p, it, 'swd-a-fig'))),
        next(p));
      scroll.scrollTop = 0;
      progress();
      lz.add(body);
    }

    return {
      el,
      focus: () => scroll,
      render,
      enter() {
        const intro = body.querySelector('.swd-a-intro');
        return G().timeline()
          .fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: 0.95, ease: 'expo.out' })
          .from(intro.children, { y: 70, autoAlpha: 0, duration: 1, stagger: 0.07, ease: 'expo.out' }, 0.22)
          .from(body.querySelector('.swd-a-figs'), { y: 90, autoAlpha: 0, duration: 1.1, ease: 'expo.out' }, 0.38);
      },
      leave() {
        return G().to(el, { yPercent: 100, duration: 0.65, ease: 'expo.in' });
      },
      swap(p, dir) {
        return fadeSwap([body, name], () => render(p), dir);
      },
      destroy() {
        lz.stop();
        cancelAnimationFrame(raf);
      }
    };
  }

  /* ---------- 시안 B: 라이트박스 슬라이더 ---------- */

  function viewB() {
    const no = h('span', { class: 'swd-num swd-b-no' });
    const name = h('p', { class: 'swd-b-name' });
    const count = h('p', { class: 'swd-num swd-b-count', 'aria-live': 'polite' });
    const nav = pnav();
    const zoomBtn = button('swd-b-zoom', '지금 이미지 크게 보기', 'zoom', () => {
      const it = p.items[k];
      zoom(it, null, slides[k].firstChild);
    });
    const top = h('header', { class: 'swd-b-top' },
      h('div', { class: 'swd-b-id' }, no, name),
      count,
      h('div', { class: 'swd-actions' }, zoomBtn, nav.el, closeBtn()));
    const track = h('div', { class: 'swd-b-track' });
    const prevBtn = button('swd-b-arrow swd-b-prev', '이전 이미지', 'prev', () => go(k - 1));
    const nextBtn = button('swd-b-arrow swd-b-next', '다음 이미지', 'next', () => go(k + 1));
    const stage = h('div', { class: 'swd-b-stage' }, track, prevBtn, nextBtn);
    const cap = h('p', { class: 'swd-b-cap' });
    const thumbs = h('div', { class: 'swd-b-thumbs', 'data-lenis-prevent': '' });
    const foot = h('footer', { class: 'swd-b-foot' }, cap, thumbs);
    const el = h('div', { class: 'swd-b-wrap' }, top, stage, foot);
    const st = { pos: 0 };
    let p = null;
    let k = 0;
    let slides = [];
    let tbs = [];
    let tween = null;

    const setPos = () => {
      track.style.transform = 'translate3d(' + (-st.pos * 100).toFixed(3) + '%,0,0)';
    };

    function slideTo(target) {
      if (tween) tween.kill();
      tween = null;
      if (!motion()) {
        st.pos = target;
        setPos();
        return;
      }
      tween = G().to(st, { pos: target, duration: 0.7, ease: 'expo.out', onUpdate: setPos });
    }

    function update() {
      const n = p.items.length;
      count.replaceChildren(h('b', { text: pad2(k + 1) }), ' / ' + pad2(n));
      cap.replaceChildren(h('span', { class: 'swd-num', text: pad2(k + 1) }), h('span', { text: p.items[k].caption }));
      slides.forEach((s, i) => s.setAttribute('aria-hidden', i === k ? 'false' : 'true'));
      tbs.forEach((t, i) => {
        if (i === k) t.setAttribute('aria-current', 'true');
        else t.removeAttribute('aria-current');
      });
      prevBtn.disabled = k === 0;
      nextBtn.disabled = k === n - 1;
      [k, k + 1, k - 1].forEach((i) => {
        if (slides[i]) upgrade(slides[i].firstChild);
      });
      const t = tbs[k];
      if (t) {
        const left = t.offsetLeft - (thumbs.clientWidth - t.offsetWidth) / 2;
        thumbs.scrollTo({ left: Math.max(0, left), behavior: motion() ? 'smooth' : 'auto' });
      }
    }

    function go(nk) {
      if (!p) return;
      nk = clamp(nk, 0, p.items.length - 1);
      if (nk === k && Math.abs(st.pos - k) < 0.001) return;
      k = nk;
      update();
      slideTo(k);
    }

    function render(np) {
      p = np;
      k = 0;
      st.pos = 0;
      if (tween) tween.kill();
      setPos();
      no.replaceChildren(...counter(p.i));
      name.replaceChildren(h('b', { text: p.title }), p.sub ? h('span', { text: p.sub }) : null);
      nav.update(p);
      slides = p.items.map((it, i) => h('div', {
        class: 'swd-b-slide', role: 'group', 'aria-roledescription': 'slide', 'aria-label': pad2(i + 1) + ' / ' + pad2(p.items.length)
      }, picture(it, 'swd-b-img', i === 0)));
      track.replaceChildren(...slides);
      tbs = p.items.map((it, i) => h('button', {
        type: 'button', class: 'swd-b-thumb', 'aria-label': pad2(i + 1) + ' ' + it.caption, onclick: () => go(i)
      }, h('img', { src: it.thumb, alt: '', width: 640, height: 360, draggable: 'false' }), h('span', { class: 'swd-num', text: pad2(i + 1) })));
      const n = metaOf(wrap(p.i + 1));
      thumbs.replaceChildren(...tbs, h('button', { type: 'button', class: 'swd-b-nextp', 'aria-label': '다음 프로젝트: ' + n.title, onclick: () => step(1) },
        h('span', { class: 'swd-label', text: 'Next' }), h('b', { text: n.title }), h('span', { html: ICON.next })));
      thumbs.scrollLeft = 0;
      update();
    }

    // 스와이프·드래그
    let drag = null;
    let dragged = false;
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        dragged = true;
        stage.classList.add('is-drag');
        if (tween) tween.kill();
      }
      const dt = Math.max(1, e.timeStamp - drag.t);
      drag.v = 0.7 * ((e.clientX - drag.last) / dt) + 0.3 * drag.v;
      drag.last = e.clientX;
      drag.t = e.timeStamp;
      let pos = k - dx / stage.clientWidth;
      const max = p.items.length - 1;
      if (pos < 0) pos /= 3;
      else if (pos > max) pos = max + (pos - max) / 3;
      st.pos = pos;
      setPos();
    };
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      stage.classList.remove('is-drag');
      const d = drag;
      drag = null;
      if (!d.moved) return;
      const dx = e.clientX - d.x;
      let nk = k;
      if (dx < -stage.clientWidth * 0.18 || d.v < -0.45) nk = k + 1;
      else if (dx > stage.clientWidth * 0.18 || d.v > 0.45) nk = k - 1;
      nk = clamp(nk, 0, p.items.length - 1);
      if (nk !== k) {
        k = nk;
        update();
      }
      slideTo(k);
    };
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button')) return;
      dragged = false;
      drag = { id: e.pointerId, x: e.clientX, last: e.clientX, t: e.timeStamp, v: 0, moved: false };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });
    stage.addEventListener('click', (e) => {
      if (dragged) {
        dragged = false;
        return;
      }
      const im = e.target.closest('.swd-b-img');
      if (im && +im.dataset.k === k) zoom(p.items[k], e, im);
    });

    return {
      el,
      render,
      key(e) {
        if (e.key === 'ArrowRight') go(k + 1);
        else if (e.key === 'ArrowLeft') go(k - 1);
        else if (e.key === 'Home') go(0);
        else if (e.key === 'End') go(p.items.length - 1);
        else return false;
        return true;
      },
      enter() {
        return G().timeline()
          .fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power1.out' })
          .from(slides[0], { scale: 0.92, autoAlpha: 0, duration: 0.9, ease: 'expo.out' }, 0.05)
          .from([top, foot], { autoAlpha: 0, y: (i) => (i ? 18 : -18), duration: 0.6, ease: 'power2.out' }, 0.2);
      },
      leave() {
        return G().timeline()
          .to(slides[k] || [], { scale: 0.96, duration: 0.35, ease: 'power2.in' }, 0)
          .to(el, { autoAlpha: 0, duration: 0.35, ease: 'power1.in' }, 0);
      },
      swap(np, dir) {
        return fadeSwap([stage, cap, thumbs, name], () => render(np), dir);
      },
      destroy() {
        if (tween) tween.kill();
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      }
    };
  }

  /* ---------- 시안 C: 카드 확장(shared element) + 가로 스트립 ---------- */

  function viewC() {
    const bg = h('div', { class: 'swd-c-bg' });
    const no = h('span', { class: 'swd-num' });
    const ttl = h('span', { class: 'swd-c-ttl' });
    const nav = pnav();
    const top = h('header', { class: 'swd-c-top' },
      h('p', { class: 'swd-c-id' }, no, ttl),
      h('div', { class: 'swd-actions' }, nav.el, closeBtn()));
    const strip = h('div', { class: 'swd-c-strip' });
    const port = h('div', { class: 'swd-c-port', 'data-lenis-prevent': '' }, strip);
    const cur = h('span', { class: 'swd-num swd-c-cur' });
    const fill = h('i');
    const hint = h('span', { class: 'swd-label swd-c-hint' });
    const bottom = h('footer', { class: 'swd-c-bottom' }, cur, h('span', { class: 'swd-c-bar', 'aria-hidden': 'true' }, fill), hint);
    const el = h('div', { class: 'swd-c-wrap' }, bg, top, port, bottom);
    const lz = lazy(port, '0px 100%');
    let p = null;
    let x = 0;
    let tx = 0;
    let max = 0;
    let raf = 0;
    let items = [];
    let figs = [];
    let cover = null;
    let ghost = null;

    function apply() {
      strip.style.transform = 'translate3d(' + (-x).toFixed(2) + 'px,0,0)';
      fill.style.transform = 'scaleX(' + (max ? clamp(x / max, 0, 1) : 0).toFixed(4) + ')';
      // 화면 가운데에 가장 가까운 이미지 번호
      const mid = x + port.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      figs.forEach((f, i) => {
        const c = f.offsetLeft + f.offsetWidth / 2;
        const d = Math.abs(c - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      cur.textContent = pad2(best + 1) + ' / ' + pad2(figs.length);
    }

    function loop() {
      raf = 0;
      const d = tx - x;
      x = !motion() || Math.abs(d) < 0.4 ? tx : x + d * 0.14;
      apply();
      if (x !== tx) raf = requestAnimationFrame(loop);
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const moveTo = (v) => {
      tx = clamp(v, 0, max);
      kick();
    };
    const measure = () => {
      max = Math.max(0, strip.scrollWidth - port.clientWidth);
      tx = clamp(tx, 0, max);
      x = clamp(x, 0, max);
      apply();
    };

    function stops() {
      const first = items[0] ? items[0].offsetLeft : 0;
      return items.map((it) => clamp(it.offsetLeft - first, 0, max));
    }
    function snap(dir) {
      const list = stops();
      const target = dir > 0 ? list.find((s) => s > tx + 4) : list.slice().reverse().find((s) => s < tx - 4);
      moveTo(target == null ? (dir > 0 ? max : 0) : target);
    }

    function render(np, from) {
      p = np;
      no.textContent = p.no + ' / ' + pad2(TOTAL);
      ttl.textContent = p.title;
      nav.update(p);
      hint.textContent = narrow.matches ? 'Swipe →' : 'Drag · Scroll →';
      const placeholder = cardSrc(from);
      figs = p.items.map((it, i) => h('figure', { class: 'swd-fig swd-c-fig', style: '--swd-c:' + p.color },
        h('div', { class: 'swd-frame' }, picture(it, 'swd-c-img', i === 0, i === 0 ? placeholder : '')),
        h('figcaption', { class: 'swd-cap' },
          h('span', { class: 'swd-num swd-cap-no', text: pad2(i + 1) + ' / ' + pad2(p.items.length) }),
          h('span', { class: 'swd-cap-text', text: it.caption }))));
      cover = figs[0].querySelector('img');
      const n = project(wrap(p.i + 1));
      const info = h('section', { class: 'swd-c-info' },
        h('div', null,
          h('p', { class: 'swd-label', text: 'Project ' + p.no }),
          h('h2', { class: 'swd-c-title', text: p.title }),
          p.sub ? h('p', { class: 'swd-c-sub', text: p.sub }) : null),
        metaList(p, 'swd-c-meta'));
      const end = h('button', { type: 'button', class: 'swd-c-end', 'aria-label': '다음 프로젝트: ' + n.title, onclick: () => step(1) },
        h('span', { class: 'swd-label', text: 'Next project — ' + n.no }),
        h('span', { class: 'swd-c-end-title', text: n.title }),
        h('span', { class: 'swd-c-end-thumb' }, h('img', { src: n.items[0].thumb, alt: '', width: 640, height: 360, draggable: 'false' })),
        h('span', { class: 'swd-c-end-go', html: ICON.go }));
      strip.replaceChildren(figs[0], info, ...figs.slice(1), end);
      items = Array.from(strip.children);
      x = tx = 0;
      measure();
      lz.add(strip);
    }

    // 휠: 세로 휠도 가로로 흐르게
    el.addEventListener('wheel', (e) => {
      if (e.ctrlKey || Z.el) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? port.clientWidth : 1;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      moveTo(tx + d * unit);
    }, { passive: false });

    // 드래그·스와이프(터치는 세로로 밀어도 가로로 흐른다)
    let drag = null;
    let dragged = false;
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.axis) {
        if (Math.hypot(dx, dy) < 6) return;
        drag.axis = drag.touch && Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
        drag.last = drag.axis === 'x' ? drag.x : drag.y;
        dragged = true;
        port.classList.add('is-drag');
      }
      const pos = drag.axis === 'x' ? e.clientX : e.clientY;
      const dt = Math.max(1, e.timeStamp - drag.t);
      drag.v = 0.7 * ((pos - drag.last) / dt) + 0.3 * drag.v;
      drag.last = pos;
      drag.t = e.timeStamp;
      let v = drag.tx - (drag.axis === 'x' ? dx : dy) * (drag.touch ? 1.15 : 1);
      if (v < 0) v /= 3;
      else if (v > max) v = max + (v - max) / 3;
      tx = x = v;
      apply();
    };
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      port.classList.remove('is-drag');
      const d = drag;
      drag = null;
      // 관성은 화면 폭의 1.2배까지만(한 번 튕겨서 끝까지 날아가지 않게)
      const fling = port.clientWidth * 1.2;
      if (d.axis) moveTo(tx - clamp(d.v * 340, -fling, fling));
    };
    port.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragged = false;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx, last: e.clientX, t: e.timeStamp, v: 0, axis: '', touch: e.pointerType !== 'mouse' };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });
    // 끌고 난 뒤의 click은 버튼(다음 프로젝트)이나 확대로 넘기지 않는다
    port.addEventListener('click', (e) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    strip.addEventListener('click', (e) => {
      const im = e.target.closest('.swd-c-img');
      if (im) zoom(p.items[+im.dataset.k], e, im);
    });
    window.addEventListener('resize', measure);

    function makeGhost(rect, src, over) {
      const g = h('div', { class: 'swd-c-ghost', style: '--swd-c:' + p.color },
        h('img', { src, alt: '', draggable: 'false' }),
        over ? h('img', { class: 'swd-c-ghost-over', src: over, alt: '', draggable: 'false' }) : null);
      Object.assign(g.style, {
        left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px'
      });
      el.appendChild(g);
      return g;
    }
    // 날아가는 동안에는 이미지 틀(배경색 포함)을 통째로 숨긴다
    const frameOf = (im) => im.parentNode;
    const dropGhost = () => {
      if (ghost) ghost.remove();
      ghost = null;
      figs.forEach((f) => { f.firstChild.style.visibility = ''; });
    };

    return {
      el,
      render,
      key(e) {
        if (e.key === 'ArrowRight') snap(1);
        else if (e.key === 'ArrowLeft') snap(-1);
        else if (e.key === 'Home') moveTo(0);
        else if (e.key === 'End') moveTo(max);
        else return false;
        return true;
      },
      enter(from) {
        const g = G();
        const to = cover.getBoundingClientRect();
        let fr = from ? from.getBoundingClientRect() : null;
        if (!usable(fr)) fr = null;
        const fromAlpha = fr ? parseFloat(getComputedStyle(from).opacity) || 1 : 1;
        if (fr) hide(from);
        ghost = makeGhost(to, cardSrc(fr ? from : null) || cover.src);
        frameOf(cover).style.visibility = 'hidden';
        const rest = items.slice(1);
        const tl = g.timeline();
        tl.fromTo(bg, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, 0);
        if (fr) {
          tl.fromTo(ghost, {
            x: fr.left - to.left, y: fr.top - to.top, scaleX: fr.width / to.width, scaleY: fr.height / to.height,
            opacity: fromAlpha, transformOrigin: '0 0'
          }, { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: 1.05, ease: 'expo.inOut' }, 0);
        } else {
          tl.fromTo(ghost, { scale: 0.55, autoAlpha: 0, transformOrigin: '50% 50%' }, { scale: 1, autoAlpha: 1, duration: 0.9, ease: 'expo.out' }, 0);
        }
        tl.add(dropGhost)
          .from(rest, { x: () => window.innerWidth * 0.3, autoAlpha: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out' }, '-=0.2')
          .from(figs[0].querySelector('figcaption'), { autoAlpha: 0, y: 12, duration: 0.5, ease: 'power2.out' }, '<')
          .from([top, bottom], { autoAlpha: 0, y: (i) => (i ? 20 : -20), duration: 0.6, ease: 'power2.out' }, '<0.1');
        return tl;
      },
      leave(target) {
        const g = G();
        dropGhost();
        let to = target ? target.getBoundingClientRect() : null;
        if (!usable(to)) to = null;
        // 화면에 가장 많이 보이는 이미지가 카드 자리로 줄어든다
        let src = null;
        let area = 0;
        figs.forEach((f) => {
          const r = f.querySelector('img').getBoundingClientRect();
          const w = Math.min(r.right, window.innerWidth) - Math.max(r.left, 0);
          const hgt = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
          if (w > 0 && hgt > 0 && w * hgt > area) {
            area = w * hgt;
            src = f.querySelector('img');
          }
        });
        const tl = g.timeline();
        tl.to([top, bottom], { autoAlpha: 0, duration: 0.25, ease: 'power1.in' }, 0);
        if (to && src) {
          const r = src.getBoundingClientRect();
          const toAlpha = parseFloat(getComputedStyle(target).opacity) || 1;
          hide(target);
          ghost = makeGhost(r, src.currentSrc || src.src, src === cover ? '' : cardSrc(target));
          frameOf(src).style.visibility = 'hidden';
          G().set(ghost, { transformOrigin: '0 0' });
          tl.to(items, { autoAlpha: 0, duration: 0.3, ease: 'power1.in' }, 0)
            .to(ghost, {
              x: to.left - r.left, y: to.top - r.top, scaleX: to.width / r.width, scaleY: to.height / r.height,
              opacity: toAlpha, duration: 0.9, ease: 'expo.inOut'
            }, 0.04)
            .to(bg, { autoAlpha: 0, duration: 0.55, ease: 'power2.inOut' }, 0.35);
          const over = ghost.querySelector('.swd-c-ghost-over');
          if (over) tl.fromTo(over, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.inOut' }, 0.3);
        } else {
          tl.to(port, { autoAlpha: 0, scale: 0.96, duration: 0.4, ease: 'power2.in' }, 0)
            .to(bg, { autoAlpha: 0, duration: 0.4, ease: 'power1.in' }, 0.1);
        }
        return tl;
      },
      swap(np, dir, from) {
        if (!motion()) {
          render(np, from);
          return null;
        }
        return G().timeline()
          .to([port, ttl], { autoAlpha: 0, x: -40 * dir, duration: 0.3, ease: 'power2.in' })
          .add(() => render(np, from))
          .fromTo([port, ttl], { autoAlpha: 0, x: 90 * dir }, {
            autoAlpha: 1, x: 0, duration: 0.85, ease: 'expo.out', clearProps: 'opacity,visibility,transform'
          });
      },
      destroy() {
        lz.stop();
        cancelAnimationFrame(raf);
        raf = 0;
        window.removeEventListener('resize', measure);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      }
    };
  }

  /* ---------- 시안 D: 사이드 드로어 (768px 이하는 아래에서 올라오는 시트) ---------- */

  function viewD() {
    const scrim = h('div', { class: 'swd-d-scrim', onclick: () => close() });
    const no = h('span', { class: 'swd-num' });
    const plat = h('span', { class: 'swd-label' });
    const nav = pnav();
    const head = h('header', { class: 'swd-d-head' },
      h('span', { class: 'swd-d-grip', 'aria-hidden': 'true' }),
      h('p', { class: 'swd-d-id' }, no, plat),
      h('div', { class: 'swd-actions' }, nav.el, closeBtn()));
    const body = h('div', { class: 'swd-d-body' });
    const scroll = h('div', { class: 'swd-d-scroll', tabindex: '-1', 'data-lenis-prevent': '' }, body);
    const panel = h('aside', { class: 'swd-d-panel' }, head, scroll);
    const el = h('div', { class: 'swd-d-wrap' }, scrim, panel);
    const lz = lazy(scroll, '80% 0px');
    const axis = () => (narrow.matches ? 'yPercent' : 'xPercent');

    function pager(p) {
      const a = metaOf(wrap(p.i - 1));
      const b = metaOf(wrap(p.i + 1));
      return h('nav', { class: 'swd-d-pager', 'aria-label': '프로젝트 이동' },
        h('button', { type: 'button', class: 'swd-d-pg', onclick: () => step(-1) },
          h('span', { class: 'swd-label', text: '← Prev' }), h('b', { text: a.title })),
        h('button', { type: 'button', class: 'swd-d-pg swd-d-pg--next', onclick: () => step(1) },
          h('span', { class: 'swd-label', text: 'Next →' }), h('b', { text: b.title })));
    }

    function render(p) {
      no.replaceChildren(...counter(p.i));
      plat.textContent = p.platform;
      nav.update(p);
      body.replaceChildren(
        h('section', { class: 'swd-d-info' },
          h('h2', { class: 'swd-d-title', text: p.title }),
          p.sub ? h('p', { class: 'swd-d-sub', text: p.sub }) : null,
          metaList(p, 'swd-d-meta')),
        h('div', { class: 'swd-d-list' }, p.items.map((it) => figure(p, it, 'swd-d-fig'))),
        pager(p));
      scroll.scrollTop = 0;
      lz.add(body);
    }

    // 시트(좁은 화면): 머리를 아래로 끌어 닫기
    let drag = null;
    head.addEventListener('pointerdown', (e) => {
      if (!narrow.matches || !motion() || e.button !== 0 || e.target.closest('button')) return;
      drag = { id: e.pointerId, y: e.clientY, dy: 0 };
      head.setPointerCapture(e.pointerId);
    });
    head.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dy = Math.max(0, e.clientY - drag.y);
      G().set(panel, { y: drag.dy });
    });
    const release = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dy = drag.dy;
      drag = null;
      if (dy > Math.min(140, panel.offsetHeight * 0.2)) close();
      else G().to(panel, { y: 0, duration: 0.4, ease: 'expo.out' });
    };
    head.addEventListener('pointerup', release);
    head.addEventListener('pointercancel', release);

    return {
      el,
      focus: () => scroll,
      render,
      enter() {
        const info = body.querySelector('.swd-d-info');
        return G().timeline()
          .fromTo(scrim, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power1.out' }, 0)
          .fromTo(panel, { [axis()]: 100 }, { [axis()]: 0, duration: 0.8, ease: 'expo.out' }, 0)
          .from(info.children, { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.06, ease: 'expo.out' }, 0.2)
          .from(body.querySelector('.swd-d-list'), { y: 40, autoAlpha: 0, duration: 0.9, ease: 'expo.out' }, 0.3);
      },
      leave() {
        return G().timeline()
          .to(panel, { [axis()]: 100, duration: 0.5, ease: 'expo.in' }, 0)
          .to(scrim, { autoAlpha: 0, duration: 0.45, ease: 'power1.in' }, 0.05);
      },
      swap(p, dir) {
        return fadeSwap([body, no], () => render(p), dir);
      },
      destroy() {
        lz.stop();
      }
    };
  }

  const VIEWS = { a: viewA, b: viewB, c: viewC, d: viewD };

  /* ---------- 열기·닫기 ---------- */

  const S = {
    phase: 'closed', // closed | opening | open | closing
    variant: null,
    index: -1,
    root: null,
    view: null,
    anim: null,
    token: 0,
    opener: null,
    lenis: null,
    lenisWasStopped: false,
    from: null,
    firstIndex: -1,
    firstFrom: null,
    hidden: []
  };

  function hide(el) {
    if (!el || S.hidden.some((x) => x.el === el)) return;
    S.hidden.push({ el, prev: el.style.visibility });
    el.style.visibility = 'hidden';
  }
  function unhide() {
    S.hidden.forEach((x) => { x.el.style.visibility = x.prev; });
    S.hidden = [];
  }

  function fromFor(i) {
    const r = lookup(i);
    if (r && r.from) return r.from;
    return i === S.firstIndex ? S.firstFrom : null;
  }

  function finishAnim() {
    const a = S.anim;
    S.anim = null;
    if (!a) return;
    a.progress(1);
    a.kill();
  }

  function onKey(e) {
    if (S.phase === 'closed') return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (Z.el) zoomClose();
      else close();
      return;
    }
    if (e.key === 'Tab') {
      trap(e);
      return;
    }
    if (Z.el || e.altKey || e.ctrlKey || e.metaKey || S.phase === 'closing') return;
    if (S.view && S.view.key && S.view.key(e)) e.preventDefault();
  }

  function trap(e) {
    const scope = Z.el || S.root;
    if (!scope) return;
    const list = Array.from(scope.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'))
      .filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
    if (!list.length) {
      e.preventDefault();
      return;
    }
    // 포커스 이동을 직접 맡아 대화상자 밖(뒤 페이지, 확대 보기 뒤의 시안)으로 나가지 않게 한다
    e.preventDefault();
    const a = document.activeElement;
    const n = list.length;
    let idx = list.indexOf(a);
    if (idx > -1) {
      idx = (idx + (e.shiftKey ? -1 : 1) + n) % n;
    } else if (!a || a === scope || !scope.contains(a)) {
      idx = e.shiftKey ? n - 1 : 0;
    } else {
      // 목록에 없는 요소(스크롤 영역 등)에서는 문서 순서상 앞뒤 요소로
      const f = list.findIndex((el) => a.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (e.shiftKey) idx = (f === -1 ? n : f) - 1;
      else idx = f === -1 ? 0 : f;
      if (idx < 0) idx = n - 1;
    }
    list[idx].focus();
  }

  function lock(lenis) {
    S.lenis = lenis && typeof lenis.stop === 'function' ? lenis : null;
    S.lenisWasStopped = !!(S.lenis && S.lenis.isStopped);
    if (S.lenis && !S.lenisWasStopped) S.lenis.stop();
    document.documentElement.classList.add('swd-lock');
    document.addEventListener('keydown', onKey, true);
  }

  function unlock() {
    document.documentElement.classList.remove('swd-lock');
    document.removeEventListener('keydown', onKey, true);
    if (S.lenis && !S.lenisWasStopped) S.lenis.start();
    S.lenis = null;
  }

  function mount(i, id, from) {
    const token = ++S.token;
    const p = project(i);
    const view = VIEWS[id]();
    const rootEl = h('div', {
      class: 'swd swd--' + id,
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': p.title + ' 프로젝트 상세',
      tabindex: '-1',
      'data-lenis-prevent': '',
      'data-variant': id
    }, view.el);
    document.body.appendChild(rootEl);
    Object.assign(S, { root: rootEl, view, variant: id, index: i, from, phase: 'opening' });
    view.render(p, from);
    const done = () => {
      if (token === S.token) S.phase = 'open';
    };
    let tl = null;
    if (motion() && view.enter) {
      try {
        tl = view.enter(from);
      } catch (err) {
        console.error(err);
      }
    }
    if (tl) {
      S.anim = tl;
      tl.eventCallback('onComplete', done);
    } else {
      done();
    }
    const f = (view.focus && view.focus()) || rootEl;
    f.focus({ preventScroll: true });
  }

  function unmount() {
    S.token++;
    if (S.anim) S.anim.kill();
    S.anim = null;
    zoomClose(true);
    if (S.view && S.view.destroy) S.view.destroy();
    if (S.root) {
      if (typeof window.gsap !== 'undefined') window.gsap.killTweensOf(S.root.querySelectorAll('*'));
      S.root.remove();
    }
    unhide();
    S.root = S.view = null;
  }

  function swapTo(i, from, dir) {
    finishAnim();
    zoomClose(true);
    unhide();
    S.token++;
    S.index = i;
    S.from = from;
    S.phase = 'open';
    const p = project(i);
    S.root.setAttribute('aria-label', p.title + ' 프로젝트 상세');
    const tl = S.view.swap(p, dir, from);
    if (tl) S.anim = tl;
  }

  function pickOpener(from) {
    const a = document.activeElement;
    if (a && a !== document.body && a !== document.documentElement && !(S.root && S.root.contains(a))) return a;
    if (!from) return null;
    return from.closest('a[href], button, [tabindex]') || from;
  }

  function open(index, opts) {
    opts = opts || {};
    if (!TOTAL) return;
    const i = wrap(Math.round(Number(index)) || 0);
    if (typeof opts.resolve === 'function') resolver = opts.resolve;
    if (opts.meta) cache[i] = clean(opts.meta);
    const id = IDS.indexOf(opts.variant) > -1 ? opts.variant : (S.variant || 'd');
    const from = opts.from || fromFor(i);

    if (S.phase === 'closed') {
      S.opener = opts.opener || pickOpener(from);
      S.firstIndex = i;
      S.firstFrom = opts.from || null;
      lock(opts.lenis);
      mount(i, id, from);
      return;
    }
    if (S.phase === 'closing') {
      unmount();
      mount(i, id, from);
      return;
    }
    if (id === S.variant) {
      if (i === S.index) return;
      let dir = opts.dir;
      if (!dir) dir = i > S.index ? 1 : -1;
      swapTo(i, from, dir);
      return;
    }
    unmount();
    mount(i, id, from);
  }

  function step(d) {
    if (S.phase === 'closed' || S.phase === 'closing') return;
    const i = wrap(S.index + d);
    open(i, { variant: S.variant, dir: d });
  }

  function close() {
    if (S.phase === 'closed' || S.phase === 'closing') return;
    finishAnim(); // 여는 중이거나 프로젝트를 바꾸는 중이면 끝 상태로 맞춘 뒤 닫는다
    zoomClose(true);
    const token = ++S.token;
    S.phase = 'closing';
    S.root.classList.add('is-closing');
    const finish = () => {
      if (token !== S.token) return;
      unmount();
      unlock();
      S.phase = 'closed';
      const o = S.opener;
      S.opener = null;
      if (o && o.isConnected && typeof o.focus === 'function') {
        try {
          o.focus({ preventScroll: true });
        } catch (err) { /* 포커스를 돌려줄 수 없는 요소 */ }
      }
    };
    let tl = null;
    if (motion() && S.view.leave) {
      try {
        tl = S.view.leave(S.variant === 'c' ? (S.from && S.from.isConnected ? S.from : null) : null);
      } catch (err) {
        console.error(err);
      }
    }
    if (tl) {
      S.anim = tl;
      tl.eventCallback('onComplete', finish);
    } else {
      finish();
    }
  }

  window.SWDetail = {
    variants: VARIANTS.map((v) => Object.assign({}, v)),
    open,
    close,
    isOpen: () => S.phase === 'opening' || S.phase === 'open'
  };
})();
