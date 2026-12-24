/* EL VISOR EN 3D, liviano a propósito.
   La luz, las sombras y los rebotes ya vienen calculados y guardados en las texturas (escena.js): acá cada punto de la pantalla
   es una sola lectura de imagen, sin cuentas de luz. Y se dibuja únicamente cuando algo se mueve. Por eso anda parejo
   hasta en una tablet de hace años. Funciona con WebGL 1, que está en todos lados. */
var Visor = (function () {
  "use strict";
  var VERT = "attribute vec3 p;attribute vec2 t;uniform mat4 m;uniform vec4 d;uniform vec3 e;varying highp vec2 v;void main(){v=t*d.xy+d.zw;gl_Position=m*vec4(p.xy,p.z*e.x+e.y,1.);}";
  var FRAG = "precision mediump float;uniform sampler2D s;uniform vec4 c;uniform float k;uniform highp vec2 z;varying highp vec2 v;void main(){vec4 a=texture2D(s,v,k);highp vec2 q=gl_FragCoord.xy*z-.5;gl_FragColor=vec4(a.rgb*c.rgb*(1.-.62*dot(q,q)),1.)*c.a;}";
  /* La pinta siempre mira a la cámara: es redonda, así que se ve igual desde cualquier costado. Entre dos alturas se funden dos fotos. */
  var VERT2 = "attribute vec2 p;uniform mat4 m;uniform vec3 o,x,y,f;uniform vec2 g;varying highp vec2 v;void main(){v=vec2(p.x+.5,.5-p.y);vec4 q=m*vec4(o+x*p.x*g.x+y*p.y*g.y,1.),h=m*vec4(f,1.);gl_Position=vec4(q.xy,h.z/h.w*q.w,q.w);}";
  var FRAG2 = "precision mediump float;uniform sampler2D s;uniform highp vec4 k;uniform float r;uniform highp vec2 z;varying highp vec2 v;void main(){highp vec2 w=vec2(clamp(v.x,.004,.996)*k.x,v.y);vec4 a=mix(texture2D(s,w+vec2(k.y,0.)),texture2D(s,w+vec2(k.z,0.)),r);highp vec2 q=gl_FragCoord.xy*z-.5;gl_FragColor=vec4(a.rgb*(1.-.62*dot(q,q)),a.a);}";
  var acotar = function (n, a, b) { return Math.min(b, Math.max(a, n)); }, mecer = function (n) { return n < .5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2; }, G = Math.PI / 180;
  var imagen = function (src) { return new Promise(function (bien, mal) { var i = new Image(); i.onload = function () { if (i.decode) i.decode().then(function () { bien(i); }, function () { bien(i); }); else bien(i); }; i.onerror = mal; i.src = src; }); };
  var VISTAS = { mesa: { giro: -15, alza: 13, lejos: 62, z: 10.6 }, cerca: { giro: -4, alza: 7, lejos: 35, z: 11.1 }, dorso: { giro: 172, alza: 12, lejos: 50, z: 11 } };

  function crear(lienzo, op) {
    var E = ESCENA, gl = lienzo.getContext("webgl", { antialias: true, alpha: false, depth: true, stencil: false, powerPreference: "high-performance" });
    if (!gl) return Promise.reject(new Error("sin WebGL"));
    function programa(a, b) {
      var p = gl.createProgram(); [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); });
      gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "t"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "programa");
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), i; for (i = 0; i < n; i++) { var k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p: p, u: u };
    }
    var liso = programa(VERT, FRAG), figura = programa(VERT2, FRAG2), fino = gl.getExtension("EXT_texture_filter_anisotropic");
    function textura(img, o) {
      o = o || {}; var t = o.t || gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.alfa); var f = o.alfa ? gl.RGBA : gl.RGB;
      gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.repite ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (fino && o.fina) gl.texParameterf(gl.TEXTURE_2D, fino.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(o.fina, gl.getParameter(fino.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t;
    }
    /* La geometría viene en números enteros: posiciones en centésimas de centímetro. Las piezas que son una grilla no traen sus triángulos: se arman acá */
    var crudo = atob(E.malla), b = new Uint8Array(crudo.length), i; for (i = 0; i < b.length; i++) b[i] = crudo.charCodeAt(i);
    var nv = E.vertices, todo = new ArrayBuffer(nv * 12), ps = new Int16Array(todo), us = new Uint16Array(todo), oP = new Int16Array(b.buffer, 0, nv * 3), oU = new Uint16Array(b.buffer, nv * 6, nv * 2), oI = new Uint16Array(b.buffer, nv * 10, E.sueltos), caras = [];
    for (i = 0; i < nv; i++) { ps[i * 6] = oP[i * 3]; ps[i * 6 + 1] = oP[i * 3 + 1]; ps[i * 6 + 2] = oP[i * 3 + 2]; us[i * 6 + 4] = oU[i * 2]; us[i * 6 + 5] = oU[i * 2 + 1]; }
    Object.keys(E.partes).forEach(function (n) {
      var q = E.partes[n], g = q.grilla, a, c, k; q.desde = caras.length;
      if (!g) { for (a = 0; a < q.ind[1]; a++) caras.push(q.base + oI[q.ind[0] + a]); return; }
      for (a = 0; a < g[0] - 1; a++) for (c = 0; c < g[1] - 1; c++) { k = q.base + a * g[1] + c; if (g[2]) caras.push(k, k + g[1] + 1, k + 1, k, k + g[1], k + g[1] + 1); else caras.push(k, k + 1, k + g[1] + 1, k, k + g[1] + 1, k + g[1]); }
    });
    var vb = gl.createBuffer(), ib = gl.createBuffer(), cuad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, todo, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(caras), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, cuad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0);

    var nombres = Object.keys(E.fotos), tx = {}, im = {};
    function subir(n) { if (n !== "frente") tx[n] = textura(im[n], { alfa: n === "pinta", repite: n === "noche", fina: n === "cerca" ? 4 : n === "mesa" || n === "canto" ? 2 : 0 }); }
    return Promise.all(nombres.map(function (n) { return imagen(E.fotos[n]).then(function (x) { im[n] = x; }); }).concat([Cartel.letras().catch(function () {})])).then(function () {
      /* Las fotos suben de a una, con un respiro en el medio, para no trabar la página mientras carga */
      return nombres.reduce(function (antes, n) { return antes.then(function () { return new Promise(function (sigue) { subir(n); setTimeout(sigue, 0); }); }); }, Promise.resolve());
    }).then(function () {
      /* El frente: la madera ya iluminada y, encima, el dibujo quemado con su halo tostado */
      var hoja = document.createElement("canvas"), tinta = document.createElement("canvas"), datos = op.datos; hoja.width = tinta.width = 1024; hoja.height = tinta.height = 2048; tx.frente = gl.createTexture();
      function arte(d) {
        datos = d; var a = tinta.getContext("2d"), x = hoja.getContext("2d"); a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, 1024, 2048); a.setTransform(1.024, 0, 0, 2048 / 1500, 0, 0); Cartel.pintar(a, d, 10);
        x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.drawImage(im.frente, 0, 0, 1024, 2048); x.globalCompositeOperation = "multiply";
        /* el halo: el mismo dibujo achicado y vuelto a agrandar, que es un desenfoque barato */
        var h = document.createElement("canvas"); h.width = 128; h.height = 256; var y = h.getContext("2d"); y.drawImage(tinta, 0, 0, 128, 256); x.globalAlpha = .34; x.drawImage(h, 0, 0, 1024, 2048); x.globalAlpha = .93; x.drawImage(tinta, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
        textura(hoja, { t: tx.frente, fina: 4 }); refrescar();
      }

      /* CÁMARA ---------------------------------------------------------- */
      var quieto = !!op.quieto, est = { giro: VISTAS.mesa.giro, alza: VISTAS.mesa.alza, lejos: VISTAS.mesa.lejos, z: VISTAS.mesa.z, vg: 0, va: 0, toca: false, viaje: null, vaiven: 0, nacio: 0, toco: false };
      function camara() {
        var asp = lienzo.width / lienzo.height, g = (est.giro + est.vaiven) * G, a = est.alza * G, at = [Math.sin(g) * Math.cos(a), -Math.cos(g) * Math.cos(a), Math.sin(a)], L = est.lejos * (asp > 1.15 ? .84 : Math.max(1, .67 / asp)), o = [at[0] * L, at[1] * L, est.z + at[2] * L];
        var X = [Math.cos(g), Math.sin(g), 0], Y = [-Math.sin(g) * Math.sin(a), Math.cos(g) * Math.sin(a), Math.cos(a)], ty = .36, tx_ = ty * asp, n = 6, f = 700, A = (f + n) / (n - f), B = 2 * f * n / (n - f), dot = function (p, q) { return p[0] * q[0] + p[1] * q[1] + p[2] * q[2]; };
        var x = X.map(function (v) { return v / tx_; }), y = Y.map(function (v) { return v / ty; }), ez = -dot(at, o); return { X: X, Y: Y, at: at, m: new Float32Array([x[0], y[0], A * at[0], -at[0], x[1], y[1], A * at[1], -at[1], x[2], y[2], A * at[2], -at[2], -dot(x, o), -dot(y, o), A * ez + B, -ez]) };
      }

      /* DIBUJO ---------------------------------------------------------- */
      var P = E.partes, UNO = [1, 1, 1, 1], CIELO = [.88, .86, .84, 1];
      function parte(n, color, espejo) { var q = P[n], u = liso.u; gl.bindTexture(gl.TEXTURE_2D, tx[q.foto]); gl.uniform4fv(u.d, q.uv); gl.uniform4fv(u.c, color); gl.uniform3f(u.e, espejo ? -1 : 1, 0, 0); gl.drawElements(gl.TRIANGLES, q.cuantos, gl.UNSIGNED_SHORT, q.desde * 2); }
      function dibujar(d) {
        var w = Math.max(2, Math.round(lienzo.clientWidth * d)), h = Math.max(2, Math.round(lienzo.clientHeight * d)); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
        var c = camara(), u = liso.u; gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0);
        gl.useProgram(liso.p); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.SHORT, false, 12, 0); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, 12, 8); gl.uniformMatrix4fv(u.m, false, escalada(c.m)); gl.uniform2f(u.z, 1 / w, 1 / h);
        /* 1: la mesa. 2: solo encima de ella, el fondo dado vuelta y borroneado, que es el brillo del barniz (más cuanto más rasante se mira).
           3: el fondo, donde no hay mesa. Así casi ningún punto de la pantalla se pinta dos veces */
        var br = .05 + .30 * Math.pow(1 - Math.sin(est.alza * G), 5); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniform1f(u.k, 0); parte("cerca", UNO); parte("mesa", UNO); gl.depthMask(false);
        gl.depthFunc(gl.GREATER); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(u.k, 2.6); parte("noche", [br, br, br, 1], true); gl.disable(gl.BLEND); gl.uniform1f(u.k, 0); gl.depthFunc(gl.LEQUAL); parte("noche", CIELO); gl.depthMask(true);
        gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); ["frente", "canto", "dorso", "tapas", "corteza", "pizza", "tabla"].forEach(function (n) { parte(n, UNO); }); gl.disable(gl.CULL_FACE);
        /* la pinta */
        var q = E.pinta, k = 0, al = est.alza; while (k < q.alturas.length - 2 && al > q.alturas[k + 1]) k++; var r = acotar((al - q.alturas[k]) / (q.alturas[k + 1] - q.alturas[k]), 0, 1), n = q.alturas.length, v = figura.u;
        gl.useProgram(figura.p); gl.disableVertexAttribArray(1); gl.bindBuffer(gl.ARRAY_BUFFER, cuad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniformMatrix4fv(v.m, false, c.m); gl.uniform3f(v.o, q.x, q.y, q.z); gl.uniform3fv(v.x, c.X); gl.uniform3fv(v.y, c.Y); gl.uniform2f(v.g, q.ancho, q.alto);
        var hx = c.at[0], hy = c.at[1], hl = Math.hypot(hx, hy) || 1; gl.uniform3f(v.f, q.x + hx / hl * 3.4, q.y + hy / hl * 3.4, .0); gl.uniform4f(v.k, 1 / n, k / n, (k + 1) / n, 0); gl.uniform1f(v.r, r); gl.uniform2f(v.z, 1 / w, 1 / h); gl.bindTexture(gl.TEXTURE_2D, tx.pinta);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND);
      }
      var esc = new Float32Array(16); function escalada(m) { for (var i = 0; i < 12; i++) esc[i] = m[i] * .01; for (i = 12; i < 16; i++) esc[i] = m[i]; return esc; }

      /* MOVIMIENTO ------------------------------------------------------ */
      var baja = 0, pedido = 0, antes = 0, fina = false, activo = true, cuadros = 0, suma = 0, prueba = 0, fijo = false;
      /* Nitidez según el tamaño de la pantalla: en una tablet grande se mueve con hasta 1,6 millones de puntos y, al frenar, se redibuja con mucho más detalle */
      function nitidez(mueve) { var area = Math.max(1, lienzo.clientWidth * lienzo.clientHeight), d = window.devicePixelRatio || 1; return mueve ? Math.max(.8, Math.min(d, 2, Math.sqrt(1.6e6 / area)) - baja) : Math.min(d, 2.5, Math.max(1, Math.sqrt(4.2e6 / area))); }
      function cuadro(t) {
        pedido = 0; if (!activo) { antes = 0; return; } var real = antes ? t - antes : 16, dt = Math.min(60, real), sigue = false;
        /* si el equipo no llega, baja la nitidez solo mientras se mueve (al frenar vuelve a quedar nítido). Si con menos nitidez no mejora,
           la demora viene de otro lado: la devuelve y no insiste */
        if (antes && real > 4 && real < 200) {
          suma += real;
          if (++cuadros >= 24) {
            var medio = suma / cuadros; cuadros = suma = 0;
            if (prueba) { if (medio > prueba * .88) { baja = Math.max(0, baja - .3); fijo = true; } prueba = 0; }
            else if (!fijo && medio > 22 && baja < 1.2) { prueba = medio; baja += .3; }
          }
        }
        if (est.viaje) { var j = est.viaje; if (!j.t0) j.t0 = t; var n = acotar((t - j.t0) / j.ms, 0, 1), k = mecer(n); ["giro", "alza", "lejos", "z"].forEach(function (c) { est[c] = j.de[c] + (j.a[c] - j.de[c]) * k; }); if (n >= 1) est.viaje = null; sigue = true; }
        else if (!est.toca && (Math.abs(est.vg) > .003 || Math.abs(est.va) > .003)) { est.giro += est.vg * dt; est.alza = acotar(est.alza + est.va * dt, 4, 52); var f = Math.exp(-dt / 280); est.vg *= f; est.va *= f; sigue = true; }
        /* al principio se mece apenas, para que se note que es un espacio y no una foto; después queda quieto y no gasta nada */
        if (!est.toco && est.nacio && t - est.nacio < 9000) { var s = Math.max(0, t - est.nacio) / 1000; est.vaiven = 13 * Math.sin(s * 1.05) * Math.exp(-s / 4.2) * Math.min(1, (9 - s) / 2); sigue = true; }
        if (sigue || est.toca) { dibujar(nitidez(true)); fina = false; antes = t; pedir(); } else { antes = 0; if (!fina) { dibujar(nitidez(false)); fina = true; } }
      }
      function pedir() { if (!pedido) pedido = requestAnimationFrame(cuadro); }
      function refrescar() { fina = false; pedir(); }
      function suelta() { est.giro += est.vaiven; est.vaiven = 0; est.toco = true; }
      function viajar(a, ms) { suelta(); var g = a.giro; while (g - est.giro > 180) g -= 360; while (g - est.giro < -180) g += 360; est.viaje = { a: { giro: g, alza: a.alza, lejos: a.lejos, z: a.z }, de: { giro: est.giro, alza: est.alza, lejos: est.lejos, z: est.z }, ms: quieto ? 1 : ms, t0: 0 }; est.vg = est.va = 0; refrescar(); }
      var px = 0, py = 0, tp = 0, movio = false;
      lienzo.addEventListener("pointerdown", function (e) { if (e.button) return; suelta(); est.toca = true; movio = false; est.viaje = null; if (op.toque) op.toque(); est.vg = est.va = 0; px = e.clientX; py = e.clientY; tp = e.timeStamp; try { lienzo.setPointerCapture(e.pointerId); } catch (x) {} pedir(); });
      lienzo.addEventListener("pointermove", function (e) { if (!est.toca) return; var k = 150 / Math.max(340, lienzo.clientWidth), dx = (e.clientX - px) * k, dy = (e.clientY - py) * k * .55, dt = Math.max(4, e.timeStamp - tp); px = e.clientX; py = e.clientY; tp = e.timeStamp; if (!movio && Math.abs(dx) + Math.abs(dy) > .3) { movio = true; if (op.suelto) op.suelto(); } est.giro -= dx; est.alza = acotar(est.alza + dy, 4, 52); est.vg = est.vg * .55 - dx / dt * .45; est.va = est.va * .55 + dy / dt * .45; refrescar(); });
      var soltar = function (e) { if (!est.toca) return; est.toca = false; if (e.timeStamp - tp > 90) est.vg = est.va = 0; refrescar(); }; lienzo.addEventListener("pointerup", soltar); lienzo.addEventListener("pointercancel", soltar);
      if (window.ResizeObserver) new ResizeObserver(refrescar).observe(lienzo); else addEventListener("resize", refrescar);
      arte(datos); dibujar(nitidez(false)); fina = true;
      return { quieto: function (si) { quieto = si; if (si) suelta(); }, arte: arte, vista: function (n) { viajar(VISTAS[n], n === "dorso" ? 1500 : 1150); }, activar: function (si) { activo = si; antes = 0; if (si) pedir(); }, presentar: function () { if (!quieto) { est.nacio = performance.now(); refrescar(); } }, estado: function () { return { giro: est.giro, alza: est.alza, lejos: est.lejos, mueve: nitidez(true), quieto: nitidez(false), baja: baja }; }, fijar: function (q, d) { suelta(); est.viaje = null; for (var c in q) est[c] = q[c]; dibujar(d || nitidez(false)); fina = true; } };
    });
  }
  return { crear: crear };
})();
