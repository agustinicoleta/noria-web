/* NORIA · sitio v7 (2026-12-22). Sin dependencias. Nada se mueve atado al scroll. */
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
  alVer($$('.par'), 0.6);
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
        if (alTerminar) esperas.push(setTimeout(alTerminar, 6500));
      };
      if (!animar) { mostrar(); return; }
      esperas.push(setTimeout(function () { charla.appendChild(crear('dice dice--ia es-piensa es-nueva')); }, 500));
      esperas.push(setTimeout(mostrar, 1500));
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

  /* ---------- 6 · el precio cuenta al aparecer ---------- */
  if (animar) $$('[data-contar]').forEach(function (el) {
    var fin = parseInt(el.getAttribute('data-contar'), 10), hecho = false;
    mirar(el, function (visible) {
      if (!visible || hecho) return;
      hecho = true;
      var inicio = Date.now();
      (function tic() {
        var t = Math.min((Date.now() - inicio) / 1300, 1);
        /* con punto a mano: algunos navegadores no lo ponen en números de 4 cifras */
        el.textContent = String(Math.round(fin * (1 - Math.pow(1 - t, 3)))).replace(/\B(?=(\d{3})+$)/g, '.');
        if (t < 1) setTimeout(tic, 32);
      })();
    }, 0.6);
  });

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
