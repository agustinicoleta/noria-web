/* NORIA · el hilo (2026-12-24). Una pieza de vidrio líquido que se transforma mientras el sistema trabaja.
   El vidrio y la esfera son un sombreador WebGL; los textos son HTML. Sin dependencias, por tiempo, solo mientras se ve. */
(function () {
  'use strict';
  var seccion = document.getElementById('hilo');
  if (!seccion) return;
  var $ = function (s) { return seccion.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(seccion.querySelectorAll(s)); };
  var escena = $('.hilo__escena'), lienzo = $('canvas'), disco = $('.hilo__disco'), caja = $('.hilo__caja');
  var capas = $$('.hilo__capa'), botones = $$('.hilo__pasos button'), lente = $('.hilo__lente'), titulo = $('h2');
  var quieto = !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- el sombreador ---------- */
  var V = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var AZAR = 'float azar(float n){return fract(sin(n*127.1+3.7)*43758.5453);}';
  /* primera pasada: la esfera, una sola vez por cuadro */
  var ESFERA = 'precision highp float;uniform vec2 u_res;uniform float u_d,u_giro,u_luz,u_corte;uniform vec3 u_dial;' + AZAR +
    'float ruido(float a,float n){float x=a*n;float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(azar(mod(i,n)+n),azar(mod(i+1.,n)+n),f);}' +
    'float velo(vec2 p){return mix(.16,1.,smoothstep(u_corte*.62,u_corte*1.42,p.y));}' +
    /* esfera negra con cepillado radial, como un reloj: el oro es luz, no pintura */
    'vec3 esfera(vec2 p){vec2 v=p-u_dial.xy;float R=u_dial.z,l=length(v),r=l/R;float a=atan(v.y,v.x);float g=fract((a+u_giro)/6.2831853);' +
    'float af=l*6.2831853;float pelo=.5+.22*(ruido(g,240.)-.5)+.42*(ruido(g,760.)-.5)*smoothstep(700.,1500.,af)+.5*(ruido(g,1700.)-.5)*smoothstep(1500.,3000.,af);' +
    'float c1=abs(cos(a-u_luz)),c2=abs(cos(a-u_luz-1.05));' +
    'float haz=pow(c1,30.)*.95+pow(c1,7.)*.20+pow(c2,40.)*.34;' +
    'float cerca=smoothstep(.02,.5,r);' +
    'vec3 oro=mix(vec3(.60,.36,.13),vec3(1.,.80,.48),clamp(haz,0.,1.));' +
    'vec3 c=vec3(.034,.033,.036)+oro*haz*(.15+1.15*pelo*pelo*1.6)*.46*cerca*velo(p)+vec3(.022,.018,.014)*pelo;' +
    'float px=1./R;' +
    /* 24 marcas: las horas del día */
    'float s=fract((a+u_giro)/6.2831853*24.)-.5;float ancho=abs(s)*6.2831853/24.*l;' +
    'float largo=smoothstep(.885-px,.885+px,r)*(1.-smoothstep(.955-px,.955+px,r));' +
    'float gr=max(1.1,R*.0048);float marca=largo*(1.-smoothstep(gr-.6,gr+.6,ancho));' +
    'float canto=.34+.72*pow(abs(cos(a-u_luz-.5)),5.);' +
    'c=mix(c,vec3(.93,.76,.47)*canto,marca);' +
    /* bisel */
    'float b=(r-1.)*R;float bisel=exp(-b*b/(1.6*1.6));c+=vec3(1.,.82,.52)*bisel*(.10+1.1*pow(c1,9.)+.5*pow(c2,14.));' +
    'float fuera=smoothstep(0.,1.5,b);c=mix(c,vec3(.05098,.05490,.06667)+vec3(.05,.035,.017)*exp(-b/(R*.16))*pow(c1,2.),fuera);' +
    'return c;}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y)/u_d;gl_FragColor=vec4(esfera(p)+(azar(dot(gl_FragCoord.xy,vec2(.129898,.78233)))-.5)/190.,1.);}';
  /* segunda pasada: el vidrio, que curva la imagen de la esfera */
  var F = 'precision highp float;uniform sampler2D u_img;uniform vec2 u_res;uniform float u_d,u_r,u_luz,u_brillo,u_corte;uniform vec4 u_caja;uniform vec3 u_gota;' + AZAR +
    'vec3 esfera(vec2 p){return texture2D(u_img,vec2(p.x*u_d/u_res.x,1.-p.y*u_d/u_res.y)).rgb;}' +
    'float cajaR(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}' +
    'float une(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}' +
    'float forma(vec2 p){float d=1e4;if(u_caja.z>.5)d=cajaR(p,u_caja.xy,u_caja.zw,min(u_r,min(u_caja.z,u_caja.w)));if(u_gota.z>.5)d=une(d,length(p-u_gota.xy)-u_gota.z,46.);return d;}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y)/u_d;float d=forma(p);' +
    'vec2 luz=vec2(cos(u_luz),sin(u_luz));vec3 c;' +
    'if(d>1.){c=esfera(p);' +
    /* sombra del vidrio sobre la esfera y luz que se filtra por debajo */
    'float s=forma(p-vec2(0.,20.));c*=mix(1.,.26+.74*smoothstep(-24.,62.,s),u_brillo);' +
    'c+=vec3(1.,.74,.38)*exp(-max(d,0.)/11.)*.05*u_brillo;}' +
    'else{vec2 e=vec2(1.,0.);vec2 n=vec2(forma(p+e.xy)-forma(p-e.xy),forma(p+e.yx)-forma(p-e.yx));n/=max(length(n),1e-3);' +
    'float bor=30.;float k=clamp(-d/bor,0.,1.);float cur=1.-sqrt(1.-(1.-k)*(1.-k));' +
    /* refracción: el borde curva lo que hay detrás y separa apenas los colores */
    'vec2 o=n*cur*78.;vec2 q=u_caja.xy+(p-u_caja.xy)*.93;' +
    'vec3 f=vec3(esfera(q-o*.90).r,esfera(q-o).g,esfera(q-o*1.12).b);' +
    'float hondo=smoothstep(0.,1.,k);' +
    'c=mix(f*1.35+.012,f*.20+vec3(.050,.047,.045),hondo*.96);' +
    'c+=vec3(.055,.05,.044)*(1.-smoothstep(-1.,1.,(p.y-u_caja.y)/max(u_caja.w,1.)))*hondo;' +
    'float fr=pow(1.-k,3.2);float esp1=pow(max(dot(n,luz),0.),3.),esp2=pow(max(dot(n,-luz),0.),3.);' +
    'c+=vec3(1.,.88,.66)*fr*(esp1*.85+esp2*.55+.055);' +
    'float hilo=1.-smoothstep(.0,1.5,abs(d+1.1));c+=vec3(1.,.93,.78)*hilo*(.16+.95*esp1+.65*esp2);' +
    'float hilo2=1.-smoothstep(0.,1.6,abs(d+9.));c+=vec3(1.,.86,.62)*hilo2*(esp1+esp2)*.10;' +
    'vec3 af=esfera(p);c=mix(c,af,smoothstep(-.2,1.,d));}' +
    /* el pie y la cabeza de la sección se funden con la página */
    'float H=u_res.y/u_d;c=mix(vec3(.05098,.05490,.06667),c,smoothstep(0.,u_corte*.9,p.y)*(1.-smoothstep(H-90.,H,p.y)));' +
    'c+=(azar(dot(gl_FragCoord.xy,vec2(.129898,.78233)))-.5)/190.;gl_FragColor=vec4(c,1.);}';

  var gl = null, P1 = null, P2 = null, tela = null, marco = null, listo = false;
  var sinGL = function () { gl = null; listo = false; lienzo.style.display = 'none'; seccion.classList.add('sin-gl'); };
  try { gl = lienzo.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  var paralelo = null;
  var programa = function (f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    return { p: p, u: {} };
  };
  if (gl) { paralelo = gl.getExtension('KHR_parallel_shader_compile'); P1 = programa(ESFERA); P2 = programa(F); } else sinGL();
  var preparar = function () {
    [P1, P2].forEach(function (q) {
      if (!gl || !gl.getProgramParameter(q.p, gl.LINK_STATUS)) { if (gl && window.console) console.warn(gl.getProgramInfoLog(q.p)); if (gl) sinGL(); return; }
      for (var i = 0, n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); i < n; i++) { var a = gl.getActiveUniform(q.p, i).name; q.u[a] = gl.getUniformLocation(q.p, a); }
    });
    if (!gl) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    tela = gl.createTexture(); marco = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tela);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, marco); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tela, 0);
    listo = true; seccion.classList.add('con-gl'); if (vivo && !mano) entrar(); medir();
  };

  /* ---------- resortes: todo se mueve con la misma física ---------- */
  var resorte = function (v, k, c) { return { v: v, a: v, s: 0, k: k || 120, c: c || 19 }; };
  var mueve = function (r, dt) { for (var i = 0; i < 3; i++) { var h = dt / 3; r.s += (r.k * (r.a - r.v) - r.c * r.s) * h; r.v += r.s * h; } };
  var M = { w: resorte(0), h: resorte(0, 135, 20), r: resorte(30), gx: resorte(0, 34, 10), gy: resorte(0, 34, 10), gr: resorte(0, 90, 18), dx: resorte(0, 130, 21), dy: resorte(0, 130, 21), ds: resorte(0, 150, 20), lx: resorte(0, 170, 24), lw: resorte(0, 170, 24), br: resorte(0, 60, 15) };
  var salta = function (r, v) { r.v = r.a = v; r.s = 0; };

  /* ---------- medidas ---------- */
  var ancho = 0, alto = 0, cx = 0, cy = 0, R = 0, corte = 1, calidad = 1, tam = [], lugar = [], puestos = [];
  var medir = function () {
    var s = seccion.getBoundingClientRect();
    if (!s.width || !s.height) return;
    ancho = s.width; alto = s.height; cx = ancho / 2; cy = escena.offsetTop + escena.offsetHeight / 2;
    var pie = titulo.getBoundingClientRect().bottom - s.top;
    R = ancho < alto * 1.25 ? Math.min(ancho / 2 - 22, cy - pie + 6) : Math.min(ancho * 0.41, 640);
    corte = Math.max(120, pie);
    var d = Math.min(window.devicePixelRatio || 1, 2);
    d = Math.min(d, Math.sqrt(2.6e6 / (ancho * alto))) * calidad;
    lienzo.width = Math.round(ancho * d); lienzo.height = Math.round(alto * d);
    if (listo) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lienzo.width, lienzo.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    capas.forEach(function (c, i) {
      tam[i] = [c.offsetWidth, c.offsetHeight, parseFloat(getComputedStyle(c).borderTopLeftRadius) || 30];
      var h = c.querySelector('[data-disco]'), x = 0, y = 0, n = h;
      while (n && n !== c) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      lugar[i] = h ? [x + h.offsetWidth / 2 - tam[i][0] / 2, y + h.offsetHeight / 2 - tam[i][1] / 2, h.offsetWidth / 44] : null;
    });
    botones.forEach(function (b, i) { puestos[i] = [b.offsetLeft, b.offsetWidth]; });
    if (acto >= 0) { apuntar(); if (quieto || !corre) asentar(); }
    if (!corre) pintar(0);
  };
  var asentar = function () { Object.keys(M).forEach(function (k) { salta(M[k], M[k].a); }); };

  /* ---------- la historia ---------- */
  /* capas: 0 mensaje, 1 charla, 2 turno, 3 factura, 4 cobro */
  var PASO = [0, 0, 1, 2, 3], DURA = [1.35, 3.1, 2.5, 2.3, 2.3];
  var acto = -1, reloj = 0, mano = false, hora = 0, corre = false, vivo = false, antes = 0;
  var apuntar = function () {
    var t = tam[acto]; if (!t) return;
    M.w.a = t[0] / 2; M.h.a = t[1] / 2; M.r.a = Math.min(t[2], t[1] / 2); M.br.a = 1;
    var l = lugar[acto]; if (l) { M.dx.a = l[0]; M.dy.a = l[1]; M.ds.a = l[2]; } else M.ds.a = 0;
    var b = puestos[PASO[acto]]; if (b) { M.lx.a = b[0]; M.lw.a = b[1]; }
  };
  var ir = function (n) {
    acto = n; reloj = 0;
    capas.forEach(function (c, i) { c.classList.toggle('es-activa', i === n); });
    botones.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === PASO[n])); });
    apuntar();
  };
  /* llega una gota de vidrio, se funde y se abre */
  var entrar = function () {
    capas.forEach(function (c) { c.classList.remove('es-activa'); });
    acto = -1; reloj = 0;
    var lado = Math.min(ancho * 0.42, 460);
    salta(M.gx, lado); salta(M.gy, -Math.min(alto * 0.12, 90)); salta(M.gr, 0);
    M.gx.a = 0; M.gy.a = 0; M.gr.a = 25; M.w.a = M.h.a = 0; M.ds.a = 0; M.br.a = 1;
  };
  var historia = function (dt) {
    reloj += dt;
    if (acto < 0) {
      if (reloj > 0.62 && M.w.a === 0) { M.w.v = M.h.v = 6; ir(0); M.gr.a = 0; }
      return;
    }
    if (!mano && reloj > DURA[acto]) { if (acto === 4) { entrar(); } else ir(acto + 1); }
    else if (mano && acto === 0 && reloj > DURA[0]) ir(1);
  };

  var pintar = function (dt) {
    if (!ancho) return;
    hora += dt;
    Object.keys(M).forEach(function (k) { mueve(M[k], dt); });
    var w = Math.max(0, M.w.v), h = Math.max(0, M.h.v), sube = quieto ? 0 : Math.sin(hora * 0.7) * 3;
    escena.style.transform = 'translate3d(0,' + sube.toFixed(2) + 'px,0)';
    disco.style.transform = 'translate3d(' + M.dx.v.toFixed(2) + 'px,' + M.dy.v.toFixed(2) + 'px,0) scale(' + Math.max(0, M.ds.v).toFixed(3) + ')';
    lente.style.transform = 'translate3d(' + M.lx.v.toFixed(2) + 'px,0,0)'; var lw = Math.max(0, M.lw.v).toFixed(1) + 'px'; if (lw !== lwAntes) lente.style.width = lwAntes = lw;
    if (seccion.classList.contains('sin-gl')) { caja.style.width = (w * 2).toFixed(1) + 'px'; caja.style.height = (h * 2).toFixed(1) + 'px'; caja.style.borderRadius = M.r.v.toFixed(1) + 'px'; return; }
    if (!listo || gl.isContextLost()) return;
    var luz = -0.72 + (quieto ? 0 : Math.sin(hora * 0.21) * 0.5) + ratonS * 0.35, u;
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    [P1, P2].forEach(function (q, i) {
      u = q.u; gl.useProgram(q.p); gl.bindFramebuffer(gl.FRAMEBUFFER, i ? null : marco);
      gl.uniform2f(u.u_res, lienzo.width, lienzo.height); gl.uniform1f(u.u_d, lienzo.width / ancho); gl.uniform1f(u.u_luz, luz); gl.uniform1f(u.u_corte, corte);
      if (!i) { gl.uniform3f(u.u_dial, cx, cy, R); gl.uniform1f(u.u_giro, hora * 0.045); }
      else {
        gl.uniform4f(u.u_caja, cx, cy + sube, w, h); gl.uniform1f(u.u_r, Math.max(2, M.r.v)); gl.uniform1f(u.u_brillo, Math.max(0, Math.min(1, M.br.v)));
        gl.uniform3f(u.u_gota, cx + M.gx.v, cy + M.gy.v + sube, Math.max(0, M.gr.v));
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  };

  var lwAntes = '', raton = 0, ratonS = 0, cuadros = 0, demora = 0;
  var tic = function (t) {
    if (!corre) return;
    var paso = t - antes, dt = Math.min(paso / 1000, 0.05); antes = t;
    ratonS += (raton - ratonS) * Math.min(1, dt * 2.4);
    if (vivo && (listo || !gl)) historia(dt);
    pintar(dt);
    /* si el celular viene justo, baja la definición antes que la fluidez */
    if (paso < 200) { cuadros++; demora += paso; }
    if (cuadros === 40) { if (listo && demora / 40 > 23 && calidad > 0.5) { calidad = Math.max(0.5, calidad * 0.78); medir(); } cuadros = demora = 0; }
    requestAnimationFrame(tic);
  };

  /* ---------- arranque ---------- */
  seccion.classList.add('es-lista');
  if (quieto) ir(1);
  medir();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
  if ('ResizeObserver' in window) new ResizeObserver(medir).observe(seccion); else window.addEventListener('resize', medir);
  botones.forEach(function (b, i) {
    b.addEventListener('click', function () {
      mano = true; vivo = true;
      M.gr.a = 0; if (M.w.a === 0) M.w.v = M.h.v = Math.max(6, M.w.v);
      ir(i === 0 ? 1 : i + 1);
      if (quieto) { asentar(); pintar(0); }
    });
  });
  lienzo.addEventListener('webglcontextlost', sinGL);
  var espera = 0;
  var probar = function () {
    if (!gl) return;
    if (paralelo && espera++ < 60 && !(gl.getProgramParameter(P1.p, paralelo.COMPLETION_STATUS_KHR) && gl.getProgramParameter(P2.p, paralelo.COMPLETION_STATUS_KHR))) { setTimeout(probar, 50); return; }
    preparar();
  };
  if (gl) setTimeout(probar, 60);
  if (quieto) return;
  new IntersectionObserver(function (es) {
    var e = es[es.length - 1];
    if (e.intersectionRatio > 0.4 && !vivo) { vivo = true; entrar(); }
    var seVe = e.intersectionRatio > 0.14;
    if (seVe && !corre) { corre = true; antes = performance.now(); requestAnimationFrame(tic); } else if (!seVe) corre = false;
  }, { threshold: [0, 0.08, 0.15, 0.25, 0.41, 0.6] }).observe(seccion);
  if (fino) {
    seccion.addEventListener('pointermove', function (e) { raton = e.clientX / window.innerWidth * 2 - 1; });
    seccion.addEventListener('pointerleave', function () { raton = 0; });
  }
})();
