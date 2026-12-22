/* Azienda Medei - carrello, prezzi, richieste WhatsApp */
(function () {
  'use strict';
  var D = window.MEDEI || { whatsapp: '', prodotti: [], spedizioni: [], foglio: {} };
  var en = document.documentElement.lang === 'en';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var T = function (it, e) { return en ? e : it; };
  var base = (function () { var s = $('script[src*="js/sito.js"]'); return s ? s.getAttribute('src').replace('js/sito.js', '') : ''; })();
  var FOTO = { 'formaggio-fresco': 'p-fresco-300', 'formaggio-stagionato': 'p-stagionato-300', 'miele-05': 'p-miele-05-300', 'miele-1': 'p-miele-1-300', noci: 'p-noci-300', lenticchie: 'p-lenticchie-300' };
  function foto(v) { return base + 'img/' + (v.gruppo === 'olio' ? (litri(v) >= 5 ? 'p-olio-bag-300' : litri(v) >= 2 ? 'p-olio-lattina-300' : 'p-olio-bottiglia-300') : FOTO[v.gruppo] || 'p-olio-gamma-300') + '.webp'; }
  function euro(v) { var s = (Math.round(v * 100) / 100).toFixed(2); return en ? '€' + s : s.replace('.', ',') + ' €'; }
  function voce(id) { return D.prodotti.filter(function (p) { return p.id === id; })[0] || null; }
  function zona(id) { return D.spedizioni.filter(function (z) { return z.id === id; })[0] || null; }
  function litri(v) { return parseFloat(String(v.formato || '').replace(',', '.')) || 0; }
  function nome(v) { var f = v.formato ? ' ' + (en ? v.formato.replace(',', '.') : v.formato) : ''; return (en ? v.nome_en || v.nome : v.nome) + f; }
  function wa(t, n) { return 'https://wa.me/' + (n === undefined ? D.whatsapp : n) + '?text=' + encodeURIComponent(t); }
  function annuncia(t) { var a = $('#annuncio'); if (a) a.textContent = t; }

  /* aperto con un doppio clic dal computer: i link alle cartelle diventano index.html */
  if (location.protocol === 'file:') $$('a[href]').forEach(function (a) {
    var h = a.getAttribute('href'); if (/^(\w+:|#)/.test(h)) return;
    var p = h.split('#'); if (/(^|\/)$|^\.+$/.test(p[0]) && p[0]) a.setAttribute('href', p[0].replace(/\/?$/, '/') + 'index.html' + (p[1] ? '#' + p[1] : ''));
  });

  /* menu */
  var testata = $('#testata'), apri = $('.apri');
  function menu(on) { testata.classList.toggle('aperta', on); apri.setAttribute('aria-expanded', on); document.documentElement.style.overflow = on ? 'hidden' : ''; }
  if (apri) {
    apri.addEventListener('click', function () { menu(!testata.classList.contains('aperta')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && testata.classList.contains('aperta')) { menu(false); apri.focus(); } });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  }
  var ultimo = 0;
  function barra() {
    var y = window.scrollY, soglia = $('.eroe,.testa') ? window.innerHeight * 0.6 : 10;
    testata.classList.toggle('piena-barra', y > soglia);
    if (Math.abs(y - ultimo) > 6) { testata.classList.toggle('via', y > ultimo && y > window.innerHeight * 0.7); ultimo = y; }
  }
  if (testata) { window.addEventListener('scroll', barra, { passive: true }); barra(); }

  /* ---------------- carrello ---------------- */
  var CH = 'medei-carrello';
  function carica0() {
    try {
      var x = JSON.parse(localStorage.getItem(CH)) || {};
      if (!x.pezzi) x = { pezzi: x };               /* formato della versione precedente */
      return x;
    } catch (e) { return { pezzi: {} }; }
  }
  var S = carica0();
  function salva() { try { localStorage.setItem(CH, JSON.stringify(S)); } catch (e) {} }
  function righe() { return D.prodotti.filter(function (p) { return S.pezzi[p.id] > 0; }).map(function (p) { return { v: p, q: S.pezzi[p.id] }; }); }
  function conti() {
    var r = righe(), sub = r.reduce(function (a, x) { return a + x.v.prezzo * x.q; }, 0), n = r.reduce(function (a, x) { return a + x.q; }, 0), z = zona(S.zona);
    return { r: r, sub: sub, n: n, z: z, tot: sub + (z ? z.costo : 0) };
  }
  function metti(id, q) {
    var v = voce(id); if (!v) return;
    q = Math.max(0, Math.min(999, q)); if (q) S.pezzi[id] = q; else delete S.pezzi[id];
    salva(); disegna();
  }
  function passo(id, q) {
    var n = voce(id) ? nome(voce(id)) : '';
    return '<div class="passo" data-passo="' + id + '"><button type="button" data-meno aria-label="' + T('Togli uno: ', 'Remove one: ') + n + '">−</button><output>' + q + '</output><button type="button" data-piu aria-label="' + T('Aggiungi uno: ', 'Add one: ') + n + '">+</button></div>';
  }
  var car = $('#carrello');
  function messaggio(c) {
    var L = [T('Ciao, vorrei fare questo ordine:', 'Hello, I would like to place this order:')];
    c.r.forEach(function (x) { L.push('• ' + x.q + ' x ' + nome(x.v) + ' = ' + euro(x.v.prezzo * x.q)); });
    L.push(T('Totale prodotti: ', 'Products total: ') + euro(c.sub));
    if (c.z) { L.push(T('Consegna: ', 'Delivery: ') + (en ? c.z.zona_en || c.z.zona : c.z.zona) + ' (' + (c.z.costo ? euro(c.z.costo) : T('gratis', 'free')) + ')'); L.push(T('TOTALE: ', 'TOTAL: ') + euro(c.tot)); }
    if (S.nome) L.push(T('Nome: ', 'Name: ') + S.nome);
    if (S.indirizzo && !(c.z && c.z.id === 'ritiro')) L.push(T('Indirizzo: ', 'Address: ') + S.indirizzo);
    if (S.note) L.push(T('Note: ', 'Notes: ') + S.note);
    return L.join('\n');
  }
  function disegna() {
    var c = conti();
    $$('[data-pezzi]').forEach(function (b) { b.hidden = !c.n; b.textContent = c.n; });
    $$('[data-tot-bassa]').forEach(function (b) { b.textContent = c.n ? euro(c.sub) : ''; });
    /* pulsanti "Aggiungi" che diventano - n + */
    $$('.agg').forEach(function (a) {
      var id = a.dataset.id, v = voce(id), q = S.pezzi[id] || 0, fine = v && v.disponibile === false, stato = id + '|' + q + '|' + fine;
      if (a.dataset.stato === stato) return;
      var aveva = a.contains(document.activeElement) && document.activeElement, su = aveva && aveva.hasAttribute('data-piu'), giu = aveva && aveva.hasAttribute('data-meno'); a.dataset.stato = stato;
      a.innerHTML = fine ? '<button type="button" class="btn vuoto" disabled>' + T('Finito per ora', 'Sold out for now') + '</button>' : q ? passo(id, q) : '<button type="button" class="btn" data-agg>' + T('Aggiungi al carrello', 'Add to cart') + '</button>';
      if (aveva) (q ? $(giu ? '[data-meno]' : '[data-piu]', a) : $('[data-agg]', a) || a).focus({ preventScroll: true });
    });
    if (!car) return;
    $('[data-vuoto]', car).hidden = c.n > 0;
    $$('[data-pieno]', car).forEach(function (x) { x.hidden = !c.n; });
    var ul = $('[data-voci]', car), sel = document.activeElement, tieni = sel && ul.contains(sel) && sel.closest('[data-passo]') && { id: sel.closest('[data-passo]').dataset.passo, piu: sel.hasAttribute('data-piu') };
    ul.innerHTML = '';
    c.r.forEach(function (x) {
      var li = document.createElement('li');
      li.innerHTML = '<img alt="" width="62" height="74"><b></b>' + passo(x.v.id, x.q) + '<span class="riga-pz"></span>';
      $('img', li).src = foto(x.v); $('b', li).textContent = nome(x.v); $('.riga-pz', li).textContent = euro(x.v.prezzo * x.q); ul.appendChild(li);
    });
    if (tieni) { var p = $('[data-passo="' + tieni.id + '"] ' + (tieni.piu ? '[data-piu]' : '[data-meno]'), ul); (p || $('.chiudi', car)).focus({ preventScroll: true }); }
    $('[data-sub]', car).textContent = euro(c.sub);
    $('[data-sped]', car).textContent = c.z ? (c.z.costo ? euro(c.z.costo) : T('Gratis', 'Free')) : T('scegli la zona', 'choose the area');
    $('[data-tot]', car).textContent = euro(c.tot);
    $('[data-solo-consegna]', car).hidden = !!(c.z && c.z.id === 'ritiro');
    $('[data-invia]', car).href = c.n ? wa(messaggio(c)) : '#';
  }
  function apriCarrello() { if (car && !car.open) { disegna(); car.showModal(); window.dispatchEvent(new Event('medei:apre')); } }
  if (car) {
    $('[data-zona]', car).value = S.zona || ''; $('[data-nome]', car).value = S.nome || ''; $('[data-indirizzo]', car).value = S.indirizzo || ''; $('[data-note]', car).value = S.note || '';
    car.addEventListener('input', function (e) {
      var t = e.target;
      if (t.matches('[data-zona]')) { S.zona = t.value; t.closest('label').classList.remove('manca'); }
      if (t.matches('[data-nome]')) S.nome = t.value.trim();
      if (t.matches('[data-indirizzo]')) S.indirizzo = t.value.trim();
      if (t.matches('[data-note]')) S.note = t.value.trim();
      salva(); disegna();
    });
    car.addEventListener('click', function (e) {
      if (e.target === car || e.target.closest('[data-chiudi]')) car.close();
      if (e.target.closest('[data-svuota]')) { S.pezzi = {}; salva(); disegna(); }
      if (e.target.closest('[data-invia]') && !zona(S.zona)) {
        e.preventDefault(); var z = $('[data-zona]', car); z.closest('label').classList.add('manca'); z.scrollIntoView({ block: 'center' }); z.focus();
        annuncia(T('Scegli la zona di consegna', 'Choose the delivery area'));
      }
    });
    car.addEventListener('close', function () { window.dispatchEvent(new Event('medei:chiude')); if (location.hash === '#preventivo') history.replaceState(null, '', location.pathname); });
    if (location.hash === '#preventivo') apriCarrello();
    window.addEventListener('hashchange', function () { if (location.hash === '#preventivo') apriCarrello(); });
  }
  function vola(da) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !da.animate) return;
    var a = $$('[data-carrello]').filter(function (b) { return b.offsetParent !== null || getComputedStyle(b).position === 'fixed'; })[0]; if (!a) return;
    var p = da.getBoundingClientRect(), q = a.getBoundingClientRect(), g = document.createElement('span');
    g.className = 'volante'; g.innerHTML = '<svg viewBox="0 0 20 28"><path d="M10 0C10 0 1 12 1 18.500a9 9 0 0 0 18 0C19 12 10 0 10 0Z"/></svg>'; document.body.appendChild(g);
    var x0 = p.left + p.width / 2, y0 = p.top, x1 = q.left + q.width / 2, y1 = Math.max(10, q.top + q.height / 2 - 14), su = Math.min(y0, y1) - 90, K = [];
    for (var i = 0; i <= 16; i++) { var t = i / 16, u = 1 - t; K.push({ transform: 'translate(' + (u * u * x0 + 2 * u * t * (x0 + x1) / 2 + t * t * x1 - 10) + 'px,' + (u * u * y0 + 2 * u * t * su + t * t * y1) + 'px) scale(' + (1.5 - .6 * t) + ')' }); }
    g.animate(K, { duration: 650, easing: 'cubic-bezier(.4,.1,.6,1)' }).onfinish = function () { g.remove(); a.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' }); };
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-carrello')) return apriCarrello();
    if (b.hasAttribute('data-agg')) { var id = b.closest('.agg').dataset.id; vola(b); metti(id, (S.pezzi[id] || 0) + 1); annuncia(T('Aggiunto al carrello: ', 'Added to cart: ') + nome(voce(id))); return; }
    var p = b.closest('[data-passo]');
    if (p) metti(p.dataset.passo, (S.pezzi[p.dataset.passo] || 0) + (b.hasAttribute('data-piu') ? 1 : -1));
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { S = carica0(); disegna(); } });
  window.addEventListener('storage', function (e) { if (e.key === CH) { S = carica0(); disegna(); } });

  /* olio: scelta del formato */
  function olio(b) {
    var i = $('input:checked', b), v = i && voce(i.value); if (!v) return;
    $('[data-prezzo-scelto]', b).textContent = euro(v.prezzo);
    var l = litri(v); $('[data-litro]', b).textContent = l && l !== 1 ? euro(v.prezzo / l) + T(' al litro', ' per litre') : '';
    $('.agg', b).dataset.id = v.id;
    $$('.banco-foto img', b).forEach(function (f) { f.classList.toggle('on', f.dataset.nome === i.dataset.foto); });
    disegna();
  }
  $$('[data-olio]').forEach(function (b) { b.addEventListener('change', function () { olio(b); }); });

  function prezzi() {
    $$('[data-prezzo]').forEach(function (x) { var v = voce(x.dataset.prezzo); if (v) x.textContent = euro(v.prezzo); });
    $$('[data-unita]').forEach(function (x) { var v = voce(x.dataset.unita); x.textContent = (v && v.unita) || ''; });
    $$('[data-costo]').forEach(function (x) { var z = zona(x.dataset.costo); if (z) x.textContent = z.costo ? euro(z.costo) : T('Gratis', 'Free'); });
    $$('.taglia').forEach(function (l) { var v = voce($('input', l).value); l.classList.toggle('finito', !!v && v.disponibile === false); });
    $$('[data-olio]').forEach(olio); disegna(); interno();
  }

  /* legna */
  var leg = $('[data-legna]');
  if (leg) {
    var agg = function () {
      var r = $('input[type=range]', leg), q = r.value, com = leg.comune.value.trim(), uso = $('input[name=uso]:checked', leg).value;
      r.style.setProperty('--v', (q - r.min) / (r.max - r.min) * 100 + '%'); $('[data-q]', leg).textContent = q;
      $('[data-invia-legna]', leg).href = wa('Ciao, vorrei un preventivo per ' + q + ' quintali di legna da ardere per ' + uso + (com ? ', da consegnare a ' + com : '') + '. Mi dite prezzo e giorno di consegna?');
    };
    leg.addEventListener('input', agg); leg.addEventListener('submit', function (e) { e.preventDefault(); $('[data-invia-legna]', leg).click(); }); agg();
  }

  /* video e mappa: si caricano solo al clic */
  $$('[data-video]').forEach(function (b) { b.addEventListener('click', function () { var v = document.createElement('video'); v.src = b.dataset.video; v.controls = true; v.playsInline = true; v.autoplay = true; var d = document.createElement('div'); d.className = 'tg-video'; d.appendChild(v); b.replaceWith(d); v.focus(); }); });
  $$('[data-mappa] button').forEach(function (b) { b.addEventListener('click', function () { var m = b.parentNode, f = document.createElement('iframe'); f.src = m.dataset.mappa; f.title = T("Mappa: dove si trova l'Azienda Medei", 'Map: where to find Azienda Medei'); m.innerHTML = ''; m.appendChild(f); }); });
  /* i video di sfondo si fermano quando non si vedono, o se il visitatore riduce il movimento */
  var fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('video[autoplay]').forEach(function (v) {
    if (fermo) { v.removeAttribute('autoplay'); v.pause(); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (x) { if (x[0].isIntersecting) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }).observe(v);
  });

  /* ---------------- preventivo interno ---------------- */
  var I = $('[data-interno]');
  function interno() {
    if (!I) return;
    var L = [], sub = 0, z = zona($('[data-zona]', I).value), cl = $('[data-cliente]', I).value.trim(), sc = Math.max(0, Math.min(100, parseFloat($('[data-sconto]', I).value) || 0));
    $$('[data-voce]', I).forEach(function (tr) { var v = voce(tr.dataset.voce), q = parseInt($('input', tr).value, 10) || 0; tr.classList.toggle('scelto', q > 0); if (q > 0) { sub += v.prezzo * q; L.push('• ' + q + ' x ' + nome(v) + ' = ' + euro(v.prezzo * q)); } });
    var s = sub * sc / 100, tot = sub - s + (z ? z.costo : 0), si = L.length > 0;
    $('[data-sub]', I).textContent = si ? euro(sub) : '–'; $('[data-riga-sconto]', I).hidden = !s; $('[data-sc]', I).textContent = '−' + euro(s);
    $('[data-sped]', I).textContent = z ? (z.costo ? euro(z.costo) : 'Gratis') : '–'; $('[data-tot]', I).textContent = si ? euro(tot) : '–';
    var M = ['Preventivo Azienda Medei' + (cl ? ' per ' + cl : '')].concat(L, ['Totale prodotti: ' + euro(sub)]);
    if (s) M.push('Sconto ' + sc + '%: −' + euro(s)); if (z) M.push('Consegna: ' + z.zona + ' (' + (z.costo ? euro(z.costo) : 'gratis') + ')'); M.push('TOTALE: ' + euro(tot));
    I._t = si ? M.join('\n') : ''; $('[data-invia]', I).href = si ? wa(I._t, $('[data-numero]', I).value.replace(/\D/g, '')) : '#';
    $('[data-intesta]', I).textContent = (cl ? 'Cliente: ' + cl + ' · ' : '') + new Date().toLocaleDateString('it-IT') + (z ? ' · Consegna: ' + z.zona : '');
  }
  if (I) {
    I.addEventListener('input', interno);
    I.addEventListener('click', function (e) {
      var b = e.target.closest('button,a'); if (!b) return;
      if (b.matches('[data-piu],[data-meno]')) { var n = $('input', b.parentNode); n.value = Math.max(0, (parseInt(n.value, 10) || 0) + (b.matches('[data-piu]') ? 1 : -1)); interno(); }
      if (b.matches('[data-pdf]')) window.print();
      if (b.matches('[data-svuota]')) { $$('[data-voce] input', I).forEach(function (n) { n.value = 0; }); $('[data-sconto]', I).value = 0; $('[data-cliente]', I).value = ''; interno(); }
      if (b.matches('[data-invia]') && !I._t) e.preventDefault();
      if (b.matches('[data-copia]')) { var ok = function (t) { b.textContent = t; setTimeout(function () { b.textContent = 'Copia il testo'; }, 1800); }; if (!I._t) return ok('Scegli prima i prodotti'); (navigator.clipboard ? navigator.clipboard.writeText(I._t) : Promise.reject()).then(function () { ok('Copiato'); }, function () { ok('Copia non riuscita'); }); }
    });
  }

  /* ---------------- prezzi da Google Sheet (facoltativo) ---------------- */
  function csv(t) {
    var r = [], g = [], c = '', q = false;
    for (var i = 0; i < t.length; i++) { var h = t[i]; if (q) { if (h === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += h; } else if (h === '"') q = true; else if (h === ',') { g.push(c); c = ''; } else if (h === '\n' || h === '\r') { if (h === '\r' && t[i + 1] === '\n') i++; g.push(c); c = ''; if (g.length > 1) r.push(g); g = []; } else c += h; }
    g.push(c); if (g.length > 1) r.push(g); if (!r.length) return [];
    var k = r.shift().map(function (x) { return x.trim().toLowerCase().replace(/^\ufeff/, ''); });
    return r.map(function (x) { var o = {}; k.forEach(function (n, i) { o[n] = (x[i] || '').trim(); }); return o; });
  }
  function num(s) { var n = parseFloat(String(s).replace(/[€\s]/g, '').replace(',', '.')); return isNaN(n) ? null : n; }
  function carica(u, f) { return u && window.fetch ? fetch(u).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { if (t) csv(t).forEach(f); }).catch(function () {}) : Promise.resolve(); }
  prezzi();
  var F = D.foglio || {};
  if (F.prodotti || F.spedizioni) Promise.all([
    carica(F.prodotti, function (r) { var v = voce(r.id), p = num(r.prezzo); if (!v) return; if (p !== null) v.prezzo = p; if ('unita' in r) v.unita = r.unita; if (r.disponibile) v.disponibile = !/^(no|false|0)$/i.test(r.disponibile); }),
    carica(F.spedizioni, function (r) { var z = zona(r.id), p = num(r.costo); if (z && p !== null) z.costo = p; })
  ]).then(prezzi);
})();
