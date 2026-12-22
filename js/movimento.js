/* Azienda Medei - movimento: il filo d'olio, l'olivo, le stagioni (GSAP + Lenis) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches, stretto = window.matchMedia('(max-width: 820px)');
  var G = window.gsap, ST = window.ScrollTrigger, main = $('main'), NS = 'http://www.w3.org/2000/svg';
  if (!G || !ST) return;
  G.registerPlugin(ST); if (window.SplitText) G.registerPlugin(SplitText);
  ST.config({ ignoreMobileResize: true });
  var OUT = 'expo.out', lenis = null;

  if (!fermo && window.Lenis && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    lenis = new Lenis({ lerp: 0.12, anchors: { offset: -80 } }); lenis.on('scroll', ST.update);
    G.ticker.add(function (t) { lenis.raf(t * 1000); }); G.ticker.lagSmoothing(0);
    window.addEventListener('medei:apre', function () { lenis.stop(); }); window.addEventListener('medei:chiude', function () { lenis.start(); });
  }

  /* ---------------- stagioni: si parte da quella in corso ---------------- */
  var sta = $('#stagioni');
  if (sta && !fermo) (function () {
    var m = new Date().getMonth(), ora = m === 11 || m < 2 ? 'inverno' : m < 5 ? 'primavera' : m < 8 ? 'estate' : 'autunno';
    var f = $$('.stagione', sta), i0 = f.findIndex(function (x) { return x.dataset.s === ora; }), box = $('.stagioni-fermo', sta), ol = $('.stagioni-voci', sta);
    f = f.slice(i0).concat(f.slice(0, i0)); f.forEach(function (x, i) { x.style.zIndex = i + 1; box.insertBefore(x, ol); });
    f.forEach(function (x, i) {
      var li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = $('h3', x).textContent;
      if (!i) { var s = document.createElement('small'); s.textContent = sta.dataset.adesso; b.appendChild(s); }
      b.addEventListener('click', function () { var r = sta.getBoundingClientRect().top + window.scrollY, y = r + (sta.offsetHeight - window.innerHeight) * (i + .5) / f.length; lenis ? lenis.scrollTo(y) : window.scrollTo({ top: y, behavior: 'smooth' }); });
      li.appendChild(b); ol.appendChild(li);
    });
    sta.classList.add('viva'); var voci = $$('li', ol), n = f.length, prec = -1;
    function agg(p) {
      var t = p * n, k = Math.min(n - 1, Math.floor(t));
      f.forEach(function (x, i) {
        if (i) { var w = Math.max(0, Math.min(1, (t - i + .22) / .44)); x.style.clipPath = w >= 1 ? 'none' : 'inset(' + ((1 - w) * 100) + '% 0 0 0)'; x.style.visibility = w <= 0 ? 'hidden' : 'visible'; $('img', x).style.transform = 'translateY(' + ((1 - w) * -14) + '%) scale(' + (1.12 - w * .12) + ')'; }
        voci[i].firstChild.style.setProperty('--p', Math.max(0, Math.min(1, t - i)));
      });
      if (k !== prec) { prec = k; f.forEach(function (x, i) { x.classList.toggle('on', i === k); voci[i].classList.toggle('on', i === k); }); }
    }
    ST.create({ trigger: sta, start: 'top top', end: 'bottom bottom', onUpdate: function (s) { agg(s.progress); }, onRefresh: function (s) { agg(s.progress); } }); agg(0);
  })();

  /* ---------------- il filo d'olio ---------------- */
  var filo = (function () {
    var sez = $$('[data-filo]', main); if (!sez.length) return null;
    var svg = document.createElementNS(NS, 'svg'), goc = document.createElement('span'), seg = [], Y0 = 0, Y1 = 0, y = -1, fine = $('[data-filo-fine]', main);
    svg.setAttribute('class', 'filo'); svg.setAttribute('aria-hidden', 'true'); goc.className = 'filo-goccia'; goc.setAttribute('aria-hidden', 'true');
    goc.innerHTML = '<svg viewBox="0 0 20 28"><path d="M10 0C10 0 1 12 1 18.500a9 9 0 0 0 18 0C19 12 10 0 10 0Z"/></svg>';
    main.appendChild(svg); main.appendChild(goc);
    function pezzo(d, a, b) { if (b - a < 2) return; var o = { a: a, b: b, p: [] }; ['f1', 'f2'].forEach(function (c) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', c); svg.appendChild(p); o.p.push(p); }); o.l = o.p[0].getTotalLength(); o.p.forEach(function (p) { p.style.strokeDasharray = o.l + ' ' + (o.l + 20); p.style.strokeDashoffset = o.l; }); o.t = 0; seg.push(o); }
    function traccia() {
      while (svg.firstChild) svg.removeChild(svg.firstChild); seg = []; y = -1;
      var W = main.clientWidth, H = main.offsetHeight, m0 = main.getBoundingClientRect().top, st = stretto.matches, lato = parseFloat(getComputedStyle($('.wrap')).paddingLeft) || 22;
      svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var sx = st ? 9 : Math.max(16, lato * .42), dx = W - sx, alt = st ? 84 : Math.min(220, W * .13), mar = $('.eroe-nome .marchio'), x = mar ? mar.getBoundingClientRect().left + mar.getBoundingClientRect().width / 2 : W / 2, yy = null;
      sez.forEach(function (s, i) {
        var top = s.getBoundingClientRect().top - m0, q = s.dataset.filo, nx = q === 'sx' ? sx : q === 'dx' ? dx : q === 'asse' ? (st ? lato + 3 : W / 2) : W / 2, stac = parseFloat(getComputedStyle(s).paddingTop) || 0;
        if (yy === null) { yy = top; Y0 = top; }
        /* attraversa lo spazio vuoto in cima alla sezione */
        var a = Math.max(yy, top + (i ? -alt * .15 : 0)), b = Math.min(a + alt, top + Math.max(60, stac * .82));
        if (i && stac < 40) { b = top - (st ? 8 : 24); a = Math.max(yy, b - alt * .8); }
        if (a > yy) pezzo('M' + x + ' ' + yy + 'V' + a, yy, a);
        var h = b - a; pezzo('M' + x + ' ' + a + 'C' + x + ' ' + (a + h * .62) + ' ' + nx + ' ' + (a + h * .38) + ' ' + nx + ' ' + b, a, b); x = nx; yy = b;
      });
      if (fine) { var f = fine.getBoundingClientRect().top - m0 + 10; if (f > yy) { pezzo('M' + x + ' ' + yy + 'V' + f, yy, f); yy = f; } }
      Y1 = yy; muovi(true);
    }
    function muovi(sub) {
      var vuole = fermo ? Y1 : Math.min(Y1, Math.max(Y0, window.scrollY + window.innerHeight * .58 - (main.getBoundingClientRect().top + window.scrollY)));
      var n = sub === true || y < 0 ? vuole : y + (vuole - y) * .16; if (Math.abs(n - vuole) < .4) n = vuole; if (n === y) return; y = n;
      var P = null;
      seg.forEach(function (s) { var t = Math.max(0, Math.min(1, (y - s.a) / (s.b - s.a))); if (t !== s.t) { s.t = t; s.p.forEach(function (p) { p.style.strokeDashoffset = s.l * (1 - t); }); } if (y >= s.a && y <= s.b) P = s.p[0].getPointAtLength(s.l * t); });
      if (P) goc.style.transform = 'translate(' + P.x + 'px,' + (P.y + 12) + 'px)'; goc.style.opacity = fermo || y <= Y0 + 1 || y >= Y1 - 1 ? 0 : 1;
      if (fine) fine.style.opacity = y >= Y1 - 1 ? 1 : 0;
    }
    var to; new ResizeObserver(function () { clearTimeout(to); to = setTimeout(traccia, 120); }).observe(main); ST.addEventListener('refresh', traccia); traccia(); G.ticker.add(muovi); return { traccia: traccia };
  })();
  if (fermo) return;

  function avvia() {
    /* --- entrata: il logo, il nome dietro l'olivo, la goccia che cade --- */
    var ero = $('.eroe');
    if (ero) {
      var nom = $('.eroe-nome', ero), sc = $('.eroe-scena', ero), log = $('.marchio', nom), goc = $('.eroe-goccia', ero), tl = G.timeline({ defaults: { ease: OUT } });
      tl.from(log, { yPercent: -60, autoAlpha: 0, duration: 1.2 }, .1)
        .from('.eroe-nome h1 span', { yPercent: 70, autoAlpha: 0, duration: 1.6, stagger: .14 }, .25)
        .from('.eroe-testo > *', { y: 26, autoAlpha: 0, duration: 1.1, stagger: .12 }, .9)
        .add(function () { var a = log.getBoundingClientRect(), b = sc.getBoundingClientRect(); G.set(goc, { left: a.left + a.width / 2, y: a.bottom - b.top - 8, scale: .2, autoAlpha: 1 }); G.timeline().to(goc, { scale: 1, duration: .7, ease: 'power2.out' }).to(goc, { y: b.height + 30, duration: 1.05, ease: 'power2.in' }); }, 1.1);
      /* scendendo, il nome tramonta dietro la collina */
      G.to(nom, { y: function () { return sc.offsetHeight * .5; }, ease: 'none', scrollTrigger: { trigger: ero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
    }
    var tes = $('.testa');
    if (tes) {
      var h = $('h1', tes), sp = window.SplitText ? SplitText.create(h, { type: 'lines', mask: 'lines' }) : null;
      G.timeline({ defaults: { ease: OUT } }).from(sp ? sp.lines : h, { yPercent: 105, duration: 1.3, stagger: .1, onComplete: function () { if (sp) sp.revert(); } }, .1).from('.testa-testo > :not(h1)', { y: 22, autoAlpha: 0, duration: 1, stagger: .1 }, .5);
      G.to('.testa-quadro', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: tes, start: 'top top', end: 'bottom top', scrub: true } });
    }
    /* --- le parole si accendono leggendo --- */
    $$('[data-parole]').forEach(function (p) { if (!window.SplitText) return; var s = SplitText.create(p, { type: 'words' }); G.fromTo(s.words, { opacity: .18 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 52%', scrub: true } }); });
    /* --- pila: la carta sotto arretra --- */
    var car = $$('.carta'); car.forEach(function (c, i) {
      if (car[i + 1]) G.fromTo(c, { scale: 1, filter: 'brightness(1)' }, { scale: .93, filter: 'brightness(.6)', ease: 'none', immediateRender: false, scrollTrigger: { trigger: car[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
      G.fromTo($('.carta-foto img', c), { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true } });
    });
    /* --- la forma di pecorino ruzzola davvero: gira quanto cammina --- */
    $$('[data-ruzzola]').forEach(function (r) { var w = function () { return window.innerWidth + r.offsetWidth; }; G.fromTo(r, { x: function () { return -r.offsetWidth; }, rotation: 0 }, { x: function () { return window.innerWidth; }, rotation: function () { return w() / (Math.PI * r.offsetWidth) * 360; }, ease: 'none', scrollTrigger: { trigger: r.parentNode, start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } }); });
    /* --- foto piene: respirano piano --- */
    $$('.piena > img, .famiglia-foto img').forEach(function (im) { G.fromTo(im, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom bottom', scrub: true } }); });
    /* --- percorso dell'olio: i numeri si accendono quando arriva la goccia --- */
    $$('.percorso li').forEach(function (l) { G.fromTo($('b', l), { opacity: .16 }, { opacity: 1, duration: .6, scrollTrigger: { trigger: l, start: 'top 58%', toggleActions: 'play none none reverse' } }); });
    window.addEventListener('load', function () { ST.refresh(); });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(avvia);
})();
