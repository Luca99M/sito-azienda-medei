/* Azienda Medei - carrello, prezzi, richieste WhatsApp */
(function () {
  'use strict';
  var D = window.MEDEI || { whatsapp: '', prodotti: [], spedizioni: [], foglio: {} };
  var en = document.documentElement.lang === 'en';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var T = function (it, e) { return en ? e : it; };
  var base = (function () { var s = $('script[src*="js/sito.js"]'); return s ? s.getAttribute('src').replace(/js\/sito\.js.*$/, '') : ''; })();
  var FOTO = { 'formaggio-fresco': 'c-fresco-300', 'formaggio-stagionato': 'c-stagionato-300', 'miele-05': 'c-miele05-300', 'miele-1': 'c-miele1-300', noci: 'c-noci-300', lenticchie: 'c-lenticchie-300' };
  function foto(v) { return base + 'img/' + (v.gruppo === 'olio' ? (litri(v) >= 5 ? 'c-bag-300' : litri(v) >= 2 ? 'c-latta-300' : litri(v) > .5 ? 'c-b750-300' : 'c-b500-300') : FOTO[v.gruppo] || 'c-due-300') + '.webp'; }
  function euro(v) { var s = (Math.round(v * 100) / 100).toFixed(2); return en ? '€' + s : s.replace('.', ',') + ' €'; }
  /* il sito pubblico non contiene prezzi: PZ e' vero solo nel preventivo interno o se si decide di mostrarli */
  var PZ = D.prodotti.some(function (p) { return typeof p.prezzo === 'number'; });
  function voce(id) { return D.prodotti.filter(function (p) { return p.id === id; })[0] || null; }
  function zona(id) { return D.spedizioni.filter(function (z) { return z.id === id; })[0] || null; }
  function litri(v) { return parseFloat(String(v.formato || '').replace(',', '.')) || 0; }
  function nome(v) { var f = v.formato ? ' ' + (en ? v.formato.replace(',', '.') : v.formato) : ''; return (en ? v.nome_en || v.nome : v.nome) + f; }
  function unita(v) { return (en ? v.unita_en : v.unita) || ''; }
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
    var r = righe(), sub = r.reduce(function (a, x) { return a + (x.v.prezzo || 0) * x.q; }, 0), n = r.reduce(function (a, x) { return a + x.q; }, 0), z = zona(S.zona);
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
  /* ---------------- l'ordine diventa un'immagine ----------------
     Il messaggio contiene il numero e un link: chi lo apre vede lo stesso ordine, bloccato.
     Se qualcuno cambia il link il codice di controllo non torna e la pagina lo dice. */
  function firma(s) { var h = 2166136261, k = 5381; s = 'medei|' + s + '|trevi'; for (var i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 16777619); k = Math.imul(k, 33) ^ s.charCodeAt(i); } var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', o = '', x = h >>> 0, y = k >>> 0; for (i = 0; i < 3; i++) { o += A[x & 31] + A[y & 31]; x >>>= 5; y >>>= 5; } return o; }
  function b64(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function da64(s) { return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))); }
  function due(n) { return (n < 10 ? '0' : '') + n; }
  function nuovoOrdine(c, vecchio) {
    var d = new Date(), x = [Math.floor(d.getTime() / 60000), c.r.map(function (r) { return PZ ? [r.v.id, r.q, r.v.prezzo] : [r.v.id, r.q]; }), c.z.id, c.z.costo, S.nome || '', c.z.id === 'ritiro' ? '' : S.indirizzo || '', S.note || '', en ? 1 : 0, vecchio || '', S.tipo ? 1 : 0], t = JSON.stringify(x);
    return { x: x, f: firma(t), link: new URL(base + 'ordine/', location.href).href.replace(/index\.html$/, '') + '#' + firma(t) + '.' + b64(t) };
  }
  function perDisegno(x, f) {
    var d = new Date(x[0] * 60000), z = zona(x[2]) || { zona: x[2] }, con = x[1].every(function (r) { return typeof r[2] === 'number'; }), sub = x[1].reduce(function (a, r) { return a + r[1] * (r[2] || 0); }, 0);
    return { titolo: con ? T('Ordine', 'Order') : T('Richiesta', 'Request'), num: 'M-' + due(d.getDate()) + due(d.getMonth() + 1) + '-' + f, data: due(d.getDate()) + '/' + due(d.getMonth() + 1) + '/' + d.getFullYear() + ', ' + due(d.getHours()) + ':' + due(d.getMinutes()),
      righe: x[1].map(function (r) { var v = voce(r[0]) || { nome: r[0] }; return { q: r[1], n: nome(v).replace(' - 100% Moraiolo', ''), u: unita(v), t: con ? euro(r[1] * r[2]) : '' }; }),
      conti: (con ? [[T('Prodotti', 'Products'), euro(sub)]] : []).concat([[T('Consegna: ', 'Delivery: ') + (en ? z.zona_en || z.zona : z.zona), x[3] ? euro(x[3]) : T('gratis', 'free')]]), tot: con ? euro(sub + x[3]) : '',
      dati: [[T('Tipo', 'Type'), x[9] ? T('Negozio o ristorante', 'Shop or restaurant') : ''], [T('Nome', 'Name'), x[4]], [T('Indirizzo', 'Address'), x[5]], [T('Note', 'Notes'), x[6]], [T('Sostituisce', 'Replaces'), x[8]]].filter(function (r) { return r[1]; }), piede: (con ? T('Prezzi del listino. ', 'List prices. ') : '') + T('Codice di controllo ', 'Check code ') + f };
  }
  function dipingi(o) {
    var F = document.fonts && document.fonts.load ? Promise.all(['600 60px "Bodoni Moda"', '400 34px "Hanken Grotesk"', '650 34px "Hanken Grotesk"'].map(function (f) { return document.fonts.load(f); })).catch(function () {}) : Promise.resolve();
    return F.then(function () {
      var W = 1080, L = 72, c = document.createElement('canvas'), x = c.getContext('2d'), D = '"Bodoni Moda",serif', H = '"Hanken Grotesk",sans-serif', passo = 0, y;
      function righe(t, w, f) { x.font = f; var R = [], r = ''; String(t).split(/\s+/).forEach(function (p) { while (x.measureText(p).width > w) { var k = p.length; while (k > 1 && x.measureText(p.slice(0, k)).width > w) k--; if (r) { R.push(r); r = ''; } R.push(p.slice(0, k)); p = p.slice(k); } if (r && x.measureText(r + ' ' + p).width > w) { R.push(r); r = p; } else r = r ? r + ' ' + p : p; }); if (r) R.push(r); return R; }
      function testo(t, a, b, f, col, al) { if (!passo) return; x.font = f; x.fillStyle = col; x.textAlign = al || 'left'; x.fillText(t, a, b); }
      function tutto() {
        y = 250;
        if (passo) { x.fillStyle = '#F7F8F0'; x.fillRect(0, 0, W, c.height); x.fillStyle = '#1C2416'; x.fillRect(0, 0, W, 196);
          var p = $('.testata .marchio path'); if (p) { x.save(); x.translate(L - 24, 34); x.scale(1.34, 1.34); x.fillStyle = '#F4D81D'; x.fill(new Path2D(p.getAttribute('d')), 'evenodd'); x.restore(); } }
        testo('Azienda Medei', L + 112, 96, '600 54px ' + D, '#F7F8F0'); testo('Coste di Trevi, Umbria', L + 112, 142, '400 28px ' + H, '#C9D0B8');
        testo(o.titolo, W - L, 90, '600 44px ' + D, '#F4D81D', 'right'); testo(o.num || '', W - L, 142, '650 30px ' + H, '#F7F8F0', 'right');
        testo(o.data, L, y + 12, '400 30px ' + H, '#4a463f'); y += 56;
        o.righe.forEach(function (r) {
          var n = righe(r.n, W - 2 * L - 330, '650 37px ' + H); y += 30; var y0 = y;
          testo(r.q + ' x', L, y0 + 30, '650 37px ' + H, '#4B5826'); n.forEach(function (t, i) { testo(t, L + 104, y0 + 30 + i * 44, '650 37px ' + H, '#231F20'); }); testo(r.t, W - L, y0 + 30, '650 37px ' + H, '#231F20', 'right');
          y += 30 + (n.length - 1) * 44; if (r.u) { y += 42; testo(r.u, L + 104, y, '400 29px ' + H, '#5f5a51'); }
          y += 32; if (passo) { x.fillStyle = 'rgba(35,31,32,.16)'; x.fillRect(L, y, W - 2 * L, 2); }
        });
        y += 26; o.conti.forEach(function (r) { righe(r[0], W - 2 * L - 230, '400 32px ' + H).forEach(function (t, i) { y += 44; testo(t, L, y, '400 32px ' + H, '#231F20'); if (!i) testo(r[1], W - L, y, '400 32px ' + H, '#231F20', 'right'); }); });
        y += 34; if (passo) { x.fillStyle = '#F4D81D'; x.fillRect(L - 24, y, W - 2 * L + 48, 112); } testo(o.tot ? T('Totale', 'Total') : T('Prezzo', 'Price'), L, y + 74, '600 50px ' + D, '#231F20'); testo(o.tot || T('da confermare', 'to be confirmed'), W - L, y + 76, '600 60px ' + D, '#231F20', 'right'); y += 128;
        o.dati.forEach(function (r) { y += 52; testo(r[0], L, y, '400 28px ' + H, '#5f5a51'); righe(r[1], W - 2 * L - 190, '650 33px ' + H).forEach(function (t, i) { if (i) y += 42; testo(t, L + 190, y, '650 33px ' + H, '#231F20'); }); });
        y += 74; testo(o.piede, L, y, '400 26px ' + H, '#5f5a51'); y += 50;
      }
      c.width = W; c.height = 10; tutto(); c.height = Math.ceil(y); passo = 1; tutto();
      return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(); }, 'image/png'); });
    });
  }
  function descrivi(o) { return o.titolo + ' ' + o.num + ': ' + o.righe.map(function (r) { return r.q + ' ' + r.n; }).join(', ') + (o.tot ? '. ' + T('Totale ', 'Total ') + o.tot : ''); }
  function fileDi(b, n) { try { return new File([b], n + '.png', { type: 'image/png' }); } catch (e) { return null; } }
  function condivide(f) { return !!(f && navigator.canShare && navigator.canShare({ files: [f] }) && window.matchMedia('(pointer: coarse)').matches); }
  function scarica(b, n) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
  /* telefono: foglio di condivisione. computer: immagine negli appunti, oppure scaricata */
  function manda(b, n) {
    var f = fileDi(b, n);
    if (condivide(f)) return navigator.share({ files: [f] }).then(function () { return ''; }, function (e) { if (e && e.name === 'AbortError') return null; scarica(b, n); return T('Immagine scaricata: allegala nella chat.', 'Picture downloaded: attach it in the chat.'); });
    if (navigator.clipboard && window.ClipboardItem) return navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () { return T('Copiata. Ora incollala nella chat con Ctrl+V.', 'Copied. Now paste it in the chat with Ctrl+V.'); }, function () { scarica(b, n); return T('Immagine scaricata: allegala nella chat.', 'Picture downloaded: attach it in the chat.'); });
    scarica(b, n); return Promise.resolve(T('Immagine scaricata: allegala nella chat.', 'Picture downloaded: attach it in the chat.'));
  }
  var pronto = null, url = null;
  function vista(ord) { car.classList.toggle('in-ordine', ord); $('[data-ordine]', car).hidden = !ord; }
  /* l'ordine preparato resta in memoria: se WhatsApp fa ricaricare la pagina si riparte dal secondo passaggio */
  var CO = 'medei-ordine', O = null; try { O = JSON.parse(localStorage.getItem(CO)); if (O && Date.now() - O.x[0] * 60000 > 864e5) O = null; } catch (e) {}
  function salvaO() { try { O ? localStorage.setItem(CO, JSON.stringify(O)) : localStorage.removeItem(CO); } catch (e) {} }
  function uguale(a, b) { return JSON.stringify([a.slice(1, 8), a[9]]) === JSON.stringify([b.slice(1, 8), b[9]]); }
  function stato() {
    if (!O) return; var u = $('[data-passo1]', car), d = $('[data-passo2]', car);
    u.classList.toggle('fatto', !!O.chat); d.classList.toggle('ora', !!O.chat && !O.mandato); $('[data-fatto]', car).hidden = !O.mandato;
    $('[data-chat]', car).className = 'btn ' + (O.chat ? 'vuoto' : 'verde'); $('[data-manda]', car).className = 'btn ' + (O.chat && !O.mandato ? 'verde' : O.mandato ? 'vuoto' : '');
    if (O.chat && !O.mandato) d.scrollIntoView({ block: 'nearest' });
  }
  function prepara() {
    var o = nuovoOrdine(conti());
    if (O && uguale(O.x, o.x)) o = O; else { if (O && O.chat) o = nuovoOrdine(conti(), perDisegno(O.x, O.f).num); O = o; salvaO(); }
    var d = perDisegno(o.x, o.f), im = $('[data-img]', car), b = $('[data-manda]', car), k = condivide(fileDi(new Blob(['x'], { type: 'image/png' }), 'x'));
    pronto = null; b.disabled = true; b.textContent = k ? T("Manda l'immagine", 'Send the picture') : T("Copia l'immagine", 'Copy the picture');
    $('[data-aiuto]', car).textContent = k ? T('Torna qui, tocca il pulsante, scegli WhatsApp e poi Luca: è la prima chat in alto.', 'Come back here, tap the button, choose WhatsApp and then Luca: his is the top chat.') : T('Torna qui, copia l\'immagine e incollala nella chat.', 'Come back here, copy the picture and paste it in the chat.');
    $('[data-chat]', car).href = wa(T('Ciao Luca, vorrei un preventivo. Richiesta ', 'Hello Luca, I would like a quote. Request ') + d.num + (d.tot ? T(' da ', ' for ') + d.tot : '') + (o.x[8] ? T(' (sostituisce ', ' (replaces ') + o.x[8] + ')' : '') + T('. Ti mando qui sotto l\'immagine. Se non la vedi, la richiesta è anche qui: ', '. The picture follows. If you do not see it, the request is also here: ') + o.link);
    im.removeAttribute('src'); im.alt = descrivi(d); vista(true); $('.car-ordine', car).scrollTop = 0; $('.car-ordine-t', car).focus({ preventScroll: true }); stato();
    dipingi(d).then(function (bl) { pronto = { b: bl, n: d.titolo + '-' + d.num }; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(bl); im.src = url; b.disabled = false; }, function () { $('[data-aiuto]', car).textContent = T("L'immagine non è riuscita su questo telefono, ma il messaggio della chat contiene già la richiesta.", 'The picture could not be made on this phone, but the chat message already contains the request.'); });
  }
  /* pagina /ordine/: rilegge e controlla */
  var leggi = $('[data-leggi-ordine]');
  function rileggi() {
    if (!leggi || location.hash.length < 10) return;
    var h = location.hash.slice(1).split('.'), t, x; try { t = da64(h[1]); x = JSON.parse(t); } catch (e) {}
    leggi.innerHTML = '<p></p>'; var p = $('p', leggi);
    if (!x || firma(t) !== h[0]) { p.className = 'errore'; p.textContent = "Attenzione: questa richiesta è incompleta oppure è stata modificata dopo l'invio. Chiedi al cliente di rimandarla."; return; }
    var d = perDisegno(x, h[0]), diversi = x[1].filter(function (r) { var v = voce(r[0]); return !v || (PZ && v.prezzo !== r[2]); }).length + ((zona(x[2]) || {}).costo !== x[3] ? 1 : 0);
    p.textContent = diversi ? 'Attenzione: prodotti o spedizione non corrispondono a quelli di oggi. Controlla prima di rispondere.' : 'Nessuna modifica rilevata.'; if (diversi) p.className = 'errore';
    dipingi(d).then(function (b) { var i = new Image(); i.className = 'ordine-img'; i.alt = descrivi(d); i.src = URL.createObjectURL(b); leggi.appendChild(i); });
  }
  window.addEventListener('hashchange', rileggi);
  function disegna() {
    var c = conti();
    $$('[data-pezzi]').forEach(function (b) { b.hidden = !c.n; b.textContent = c.n; });
    $$('[data-tot-bassa]').forEach(function (b) { b.textContent = c.n ? (PZ ? euro(c.sub) : c.n) : ''; });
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
      $('img', li).src = foto(x.v); $('b', li).textContent = nome(x.v); if (unita(x.v)) { var u = document.createElement('small'); u.textContent = unita(x.v); $('b', li).appendChild(u); } $('.riga-pz', li).textContent = PZ ? euro(x.v.prezzo * x.q) : ''; ul.appendChild(li);
    });
    if (tieni) { var p = $('[data-passo="' + tieni.id + '"] ' + (tieni.piu ? '[data-piu]' : '[data-meno]'), ul); (p || $('.chiudi', car)).focus({ preventScroll: true }); }
    if (PZ) $('[data-sub]', car).textContent = euro(c.sub);
    $('[data-sped]', car).textContent = c.z ? (c.z.costo ? euro(c.z.costo) : T('Gratis', 'Free')) : T('scegli la zona', 'choose the area');
    if (PZ) $('[data-tot]', car).textContent = euro(c.tot); if (PZ) $('[data-tot-nome]', car).textContent = c.z ? T('Totale', 'Total') : T('Totale prodotti', 'Products total');
    $('[data-solo-consegna]', car).hidden = !!(c.z && c.z.id === 'ritiro');
    consigli(c); if (!c.n) vista(false);
  }
  function consigli(c) {
    var box = $('[data-consigli]', car), ha = {}; c.r.forEach(function (r) { ha[r.v.gruppo] = 1; });
    var l = ['olio-075l', 'formaggio-stagionato', 'miele-05', 'lenticchie', 'noci'].map(voce).filter(function (v) { return v && v.disponibile !== false && !ha[v.gruppo]; }).slice(0, 2);
    box.hidden = !c.n || !l.length || !!(c.z && c.z.id === 'ritiro'); var ul = $('ul', box); ul.innerHTML = '';
    l.forEach(function (v) { var li = document.createElement('li'); li.innerHTML = '<img alt="" width="48" height="58"><span></span><button type="button" data-consiglio="' + v.id + '">' + T('Aggiungi', 'Add') + '</button>'; $('img', li).src = foto(v); $('span', li).textContent = nome(v).replace(' - 100% Moraiolo', '') + (PZ ? ', ' + euro(v.prezzo) : ''); $('button', li).setAttribute('aria-label', T('Aggiungi ', 'Add ') + nome(v)); ul.appendChild(li); });
  }
  function apriCarrello() { if (car && !car.open) { vista(false); disegna(); car.showModal(); window.dispatchEvent(new Event('medei:apre')); } }
  var tolti = {}, conto;
  function segna(k, on) {
    var i = k && $('[data-' + k + ']', car), m = k && $('[data-err="' + k + '"]', car); if (!i) return;
    i.closest('label').classList.toggle('manca', on); m.hidden = !on; m.id = 'err-' + k;
    if (on) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', m.id); } else { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); }
  }
  if (car) {
    $('[data-zona]', car).value = S.zona || ''; $$('input[name=tipo]', car).forEach(function (r) { r.checked = +r.value === (S.tipo ? 1 : 0); }); $('[data-nome]', car).value = S.nome || ''; $('[data-indirizzo]', car).value = S.indirizzo || ''; $('[data-note]', car).value = S.note || '';
    car.addEventListener('input', function (e) {
      var t = e.target;
      if (t.matches('[data-zona]')) { S.zona = t.value; if (S.zona === 'ritiro') segna('indirizzo', false); }
      if (t.closest('label') && t.value.trim()) segna(['zona', 'nome', 'indirizzo'].filter(function (k) { return t.hasAttribute('data-' + k); })[0], false);
      if (t.name === 'tipo') S.tipo = +t.value;
      if (t.matches('[data-nome]')) S.nome = t.value.trim();
      if (t.matches('[data-indirizzo]')) S.indirizzo = t.value.trim();
      if (t.matches('[data-note]')) S.note = t.value.trim();
      salva(); disegna();
    });
    car.addEventListener('click', function (e) {
      if (e.target === car || e.target.closest('[data-chiudi]')) car.close();
      if (e.target.closest('[data-svuota]')) { tolti = S.pezzi; S.pezzi = {}; salva(); disegna(); var an = $('[data-annulla]', car); an.hidden = false; $('[data-ripristina]', an).focus(); clearTimeout(conto); conto = setTimeout(function () { an.hidden = true; }, 10000); }
      if (e.target.closest('[data-ripristina]')) { S.pezzi = tolti; salva(); disegna(); $('[data-annulla]', car).hidden = true; $('.chiudi', car).focus(); }
      if (e.target.closest('[data-chat]')) { O.chat = 1; salvaO(); setTimeout(stato, 600); }
      if (e.target.closest('[data-ingrandisci]')) { var g = e.target.closest('[data-ingrandisci]'), a = g.classList.toggle('grande'); g.setAttribute('aria-expanded', a); $('span', g).textContent = a ? T('Tocca per ridurre', 'Tap to shrink') : T('Tocca per ingrandire', 'Tap to enlarge'); }
      if (e.target.closest('[data-concluso]')) { S.pezzi = {}; S.note = ''; $('[data-note]', car).value = ''; salva(); O = null; salvaO(); disegna(); car.close(); annuncia(T('Grazie! Ordine concluso.', 'Thank you! Order complete.')); }
      if (e.target.closest('[data-modifica]')) { vista(false); $('.chiudi', car).focus(); }
      if (e.target.closest('[data-manda]') && pronto) manda(pronto.b, pronto.n).then(function (t) { if (t === null) return; if (t) { $('[data-aiuto]', car).textContent = t; annuncia(t); } O.mandato = 1; salvaO(); stato(); $('[data-fatto]', car).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
      if (e.target.closest('[data-consiglio]')) { var ic = e.target.closest('[data-consiglio]').dataset.consiglio; metti(ic, 1); annuncia(T('Aggiunto: ', 'Added: ') + nome(voce(ic))); var pp = $('[data-passo="' + ic + '"] [data-piu]', car); if (pp) pp.focus({ preventScroll: true }); }
      if (e.target.closest('[data-prepara]')) {
        var z = zona(S.zona), man = [!z && 'zona', !S.nome && 'nome', z && z.id !== 'ritiro' && !S.indirizzo && 'indirizzo'].filter(Boolean);
        ['zona', 'nome', 'indirizzo'].forEach(function (k) { segna(k, man.indexOf(k) > -1); });
        if (!man.length) prepara(); else { var i = $('[data-' + man[0] + ']', car); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); annuncia($('[data-err="' + man[0] + '"]', car).textContent); }
      }
    });
    car.addEventListener('close', function () { window.dispatchEvent(new Event('medei:chiude')); if (location.hash === '#preventivo') history.replaceState(null, '', location.pathname); });
    if (location.hash === '#preventivo') apriCarrello();
    window.addEventListener('hashchange', function () { if (location.hash === '#preventivo') apriCarrello(); });
    if (O && O.chat && !O.mandato && conti().n && zona(S.zona) && uguale(O.x, nuovoOrdine(conti()).x)) { apriCarrello(); prepara(); }
  }
  /* la foto del prodotto va nel carrello */
  function vola(da, v) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !da.animate) return;
    var a = $$('.cesto,.bassa [data-carrello]').filter(function (b) { return b.getClientRects().length; })[0]; if (!a) return;
    var p = da.getBoundingClientRect(), q = a.getBoundingClientRect(), g = new Image(); g.className = 'volante'; g.src = foto(v); g.alt = ''; document.body.appendChild(g);
    var x0 = p.left + p.width / 2 - 28, y0 = p.top - 20, x1 = q.left + q.width / 2 - 28, y1 = q.top + q.height / 2 - 28;
    g.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.6)', opacity: 0 }, { transform: 'translate(' + x0 + 'px,' + (y0 - 26) + 'px) scale(1)', opacity: 1, offset: .25 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.3)', opacity: .9 }], { duration: 620, easing: 'cubic-bezier(.45,.05,.3,1)' }).onfinish = function () { g.remove(); a.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 260 }); };
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-carrello')) return apriCarrello();
    if (b.hasAttribute('data-agg')) { var id = b.closest('.agg').dataset.id; vola(b, voce(id)); metti(id, (S.pezzi[id] || 0) + 1); annuncia(T('Aggiunto al carrello: ', 'Added to cart: ') + nome(voce(id))); return; }
    if (b.dataset.kit) { b.dataset.kit.split(',').forEach(function (i) { metti(i, (S.pezzi[i] || 0) + 1); }); vola(b, voce(b.dataset.kit.split(',')[0])); var tx = T('Aggiungi', 'Add'); b.textContent = T('Aggiunto', 'Added'); setTimeout(function () { b.textContent = tx; }, 1800); annuncia(T('Aggiunti al carrello', 'Added to cart')); return; }
    var p = b.closest('[data-passo]');
    if (p) metti(p.dataset.passo, (S.pezzi[p.dataset.passo] || 0) + (b.hasAttribute('data-piu') ? 1 : -1));
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { S = carica0(); disegna(); } });
  window.addEventListener('storage', function (e) { if (e.key === CH) { S = carica0(); disegna(); } });

  /* olio: scelta del formato */
  function olio(b) {
    var i = $('input:checked', b), v = i && voce(i.value); if (!v) return;
    if (PZ) $('[data-prezzo-scelto]', b).textContent = euro(v.prezzo);
    var l = litri(v); if (PZ) $('[data-litro]', b).textContent = l && l !== 1 ? euro(v.prezzo / l) + T(' al litro', ' per litre') : '';
    $('.agg', b).dataset.id = v.id; var dd = $('[data-didascalia]', b); dd.hidden = !i.dataset.altra; dd.textContent = i.dataset.altra || '';
    $$('.banco-foto img', b).forEach(function (f) { f.classList.toggle('on', f.dataset.nome === i.dataset.foto); });
    disegna();
  }
  $$('[data-olio]').forEach(function (b) { b.addEventListener('change', function () { olio(b); }); });

  function prezzi() {
    $$('[data-prezzo]').forEach(function (x) { var v = voce(x.dataset.prezzo); if (v) x.textContent = euro(v.prezzo); });
    $$('[data-unita]').forEach(function (x) { var v = voce(x.dataset.unita); x.textContent = v ? unita(v) : ''; });
    $$('[data-somma]').forEach(function (x) { x.textContent = euro(x.dataset.somma.split(',').reduce(function (a, i) { var v = voce(i); return a + (v ? v.prezzo : 0); }, 0)); });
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
  /* un cellulare italiano scritto senza prefisso diventa 39... ; con + o 00 davanti resta com'e' */
  function numero(s) { var fuori = /^\s*(\+|00)/.test(s), n = s.replace(/\D/g, '').replace(/^00/, ''); return n && !fuori && /^3\d{8,9}$/.test(n) ? '39' + n : n; }
  function interno() {
    if (!I) return;
    var pz = function (tr) { return Math.max(0, parseFloat(String($('[data-pz]', tr).value).replace(',', '.')) || 0); }, dove = $('[data-dove]', I).value.trim();
    var L = [], sub = 0, z = zona($('[data-zona]', I).value), cl = $('[data-cliente]', I).value.trim(), sc = Math.max(0, Math.min(100, parseFloat($('[data-sconto]', I).value) || 0));
    $$('[data-voce]', I).forEach(function (tr) { var v = voce(tr.dataset.voce), q = parseInt($('.passo input', tr).value, 10) || 0; tr.classList.toggle('scelto', q > 0); if (q > 0) { sub += pz(tr) * q; L.push('• ' + q + ' x ' + nome(v) + (unita(v) ? ' (' + unita(v) + ')' : '') + ' = ' + euro(pz(tr) * q)); } });
    var s = sub * sc / 100, tot = sub - s + (z ? z.costo : 0), si = L.length > 0;
    $('[data-sub]', I).textContent = si ? euro(sub) : '–'; $('[data-riga-sconto]', I).hidden = !s; $('[data-sc]', I).textContent = '−' + euro(s);
    $('[data-sped]', I).textContent = z ? (z.costo ? euro(z.costo) : 'Gratis') : '–'; $('[data-tot]', I).textContent = si ? euro(tot) : '–';
    var M = ['Preventivo Azienda Medei' + (cl ? ' per ' + cl : '')].concat(L, ['Totale prodotti: ' + euro(sub)]);
    if (s) M.push('Sconto ' + sc + '%: −' + euro(s)); if (z) M.push('Consegna: ' + z.zona + ' (' + (z.costo ? euro(z.costo) : 'gratis') + ')'); M.push('TOTALE: ' + euro(tot));
    I._t = si ? M.join('\n') : ''; I._o = si && { titolo: 'Preventivo', num: '', data: new Date().toLocaleDateString('it-IT'), righe: $$('[data-voce]', I).map(function (tr) { var v = voce(tr.dataset.voce), q = parseInt($('.passo input', tr).value, 10) || 0; return { q: q, n: nome(v).replace(' - 100% Moraiolo', ''), u: unita(v), t: euro(pz(tr) * q) }; }).filter(function (r) { return r.q > 0; }), conti: [['Prodotti', euro(sub)]].concat(s ? [['Sconto ' + sc + '%', '−' + euro(s)]] : [], z ? [['Consegna: ' + z.zona, z.costo ? euro(z.costo) : 'gratis']] : []), tot: euro(tot), dati: [['Cliente', cl], ['Indirizzo', dove], ['Richiesta', I._r || '']].filter(function (r) { return r[1]; }), piede: 'Azienda Medei, telefono 328 405 5498' }; $('[data-invia]', I).href = si ? wa('Buongiorno' + (cl ? ' ' + cl : '') + ', ecco il preventivo di Azienda Medei.', numero($('[data-numero]', I).value)) : '#';
    $('[data-intesta]', I).textContent = (cl ? 'Cliente: ' + cl + ' · ' : '') + new Date().toLocaleDateString('it-IT') + (z ? ' · Consegna: ' + z.zona : '');
  }
  if (I) {
    /* due listini: i prezzi ricordati restano in questo browser */
    var LI = {}; try { LI = JSON.parse(localStorage.getItem('medei-listini')) || {}; } catch (e) {}
    var listino = function () { var k = LI[$('select[data-listino]', I).value] || {}; $$('[data-pz]', I).forEach(function (n) { var id = n.closest('[data-voce]').dataset.voce, v = voce(id); n.value = n.dataset.listino = (k[id] !== undefined ? k[id] : v ? v.prezzo : 0).toFixed(2); }); };
    listino(); $('select[data-listino]', I).addEventListener('change', listino);
    /* il messaggio del cliente contiene la richiesta: la leggo e riempio il preventivo */
    $('[data-incolla]', I).addEventListener('input', function () {
      var m = /#([A-Z0-9]{6})\.([\w-]+)/.exec(this.value), es = $('[data-esito]', I), t, x; es.className = 'solo-schermo'; if (!this.value.trim()) { es.textContent = ''; return; }
      try { t = da64(m[2]); x = JSON.parse(t); } catch (e) {}
      if (!x || firma(t) !== m[1]) { es.className = 'solo-schermo errore'; es.textContent = 'Non trovo una richiesta valida: copia il messaggio intero, compreso il link.'; return; }
      $$('[data-voce]', I).forEach(function (tr) { var r = x[1].filter(function (k) { return k[0] === tr.dataset.voce; })[0]; $('.passo input', tr).value = r ? r[1] : 0; $('[data-pz]', tr).value = $('[data-pz]', tr).dataset.listino; });
      $('[data-zona]', I).value = x[2]; $('[data-cliente]', I).value = x[4]; $('[data-dove]', I).value = x[5]; $('select[data-listino]', I).value = x[9] ? '1' : '0'; listino(); $('[data-sconto]', I).value = 0; $('[data-numero]', I).value = ''; I._r = perDisegno(x, m[1]).num;
      es.textContent = 'Richiesta ' + I._r + ' caricata.' + (x[9] ? ' È un negozio o ristorante: controlla il listino.' : '') + (x[8] ? ' Sostituisce ' + x[8] + '.' : '') + (x[6] ? ' Note del cliente: ' + x[6] : '');
    });
    I.addEventListener('input', interno);
    I.addEventListener('click', function (e) {
      var b = e.target.closest('button,a'); if (!b) return;
      if (b.matches('[data-piu],[data-meno]')) { var n = $('input', b.parentNode); n.value = Math.max(0, (parseInt(n.value, 10) || 0) + (b.matches('[data-piu]') ? 1 : -1)); interno(); }
      if (b.matches('[data-pdf]')) window.print();
      if (b.matches('[data-ricorda]')) { var kk = {}; $$('[data-pz]', I).forEach(function (n) { kk[n.closest('[data-voce]').dataset.voce] = parseFloat(String(n.value).replace(',', '.')) || 0; }); LI[$('select[data-listino]', I).value] = kk; var fatto = true; try { localStorage.setItem('medei-listini', JSON.stringify(LI)); } catch (er) { fatto = false; } listino(); b.textContent = fatto ? 'Prezzi ricordati su questo computer' : 'Non riesco a salvarli su questo browser'; setTimeout(function () { b.textContent = 'Ricorda questi prezzi per questo listino'; }, 2500); }
      if (b.matches('[data-immagine]')) { if (!I._o) { b.textContent = 'Scegli prima i prodotti'; setTimeout(function () { b.textContent = 'Manda il preventivo come immagine'; }, 1800); } else dipingi(I._o).then(function (bl) { return manda(bl, 'Preventivo-Medei'); }).then(function (t) { if (t) { b.textContent = t; setTimeout(function () { b.textContent = 'Manda il preventivo come immagine'; }, 5000); } }); }
      if (b.matches('[data-svuota]')) { $$('[data-voce]', I).forEach(function (r) { $('.passo input', r).value = 0; $('[data-pz]', r).value = $('[data-pz]', r).dataset.listino; }); I._r = ''; ['incolla', 'dove', 'numero', 'zona'].forEach(function (k) { $('[data-' + k + ']', I).value = ''; }); $('[data-esito]', I).textContent = ''; $('[data-sconto]', I).value = 0; $('[data-cliente]', I).value = ''; interno(); }
      if (b.matches('[data-invia]') && !I._t) e.preventDefault();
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
  prezzi(); rileggi();
  var F = D.foglio || {};
  if (F.prodotti || F.spedizioni) Promise.all([
    carica(F.prodotti, function (r) { var v = voce(r.id), p = num(r.prezzo); if (!v) return; if (p !== null) v.prezzo = p; if ('unita' in r) v.unita = r.unita; if (r.disponibile) v.disponibile = !/^(no|false|0)$/i.test(r.disponibile); }),
    carica(F.spedizioni, function (r) { var z = zona(r.id), p = num(r.costo); if (z && p !== null) z.costo = p; })
  ]).then(function () { prezzi(); rileggi(); });
})();
