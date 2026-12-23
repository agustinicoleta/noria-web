/* NORIA · sitio v6.1 (2026-12-22). Sin dependencias. Nada se mueve atado al scroll. */
(function () {
  'use strict';

  /* ===== CONFIGURACIÓN DE CONTACTO =====
     WHATSAPP: número de NORIA en formato internacional sin + ni espacios
     (ej: "5491155555555"). Con valor, el formulario abre WhatsApp.
     EMAIL: casilla que recibe los pedidos mientras no haya backend ni WhatsApp.
     API: URL del backend (ej: "https://api.noriacorp.com"). Con valor, envía directo. */
  var WHATSAPP = '';
  var EMAIL = 'hola@noriacorp.com';
  var API = '';

  var raiz = document.documentElement;
  raiz.classList.add('js');
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var limitar = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var hayOjo = 'IntersectionObserver' in window;
  if (!reducido) raiz.classList.add('mov');

  function mirar(el, alCambiar, umbral) {
    if (!el) return;
    if (!hayOjo) { alCambiar(true); return; }
    new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { alCambiar(e.isIntersecting); });
    }, { threshold: umbral || 0.3 }).observe(el);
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
      var abierta = barra.classList.toggle('es-abierta');
      menuBoton.setAttribute('aria-expanded', String(abierta));
    });
    $$('.menu a').forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && barra.classList.contains('es-abierta')) { cerrarMenu(); menuBoton.focus(); }
    });
  }

  /* ---------- entradas al ver ---------- */
  var vistas = $$('.ver');
  if (hayOjo && !reducido) {
    var ojo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('es-vista'); ojo.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    vistas.forEach(function (el) { ojo.observe(el); });
  } else {
    vistas.forEach(function (el) { el.classList.add('es-vista'); });
  }

  /* ---------- menú: sección actual ---------- */
  var enlaces = $$('.menu a[href^="#"]');
  if (hayOjo && enlaces.length) {
    var porId = {};
    enlaces.forEach(function (a) { porId[a.getAttribute('href').slice(1)] = a; });
    var ojoMenu = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var a = porId[e.target.id];
        if (!a) return;
        if (e.isIntersecting) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(porId).forEach(function (id) { var s = document.getElementById(id); if (s) ojoMenu.observe(s); });
  }

  /* ---------- texto que se enciende al entrar (por tiempo, una sola vez) ---------- */
  $$('[data-enciende]').forEach(function (h) {
    var palabras = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    var pals = palabras.map(function (t, i) {
      var s = document.createElement('span');
      s.className = 'pal-luz';
      s.textContent = t;
      s.style.transitionDelay = (i * 110) + 'ms';
      h.appendChild(s);
      if (i < palabras.length - 1) h.appendChild(document.createTextNode(' '));
      return s;
    });
    var encender = function () { pals.forEach(function (s) { s.classList.add('es-luz'); }); };
    if (reducido || !hayOjo) { encender(); return; }
    var listo = false;
    mirar(h, function (visible) { if (visible && !listo) { listo = true; encender(); } }, 0.6);
  });

  function contar(el, fin, dura) {
    if (!el) return;
    var inicio = Date.now();
    (function tic() {
      var t = limitar((Date.now() - inicio) / (dura || 1100), 0, 1);
      el.textContent = Math.round(fin * (1 - Math.pow(1 - t, 3))).toLocaleString('es-AR');
      if (t < 1) setTimeout(tic, 32);
    })();
  }

  /* ---------- el recorrido de una consulta: cada pantalla se anima sola al aparecer ---------- */
  var kan = $('#kan');
  var animar = !reducido && hayOjo;
  if (animar) {
    raiz.classList.add('vivo');
    if (kan) kan.setAttribute('data-e', '0');
    $$('[data-panel]').forEach(function (panel) {
      var listo = false;
      mirar(panel, function (visible) {
        if (!visible || listo) return;
        listo = true;
        panel.classList.add('es-vista');
        $$('[data-f]', panel).forEach(function (el, i) {
          setTimeout(function () { el.classList.add('es-on'); }, 350 + i * 520);
        });
        if (kan && panel.contains(kan)) {
          setTimeout(function () { kan.setAttribute('data-e', '1'); }, 700);
          setTimeout(function () { kan.setAttribute('data-e', '2'); }, 1600);
        }
        var c = $('#tabla-consultas', panel), t = $('#tabla-turnos', panel);
        if (c) contar(c, 38, 1100);
        if (t) contar(t, 21, 1100);
      }, 0.35);
    });
  }

  /* ---------- cómo trabajamos: la línea se completa sola al aparecer ---------- */
  var linea = $('#linea');
  var listaPasos = $$('.paso');
  if (linea && animar) {
    linea.style.setProperty('--avance', '0');
    var lineaLista = false;
    mirar(linea, function (visible) {
      if (!visible || lineaLista) return;
      lineaLista = true;
      linea.style.setProperty('--avance', '1');
      listaPasos.forEach(function (li, i) {
        setTimeout(function () { li.classList.add('es-pasado'); }, 150 + i * 260);
      });
    }, 0.25);
  } else {
    listaPasos.forEach(function (li) { li.classList.add('es-pasado'); });
  }

  /* ---------- barra: se vuelve sólida al bajar (lo único que mira el scroll) ---------- */
  function alScrollear() {
    if (barra) barra.classList.toggle('es-solida', (window.scrollY || 0) > 24);
  }
  window.addEventListener('scroll', alScrollear, { passive: true });
  alScrollear();

  /* ---------- respuesta al cursor ---------- */
  if (fino && !reducido) {
    /* una luz dorada sigue al cursor por toda la página */
    var foco = $('#foco');
    if (foco) {
      var fx = 0, fy = 0, tx = 0, ty = 0, andando = false;
      var seguir = function () {
        fx += (tx - fx) * 0.14;
        fy += (ty - fy) * 0.14;
        foco.style.transform = 'translate3d(' + fx.toFixed(1) + 'px,' + fy.toFixed(1) + 'px,0)';
        if (Math.abs(tx - fx) + Math.abs(ty - fy) > 0.5) requestAnimationFrame(seguir);
        else andando = false;
      };
      window.addEventListener('pointermove', function (e) {
        tx = e.clientX; ty = e.clientY;
        if (!foco.classList.contains('es-activa')) { fx = tx; fy = ty; foco.classList.add('es-activa'); }
        if (!andando) { andando = true; requestAnimationFrame(seguir); }
      }, { passive: true });
      document.addEventListener('pointerleave', function () { foco.classList.remove('es-activa'); });
    }

    /* botones que acompañan al cursor */
    $$('.boton:not(.boton--chico)').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--bx', (((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(1) + 'px');
        b.style.setProperty('--by', (((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () {
        b.style.setProperty('--bx', '0px');
        b.style.setProperty('--by', '0px');
      });
    });

    /* vidrio: reflejo bajo el cursor; con data-inclina, además se inclina */
    $$('.vidrio').forEach(function (c) {
      var inclina = c.hasAttribute('data-inclina');
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--lx', (px * 100).toFixed(1) + '%');
        c.style.setProperty('--ly', (py * 100).toFixed(1) + '%');
        if (inclina) {
          c.style.setProperty('--ry', ((px - 0.5) * 7).toFixed(2));
          c.style.setProperty('--rx', ((0.5 - py) * 7).toFixed(2));
        }
        c.classList.add('es-sobre');
      });
      c.addEventListener('pointerleave', function () {
        c.style.setProperty('--rx', '0');
        c.style.setProperty('--ry', '0');
        c.classList.remove('es-sobre');
      });
    });
  }

  /* ---------- números que cuentan al entrar ---------- */
  if (!reducido && hayOjo) {
    $$('[data-contar]').forEach(function (el) {
      var fin = parseInt(el.getAttribute('data-contar'), 10);
      if (isNaN(fin)) return;
      var hecho = false;
      mirar(el, function (visible) {
        if (!visible || hecho) return;
        hecho = true;
        contar(el, fin, 1300);
      }, 0.6);
    });
  }

  /* ---------- planes: la escalera ---------- */
  var planes = $$('.plan');
  var resumenNombre = $('#resumen-nombre');
  var resumenTexto = $('#resumen-texto');
  var selInteres = $('#f-interes');
  var suma = $('#suma');
  var fichas = [];
  if (suma) {
    planes.forEach(function (p, n) {
      (p.dataset.piezas || '').split('|').forEach(function (t) {
        if (!t.trim()) return;
        var li = document.createElement('li');
        li.textContent = t.trim();
        suma.appendChild(li);
        fichas.push({ el: li, plan: n });
      });
    });
  }
  function activarPlan(i, enfocarFormulario) {
    planes.forEach(function (p, n) {
      p.classList.toggle('es-activo', n === i);
      p.classList.toggle('es-incluido', n < i);
    });
    var orden = 0;
    fichas.forEach(function (f) {
      var nueva = f.plan === i;
      f.el.style.transitionDelay = nueva ? (orden++ * 90) + 'ms' : '0ms';
      f.el.classList.toggle('es-suma', f.plan <= i);
      f.el.classList.toggle('es-nueva', nueva);
    });
    var piezas = [];
    planes.slice(0, i + 1).forEach(function (p) {
      (p.dataset.piezas || '').split('|').forEach(function (t) { if (t.trim()) piezas.push(t.trim()); });
    });
    var nombre = planes[i].dataset.nombre;
    if (resumenNombre) resumenNombre.textContent = 'Con ' + nombre + ' tenés';
    if (resumenTexto) {
      var ultimo = piezas.pop();
      resumenTexto.textContent = (piezas.length ? piezas.join(', ') + ' y ' : '') + ultimo + '.';
    }
    if (enfocarFormulario && selInteres) {
      selInteres.value = 'Plan ' + nombre;
      var c = $('#contacto');
      if (c) c.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' });
    }
  }
  if (planes.length) {
    planes.forEach(function (p, i) {
      p.addEventListener('click', function (e) {
        if (e.target.closest('.plan__pedir')) return;
        activarPlan(i, false);
      });
      var b = $('.plan__elegir', p);
      if (b) b.addEventListener('focus', function () { activarPlan(i, false); });
      var pedirPlan = $('.plan__pedir', p);
      if (pedirPlan) pedirPlan.addEventListener('click', function (e) { e.preventDefault(); activarPlan(i, true); });
    });
    var inicial = planes.findIndex(function (p) { return p.hasAttribute('data-inicial'); });
    activarPlan(inicial < 0 ? 0 : inicial, false);
  }

  /* ---------- video ---------- */
  var video = $('#demo-video');
  var control = $('#demo-control');
  if (video) {
    var pausadoPorPersona = reducido;
    var pintar = function () {
      if (!control) return;
      var corre = !video.paused;
      control.querySelector('span').textContent = corre ? 'Pausar' : 'Reproducir';
      control.setAttribute('aria-pressed', String(!corre));
      control.querySelector('path').setAttribute('d', corre ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z');
    };
    if (control) control.addEventListener('click', function () {
      if (video.paused) { pausadoPorPersona = false; video.play().catch(function () {}); }
      else { pausadoPorPersona = true; video.pause(); }
    });
    video.addEventListener('play', pintar);
    video.addEventListener('pause', pintar);
    if (hayOjo) {
      new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting && !pausadoPorPersona) video.play().catch(function () {});
          else if (!e.isIntersecting) video.pause();
        });
      }, { threshold: 0.35 }).observe(video);
    }
    pintar();
  }

  /* ---------- formulario ---------- */
  var form = $('#form-contacto');
  if (form) {
    var ok = $('#form-ok');
    var boton = $('#f-enviar');
    var rotuloBoton = boton ? boton.innerHTML : '';
    var valor = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var primero = null;
      ['f-nombre', 'f-empresa', 'f-whatsapp'].forEach(function (id) {
        var el = document.getElementById(id);
        var campo = el.closest('.campo');
        var vacio = !el.value.trim();
        campo.classList.toggle('es-error', vacio);
        el.setAttribute('aria-invalid', String(vacio));
        if (vacio && !primero) primero = el;
      });
      if (primero) { primero.focus(); return; }

      var datos = {
        nombre: valor('f-nombre'), negocio: valor('f-empresa'), whatsapp: valor('f-whatsapp'),
        email: valor('f-email'), equipo: valor('f-equipo'), interes: valor('f-interes'),
        mensaje: valor('f-mensaje'), web: valor('f-web')
      };
      var texto = 'Hola NORIA. Soy ' + datos.nombre + ', de ' + datos.negocio +
        '. Mi WhatsApp: ' + datos.whatsapp + '.' +
        (datos.equipo ? ' Somos ' + datos.equipo + '.' : '') +
        (datos.interes ? ' Me interesa: ' + datos.interes + '.' : '') +
        ' Quiero pedir la reunión de diagnóstico.' +
        (datos.mensaje ? ' Lo que hoy me traba: ' + datos.mensaje : '');

      var mostrar = function (mensaje) {
        ok.textContent = mensaje;
        ok.classList.add('es-visible');
        if (boton) { boton.disabled = false; boton.innerHTML = rotuloBoton; }
      };
      if (boton) { boton.disabled = true; boton.textContent = 'Enviando'; }

      var planB = function () {
        if (WHATSAPP) {
          window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
          mostrar('Se abrió WhatsApp con tu pedido armado. Tocá enviar y te respondemos dentro del día hábil.');
        } else {
          window.location.href = 'mailto:' + EMAIL +
            '?subject=' + encodeURIComponent('Pedido de diagnóstico · ' + datos.negocio) +
            '&body=' + encodeURIComponent(texto);
          mostrar('Se abrió tu correo con el pedido armado. Tocá enviar y te respondemos dentro del día hábil.');
        }
      };

      if (!API) { planB(); return; }
      fetch(API + '/contacto', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(datos)
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        form.reset();
        mostrar('Recibido. Te escribimos dentro del día hábil para coordinar la reunión.');
      }).catch(planB);
    });

    $$('#form-contacto input, #form-contacto textarea').forEach(function (el) {
      el.addEventListener('input', function () {
        var campo = el.closest('.campo');
        if (campo && el.value.trim()) { campo.classList.remove('es-error'); el.removeAttribute('aria-invalid'); }
      });
    });
  }

  /* ---------- año ---------- */
  var anio = $('#anio');
  if (anio) anio.textContent = String(new Date().getFullYear());
})();
