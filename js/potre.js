/* POTRE RESTO BAR: comportamiento común a la portada y a la carta.
   Sin librerías. Cada bloque arranca solo si encuentra sus elementos en la página. */
(function () {
  "use strict";
  var doc = document, raiz = doc.documentElement;
  var uno = function (s, d) { return (d || doc).querySelector(s); };
  var todos = function (s, d) { return Array.prototype.slice.call((d || doc).querySelectorAll(s)); };
  var pesos = function (n) { return "$ " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };

  /* LA CARTA COMO DATOS ------------------------------------------------ */
  function leerCarta() {
    if (!window.CARTA) return null;
    return window.CARTA.secciones.map(function (s) {
      return {
        id: s.id, grupo: s.grupo, titulo: s.titulo, nota: s.nota || "",
        platos: s.platos.trim().split("\n").map(function (linea) {
          var p = linea.split("|").map(function (x) { return x.trim(); }), precios = [];
          if (p[1] && p[1] !== "-") p[1].split("/").forEach(function (t) {
            var m = t.trim().match(/^(.*?)\s*(\d+)$/);
            if (m) precios.push({ tamano: m[1], valor: +m[2] });
          });
          return { nombre: p[0], precios: precios, desc: p[2] || "" };
        })
      };
    });
  }
  var carta = leerCarta();
  window.POTRE = { carta: carta, pesos: pesos, uno: uno, todos: todos };

  /* Los precios de la portada salen de carta-datos.js. Si un plato tiene tamaños, se muestra el más grande. */
  if (carta) {
    var precio = {};
    carta.forEach(function (s) { s.platos.forEach(function (p) { if (p.precios.length && !(p.nombre in precio)) precio[p.nombre] = p.precios[p.precios.length - 1].valor; }); });
    todos("[data-precio]").forEach(function (e) { var v = precio[e.getAttribute("data-precio")]; if (v) e.textContent = pesos(v); });
    todos("[data-fecha-carta]").forEach(function (e) { e.textContent = window.CARTA.fecha; });
  }

  /* LO QUE SE SIRVE ---------------------------------------------------- */
  /* Cada .cosa entra una sola vez. La foto se pide antes de llegar y se espera a que esté lista: nunca aparece a medias. */
  function lista(img) {
    if (!img) return Promise.resolve();
    img.loading = "eager";
    var espera = new Promise(function (ok) { setTimeout(ok, 2500); });
    var foto = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    return Promise.race([foto, espera]);
  }
  var cosas = todos(".cosa");
  function poner(c, animar) {
    if (c.classList.contains("puesta")) return;
    c.classList.add("puesta");
    if (animar && !raiz.classList.contains("quieto")) c.classList.add("anima");
  }
  function visible(e) { var r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  if ("IntersectionObserver" in window) {
    var cerca = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { cerca.unobserve(e.target); todos("img", e.target).concat(e.target.tagName === "IMG" ? [e.target] : []).forEach(function (i) { i.loading = "eager"; }); } });
    }, { rootMargin: "1200px 0px" });
    var llega = new IntersectionObserver(function (es) {
      var turno = 0;
      es.forEach(function (e) {
        var c = e.target;
        if (e.isIntersecting) {
          llega.unobserve(c);
          var demora = turno++ * 90;
          lista(c.tagName === "IMG" ? c : uno("img", c)).then(function () { setTimeout(function () { poner(c, visible(c)); }, demora); });
        } else if (e.boundingClientRect.bottom < 0) { llega.unobserve(c); poner(c, false); }   /* se salteó: al subir ya está puesta */
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: .01 });
    cosas.forEach(function (c) { cerca.observe(c); llega.observe(c); });

    var prender = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting && e.boundingClientRect.bottom > 0) return;
        prender.unobserve(e.target);
        var luz = e.target;
        lista(uno("img", luz)).then(function () { luz.classList.add(luz.classList.contains("farol") ? "prendido" : "prendida"); });
      });
    }, { rootMargin: "0px 0px -38% 0px" });
    todos(".farol, .vista-prendida").forEach(function (l) { prender.observe(l); });
  } else {
    cosas.forEach(function (c) { poner(c, false); });
    todos(".farol").forEach(function (l) { l.classList.add("prendido"); });
    todos(".vista-prendida").forEach(function (l) { l.classList.add("prendida"); });
  }

  /* LA BARRA ----------------------------------------------------------- */
  var portada = uno("#inicio");
  if (portada && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { raiz.classList.toggle("arriba", es[0].isIntersecting); }, { rootMargin: "-35% 0px 0px 0px" }).observe(portada);
    var enlaces = todos(".barra-nav a");
    var secciones = enlaces.map(function (a) { return uno(a.getAttribute("href")); });
    var enVista = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) enlaces.forEach(function (a, i) { var si = secciones[i] === e.target; a.classList.toggle("aca", si); if (si) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secciones.forEach(function (s) { if (s) enVista.observe(s); });
  }

  /* EL ÍNDICE ---------------------------------------------------------- */
  var indice = uno("#indice"), abridores = todos("[aria-controls='indice']");
  if (indice) {
    var volver = null;
    var cerrar = function (foco) {
      if (indice.hidden) return;
      indice.hidden = true; raiz.classList.remove("trabado");
      abridores.forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
      if (foco !== false && volver) volver.focus();
    };
    abridores.forEach(function (b) {
      b.addEventListener("click", function () {
        volver = b; indice.hidden = false; raiz.classList.add("trabado"); b.setAttribute("aria-expanded", "true");
        uno(".indice-cerrar", indice).focus({ preventScroll: true });
      });
    });
    uno(".indice-cerrar", indice).addEventListener("click", cerrar);
    indice.addEventListener("click", function (e) { if (e.target === indice) cerrar(); else if (e.target.closest("nav a")) cerrar(false); });
    indice.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { cerrar(); return; }
      if (e.key !== "Tab") return;
      var f = todos("a, button", indice), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    addEventListener("resize", function () { if (innerWidth >= 1024) cerrar(false); });
  }

  /* ELEGIR LA PIZZA ---------------------------------------------------- */
  var sabores = uno("#sabores"), servida = uno("#servida");
  if (sabores && servida) {
    var pizzas = todos(".pizza", servida), actual = pizzas[0], pedido = 0;
    var cargar = function (p) {
      var i = uno("img", p);
      if (i.dataset.src) { i.srcset = i.dataset.srcset; i.src = i.dataset.src; delete i.dataset.src; }
      return i;
    };
    /* Cuando la sección está a la vista, las otras cuatro se piden de a una: al tocar, ya están. */
    if ("IntersectionObserver" in window) {
      var antes = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        antes.disconnect();
        pizzas.slice(1).reduce(function (cola, p) { return cola.then(function () { return lista(cargar(p)); }); }, lista(uno("img", pizzas[0])));
      }, { rootMargin: "200px 0px" });
      antes.observe(sabores);
    }
    sabores.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.getAttribute("aria-pressed") === "true") return;
      todos("button", sabores).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      /* En pantallas bajas la tabla puede haber quedado arriba: se la trae a la vista para que se vea lo que se sirve. */
      if (servida.getBoundingClientRect().top < -40) scrollTo({ top: scrollY + servida.getBoundingClientRect().top - 60, behavior: raiz.classList.contains("quieto") ? "auto" : "smooth" });
      var nueva = pizzas.filter(function (p) { return p.dataset.pizza === b.dataset.pizza; })[0], turno = ++pedido;
      lista(cargar(nueva)).then(function () {
        if (turno !== pedido) return;
        var vieja = actual; actual = nueva;
        pizzas.forEach(function (p) { p.classList.remove("llega", "sale", "cosa", "anima"); if (p !== vieja && p !== nueva) p.hidden = true; });
        nueva.hidden = false; void nueva.offsetWidth;
        if (raiz.classList.contains("quieto")) { vieja.hidden = true; return; }
        vieja.classList.add("sale"); nueva.classList.add("llega");
        vieja.addEventListener("animationend", function fin() { vieja.removeEventListener("animationend", fin); if (vieja !== actual) { vieja.hidden = true; vieja.classList.remove("sale"); } });
      });
    });
  }

  /* ¿CUÁNTOS SON? ------------------------------------------------------ */
  var form = uno("#consulta");
  if (form) {
    var vasos = uno("#vasos"), numero = uno("#personas"), menos = uno("#menos"), mas = uno("#mas"), fecha = uno("#fecha");
    var aviso = uno("#aviso"), burbuja = uno("#burbuja"), texto = uno("#mensaje");
    var TIPOS = ["pinta-200", "negroni-200", "cafe-rojo-240", "jarra-260", "pinta-200", "cafe-rojo-240", "negroni-200", "pinta-200"];
    var n = 0, MIN = 2, MAX = 24;
    var iso = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
    var hoy = new Date(), sabado = new Date(hoy); sabado.setDate(hoy.getDate() + ((6 - hoy.getDay() + 7) % 7 || 7));
    fecha.min = iso(hoy); fecha.value = iso(sabado);
    var poblar = function (k, animar) {
      k = Math.max(MIN, Math.min(MAX, k));
      while (vasos.children.length > k) vasos.removeChild(vasos.lastChild);
      while (vasos.children.length < k) {
        var s = doc.createElement("span"), i = new Image();
        i.src = "img/" + TIPOS[vasos.children.length % TIPOS.length] + ".webp"; i.alt = ""; i.width = 200; i.height = 200; i.decoding = "async";
        if (animar) s.className = "nuevo";
        s.appendChild(i); vasos.appendChild(s);
      }
      vasos.classList.toggle("muchos", k > 15);
      n = k; numero.textContent = k; menos.disabled = k <= MIN; mas.disabled = k >= MAX;
      if (!burbuja.hidden) componer();
    };
    var componer = function () {
      var m = uno("input[name=momento]:checked", form).value, p = (fecha.value || "").split("-");
      if (p.length !== 3 || fecha.value < fecha.min) { aviso.textContent = "Elegí un día, de hoy en adelante."; burbuja.hidden = true; return false; }
      var d = new Date(+p[0], +p[1] - 1, +p[2]);
      if (m === "cenar" && d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 31)) { aviso.textContent = "El 24 y el 31 de diciembre a la noche Potre cierra. Probá con otro día."; burbuja.hidden = true; return false; }
      aviso.textContent = "";
      texto.textContent = "Hola, Potre. Somos " + n + " y queremos " + m + " el " + d.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }).replace(",", "") + ". ¿Tienen lugar?";
      return true;
    };
    menos.addEventListener("click", function () { poblar((n || 4) - 1, false); });
    mas.addEventListener("click", function () { poblar((n || 4) + 1, true); });
    form.addEventListener("change", function () { if (!burbuja.hidden || aviso.textContent) componer(); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (componer()) { burbuja.hidden = false; if (burbuja.getBoundingClientRect().bottom > innerHeight) burbuja.scrollIntoView({ block: "center", behavior: raiz.classList.contains("quieto") ? "auto" : "smooth" }); }
    });
    if ("IntersectionObserver" in window) {
      var mesa = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        mesa.disconnect();
        if (raiz.classList.contains("quieto")) { poblar(4, false); return; }
        [2, 3, 4].forEach(function (k, i) { setTimeout(function () { if (n < k) poblar(k, true); }, 120 + i * 130); });
      }, { rootMargin: "0px 0px -20% 0px" });
      mesa.observe(vasos);
      numero.textContent = 4; n = 0;
    } else poblar(4, false);
  }

  /* Con mouse, lo que está sobre la mesa de la portada se corre apenas: da profundidad. */
  if (portada && window.matchMedia && matchMedia("(hover: hover) and (min-width: 1024px)").matches) {
    var capas = [[".portada-tabla", 7], [".portada-pinta", 12], [".papel-portada", 3], [".tenedor", 5], [".cuchillo", 5]].map(function (c) { return [uno(c[0]), c[1]]; }), mx = 0, my = 0, pend = false;
    portada.addEventListener("pointermove", function (e) {
      mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
      if (pend || raiz.classList.contains("quieto")) return;
      pend = true;
      requestAnimationFrame(function () { pend = false; capas.forEach(function (c) { if (c[0]) c[0].style.translate = (-mx * c[1]).toFixed(1) + "px " + (-my * c[1]).toFixed(1) + "px"; }); });
    }, { passive: true });
  }

  /* VER SIN ANIMACIONES ------------------------------------------------ */
  var quieto = uno("#quieto");
  if (quieto) {
    var rotulo = function () { quieto.textContent = raiz.classList.contains("quieto") ? "Ver con animaciones" : "Ver sin animaciones"; };
    quieto.addEventListener("click", function () {
      var si = raiz.classList.toggle("quieto");
      try { localStorage.setItem("potre-quieto", si ? "1" : "0"); } catch (e) {}
      rotulo();
    });
    rotulo();
  }
})();
