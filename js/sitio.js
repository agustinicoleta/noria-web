/* NORIA · sitio v7.2 (2026-12-24). Sin dependencias. Nada se mueve atado al scroll. */
(function () {
  'use strict';

  /* ===== CONFIGURACIÓN DE CONTACTO =====
     API: URL del backend (ej: "https://api.noriacorp.com"). Con valor, el pedido entra directo.
     WHATSAPP: número de NORIA sin + ni espacios (ej: "5491155555555"). Sin API, abre WhatsApp.
     EMAIL: si no hay ninguno de los dos, abre el correo de la persona. */
  var API = '';
  var WHATSAPP = '';
  var EMAIL = 'hola@noriacorp.com';

  var raiz = document.documentElement;
  raiz.classList.add('js');
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hayOjo = 'IntersectionObserver' in window;
  var animar = hayOjo && !reducido;
  if (animar) raiz.classList.add('mov', 'vivo');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function mirar(el, alCambiar, umbral) {
    if (!el) return;
    if (!hayOjo) { alCambiar(true); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { alCambiar(e.isIntersecting); });
    }, { threshold: umbral || 0.3 }).observe(el);
  }
  /* agrega es-vista una sola vez, cuando el elemento aparece */
  function alVer(lista, umbral) {
    lista.forEach(function (el) {
      if (!animar) { el.classList.add('es-vista'); return; }
      var ojo = new IntersectionObserver(function (es) {
        if (es[es.length - 1].isIntersecting) { el.classList.add('es-vista'); ojo.disconnect(); }
      }, { threshold: umbral, rootMargin: '0px 0px -6% 0px' });
      ojo.observe(el);
    });
  }

  /* ---------- barra y menú ---------- */
  var barra = $('#barra');
  var menuBoton = $('#menu-boton');
  if (menuBoton) {
    var cerrarMenu = function () {
      barra.classList.remove('es-abierta');
      menuBoton.setAttribute('aria-expanded', 'false');
    };
    menuBoton.addEventListener('click', function () {
      menuBoton.setAttribute('aria-expanded', String(barra.classList.toggle('es-abierta')));
    });
    $$('.menu a').forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && barra.classList.contains('es-abierta')) { cerrarMenu(); menuBoton.focus(); }
    });
  }
  if (barra && !document.querySelector('.legal')) {
    var solida = function () { barra.classList.toggle('es-solida', (window.scrollY || 0) > 24); };
    window.addEventListener('scroll', solida, { passive: true });
    solida();
  }

  alVer($$('.ver'), 0.12);
  alVer($$('#pasos'), 0.3);

  /* ---------- 1 · el escaneo ---------- */
  var escaner = $('#escaner');
  if (escaner) {
    /* qué salas se traban en cada vuelta y cuándo les pasa la luz por encima (ms) */
    var VUELTAS = [
      [{ z: 0, t: 1250 }, { z: 1, t: 1450 }, { z: 3, t: 3250 }],
      [{ z: 5, t: 2200 }, { z: 4, t: 2350 }, { z: 2, t: 3250 }]
    ];
    var marcar = function (z, estado) {
      $$('[data-z="' + z + '"]', escaner).forEach(function (el) {
        el.classList.remove('es-mal', 'es-bien');
        if (estado) el.classList.add(estado);
      });
    };
    if (!animar) {
      VUELTAS[0].forEach(function (s) { marcar(s.z, 'es-bien'); });
    } else {
      var vuelta = 0, relojes = [], corriendo = false;
      var luego = function (f, ms) { relojes.push(setTimeout(f, ms)); };
      var escanear = function () {
        relojes = [];
        var salas = VUELTAS[vuelta % VUELTAS.length];
        vuelta++;
        for (var z = 0; z < 6; z++) marcar(z, '');
        escaner.classList.remove('es-barrido');
        void escaner.offsetWidth;            /* reinicia la animación de la luz */
        escaner.classList.add('es-barrido');
        salas.forEach(function (s, i) {
          luego(function () { marcar(s.z, 'es-mal'); }, s.t);
          luego(function () { marcar(s.z, 'es-bien'); }, 5700 + i * 750);
        });
        luego(escanear, 11200);
      };
      mirar(escaner, function (visible) {
        if (visible && !corriendo) { corriendo = true; luego(escanear, vuelta ? 200 : 1100); }
        else if (!visible && corriendo) { corriendo = false; relojes.forEach(clearTimeout); }
      }, 0.15);
    }
  }

  /* ---------- lienzos: dibujan solo mientras se ven ---------- */
  function lienzo(caja, dibujar, alMedir) {
    var c = $('canvas', caja), x = c.getContext('2d'), w = 0, h = 0, corre = false, antes = 0;
    var medir = function () {
      var r = caja.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, fino ? 2 : 1.75);
      if (!r.width || (Math.round(r.width) === w && Math.round(r.height) === h)) return;
      w = Math.round(r.width); h = Math.round(r.height);
      c.width = Math.round(w * d); c.height = Math.round(h * d);
      x.setTransform(d, 0, 0, d, 0, 0);
      if (alMedir) alMedir(w, h);
      if (!corre) dibujar(x, w, h, 0, 0);
    };
    var tic = function (t) {
      if (!corre) return;
      dibujar(x, w, h, Math.min((t - antes) / 1000, 0.05), t);
      antes = t;
      requestAnimationFrame(tic);
    };
    medir();
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(caja); else window.addEventListener('resize', medir);
    if (animar) mirar(caja, function (v) {
      if (v && !corre) { corre = true; antes = performance.now(); requestAnimationFrame(tic); } else if (!v) corre = false;
    }, 0.02);
    return { pintar: function () { if (!corre && w) dibujar(x, w, h, 0, 0); } };
  }
  var mezcla = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  var color = function (c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a === undefined ? 1 : a) + ')'; };

  /* ---------- 3 · del desorden al orden ---------- */
  var forma = $('#forma');
  if (forma) {
    var items = $$('#frenos li'), cual = 0, orden2 = 0, hora2 = 1, cambio = 0, mano = false, granos = [], figuras = [], sprites = [];
    var DIBUJOS = [
      function (g) { g.beginPath(); g.roundRect(18, 30, 164, 112, 30); g.fill(); g.beginPath(); g.moveTo(50, 130); g.lineTo(50, 176); g.lineTo(98, 138); g.fill(); borra(g); g.lineWidth = 21; g.beginPath(); g.moveTo(62, 88); g.lineTo(90, 114); g.lineTo(140, 60); g.stroke(); },
      function (g) { g.beginPath(); g.arc(100, 78, 60, 0, 7); g.fill(); g.beginPath(); g.moveTo(45, 102); g.quadraticCurveTo(62, 140, 100, 188); g.quadraticCurveTo(138, 140, 155, 102); g.fill(); borra(g); g.beginPath(); g.arc(100, 78, 25, 0, 7); g.fill(); },
      function (g) { g.beginPath(); g.moveTo(16, 26); g.lineTo(184, 26); g.lineTo(122, 104); g.lineTo(122, 152); g.lineTo(78, 176); g.lineTo(78, 104); g.fill(); borra(g); g.lineWidth = 9; g.beginPath(); g.moveTo(24, 52); g.lineTo(176, 52); g.stroke(); },
      function (g) { g.beginPath(); g.moveTo(24, 150); g.quadraticCurveTo(46, 132, 46, 88); g.quadraticCurveTo(48, 36, 100, 32); g.quadraticCurveTo(152, 36, 154, 88); g.quadraticCurveTo(154, 132, 176, 150); g.fill(); g.beginPath(); g.arc(100, 26, 11, 0, 7); g.fill(); g.beginPath(); g.arc(100, 162, 21, 0, Math.PI); g.fill(); },
      function (g) { g.beginPath(); g.moveTo(38, 14); g.lineTo(162, 14); g.lineTo(162, 186); for (var i = 0; i < 4; i++) { g.lineTo(162 - 15.5 * (2 * i + 1), 170); g.lineTo(162 - 31 * (i + 1), 186); } g.fill(); borra(g); g.lineWidth = 14; [[62, 48, 138], [62, 80, 138]].forEach(function (q) { g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[1]); g.stroke(); }); g.lineWidth = 17; g.beginPath(); g.moveTo(74, 126); g.lineTo(94, 143); g.lineTo(130, 110); g.stroke(); },
      function (g) { [[18, 118], [62, 84], [106, 100], [150, 26]].forEach(function (q) { g.beginPath(); g.roundRect(q[0], q[1], 32, 180 - q[1], 6); g.fill(); }); }
    ];
    var borra = function (g) { g.globalCompositeOperation = 'destination-out'; };
    var muestrear = function (dib, total) {
      var c = document.createElement('canvas'); c.width = c.height = 200;
      var g = c.getContext('2d', { willReadFrequently: true });
      if (!g.roundRect) g.roundRect = function (x, y, w, h) { g.rect(x, y, w, h); };
      g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
      dib(g);
      var d = g.getImageData(0, 0, 200, 200).data, lista = [], n = 0, paso, i, j;
      for (i = 3; i < d.length; i += 4) if (d[i] > 128) n++;
      paso = Math.sqrt(n / (total * 0.62));
      for (j = paso / 2; j < 200; j += paso) for (i = paso / 2; i < 200; i += paso) if (d[((j | 0) * 200 + (i | 0)) * 4 + 3] > 128) lista.push([(i - 100) / 100, (100 - j) / 100]);
      /* la cara de adelante completa; el resto arma el espesor */
      var hay = {}, borde = [], out = [], u = paso / 100, clave = function (a, b) { return Math.round(a / u) + ':' + Math.round(b / u); };
      lista.forEach(function (q) { hay[clave(q[0], q[1])] = 1; });
      borde = lista.filter(function (q) { return !hay[clave(q[0] + u, q[1])] || !hay[clave(q[0] - u, q[1])] || !hay[clave(q[0], q[1] + u)] || !hay[clave(q[0], q[1] - u)]; });
      for (i = 0; i < total; i++) {
        var q = i < lista.length ? lista[i] : borde[(i - lista.length) % borde.length];
        out.push([q[0], q[1], i < lista.length ? 0.11 : 0.11 - 0.05 * (1 + Math.floor((i - lista.length) / borde.length) % 5)]);
      }
      return out;
    };
    var hacerSprites = function () {
      for (var c = 0; c < 8; c++) { sprites[c] = []; for (var b = 0; b < 5; b++) {
        var s = document.createElement('canvas'), g = s.getContext('2d'); s.width = s.height = 16;
        g.fillStyle = color(mezcla(mezcla([110, 38, 30], [255, 132, 110], b / 4), mezcla([96, 72, 36], [255, 232, 184], b / 4), c / 7));
        g.beginPath(); g.arc(8, 8, 7.4, 0, 7); g.fill(); sprites[c][b] = s;
      } }
    };
    var preparar = function (w) {
      var total = w < 480 ? 680 : 1700;
      if (granos.length === total) return;
      figuras = DIBUJOS.map(function (d) { return muestrear(d, total); });
      granos = [];
      for (var i = 0; i < total; i++) {
        var a = Math.random() * 6.283, r = 0.35 + Math.sqrt(Math.random()) * 0.95, q = figuras[0][i];
        granos.push({ a: a, r: r, y: (Math.random() - 0.5) * 2.1, w: 0.25 + Math.random() * 0.5, f: 2.6 + Math.random() * 3.4, x: animar ? Math.cos(a) * r : q[0], Y: animar ? (Math.random() - 0.5) * 2.1 : q[1], z: animar ? Math.sin(a) * r : q[2] });
      }
      if (!sprites.length) hacerSprites();
    };
    var pintaForma = function (x, w, h, dt) {
      hora2 += dt * 1000;
      var ahora = hora2;
      x.clearRect(0, 0, w, h);
      var esc = Math.min(w, h) * 0.41, junto = !animar || (ahora - cambio > 380 && cambio);
      orden2 += ((junto ? 1 : 0) - orden2) * (animar ? Math.min(1, dt * 6.5) : 1);
      var g = animar ? Math.sin(ahora / 2300) * 0.4 : 0.25, cg = Math.cos(g), sg = Math.sin(g), fig = figuras[cual];
      var tono = Math.round(orden2 * 7), tam = w < 480 ? 3.1 : Math.max(2.1, esc / 58), i, p, X, Y, Z;
      for (i = 0; i < granos.length; i++) {
        p = granos[i];
        if (dt) {
          if (junto) { X = fig[i][0]; Y = fig[i][1]; Z = fig[i][2]; }
          else {
            /* desorden: gira y se va cayendo */
            p.a += p.w * dt * 1.6; p.y -= p.w * dt * 0.8; if (p.y < -1.12) { p.y = 1.12; p.Y = 1.12; }
            X = Math.cos(p.a) * p.r; Y = p.y; Z = Math.sin(p.a) * p.r;
          }
          var k = Math.min(1, dt * p.f * (junto ? 2.1 : 1.7));
          p.x += (X - p.x) * k; p.Y += (Y - p.Y) * k; p.z += (Z - p.z) * k;
        } else if (!animar) { p.x = fig[i][0]; p.Y = fig[i][1]; p.z = fig[i][2]; }
        X = p.x * cg + p.z * sg; Z = p.z * cg - p.x * sg;
        var per = 4.2 / (4.2 - Z), b = Math.max(0, Math.min(4, Math.round(2.4 + Z * 3.4 + (p.w - 0.5) * 1.6))), t = tam * per;
        x.drawImage(sprites[tono][b], w / 2 + X * per * esc - t / 2, h / 2 - p.Y * per * esc - t / 2, t, t);
      }
      if (animar && !mano && ahora - cambio > 3500) elegir((cual + 1) % items.length);
    };
    var elegir = function (n) {
      items.forEach(function (li, i) {
        li.classList.toggle('es-activo', i === n);
        $('button', li).setAttribute('aria-expanded', String(i === n));
      });
      cual = n; cambio = hora2;
    };
    $('#frenos').classList.add('es-lista');
    items.forEach(function (li, i) {
      $('button', li).addEventListener('click', function () { mano = true; $('#frenos').classList.add('es-mano'); elegir(i); tela.pintar(); });
    });
    var tela = lienzo(forma, pintaForma, preparar);
    elegir(0); cambio = 0;
    if (animar) { var empezada = false; mirar(forma, function (v) { if (v && !empezada) { empezada = true; if (!mano) elegir(0); $('#frenos').classList.add('es-corre'); } }, 0.35); }
  }

  /* ---------- 4 · la IA de la empresa ---------- */
  var charla = $('#charla');
  if (charla) {
    var RESPUESTAS = [
      ['¿Cuánto vendí esta semana?', 'Vendiste $4.500.000. Son 12% más que la semana pasada. El jueves fue tu mejor día.'],
      ['¿Quién me debe?', 'Tres clientes, $560.000 en total. El más atrasado es Estudio Ríos, con 18 días. Te dejé los avisos escritos: si me das el OK, salen.'],
      ['Quiero una app para los turnos del equipo', 'Anotado. Hice un boceto con Ana, Leo y Sol. El equipo de NORIA lo revisa con vos y la arma.']
    ];
    var botones = $$('#pedidos button');
    var vistas = $$('.vista');
    var esperas = [];
    var tocado = false;
    var crear = function (clase, texto) {
      var d = document.createElement(clase.indexOf('--ia') > 0 ? 'div' : 'p');
      d.className = clase;
      if (texto) d.textContent = texto;
      return d;
    };
    var preguntar = function (i, alTerminar) {
      esperas.forEach(clearTimeout); esperas = [];
      botones.forEach(function (b, n) { b.setAttribute('aria-pressed', String(n === i)); });
      charla.textContent = '';
      charla.appendChild(crear('dice dice--vos es-nueva', RESPUESTAS[i][0]));
      vistas.forEach(function (v) { v.classList.remove('es-activa'); });
      var mostrar = function () {
        var ia = $('.dice--ia', charla) || charla.appendChild(crear('dice dice--ia'));
        ia.classList.remove('es-piensa');
        var p = document.createElement('p');
        if (animar) {
          RESPUESTAS[i][1].split(' ').forEach(function (t, n) {
            var s = document.createElement('span');
            s.className = 'p'; s.style.setProperty('--n', n); s.textContent = t;
            p.appendChild(s); p.appendChild(document.createTextNode(' '));
          });
        } else p.textContent = RESPUESTAS[i][1];
        ia.appendChild(p);
        vistas[i].classList.add('es-activa');
        if (alTerminar) esperas.push(setTimeout(alTerminar, 1700 + RESPUESTAS[i][1].split(' ').length * 110));
      };
      if (!animar) { mostrar(); return; }
      esperas.push(setTimeout(function () { charla.appendChild(crear('dice dice--ia es-piensa es-nueva')); }, 180));
      esperas.push(setTimeout(mostrar, 600));
    };
    botones.forEach(function (b, i) {
      b.addEventListener('click', function () { tocado = true; preguntar(i); });
    });
    if (animar) {
      /* la muestra corre sola una vez; si la persona toca, manda la persona */
      var empezo = false;
      mirar($('#ventana'), function (visible) {
        if (!visible || empezo || tocado) return;
        empezo = true;
        charla.setAttribute('aria-live', 'off');
        preguntar(0, function () { preguntar(1, function () { preguntar(2, function () { charla.setAttribute('aria-live', 'polite'); }); }); });
      }, 0.35);
      botones.forEach(function (b) { b.addEventListener('click', function () { charla.setAttribute('aria-live', 'polite'); }, true); });
    }
  }

  /* ---------- 5 · la rueda: se enciende solo lo que hace falta ---------- */
  var cabinas = $$('#rueda b');
  if (cabinas.length) {
    var JUEGOS = [[0, 2, 6], [1, 3, 5], [0, 4, 7], [2, 5, 6]];
    var juego = 0, reloj = null;
    var encender = function () {
      cabinas.forEach(function (c, n) { c.classList.toggle('es-on', JUEGOS[juego % JUEGOS.length].indexOf(n) > -1); });
      juego++;
    };
    encender();
    if (animar) mirar($('#rueda'), function (visible) {
      clearInterval(reloj);
      if (visible) reloj = setInterval(encender, 3200);
    }, 0.2);
  }

  /* ---------- luz del vidrio bajo el cursor ---------- */
  if (fino && !reducido) {
    $$('.vidrio').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--lx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        c.style.setProperty('--ly', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
        c.classList.add('es-sobre');
      });
      c.addEventListener('pointerleave', function () { c.classList.remove('es-sobre'); });
    });
  }

  /* ---------- 8 · mini diagnóstico ---------- */
  var form = $('#form-diagnostico');
  if (form) {
    var pasos = $$('.paso-test', form);
    var volver = $('#test-volver');
    var seguir = $('.test__seguir', form);
    var ok = $('#form-ok');
    var enviar = $('#f-enviar');
    var actual = 0;
    var PRIMERO = {
      'Consultas sin responder': 'Contar cuántas consultas quedan sin respuesta y en qué horario.',
      'Entran pocos clientes': 'Ver cómo te encuentran hoy: Google, redes y recomendaciones.',
      'Turnos o agenda': 'Revisar cuántos turnos se caen y quién los recuerda.',
      'Presupuestos y cobros': 'Seguir un presupuesto desde que sale hasta que se cobra.',
      'Mucho trabajo a mano': 'Medir cuántas horas por semana se van en copiar y pasar datos.',
      'No tengo los números claros': 'Ver dónde está cada número y cuánto tardás en juntarlos.'
    };
    var elegidos = function (nombre) {
      return $$('input[name="' + nombre + '"]:checked', form).map(function (i) { return i.value; });
    };
    var irA = function (n, enfocar) {
      actual = Math.max(0, Math.min(pasos.length - 1, n));
      pasos.forEach(function (p, i) { p.classList.toggle('es-activo', i === actual); });
      $('#test-avance').style.setProperty('--p', (actual + 1) / pasos.length);
      volver.hidden = actual === 0;
      if (actual === pasos.length - 1) {
        var lista = $('#vistazo-lista');
        lista.textContent = '';
        elegidos('freno').slice(0, 3).forEach(function (f) {
          var li = document.createElement('li');
          li.textContent = PRIMERO[f];
          lista.appendChild(li);
        });
        $('#vistazo').hidden = !lista.children.length;
      }
      if (enfocar) {
        $('legend', pasos[actual]).focus({ preventScroll: true });
        if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' });
      }
    };
    form.classList.add('es-paso');
    irA(0, false);
    /* con un toque avanza; con el teclado, las flechas recorren y Enter avanza */
    $$('input[type="radio"]', form).forEach(function (r) {
      r.addEventListener('click', function (e) {
        if (e.detail > 0) setTimeout(function () { irA(actual + 1, true); }, 260);
      });
      r.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && r.checked) { e.preventDefault(); irA(actual + 1, true); }
      });
    });
    $$('input[name="freno"]', form).forEach(function (c) {
      c.addEventListener('change', function () { seguir.disabled = !elegidos('freno').length; });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); if (!seguir.disabled) irA(actual + 1, true); }
      });
    });
    seguir.addEventListener('click', function () { irA(actual + 1, true); });
    volver.addEventListener('click', function () { irA(actual - 1, true); });

    var campoVacio = function (el) {
      return el.id === 'f-whatsapp' ? el.value.replace(/\D/g, '').length < 8 : !el.value.trim();
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (actual < pasos.length - 1) return;
      var primero = null;
      ['f-nombre', 'f-empresa', 'f-whatsapp'].forEach(function (id) {
        var el = document.getElementById(id), vacio = campoVacio(el);
        el.closest('.campo').classList.toggle('es-error', vacio);
        el.setAttribute('aria-invalid', String(vacio));
        if (vacio && !primero) primero = el;
      });
      if (primero) { primero.focus(); return; }

      var rubro = elegidos('rubro')[0] || '', equipo = elegidos('equipo')[0] || '', frenos = elegidos('freno').join(', ');
      var datos = {
        nombre: $('#f-nombre').value.trim(), negocio: $('#f-empresa').value.trim(), whatsapp: $('#f-whatsapp').value.trim(),
        interes: rubro, mensaje: 'Lo que lo frena: ' + (frenos || 'sin marcar') + '. Equipo: ' + (equipo || 'sin marcar') + '.',
        web: $('#f-web').value
      };
      var texto = 'Hola NORIA. Soy ' + datos.nombre + ', de ' + datos.negocio + (rubro ? ' (' + rubro.toLowerCase() + ')' : '') +
        '. Quiero el diagnóstico sin cargo.\n\nLo que me frena: ' + (frenos.toLowerCase() || 'lo vemos en la reunión') + '.' +
        (equipo ? '\nSomos ' + equipo + '.' : '') + '\nMi WhatsApp: ' + datos.whatsapp;
      var rotulo = enviar.textContent;
      var mostrar = function (m) {
        ok.textContent = m; ok.classList.add('es-visible');
        enviar.disabled = false; enviar.textContent = rotulo;
      };
      enviar.disabled = true; enviar.textContent = 'Enviando';
      var planB = function () {
        if (WHATSAPP) {
          window.location.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto);
          mostrar('Se abrió WhatsApp con tu pedido escrito. Falta que toques enviar.');
        } else {
          window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Diagnóstico sin cargo: ' + datos.negocio) + '&body=' + encodeURIComponent(texto);
          mostrar('Se abrió tu correo con el pedido escrito. Falta que toques enviar. Si no se abrió, escribinos a ' + EMAIL + '.');
        }
      };
      if (!API) { planB(); return; }
      fetch(API + '/contacto', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos)
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        mostrar('Recibido. Te escribimos por WhatsApp para coordinar la reunión.');
      }).catch(planB);
    });
    $$('.campo input', form).forEach(function (el) {
      el.addEventListener('input', function () {
        if (!campoVacio(el)) { el.closest('.campo').classList.remove('es-error'); el.removeAttribute('aria-invalid'); }
      });
    });
  }

  var anio = $('#anio');
  if (anio) anio.textContent = String(new Date().getFullYear());
})();
