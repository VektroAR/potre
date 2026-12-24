/* LA PÁGINA DEL CARTEL: el formulario, la impresión y el arranque del 3D.
   Lo que se escribe (también la clave del WiFi) queda en esta pantalla: no se guarda ni sale de acá. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, raiz = document.documentElement, botones = [].slice.call(document.querySelectorAll("[data-vista]"));
  var BASE = { web: "vektroar.github.io/potre", red: "Potre", clave: "acá va la clave" }, visor = null, espera = 0, MADERA = "madera.webp";
  var quieto = function () { return raiz.classList.contains("quieto"); };

  /* DATOS ------------------------------------------------------------ */
  $("d-web").value = BASE.web; $("d-red").value = BASE.red; $("d-clave").value = BASE.clave;
  function leer() { return { web: $("d-web").value.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "") || BASE.web, red: $("d-red").value.trim(), clave: $("d-clave").value.trim() }; }
  function sirve(d) { return !/\s/.test(d.web) && /^[^.\/]+(\.[^.\/]+)+(\/|$)/.test(d.web); }
  function mostrar() {
    var d = leer(), bien = sirve(d); $("aviso").textContent = bien ? "" : "Revisá la dirección: va sin espacios, como " + BASE.web + ".";
    if (bien) { $("tablita").innerHTML = Cartel.svg(d, 0, MADERA); if (visor) visor.arte(d); } return bien;
  }
  $("datos").addEventListener("input", function () { clearTimeout(espera); espera = setTimeout(mostrar, 160); });
  Cartel.letras().then(mostrar, mostrar);

  /* IMPRIMIR: dos por hoja, acostados, con 3 mm de más alrededor y marcas para cortar */
  function hoja(d) {
    var uno = Cartel.svg(d, Cartel.SANGRE, MADERA).replace("<svg ", '<svg width="106" height="156" '), rayas = "", cartel = function (y) {
      [[30, y + 3, -1, -1], [180, y + 3, 1, -1], [30, y + 103, -1, 1], [180, y + 103, 1, 1]].forEach(function (c) { rayas += "M" + (c[0] + c[2] * 4) + " " + c[1] + "h" + c[2] * 6 + "M" + c[0] + " " + (c[1] + c[3] * 4) + "v" + c[3] * 6; });
      return '<g transform="translate(183 ' + y + ') rotate(90)">' + uno + "</g>";
    };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 13.5 210 270">' + cartel(33) + cartel(151) + '<path d="' + rayas + 'M30 271h50M30 269.500v3M80 269.500v3" fill="none" stroke="#000" stroke-width=".2"/><text x="84" y="272.300" font-family="Asap" font-size="3.600">Si esta línea mide 5 cm, salió a tamaño real.</text></svg>';
  }
  $("datos").addEventListener("submit", function (e) { e.preventDefault(); clearTimeout(espera); if (!mostrar()) { $("d-web").focus(); return; } $("papel").innerHTML = hoja(leer()); setTimeout(function () { window.print(); }, 60); });
  addEventListener("beforeprint", function () { var d = leer(); if (sirve(d)) $("papel").innerHTML = hoja(d); });

  /* EL 3D ------------------------------------------------------------ */
  var actual = "mesa", sin3d = false;
  function elegir(n) {
    actual = n; botones.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-vista") === n)); }); guardarPista();
    if (visor) visor.vista(n); else if (sin3d) fotoFija(n);
  }
  function guardarPista() { $("pista").classList.add("fuera"); }
  /* Si el equipo no puede con el 3D, los mismos tres botones muestran fotos */
  function fotoFija(n) { [].slice.call(document.querySelectorAll("#fotos source")).forEach(function (s) { s.parentNode.removeChild(s); }); $("foto").className = "sola"; $("foto").src = "foto-" + n + ".webp"; }
  botones.forEach(function (b) { b.addEventListener("click", function () { elegir(b.getAttribute("data-vista")); }); });
  function traer(src) { return new Promise(function (bien, mal) { var s = document.createElement("script"); s.src = src; s.onload = bien; s.onerror = mal; document.body.appendChild(s); }); }
  function sinSuerte() { visor = null; sin3d = true; $("fotos").className = ""; $("mesa3d").classList.remove("lista"); $("pista").hidden = true; if (actual !== "mesa") fotoFija(actual); }
  function arrancar(presenta) {
    var c = $("mesa3d");
    return Visor.crear(c, { datos: sirve(leer()) ? leer() : BASE, quieto: quieto(), toque: guardarPista, suelto: function () { botones.forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); } }).then(function (v) {
      visor = v; c.classList.add("lista"); setTimeout(function () { if (visor) $("fotos").className = "tapada"; }, 900); if (actual !== "mesa") v.vista(actual); else if (presenta) { $("pista").hidden = false; setTimeout(v.presentar, 500); }
      if ("IntersectionObserver" in window) new IntersectionObserver(function (l) { v.activar(l[l.length - 1].isIntersecting); }).observe(c);
      /* si el equipo se queda sin memoria y suelta el 3D, vuelve la foto y se arma de nuevo una vez */
      c.addEventListener("webglcontextlost", function (e) { e.preventDefault(); sinSuerte(); if (arrancar.dos) return; arrancar.dos = true; var n = c.cloneNode(false); n.classList.remove("lista"); c.parentNode.replaceChild(n, c); setTimeout(function () { sin3d = false; arrancar(false).catch(sinSuerte); }, 800); });
    });
  }
  addEventListener("load", function () { if (!window.Promise || !window.WebGLRenderingContext) return sinSuerte(); Promise.all([traer("escena.js"), traer("visor.js")]).then(function () { return arrancar(true); }).catch(sinSuerte); });

  /* SIN ANIMACIONES --------------------------------------------------- */
  function rotulo() { $("quieto").textContent = quieto() ? "Ver con animaciones" : "Ver sin animaciones"; $("quieto").setAttribute("aria-pressed", String(quieto())); }
  $("quieto").addEventListener("click", function () { raiz.classList.toggle("quieto"); try { localStorage.setItem("potre-quieto", quieto() ? "1" : "0"); } catch (e) {} if (visor) visor.quieto(quieto()); rotulo(); }); rotulo();
})();
