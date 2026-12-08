/* 인트로 시안 B · 키워드 컷
 *
 * 0.08s  기획   아래에서 마스크 슬라이드 (캡션 01 / PLAN)
 * 0.48s  디자인 기획을 위로 밀어내며 들어옴 (02 / DESIGN)
 * 0.88s  개발   포인트색 바탕으로 하드 컷, 한 번만 (03 / BUILD)
 * 1.28s  어두운 바탕으로 하드 컷
 * 1.32s  STUDIWORK 가운데서 작은 크기로 글자 조립
 * 2.06s  FLIP: 그 순간 잰 히어로 타이틀(.fit-in) 자리로 이동·확대, 인트로 배경은 투명하게
 * 2.92s  착지: done() → 진짜 글자로 교체, 주변 요소 페이드업, 캐릭터 빼꼼
 */
(function () {
  'use strict';
  var V = window.SWIntroVariants = window.SWIntroVariants || {};

  var WORDS = [
    { text: '기획', cap: '01 / PLAN' },
    { text: '디자인', cap: '02 / DESIGN' },
    { text: '개발', cap: '03 / BUILD' }
  ];
  var NAME = 'STUDIWORK';

  // 시점 (초)
  var T = {
    w1: 0.08,
    w2: 0.48,
    hit: 0.88,
    hitOut: 1.28,
    name: 1.32,
    flip: 2.06,
    land: 2.92
  };
  var OFF = 120;      // 마스크 밖으로 밀어 두는 거리 (yPercent)
  var NAME_MAX = 760; // 가운데 STUDIWORK 최대 폭 (px)

  function make(tag, cls, parent, text) {
    var n = document.createElement(tag);
    n.className = cls;
    if (text != null) n.textContent = text;
    parent.appendChild(n);
    return n;
  }

  V.b = {
    name: '키워드 컷',
    desc: '기획·디자인·개발이 짧게 끊어 지나간 뒤, STUDIWORK가 히어로 타이틀 자리에 그대로 내려앉습니다.',
    play: function (ctx) {
      var gsap = ctx.gsap || window.gsap;
      var host = ctx.el;
      var root = ctx.root || document.documentElement;
      var title = ctx.title;
      var fitIn = title ? title.querySelector('.fit-in') : null;
      var heroIn = ctx.heroIn || [];

      // ------------------------------------------------------------ 구성
      host.textContent = '';
      var wrap = make('div', 'ib', host);
      var flash = make('div', 'ib-flash', wrap);
      var stage = make('div', 'ib-stage', wrap);
      var block = make('div', 'ib-block', stage);
      var capBox = make('div', 'ib-cap', block);
      var line = make('div', 'ib-line', block);
      var caps = [];
      var words = [];
      WORDS.forEach(function (w) {
        caps.push(make('span', 'ib-c', capBox, w.cap));
        words.push(make('span', 'ib-w', line, w.text));
      });
      caps[2].classList.add('is-hit');
      words[2].classList.add('is-hit');
      var name = make('div', 'ib-name', wrap);
      var letters = NAME.split('').map(function (ch) { return make('span', 'ib-l', name, ch); });

      // 처음 상태. 타이틀 글자(.ch)는 CSS(is-intro 동안 visibility:hidden)가 숨긴다.
      gsap.set(heroIn, { autoAlpha: 0 });
      gsap.set([words[0], words[1], caps[0], caps[1]], { yPercent: OFF });
      gsap.set([flash, words[2], caps[2], name], { autoAlpha: 0 });
      gsap.set(letters, { yPercent: 100 });

      // ------------------------------------------------------------ 치수
      var fs = 0;
      var flipping = false;
      var landing = null;

      // 인트로 STUDIWORK의 글자 크기를 지금 히어로 타이틀과 똑같이 맞춘다 (fitAll이 글꼴 로드 뒤 바꿀 수 있다)
      function syncFont() {
        var f = title ? parseFloat(getComputedStyle(title).fontSize) : 0;
        if (!(f > 0)) f = 100;
        if (f !== fs) {
          fs = f;
          name.style.fontSize = f + 'px';
        }
      }

      // transform을 뺀 원래 크기 (원점이 왼쪽 위라 화면 상자 ÷ 배율)
      function natural() {
        var r = name.getBoundingClientRect();
        var s = gsap.getProperty(name, 'scaleX') || 1;
        return { w: r.width / s, h: r.height / s };
      }

      // 가운데, 작은 크기
      function placeCenter() {
        syncFont();
        var n = natural();
        if (!(n.w > 0)) return;
        var vw = host.clientWidth || root.clientWidth;
        var vh = host.clientHeight || window.innerHeight;
        var k = parseFloat(getComputedStyle(wrap).getPropertyValue('--ib-name-w')) || 0.46;
        var s = Math.min(vw * k, NAME_MAX) / n.w;
        gsap.set(name, { x: (vw - n.w * s) / 2, y: (vh - n.h * s) / 2, scale: s, transformOrigin: '0 0' });
      }

      // 착지 자리: 이동을 시작하는 바로 그 순간의 .fit-in 상자
      function getLanding() {
        if (landing) return landing;
        placeCenter();
        var n = natural();
        var r = fitIn ? fitIn.getBoundingClientRect() : null;
        if (r && r.width > 0 && n.w > 0) {
          landing = { x: r.left, y: r.top, s: r.width / n.w };
        } else {
          landing = {
            x: gsap.getProperty(name, 'x'),
            y: gsap.getProperty(name, 'y'),
            s: gsap.getProperty(name, 'scaleX') || 1
          };
        }
        return landing;
      }

      // 이동 전에는 화면 크기가 바뀌면 가운데 자리를 다시 잡는다. done() 때 뗀다.
      function onResize() {
        if (!flipping) placeCenter();
      }
      window.addEventListener('resize', onResize);
      placeCenter();

      // ------------------------------------------------------------ 타임라인
      var tl = gsap.timeline();

      // 01 기획: 아래에서 마스크 슬라이드
      tl.to(words[0], { yPercent: 0, duration: 0.42, ease: 'expo.out' }, T.w1)
        .to(caps[0], { yPercent: 0, duration: 0.36, ease: 'expo.out' }, T.w1 + 0.03)

        // 02 디자인: 나가는 단어와 같은 곡선으로 함께 움직여 한 줄이 밀려 올라간다
        .to([words[0], caps[0]], { yPercent: -OFF, duration: 0.38, ease: 'expo.out' }, T.w2)
        .to([words[1], caps[1]], { yPercent: 0, duration: 0.38, ease: 'expo.out' }, T.w2)

        // 03 개발: 포인트색 바탕으로 하드 컷 (한 번)
        .set([words[1], caps[1]], { autoAlpha: 0 }, T.hit)
        .set([flash, words[2], caps[2]], { autoAlpha: 1 }, T.hit)
        .fromTo(words[2], { scale: 1.06 }, { scale: 1, duration: 0.5, ease: 'expo.out' }, T.hit)
        .set([flash, words[2], caps[2]], { autoAlpha: 0 }, T.hitOut)

        // STUDIWORK: 가운데서 글자가 빠르게 올라와 맞춰진다
        .call(placeCenter, null, T.name - 0.02)
        .set(name, { autoAlpha: 1 }, T.name)
        .to(letters, { yPercent: 0, duration: 0.46, stagger: 0.03, ease: 'expo.out' }, T.name)

        // FLIP: 지금 잰 타이틀 자리로 옮기고 키운다. 같은 짜임이라 배율 하나로 글자 위치가 겹친다.
        .call(function () {
          flipping = true;
          getLanding();
        }, null, T.flip - 0.02)
        .to(name, {
          x: function () { return getLanding().x; },
          y: function () { return getLanding().y; },
          scale: function () { return getLanding().s; },
          duration: T.land - T.flip,
          ease: 'expo.inOut'
        }, T.flip)
        // 배경을 걷어 아래 히어로가 비치게 한다 (히어로 글자·주변 요소는 아직 숨김)
        .to(host, { backgroundColor: 'rgba(12, 12, 12, 0)', duration: 0.6, ease: 'power2.inOut' }, T.flip + 0.18)

        // 주변 요소: 착지 직전부터 차례로 페이드업, 끝나면 인라인 스타일을 지운다
        .fromTo(heroIn,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'power2.out', clearProps: 'opacity,visibility,transform' },
          T.land - 0.1)

        // 착지: 캐릭터 등장을 붙이고 done() — is-intro가 빠지며 진짜 글자가 드러나고 인트로 단어는 비워진다
        .call(function () {
          var enter = ctx.heroEnter ? ctx.heroEnter() : null;
          if (enter) tl.add(enter, T.land);
          window.removeEventListener('resize', onResize);
          ctx.done();
        }, null, T.land);

      return tl;
    }
  };
})();
