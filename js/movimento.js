/* Azienda Medei - movimento: l'olivo, i compagni di strada, le stagioni (GSAP + Lenis) */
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
    if (stretto.matches) { sta.classList.add('scorri'); var s1 = document.createElement('small'); s1.textContent = sta.dataset.adesso; $('h3', f[0]).appendChild(s1); return; }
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

  /* ---------------- i compagni di strada: uno per pagina, camminano quanto scorri ---------------- */
  var com = $('.compagno');
  if (com && !fermo) (function () {
    var chi = com.dataset.chi, W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), max = 1, y = window.scrollY, yp = y, giro = 0, verso = 1, quieto = 0, passi = 0, attivo = false;
    function el(n) { var e = $('.p-' + n, com); return e && { e: e, x: null, w: e.offsetWidth, d: 1, f: 0, g: e.firstChild }; }
    var A = { home: el('trattore'), olio: el('oliva'), formaggi: el('pecora'), noci: el('scoiattolo'), legna: el('fiamma'), shop: el('ape') }[chi], B = el('agnello') || el('noce'), scia = $('.scia', com), cv = $('canvas', com), cx = chi === 'legna' ? cv.getContext('2d') : null, fumo = [];
    if (!cx) cv.remove();
    var G1 = function (s) { return A && $$(s, A.e); }, zA = G1('.z'), zB = B ? $$('.z', B.e) : [], ruote = G1('.ruota'), ali = G1('.ala'), fl = [G1('.f-a')[0], G1('.f-b')[0], G1('.f-c')[0]], coda = G1('.coda')[0];
    function misura() { W = com.clientWidth; H = com.clientHeight; A.w = A.e.offsetWidth; if (B) B.w = B.e.offsetWidth; max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); if (cx) { cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); } }
    var sbuffo = null; if (cx) { sbuffo = document.createElement('canvas'); sbuffo.width = sbuffo.height = 64; var sx = sbuffo.getContext('2d'), gr = sx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(150,146,140,1)'); gr.addColorStop(1, 'rgba(150,146,140,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 64, 64); }
    var guarda = 0;
    misura(); new ResizeObserver(misura).observe(document.body); window.addEventListener('resize', misura);
    function posa(o, x, yy, r) { o.e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (yy || 0).toFixed(1) + 'px) rotate(' + (r || 0).toFixed(1) + 'deg) scaleX(' + o.d + ')'; }
    function gambe(z, f, a) { z.forEach(function (g, i) { g.style.transform = 'rotate(' + (Math.sin(f + (i % 2 ? Math.PI : 0) + (i > 1 ? .5 : 0)) * a).toFixed(1) + 'deg)'; }); }
    G.ticker.add(function (t, dt) {
      var k = Math.min(3, dt / 16.7), su = window.scrollY; y += (su - y) * (1 - Math.pow(.86, k)); var v = y - yp; yp = y; if (Math.abs(v) < .02) v = 0;
      var vede = su > window.innerHeight * .25; if (vede !== attivo) { attivo = vede; com.classList.toggle('on', vede); } if (!attivo) { quieto = 0; return; }
      if (Math.abs(v) > .6) { verso = v > 0 ? 1 : -1; quieto = 0; } else quieto += dt;
      com.classList.toggle('ferma', quieto > 1300);
      if ((guarda += dt) > 160 && A.x !== null) { guarda = 0; var bb = com.getBoundingClientRect().bottom, sotto = [.2, .8].some(function (q) { var n = document.elementFromPoint(A.x + A.w * q, bb - A.e.offsetHeight * .5); return n && n.closest('.btn,.prezzo,.taglia,.passo,.agg,.lingua,input,select,a'); }); com.classList.toggle('piano', sotto); }
      var vv = Math.min(26, Math.abs(v)), corsa = W - A.w - 24, spazio = B && chi === 'formaggi' ? B.w * .92 : 0, p = Math.max(0, Math.min(1, y / max)), x = 12 + spazio + p * (corsa - spazio), dolce = Math.min(1, vv / 5); passi += vv * .021;
      A.x = x;
      if (chi === 'formaggi') {
        A.d = verso; gambe(zA, passi * 1.6, 24 * dolce); posa(A, x, -Math.abs(Math.sin(passi * 1.6)) * 2.2 * dolce);
        var m = verso > 0 ? x - B.w * .96 : x + A.w * .98; m = Math.max(4, Math.min(W - B.w - 4, m)); if (B.x === null) B.x = m; var px = B.x; B.x += (m - B.x) * (1 - Math.pow(.965, k));
        /* l'agnellino parte dopo e saltella per raggiungerla */
        B.f += (vv - B.f) * (1 - Math.pow(.95, k)); var bd = B.x - px, corre = Math.min(1, Math.max(B.f / 5, Math.abs(bd) * 1.6)); if (Math.abs(bd) > .12) B.d = bd > 0 ? 1 : -1; else if (quieto > 500) B.d = A.d; giro += (B.f * .034 + Math.abs(bd) * .16);
        gambe(zB, giro * 1.5, 32 * corre); posa(B, B.x, -Math.abs(Math.sin(giro * 1.5)) * 6 * corre);
      } else if (chi === 'noci') {
        A.d = verso; var fine = p > .985, salto = Math.abs(Math.sin(passi * 1.15)); posa(A, x - 16 * p, -salto * 11 * dolce, verso * Math.cos(passi * 2.3) * 7 * dolce); gambe(zA, passi * 2.3, 26 * dolce); if (coda) coda.style.transform = 'rotate(' + (Math.sin(t * 2.2) * 3 + Math.sin(passi * 2.3) * 9 * dolce).toFixed(1) + 'deg)';
        B.f += (vv - B.f) * (1 - Math.pow(.93, k)); var fuga = fine ? -B.w * .55 : 5 + B.f * 1.5, n = verso > 0 ? x - 16 * p + A.w + fuga : x - B.w - fuga; n = Math.max(2, Math.min(W - B.w - 2, n)); if (B.x === null) B.x = n; var pn = B.x; B.x += (n - B.x) * (1 - Math.pow(.84, k)); giro += (B.x - pn) * 4 + verso * vv * .9; B.d = 1;
        posa(B, B.x, -Math.abs(Math.sin(passi * 1.7)) * 5 * dolce - (fine ? 9 : 0), giro);
      } else if (chi === 'olio') {
        giro += v * .42 + 0; posa(A, x, 0, giro); scia.style.transform = 'scaleX(' + ((x + A.w * .5) / W).toFixed(4) + ')';
      } else if (chi === 'shop') {
        A.d = verso; posa(A, x, -16 - Math.sin(t * 2.1) * 6 - Math.sin(passi * .7) * 12, verso * (Math.cos(t * 2.1) * 3 + Math.min(12, vv))); ali.forEach(function (a, i) { a.style.transform = 'rotate(' + (Math.sin(t * 60 + i) * 16).toFixed(0) + 'deg) scaleY(' + (.8 + Math.abs(Math.sin(t * 47)) * .25).toFixed(2) + ')'; });
      } else if (chi === 'home') {
        A.d = 1; giro += v * .55; ruote.forEach(function (r, i) { r.style.transform = 'rotate(' + (giro * (i === 1 ? .62 : 1)).toFixed(1) + 'deg)'; }); posa(A, x, -Math.abs(Math.sin(passi * 3)) * 1.4 * dolce, Math.sin(passi * 2.2) * .8 * dolce);
      } else if (chi === 'legna') {
        posa(A, x, 0, 0); var piega = Math.max(-16, Math.min(16, -v * 1.4)); fl.forEach(function (f, i) { f.style.transform = 'skewX(' + (piega * (1 - i * .2) + Math.sin(t * (7 + i * 2.6) + i) * (3.5 - i * .6)).toFixed(1) + 'deg) scale(' + (1 + Math.sin(t * (9 + i * 3)) * .05).toFixed(3) + ',' + (1 + Math.sin(t * (11 + i * 4) + i) * .09 + vv * .006).toFixed(3) + ')'; });
        giro += (.045 + vv * .03) * k; while (giro > 1) { giro--; fumo.push({ x: x + A.w * (.5 + (Math.random() - .5) * .24), y: H - A.e.offsetHeight * .93, r: 3 + Math.random() * 3, a: 0, v: .42 + Math.random() * .4, s: (Math.random() - .5) * .3, t: 0, d: 1 + Math.random() }); }
        cx.clearRect(0, 0, W, H); for (var i = fumo.length; i--;) { var q = fumo[i]; q.t += k; var u = q.t / (110 * q.d); if (u >= 1) { fumo.splice(i, 1); continue; } q.y -= q.v * k; q.x += (q.s + Math.sin(q.t * .045 + q.d * 9) * .32) * k; q.r += .15 * k; var al = Math.min(1, u * 7) * Math.pow(1 - u, 1.5) * .42; cx.globalAlpha = al; cx.drawImage(sbuffo, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); } cx.globalAlpha = 1;
      }
    });
  })();
  if (fermo) return;

  function avvia() {
    /* --- entrata: il logo, il nome dietro l'olivo, la goccia che cade --- */
    var ero = $('.eroe');
    if (ero) {
      var nom = $('.eroe-nome', ero), sc = $('.eroe-scena', ero), log = $('.marchio', nom), tl = G.timeline({ defaults: { ease: OUT } });
      tl.from(log, { yPercent: -60, autoAlpha: 0, duration: 1.2 }, .1)
        .from('.eroe-nome h1 span', { yPercent: 70, autoAlpha: 0, duration: 1.6, stagger: .14 }, .25)
        .from('.eroe-testo > *', { y: 26, autoAlpha: 0, duration: 1.1, stagger: .12 }, .9);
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
    /* --- foto piene: respirano piano --- */
    $$('.piena img, .famiglia-foto img').forEach(function (im) { G.fromTo(im, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: im.closest('.piena, .famiglia-foto'), start: 'top bottom', end: 'bottom bottom', scrub: true } }); });
    /* --- percorso dell'olio: i numeri si accendono quando arrivi --- */
    $$('.percorso li').forEach(function (l) { G.fromTo($('b', l), { opacity: .16 }, { opacity: 1, duration: .6, scrollTrigger: { trigger: l, start: 'top 58%', toggleActions: 'play none none reverse' } }); });
    window.addEventListener('load', function () { ST.refresh(); });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(avvia);
})();
