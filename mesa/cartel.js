/* EL CARTEL DE MESA: una tablita de 10 x 15 cm marcada a fuego.
   Arriba, el logo y la pregunta, igual que en la entrada de la carta; al medio, el código adentro del mismo aro del logo;
   abajo, la dirección para escribir a mano y el WiFi.
   Se arma una sola vez como lista de piezas, en milímetros, y sale de dos maneras:
     Cartel.svg(datos)            vectores, para imprimir
     Cartel.pintar(ctx, datos, k) sobre un lienzo de k píxeles por milímetro, para la vista en 3D
   datos: { web, red, clave } */
var Cartel = (function () {
  "use strict";
  var ANCHO = 100, ALTO = 150, SANGRE = 3, TINTA = "#1c0a02", ALTA = "Grenze", TEXTO = "Asap";
  var lapiz = document.createElement("canvas").getContext("2d");
  function anchoDe(t, cuerpo, peso, familia) { lapiz.font = peso + " 200px " + familia; return lapiz.measureText(t).width / 200 * cuerpo; }
  function direccion(web) { return "https://" + web.replace(/^https?:\/\//, "") + (/\/$|\/.*\.|\?/.test(web) || web.indexOf("/") < 0 ? "" : "/"); }

  function piezas(d) {
    var p = [], trazo = function (que, x, y, k) { p.push({ d: que, x: x, y: y, k: k }); };
    var texto = function (t, x, y, cuerpo, peso, familia, lado) { p.push({ t: t, x: x, y: y, cuerpo: cuerpo, peso: peso, familia: familia, lado: lado || "start" }); };
    var L = 41; trazo(LOGO.aro, 7, 7.5, L / 1000); trazo(LOGO.nombre, 7, 7.5, L / 1000); trazo(LOGO.restobar, 7, 7.5, L / 1000);
    texto("¿Qué van", 52, 21, 11.3, 700, ALTA); texto("a comer?", 52, 31.4, 11.3, 700, ALTA);
    texto("Apuntá la cámara", 52.3, 38.6, 4.7, 400, TEXTO); texto("y mirá la carta.", 52.3, 44.2, 4.7, 400, TEXTO);

    /* El código: oscuro sobre claro y con aire alrededor. El aro queda lejos de las esquinas para que se lea fácil */
    var D = 80, ax = 10, ay = 51.5, lado = 44.5, cx = ax + D * .494, cy = ay + D * .468, q = codigoQR(direccion(d.web), "M"), s = "", x, y, n;
    trazo(LOGO.aro, ax, ay, D / 1000);
    for (y = 0; y < q.lado; y++) for (x = 0; x < q.lado; x++) { if (!q.oscuro(x, y)) continue; n = 1; while (q.oscuro(x + n, y)) n++; s += "M" + x + " " + y + "h" + n + "v1h-" + n + "z"; x += n; }
    trazo(s, cx - lado / 2, cy - lado / 2, lado / q.lado);
    texto("La carta", ax + D * .46, ay + D * .955, 9.6, 700, ALTA);

    var hayRed = !!(d.red || d.clave), yw = hayRed ? 139.4 : 142.6;
    texto(d.web, 50, yw, Math.min(6.8, 84 / anchoDe(d.web, 1, 600, ALTA)), 600, ALTA, "middle");
    if (hayRed) { var w = "WiFi " + [d.red, d.clave && "clave " + d.clave].filter(Boolean).join(", "); texto(w, 50, 145.4, Math.min(4.4, 84 / anchoDe(w, 1, 400, TEXTO)), 400, TEXTO, "middle"); }
    return p;
  }

  var limpio = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }, r = function (v) { return +v.toFixed(3); };
  /* fondo: dirección de la foto de la madera, o nada para dejar solo la tinta */
  function svg(d, sangre, fondo) {
    sangre = sangre || 0; var w = ANCHO + sangre * 2, h = ALTO + sangre * 2;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + -sangre + " " + -sangre + " " + w + " " + h + '" role="img" aria-label="Cartel de mesa de Potre: código para ver la carta, dirección y WiFi">' +
      (fondo ? '<image href="' + fondo + '" x="' + -sangre + '" y="' + -sangre + '" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMid slice"/>' : "") + piezas(d).map(function (e) {
        return e.d ? '<path fill="' + TINTA + '" fill-rule="evenodd" transform="translate(' + r(e.x) + " " + r(e.y) + ") scale(" + (+e.k.toFixed(6)) + ')" d="' + e.d + '"/>'
          : '<text x="' + r(e.x) + '" y="' + r(e.y) + '" font-family="' + e.familia + '" font-weight="' + e.peso + '" font-size="' + r(e.cuerpo) + '" fill="' + TINTA + '" text-anchor="' + e.lado + '" style="font-variant-numeric:lining-nums">' + limpio(e.t) + "</text>";
      }).join("") + "</svg>";
  }
  function pintar(x, d, k) {
    x.fillStyle = TINTA; piezas(d).forEach(function (e) {
      x.save();
      if (e.d) { x.translate(e.x * k, e.y * k); x.scale(e.k * k, e.k * k); x.fill(new Path2D(e.d), "evenodd"); }
      else { x.font = e.peso + " " + e.cuerpo * k + "px " + e.familia; x.textAlign = e.lado === "middle" ? "center" : "left"; x.fillText(e.t, e.x * k, e.y * k); }
      x.restore();
    });
  }
  function letras() { return document.fonts ? Promise.all(["700 40px Grenze", "600 40px Grenze", "400 40px Asap"].map(function (f) { return document.fonts.load(f, "Aá¿"); })) : Promise.resolve(); }
  return { ANCHO: ANCHO, ALTO: ALTO, SANGRE: SANGRE, TINTA: TINTA, svg: svg, pintar: pintar, letras: letras, direccion: direccion };
})();
