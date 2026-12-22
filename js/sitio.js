/* NORIA · sitio v6 (2026-12-21). Sin dependencias. */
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
  var angosto = window.matchMedia('(max-width: 56rem)');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var limitar = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var mezclar = function (a, b, t) { return a + (b - a) * t; };
  var suavizar = function (t) { return t * t * (3 - 2 * t); };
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

  /* ---------- texto que se enciende con el scroll ---------- */
  var encendidos = $$('[data-enciende]').map(function (h) {
    var palabras = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    var pals = palabras.map(function (t, i) {
      var s = document.createElement('span');
      s.className = 'pal-luz';
      s.textContent = t;
      h.appendChild(s);
      if (i < palabras.length - 1) h.appendChild(document.createTextNode(' '));
      return s;
    });
    if (reducido) pals.forEach(function (s) { s.classList.add('es-luz'); });
    return { h: h, pals: pals };
  });

  /* ---------- el recorrido fijo de una consulta ---------- */
  var recorrido = $('#recorrido');
  var pasosRecorrido = $$('#recorrido-pasos li');
  var listaRecorrido = $('#recorrido-pasos');
  var paneles = $$('[data-panel]');
  var cuadros = $$('[data-f]').map(function (el) { return { el: el, f: parseFloat(el.getAttribute('data-f')) }; });
  var kan = $('#kan');
  var tablaConsultas = $('#tabla-consultas');
  var tablaTurnos = $('#tabla-turnos');
  var panelFrente = -1;
  if (recorrido && !reducido) recorrido.classList.add('es-fijo');

  function contar(el, fin, dura) {
    if (!el) return;
    var inicio = Date.now();
    (function tic() {
      var t = limitar((Date.now() - inicio) / (dura || 1100), 0, 1);
      el.textContent = Math.round(fin * (1 - Math.pow(1 - t, 3))).toLocaleString('es-AR');
      if (t < 1) setTimeout(tic, 32);
    })();
  }

  function pintarRecorrido(p) {
    var f = p * 7.8;
    var paso = f < 1.5 ? 0 : f < 4.3 ? 1 : f < 6.2 ? 2 : 3;
    var frente = f < 4.3 ? 0 : f < 6.2 ? 1 : 2;
    pasosRecorrido.forEach(function (li, i) { li.classList.toggle('es-actual', i === paso); });
    if (listaRecorrido) listaRecorrido.style.setProperty('--paso', String(paso));
    cuadros.forEach(function (c) { c.el.classList.toggle('es-on', f >= c.f); });
    if (kan) kan.setAttribute('data-e', f < 4.9 ? '0' : f < 5.5 ? '1' : '2');
    if (frente !== panelFrente) {
      panelFrente = frente;
      paneles.forEach(function (el, i) { el.classList.toggle('es-frente', i === frente); });
      if (frente === 2) { contar(tablaConsultas, 38, 900); contar(tablaTurnos, 21, 900); }
    }
  }

  /* ---------- movimiento atado al scroll ---------- */
  var avance = $('#avance');
  var noria = $('#noria');
  var noriaEje = $('#noria-eje');
  var luzFondo = $('.fondo__luz');
  var contacto = $('#contacto');
  var linea = $('#linea');
  var lineaRueda = $('#linea-rueda');
  var listaPasos = $$('.paso');

  function alScrollear() {
    var y = window.scrollY || 0;
    var alto = window.innerHeight;
    var ancho = window.innerWidth;
    if (barra) barra.classList.toggle('es-solida', y > 24);
    if (reducido) return;

    if (avance) {
      var total = raiz.scrollHeight - alto;
      avance.style.transform = 'scaleX(' + (total > 0 ? limitar(y / total, 0, 1) : 0).toFixed(4) + ')';
    }

    /* la noria: asoma en la apertura, se corre al costado y vuelve en el cierre */
    if (noria && noriaEje) {
      var sale = suavizar(limitar(y / (alto * 0.9), 0, 1));
      var vuelve = 0;
      if (contacto) {
        var rcon = contacto.getBoundingClientRect();
        vuelve = suavizar(limitar((alto - rcon.top) / (alto * 0.9), 0, 1));
      }
      var chico = ancho < 720;
      var x = mezclar(0, ancho * (chico ? 0.42 : 0.33), sale) * (1 - vuelve);
      var yy = mezclar(0, -alto * 0.56, sale) * (1 - vuelve) + vuelve * -alto * 0.06;
      var escala = mezclar(mezclar(1, chico ? 0.8 : 0.9, sale), 1, vuelve);
      var opacidad = mezclar(mezclar(1, chico ? 0.26 : 0.32, sale), 0.85, vuelve);
      noria.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + yy.toFixed(1) + 'px,0) scale(' + escala.toFixed(3) + ')';
      noria.style.opacity = opacidad.toFixed(3);
      noriaEje.style.transform = 'rotate(' + (y * 0.035).toFixed(2) + 'deg)';
      if (luzFondo) luzFondo.style.setProperty('--luz', Math.max(1 - sale, vuelve * 0.8).toFixed(3));
    }

    encendidos.forEach(function (f) {
      var r = f.h.getBoundingClientRect();
      if (r.top > alto * 1.2 || r.bottom < -alto * 0.2) return;
      var p = limitar((alto * 0.92 - r.top) / (alto * 0.4), 0, 1);
      var n = Math.round(p * f.pals.length);
      f.pals.forEach(function (s, i) { s.classList.toggle('es-luz', i < n); });
    });

    if (recorrido) {
      var rr = recorrido.getBoundingClientRect();
      var tramo = rr.height - alto;
      if (rr.top < alto && rr.bottom > 0 && tramo > 0) pintarRecorrido(limitar(-rr.top / tramo, 0, 1));
    }

    if (linea) {
      var rp = linea.getBoundingClientRect();
      if (rp.top < alto * 1.2 && rp.bottom > -alto * 0.2) {
        var vertical = angosto.matches;
        var av = vertical
          ? limitar((alto * 0.62 - rp.top) / Math.max(1, rp.height), 0, 1)
          : limitar((alto * 0.86 - rp.top) / (alto * 0.5), 0, 1);
        linea.style.setProperty('--avance', av.toFixed(3));
        if (lineaRueda) {
          var largo = (vertical ? rp.height : rp.width) - lineaRueda.offsetWidth;
          var d = (av * Math.max(0, largo)).toFixed(1);
          lineaRueda.style.transform = (vertical ? 'translate3d(0,' + d + 'px,0)' : 'translate3d(' + d + 'px,0,0)') + ' rotate(' + (av * 900).toFixed(1) + 'deg)';
        }
        listaPasos.forEach(function (li, i) { li.classList.toggle('es-pasado', av >= i / listaPasos.length - 0.001 && av > 0.02); });
      }
    }
  }

  var pendiente = false;
  function pedir() {
    if (document.visibilityState === 'hidden') { alScrollear(); return; }
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () { pendiente = false; alScrollear(); });
  }
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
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
