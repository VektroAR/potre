/* POTRE RESTO BAR. Sin librerías.
   La mesa (cuatro tramos) queda siempre quieta detrás; cada sección de la carta se abre encima y "atrás" vuelve a la mesa. */
(function () {
  "use strict";
  var doc = document, raiz = doc.documentElement;
  var uno = function (s, d) { return (d || doc).querySelector(s); };
  var todos = function (s, d) { return Array.prototype.slice.call((d || doc).querySelectorAll(s)); };
  var nuevo = function (tipo, clase, texto) { var e = doc.createElement(tipo); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; };
  var miles = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  var quieto = function () { return raiz.classList.contains("quieto"); };
  /* Sin tildes ni mayúsculas, letra por letra: así "rucula" encuentra "Rúcula" y se puede marcar en el lugar justo. */
  var plano = function (t) { return t.toLowerCase().replace(/[áàäâ]/g, "a").replace(/[éèëê]/g, "e").replace(/[íìï]/g, "i").replace(/[óòö]/g, "o").replace(/[úùüû]/g, "u").replace(/ñ/g, "n").replace(/ç/g, "c"); };
  var clave = function (t) { return plano(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };

  /* LA CARTA COMO DATOS ------------------------------------------------- */
  var CARTA = {}, ORDEN = [];
  (window.CARTA ? window.CARTA.secciones : []).forEach(function (s) {
    var sec = { id: s.id, tramo: s.tramo, titulo: s.titulo, nota: s.nota || "", foto: s.foto || "", grupos: [] }, g = null, usadas = {};
    s.platos.trim().split("\n").forEach(function (linea) {
      if (linea.charAt(0) === "#") { var h = linea.slice(1).split("|"); g = { titulo: h[0].trim(), nota: (h[1] || "").trim(), platos: [] }; sec.grupos.push(g); return; }
      if (!g) { g = { titulo: "", platos: [] }; sec.grupos.push(g); }
      var p = linea.split("|").map(function (x) { return x.trim(); }), precios = [];
      if (p[1] && p[1] !== "-") p[1].split("/").forEach(function (t) { var m = t.trim().match(/^(.*?)\s*(\d+)$/); if (m) precios.push({ t: m[1], v: +m[2] }); });
      var c = clave(p[0]); if (usadas[c]) c += "-" + clave(g.titulo); usadas[c] = 1;
      g.platos.push({ clave: c, nombre: p[0], precios: precios, desc: p[2] || "", plano: plano([p[0], p[2] || "", g.titulo, s.titulo].join(" ")) });
    });
    CARTA[s.id] = sec; ORDEN.push(sec);
  });
  window.POTRE = { carta: CARTA };
  doc.getElementById("tarda").hidden = !!window.CARTA;
  if (window.CARTA) todos("[data-fecha-carta]").forEach(function (e) { e.textContent = window.CARTA.fecha; });

  /* LA MESA ------------------------------------------------------------- */
  var mesa = doc.getElementById("mesa"), TRAMOS = ["comer", "tomar", "dulce", "lugar"], tramo = 0, titulo0 = doc.title;
  var hoja = null, HOJAS = {}, busqueda = doc.getElementById("busqueda"), consulta = doc.getElementById("consulta"), abierta = null, llegoDeLaMesa = false;
  var ancha = matchMedia("(min-width: 1000px)");   /* compu: la mesa y la carta se ven a la vez */
  function marcar(cual) { todos("#barra a").forEach(function (a) { if (a.getAttribute("data-tramo") === cual) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }
  function irATramo(i, suave) {
    tramo = i; marcar(TRAMOS[i]);
    var x = i * mesa.clientWidth; if (i) window.FOTOS();
    if (suave && !quieto() && "scrollBehavior" in raiz.style) mesa.scrollTo({ left: x, behavior: "smooth" }); else mesa.scrollLeft = x;
    prenderLuces();
  }
  var pedido = false;
  mesa.addEventListener("scroll", function () {
    if (pedido || (abierta && !ancha.matches)) return; pedido = true;
    requestAnimationFrame(function () {
      pedido = false; if (abierta && !ancha.matches) return;
      var i = Math.max(0, Math.min(3, Math.round(mesa.scrollLeft / mesa.clientWidth))); if (mesa.scrollLeft > 8) window.FOTOS();
      if (i !== tramo) { tramo = i; marcar(TRAMOS[i]); if (!ancha.matches) history.replaceState(history.state, "", "#" + TRAMOS[i]); prenderLuces(); }
    });
  }, { passive: true });
  addEventListener("resize", function () { if (!abierta || ancha.matches) mesa.scrollLeft = tramo * mesa.clientWidth; });
  function prenderLuces() {
    var luz = uno(".vista-prendida"); if (tramo !== 3 || luz.classList.contains("prendida")) return;
    lista(luz).then(function () { setTimeout(function () { luz.classList.add("prendida"); }, 350); });
  }
  function lista(img) {
    var espera = new Promise(function (ok) { setTimeout(ok, 2500); }), foto = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    return Promise.race([foto, espera]);
  }
  /* Al entrar se sirve la mesa: cada plato llega de su lado y queda. */
  var LADOS = [["-70vw", "0", "-16deg"], ["60vw", "0", "14deg"], ["60vw", "0", "14deg"], ["-60vw", "0", "-14deg"], ["0", "60vh", "10deg"], ["60vw", "0", "14deg"], ["-60vw", "20vh", "-14deg"], ["0", "50vh", "-10deg"]];
  var servida = Promise.all(todos("#comer .plato:not(.marca)").map(function (p, i) {
    p.style.setProperty("--i", i); p.style.setProperty("--de-x", LADOS[i][0]); p.style.setProperty("--de-y", LADOS[i][1]); p.style.setProperty("--de-g", LADOS[i][2]);
    return lista(uno("img", p)).then(function () { p.classList.add("puesto"); });
  }));

  /* Si una foto no llega por la señal, se vuelve a pedir dos veces más. */
  function reintentar(i) {
    var v = +(i.getAttribute("data-vez") || 0) + 1; if (v > 2) return; i.setAttribute("data-vez", v);
    setTimeout(function () { var s = i.srcset, u = i.src.split("?")[0] + "?" + v; i.srcset = ""; i.src = u; if (s) i.srcset = s.replace(/\.webp(\?\d)?/g, ".webp?" + v); }, 1200 * v);
  }
  doc.addEventListener("error", function (e) { if (e.target.tagName === "IMG") reintentar(e.target); }, true);
  todos("#mesa img").forEach(function (i) { if (i.getAttribute("src") && i.complete && !i.naturalWidth) reintentar(i); });   /* las que fallaron antes de llegar acá */

  /* UNA SECCIÓN DE LA CARTA --------------------------------------------- */
  /* Anchos en que está guardada cada foto; las bebidas van de perfil y son más angostas. */
  var ANCHOS = { pizza: [420, 620, 860], cervezas: [381, 572, 810], tragos: [184, 275, 390], vinos: [161, 242, 343], "sin-alcohol": [175, 263, 373], destilados: [184, 275, 390] };
  var anchos = function (foto) { return ANCHOS[foto] || [240, 360, 520]; };
  function img(foto, medidas) { var i = new Image(); i.decoding = "async"; i.loading = "lazy"; i.alt = ""; i.sizes = medidas; i.srcset = anchos(foto).map(function (w) { return "img/" + foto + "-" + w + ".webp " + w + "w"; }).join(", "); i.src = "img/" + foto + "-" + anchos(foto)[0] + ".webp"; return i; }
  function fila(p, cols, sec) {
    var li = nuevo("li"), extra = []; li.id = "p-" + sec.id + "-" + p.clave;
    li.appendChild(nuevo("span", "n", p.nombre));
    if (cols) {
      cols.forEach(function (c) { var q = p.precios.filter(function (x) { return x.t === c; })[0], s = nuevo("span", "p", ""); if (q) { s.appendChild(nuevo("span", "oculto", c + " ")); s.appendChild(doc.createTextNode(miles(q.v))); } li.appendChild(s); });
      extra = p.precios.filter(function (x) { return cols.indexOf(x.t) < 0; }).map(function (x) { return x.t + ": " + miles(x.v) + "."; });
    } else li.appendChild(p.precios.length ? nuevo("span", "p", miles(p.precios[0].v)) : nuevo("span", "p sin", "Consultar"));
    var d = [p.desc].concat(extra).filter(Boolean).join(" ");
    if (d) li.appendChild(nuevo("span", "d", d));
    return li;
  }
  function columnas(g) {
    var cuenta = {}, orden = [], con = 0;
    g.platos.forEach(function (p) { if (p.precios.length > 1) con++; p.precios.forEach(function (x) { if (!x.t) return; if (!cuenta[x.t]) { cuenta[x.t] = 0; orden.push(x.t); } cuenta[x.t]++; }); });
    if (!con) return null;
    var cols = orden.filter(function (t) { return cuenta[t] > 1; });
    return cols.length ? cols : orden;
  }
  function dibujar(sec) {
    var hoja = nuevo("article", "hoja espera"), larga = sec.foto && sec.titulo.split(" ").some(function (w) { return w.length > 10; }), cab = nuevo("header", "hoja-cabeza" + (sec.foto ? "" : " sin-foto") + (larga ? " largo" : "")), v = nuevo("a", "volver"), h = nuevo("h1", "", sec.titulo);
    v.href = "#" + sec.tramo; v.innerHTML = '<svg aria-hidden="true"><use href="#volver"/></svg>Secciones'; h.tabIndex = -1; h.id = "t-" + sec.id; hoja.setAttribute("aria-labelledby", h.id);
    cab.appendChild(v); cab.appendChild(h); if (sec.nota) cab.appendChild(nuevo("p", "nota", sec.nota));
    if (sec.foto) { var f = nuevo("span", "hoja-foto" + (sec.tramo === "tomar" ? " parada" : "")); f.appendChild(nuevo("img")).alt = ""; cab.appendChild(f); }
    hoja.appendChild(cab);
    sec.grupos.forEach(function (g) {
      var caja = nuevo("div", "grupo"), cols = columnas(g), ul = nuevo("ul", "filas");
      if (g.titulo) caja.appendChild(nuevo("h2", "", g.titulo));
      if (g.nota) caja.appendChild(nuevo("p", "grupo-nota", g.nota));
      if (cols) { caja.classList.add("con-tamanos"); caja.style.setProperty("--n", cols.length); var t = nuevo("div", "tamanos"); t.setAttribute("aria-hidden", "true"); t.appendChild(nuevo("b", "", cols.length > 2 ? "Tamaño" : "Precio por tamaño")); cols.forEach(function (c) { t.appendChild(nuevo("span", "", c)); }); caja.appendChild(t); }
      g.platos.forEach(function (p) { ul.appendChild(fila(p, cols, sec)); }); caja.appendChild(ul); hoja.appendChild(caja);
    });
    hoja.appendChild(nuevo("p", "precios-nota", "Precios en pesos."));
    var sig = ORDEN[(ORDEN.indexOf(sec) + 1) % ORDEN.length], nav = nuevo("nav", "sigue"), a = nuevo("a"), tx = nuevo("span");
    a.href = "#" + sig.id; tx.appendChild(nuevo("small", "", "Seguí con")); tx.appendChild(nuevo("b", "", sig.titulo)); a.appendChild(tx);
    if (sig.foto) { var pl = nuevo("span", "plato"); pl.appendChild(img(sig.foto, sig.tramo === "tomar" ? "70px" : "130px")); a.appendChild(pl); }
    nav.setAttribute("aria-label", "Sección siguiente"); nav.appendChild(a); hoja.appendChild(nav);
    busqueda.parentNode.insertBefore(hoja, busqueda); return hoja;
  }

  /* Cada sección se dibuja una sola vez y queda guardada, escondida. Se adelantan en los ratos libres, y si no llegó
     a tiempo, apenas el dedo apoya en el plato: al abrir, solo hay que mostrarla. */
  function preparar(id) { if (!HOJAS[id]) { HOJAS[id] = dibujar(CARTA[id]); void HOJAS[id].offsetHeight; } return HOJAS[id]; }
  function vestir(h, sec) {   /* la foto que ya está en la mesa sirve al instante; si la pantalla lo pide, después se cambia por la grande */
    var f = uno(".hoja-foto img", h), m = uno('#mesa a[href="#' + sec.id + '"] img'); if (!f || f.src) return;
    f.src = m && m.currentSrc && m.naturalWidth ? m.currentSrc : "img/" + sec.foto + "-" + anchos(sec.foto)[sec.foto === "pizza" ? 0 : 1] + ".webp";
    var mejor = new Image(); mejor.onload = function () { f.src = mejor.src; };
    setTimeout(function () { if (f.offsetWidth * (window.devicePixelRatio || 1) > f.naturalWidth * 1.1) mejor.src = "img/" + sec.foto + "-" + anchos(sec.foto)[sec.foto === "pizza" ? 1 : 2] + ".webp"; }, 700);
  }
  mesa.addEventListener("pointerdown", function (e) {
    var a = e.target.closest && e.target.closest(".platos a, .estante a"), id = a && a.getAttribute("href").slice(1); if (CARTA[id] && !abierta) vestir(preparar(id), CARTA[id]);
  }, { passive: true });
  var cola = ORDEN.slice(), enUnRato = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 2000 }); } : function (f) { setTimeout(f, 200); };
  function adelantar() { var s = cola.shift(); if (!s) return; preparar(s.id); enUnRato(adelantar); }
  servida.then(function () { window.FOTOS(); setTimeout(function () { enUnRato(adelantar); }, 1500); });

  /* ABRIR Y VOLVER ------------------------------------------------------ */
  var tapar = 0;
  function destapar() { clearTimeout(tapar); raiz.classList.remove("tapada"); }
  function esHoja(x) { return !!x && x.tagName === "ARTICLE"; }
  function guardar(h) { h.classList.remove("abierta"); h.classList.add("espera"); }
  function mostrar(cual, deTramo) {
    if (hoja && hoja !== cual) guardar(hoja); [busqueda, consulta].forEach(function (x) { x.hidden = x !== cual; });
    if (esHoja(cual)) { hoja = cual; cual.classList.remove("espera"); cual.classList.add("abierta"); }
    abierta = cual; scrollTo(0, 0); marcar(deTramo);
    clearTimeout(tapar); if (!ancha.matches) tapar = setTimeout(function () { raiz.classList.add("tapada"); }, 500);   /* la mesa descansa mientras se lee */
  }
  function abrirSeccion(sec, plato, callado) {
    var origen = null, foto = uno('#mesa a[href="#' + sec.id + '"] img');
    if ((!abierta || ancha.matches) && foto && !quieto() && !callado) { var r = foto.getBoundingClientRect(); if (r.right > 0 && r.left < innerWidth) origen = r; }
    var i = TRAMOS.indexOf(sec.tramo); if (i !== tramo) irATramo(i, ancha.matches);
    var h = preparar(sec.id); vestir(h, sec); todos(".marcada", h).forEach(function (x) { x.classList.remove("marcada"); }); mostrar(h, sec.tramo); if (callado) return; doc.title = sec.titulo + " | Potre";
    if (hoja.animate && !quieto()) {
      hoja.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      var f = uno(".hoja-foto img", hoja), s = "cubic-bezier(.2, .8, .2, 1)";
      if (f && origen) { var q = f.getBoundingClientRect(), k = Math.min(origen.width / q.width, origen.height / q.height), abajo = origen.bottom - q.height * k / 2; f.animate([{ transform: "translate(" + (origen.left + origen.width / 2 - q.left - q.width / 2) + "px," + (abajo - q.top - q.height / 2) + "px) scale(" + k + ")" }, { transform: "none" }], { duration: 440, easing: s }); }
      else if (f) f.animate([{ transform: "translateX(60vw) rotate(14deg)" }, { transform: "none" }], { duration: 480, easing: s });
      todos(".grupo", hoja).slice(0, 2).forEach(function (g) { g.animate([{ transform: "translateY(36px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, easing: s }); });
    }
    var li = plato && doc.getElementById("p-" + sec.id + "-" + plato);
    if (li) { scrollTo(0, li.getBoundingClientRect().top + scrollY - innerHeight * .3); li.classList.add("marcada"); }
    uno("h1", hoja).focus({ preventScroll: true });
  }
  function cerrar(i) {
    if (ancha.matches) {   /* en la compu no se cierra nada: al cambiar de tramo se muestra su primera sección */
      irATramo(i, !!abierta); doc.title = titulo0;
      if (i === 3) mostrar(consulta, "lugar"); else abrirSeccion(ORDEN.filter(function (s) { return s.tramo === TRAMOS[i]; })[0], "", !abierta); return;
    }
    destapar();
    if (!abierta) { irATramo(i, true); return; }
    var c = abierta, foco = esHoja(c) ? uno('#mesa a[href="#' + ultima + '"]') : null; abierta = null; doc.title = titulo0; irATramo(i, false);
    var fin = function () { if (abierta !== c) { if (esHoja(c)) guardar(c); else c.hidden = true; } if (!abierta) scrollTo(0, 0); };
    if (c.animate && !quieto()) { var y = scrollY; c.style.marginTop = -y + "px"; scrollTo(0, 0); var a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, fill: "forwards" }); a.onfinish = function () { fin(); a.cancel(); c.style.marginTop = ""; }; } else fin();
    if (foco) foco.focus({ preventScroll: true });
  }
  var ultima = "";
  function ruta() {
    var v = decodeURIComponent(location.hash.slice(1)).split("/"), id = v[0];
    if (CARTA[id]) { ultima = id; abrirSeccion(CARTA[id], v[1]); }
    else if (id === "buscar") { mostrar(busqueda, "buscar"); doc.title = "Buscar | Potre"; buscar(); }
    else if (id === "consultar") { irATramo(3, false); mostrar(consulta, "lugar"); doc.title = "¿Cuántos son? | Potre"; }
    else cerrar(Math.max(0, TRAMOS.indexOf(id)));
  }
  /* Atrás siempre vuelve a la mesa: pasar de una sección a otra o de un tramo a otro no suma pasos. */
  doc.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey) return;
    var id = a.getAttribute("href").slice(1); e.preventDefault();
    var esMesa = TRAMOS.indexOf(id) >= 0;
    if (esMesa && abierta && llegoDeLaMesa && id === TRAMOS[tramo]) { history.back(); return; }
    if (esMesa && abierta && llegoDeLaMesa) { pendiente = id; history.back(); return; }
    if (esMesa || abierta) history.replaceState(history.state, "", "#" + id); else { llegoDeLaMesa = true; history.pushState({ hoja: 1 }, "", "#" + id); }
    ruta();
    if (id === "buscar") campo.focus();
  });
  var pendiente = "";
  addEventListener("popstate", function () { llegoDeLaMesa = !!(history.state && history.state.hoja); if (pendiente) { history.replaceState(null, "", "#" + pendiente); pendiente = ""; } ruta(); });

  /* BUSCAR -------------------------------------------------------------- */
  var campo = doc.getElementById("campo"), resultados = doc.getElementById("resultados"), cuantos = doc.getElementById("cuantos");
  function marcarTexto(e, texto, palabras) {
    var base = plano(texto), cortes = [], p = 0;
    palabras.forEach(function (w) { var i = base.indexOf(w); while (i >= 0) { cortes.push([i, i + w.length]); i = base.indexOf(w, i + w.length); } });
    cortes.sort(function (a, b) { return a[0] - b[0]; });
    cortes.forEach(function (c) { if (c[0] < p) return; e.appendChild(doc.createTextNode(texto.slice(p, c[0]))); e.appendChild(nuevo("mark", "", texto.slice(c[0], c[1]))); p = c[1]; });
    e.appendChild(doc.createTextNode(texto.slice(p))); return e;
  }
  function buscar() {
    var texto = campo.value.trim(), palabras = plano(texto).split(/\s+/).filter(function (w) { return w.length > 1; }), total = 0; resultados.textContent = "";
    if (!palabras.length) {
      cuantos.textContent = ""; var ideas = nuevo("div", "ideas"), ul = nuevo("ul"); ideas.appendChild(nuevo("p", "", "O elegí una sección:"));
      ORDEN.forEach(function (s) { var li = nuevo("li"), a = nuevo("a", "", s.titulo); a.href = "#" + s.id; li.appendChild(a); ul.appendChild(li); }); ideas.appendChild(ul); resultados.appendChild(ideas); return;
    }
    ORDEN.forEach(function (s) {
      var ul = nuevo("ul", "filas");
      s.grupos.forEach(function (g) { g.platos.forEach(function (p) {
        if (!palabras.every(function (w) { return p.plano.indexOf(w) >= 0; })) return; total++;
        var li = nuevo("li"), a = nuevo("a"), pr = nuevo("span", "p precios"); a.href = "#" + s.id + "/" + p.clave; a.appendChild(marcarTexto(nuevo("span", "n"), p.nombre, palabras));
        if (p.precios.length) { if (p.precios.length > 1) pr.appendChild(nuevo("small", "", "desde")); pr.appendChild(doc.createTextNode(miles(Math.min.apply(null, p.precios.map(function (x) { return x.v; }))))); } else { pr.classList.add("sin"); pr.textContent = "Consultar"; }
        a.appendChild(pr); if (p.desc) a.appendChild(marcarTexto(nuevo("span", "d"), p.desc, palabras)); li.appendChild(a); ul.appendChild(li);
      }); });
      if (ul.children.length) { resultados.appendChild(nuevo("h2", "", s.titulo)); resultados.appendChild(ul); }
    });
    cuantos.textContent = total === 1 ? "Un plato encontrado" : total + " platos encontrados";
    if (!total) resultados.appendChild(nuevo("p", "nada", "No encontramos “" + texto + "” en la carta. Probá con otra palabra, por ejemplo un ingrediente."));
  }
  campo.addEventListener("input", function () { buscar(); scrollTo(0, 0); });
  doc.getElementById("form-buscar").addEventListener("submit", function (e) { e.preventDefault(); campo.blur(); });

  /* ¿CUÁNTOS SON? ------------------------------------------------------- */
  var form = doc.getElementById("form-consulta"), vasos = doc.getElementById("vasos"), fecha = doc.getElementById("fecha"), personas = doc.getElementById("personas"), aviso = doc.getElementById("aviso"), burbuja = doc.getElementById("burbuja"), n = 0, armado = false;
  var VASOS = ["pinta-127", "sin-alcohol-175", "vinos-161", "tragos-184"], dos = function (x) { return (x < 10 ? "0" : "") + x; };
  var iso = function (d) { return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()); };
  function poblar(k, animar) {
    n = Math.max(1, Math.min(24, k)); personas.textContent = n;
    while (vasos.children.length > n) vasos.removeChild(vasos.lastChild);
    while (vasos.children.length < n) { var s = nuevo("span", animar ? "nuevo" : ""), i = new Image(); i.alt = ""; i.loading = "lazy"; i.src = "img/" + VASOS[vasos.children.length % VASOS.length] + ".webp"; s.appendChild(i); vasos.appendChild(s); }
    doc.getElementById("menos").disabled = n <= 1; doc.getElementById("mas").disabled = n >= 24; if (armado) armar();
  }
  doc.getElementById("menos").addEventListener("click", function () { poblar(n - 1, true); });
  doc.getElementById("mas").addEventListener("click", function () { poblar(n + 1, true); });
  (function () { var d = new Date(), hoy = iso(d); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); fecha.min = hoy; fecha.value = iso(d); })();
  poblar(4, false);
  function revisar() {
    var m = form.elements.momento.value, dia = fecha.value.slice(5), t = "";
    if (!fecha.value) t = "Elegí un día.";
    else if (fecha.value < fecha.min) t = "Ese día ya pasó. Elegí otro.";
    else if (m === "cenar" && (dia === "12-24" || dia === "12-31")) t = "Ese día Potre cierra a la noche. Probá con el almuerzo o con otra fecha.";
    aviso.textContent = t; return !t;
  }
  /* Una vez armado, el mensaje queda a la vista y se actualiza solo. Nunca se achica la página: movería lo que se está por tocar. */
  function armar() {
    var bien = revisar(); burbuja.style.visibility = bien ? "" : "hidden"; if (!bien) return false;
    var p = fecha.value.split("-"), d = new Date(+p[0], p[1] - 1, +p[2]), cuando = d.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
    doc.getElementById("mensaje").textContent = "Hola, Potre. " + (n === 1 ? "Soy 1 y quiero " : "Somos " + n + " y queremos ") + form.elements.momento.value + " el " + cuando + ". ¿Tienen lugar?";
    armado = true; burbuja.hidden = false; return true;
  }
  form.addEventListener("change", function () { if (armado) armar(); else revisar(); });
  form.addEventListener("submit", function (e) {
    e.preventDefault(); if (!armar()) return;
    var r = burbuja.getBoundingClientRect(), tope = innerHeight - 70; if (r.bottom > tope) scrollTo({ top: scrollY + r.bottom - tope + 16, behavior: quieto() ? "auto" : "smooth" });
  });

  /* VER SIN ANIMACIONES ------------------------------------------------- */
  var bq = doc.getElementById("quieto");
  function rotulo() { bq.textContent = quieto() ? "Ver con animaciones" : "Ver sin animaciones"; }
  bq.addEventListener("click", function () { var q = raiz.classList.toggle("quieto"); try { if (q) localStorage.setItem("potre-quieto", "1"); else localStorage.removeItem("potre-quieto"); } catch (e) {} rotulo(); });
  rotulo();

  /* ARRANQUE ------------------------------------------------------------ */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  llegoDeLaMesa = !!(history.state && history.state.hoja);
  ruta();
  var alCambiar = function () { destapar(); ruta(); }; if (ancha.addEventListener) ancha.addEventListener("change", alCambiar); else ancha.addListener(alCambiar);
})();
