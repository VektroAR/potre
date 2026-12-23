/* LA CARTA: dibuja las secciones a partir de carta-datos.js, y maneja el buscador y el índice. */
(function () {
  "use strict";
  var P = window.POTRE, carta = P && P.carta, uno = P && P.uno, hojas = document.getElementById("hojas");
  if (!carta || !hojas) return;
  var nuevo = function (tipo, clase, texto) { var e = document.createElement(tipo); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; };
  /* Sin tildes ni mayúsculas, letra por letra: así "rucula" encuentra "Rúcula" y se puede marcar en el lugar justo. */
  var plano = function (t) { return t.toLowerCase().replace(/[áàä]/g, "a").replace(/[éèëê]/g, "e").replace(/[íìï]/g, "i").replace(/[óòö]/g, "o").replace(/[úùüû]/g, "u").replace(/ñ/g, "n").replace(/ç/g, "c"); };

  /* DIBUJAR ------------------------------------------------------------ */
  var filas = [], secciones = [];
  carta.forEach(function (s) {
    var hoja = nuevo("section", "hoja individual"), lista = nuevo("ul"), h = nuevo("h2", "", s.titulo);
    hoja.id = s.id; h.id = "h-" + s.id; hoja.setAttribute("aria-labelledby", h.id);
    hoja.appendChild(h);
    if (s.nota) hoja.appendChild(nuevo("p", "nota", s.nota));
    s.platos.forEach(function (p) {
      var li = nuevo("li"), nombre = nuevo("h3", "", p.nombre), desc = null;
      li.appendChild(nombre);
      if (p.precios.length === 1) li.appendChild(nuevo("b", "", P.pesos(p.precios[0].valor)));
      else if (!p.precios.length) li.appendChild(nuevo("span", "sin", "Consultar"));
      if (p.desc) { desc = nuevo("p", "desc", p.desc); li.appendChild(desc); }
      if (p.precios.length > 1) {
        var t = nuevo("p", "tamanos");
        p.precios.forEach(function (x) { var s2 = nuevo("span", "", x.tamano + " "); s2.appendChild(nuevo("b", "", P.pesos(x.valor))); t.appendChild(s2); });
        li.appendChild(t);
      }
      lista.appendChild(li);
      filas.push({ li: li, hoja: hoja, nombre: nombre, desc: desc, n: p.nombre, d: p.desc, plano: plano(p.nombre + " " + p.desc + " " + s.titulo) });
    });
    hoja.appendChild(lista); hojas.appendChild(hoja); secciones.push(hoja);
  });
  document.getElementById("nada").hidden = true;   /* por si ya había salido el aviso de que tardaba */

  /* ÍNDICE: el mismo en la columna de escritorio y en el panel del celular */
  P.todos("[data-indice]").forEach(function (caja) {
    var grupo = "", nav = null;
    carta.forEach(function (s) {
      if (s.grupo !== grupo) { grupo = s.grupo; caja.appendChild(nuevo("p", "grupo", grupo)); nav = nuevo(caja.tagName === "NAV" ? "div" : "nav"); if (nav.tagName === "NAV") nav.setAttribute("aria-label", grupo); caja.appendChild(nav); }
      var a = nuevo("a", "", s.titulo); a.href = "#" + s.id; nav.appendChild(a);
    });
  });
  var enlaces = P.todos(".carta-indice a");
  if ("IntersectionObserver" in window && enlaces.length) {
    var vista = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        enlaces.forEach(function (a) { var si = a.getAttribute("href") === "#" + e.target.id; a.classList.toggle("aca", si); if (si) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      });
    }, { rootMargin: "-30% 0px -65% 0px" });
    secciones.forEach(function (s) { vista.observe(s); });
  }

  /* BUSCADOR ----------------------------------------------------------- */
  var campo = document.getElementById("buscar"), nada = document.getElementById("nada"), cuantos = document.getElementById("cuantos");
  function marcar(e, texto, palabras) {
    if (!e) return;
    var base = plano(texto), cortes = [];
    palabras.forEach(function (w) { var i = base.indexOf(w); while (w && i >= 0) { cortes.push([i, i + w.length]); i = base.indexOf(w, i + w.length); } });
    e.textContent = "";
    if (!cortes.length) { e.textContent = texto; return; }
    cortes.sort(function (a, b) { return a[0] - b[0]; });
    var p = 0;
    cortes.forEach(function (c) { if (c[0] < p) return; e.appendChild(document.createTextNode(texto.slice(p, c[0]))); e.appendChild(nuevo("mark", "", texto.slice(c[0], c[1]))); p = c[1]; });
    e.appendChild(document.createTextNode(texto.slice(p)));
  }
  function buscar() {
    var texto = campo.value.trim(), palabras = plano(texto).split(/\s+/).filter(function (w) { return w.length > 1; }), total = 0, con = new Set();
    filas.forEach(function (f) {
      var si = palabras.every(function (w) { return f.plano.indexOf(w) >= 0; });
      f.li.hidden = !si; if (si) { total++; con.add(f.hoja); }
      marcar(f.nombre, f.n, si ? palabras : []); marcar(f.desc, f.d, si ? palabras : []);
    });
    secciones.forEach(function (s) { s.hidden = !con.has(s); });
    nada.hidden = total > 0;
    if (!total) nada.textContent = "No encontramos “" + texto + "” en la carta. Probá con otra palabra, por ejemplo un ingrediente.";
    cuantos.textContent = palabras.length ? (total === 1 ? "Un plato encontrado" : total + " platos encontrados") : "";
  }
  campo.addEventListener("input", function () {
    buscar();
    var barra = uno(".buscador"), tope = hojas.getBoundingClientRect().top - barra.getBoundingClientRect().bottom;
    if (tope < -4) scrollTo({ top: scrollY + tope - 22, behavior: "auto" });
  });
  document.getElementById("form-buscar").addEventListener("submit", function (e) { e.preventDefault(); campo.blur(); });
  /* Tocar una sección mientras hay una búsqueda activa la limpia: si no, llevaría a una hoja escondida. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-indice] a"); if (!a) return;
    if (campo.value) { campo.value = ""; buscar(); }
  });

  /* Si se llega con #seccion, las hojas recién existen ahora: hay que ir a mano. */
  function irAlAncla() { var id = decodeURIComponent(location.hash.slice(1)), s = id && document.getElementById(id); if (s) s.scrollIntoView({ behavior: "auto", block: "start" }); }
  if (location.hash) { irAlAncla(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(irAlAncla); }
})();
