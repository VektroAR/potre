/* LA CARTA DE POTRE
   Es el único lugar donde se cambian platos y precios.

   Un plato por línea:      Nombre | precio | descripción
   Con tamaños:             Nombre | Chica 31000 / Grande 38000 | descripción
   Sin precio publicado:    Nombre | - | descripción
   Título dentro de una sección:   # Título | aclaración

   Fuente: carta digital del local (menu.maxirest.com/21822), leída el 23/12/2026. */
window.CARTA = {
  fecha: "23 de diciembre de 2026",
  secciones: [

    /* COMER */
    { id: "pizzas", tramo: "comer", titulo: "Pizzas a la parrilla", nota: "La especialidad de la casa.", foto: "pizza", platos: `
Arte Bar | Chica 31000 / Grande 38000 | Salsa de tomate, muzzarella, rúcula, jamón crudo, lluvia de nueces y almendras, aceitunas negras y aceite de oliva.
Potrerillo | Chica 31000 / Grande 38000 | Salsa de tomate, muzzarella, jamón cocido, palmitos, ananá, salsa golf, aceitunas y orégano.
Alemana | Media 20000 / Chica 31000 / Grande 38000
Palta y jamón crudo | Chica 31000 / Grande 38000 | Salsa de tomate, muzzarella, palta, jamón crudo, pimientos verdes, cebolla morada, aceitunas y orégano.
Cuatro quesos | Chica 31000 / Grande 38000 | Salsa de tomate, muzzarella, queso azul, tybo, parmesano, aceitunas y orégano.
Rúcula | Chica 31000 / Grande 38000 | Salsa de tomate, muzzarella, rúcula, parmesano, aceitunas negras y aceite de oliva.
Rúcula y cherry | Chica 31000 / Grande 38000 | Salsa de tomate, muzzarella, rúcula, tomates cherry, parmesano, pimienta negra y aceite de oliva.
Anchoas | Chica 31000 / Grande 38000 | Salsa de tomate, muzzarella, jamón cocido, anchoas, huevo duro, aceitunas y orégano.
Caprese | Chica 30000 / Grande 37000 | Salsa de tomate, muzzarella, tomates cherry, albahaca fresca, aceitunas negras y aceite de oliva.
Especial | Chica 30000 / Grande 37000 | Salsa de tomate, muzzarella, jamón cocido, morrones, aceitunas y orégano.
Napolitana | Chica 29000 / Grande 36000 | Salsa de tomate, muzzarella, tomate, provenzal, aceitunas y orégano.
Muzzarella | Chica 28000 / Grande 35000 | Salsa de tomate, muzzarella, aceitunas y orégano.
Fugazzeta | Chica 28000 / Grande 35000 | Muzzarella, cebolla salteada, aceitunas negras, ají molido y orégano.
Calabresa | Chica 31000 / Grande 32000 | Salsa de tomate, muzzarella, salame de la Colonia, aceitunas y orégano.` },

    { id: "carnes", tramo: "comer", titulo: "Carnes y pescados", foto: "carnes", platos: `
Plato alemán | 51000 | Tres salchichas alemanas distintas, chucrut, papas al natural con salsa tártara, pepinillos, mostaza y pancitos con kummel.
Bife Potrerillo | 39000 | Bife de chorizo con papas españolas, jamón crudo, huevo, pimientos y cebolla salteada.
Tomahawk de jabalí | 39000 | Con verduras asadas.
Bondiola agridulce | 37000 | De cerdo, con salsa de frutos rojos y papas españolas.
Osobuco de cerdo | 37000
Bife de chorizo | 35000 | Con papas fritas caseras y salsa criolla.
# Pescados
Salmón Potrerillo | 37000 | Salmón rosado a la plancha, tabule de cuscús, colchón de palta y salsa de naranja.
Trucha Potrerillo | 35000 | A la crema de martini con alcaparras, verduras salteadas y papas españolas.
Trucha al limón | 31000 | Con rúcula, pepinillos y papas al natural con salsa tártara.
Pacú | 31000 | Con papines salteados y puré de calabaza.` },

    { id: "pastas", tramo: "comer", titulo: "Pastas y goulash", foto: "pastas", platos: `
Goulash con spaetzle | 29000
Ravioles de cordero en su salsa | 29000
Tagliatelle Alta Vista | 29000 | Salteado de panceta, ajo y cebolla morada, con tomates cherry y rúcula.
Ravioles verdes | 22000 | De espinaca, jamón crudo y queso fontina.
Sorrentinos de jamón y queso | 22000
Tagliatelle al huevo | 21000
# Salsas
Carbonara | 9000 | Panceta, parmesano, crema, ajo y cebolla.
Cuatro quesos | 9000 | Muzzarella, fynbo, sardo y roquefort.
Parisienne | 9000 | Pollo, jamón cocido, champiñones y crema.
Champiñones | 9000
Mixta | 9000
Fileto | 8000
Crema | 8000` },

    { id: "minutas", tramo: "comer", titulo: "Milanesas, lomos y hamburguesas", foto: "minutas", platos: `
# Milanesas y supremas | Con guarnición.
Milanesa napolitana | 39000
Suprema napolitana | 39000
Suprema suiza | 39000 | Salsa blanca y parmesano gratinado.
Milanesa | 35000
Suprema | 35000
# Lomos
Súper lomo Arte Bar | 37000 | Dos bifes de lomo de 180 g, lechuga, tomate, jamón, queso, huevos, pimientos, cebolla salteada, panceta ahumada y papas fritas.
Lomo argento | 27500 | Bife de lomo de 180 g, lechuga, tomate, jamón, queso, huevo y papas fritas.
# Hamburguesas
Hamburguesa casera | 28000 | Lechuga, tomate, jamón, queso, huevo y papas fritas caseras.
Hamburguesa de cordero | 28000 | Cordero serrano, pan casero, queso, cebolla caramelizada y morada, espinaca y mostaza de Dijon. Con papas y batatas rústicas.
Hamburguesa big | 28000` },

    { id: "entradas", tramo: "comer", titulo: "Entradas y tablas", foto: "entradas", platos: `
Tabla de campo para cuatro | 61000 | Jamón crudo, bondiola, salame de la Colonia, leberwurst, lomo ahumado, quesos fynbo, tybo, azul y de cabra, escabeche de hongos y aceitunas.
Tabla de campo para dos | 38500
Tapas, tres a elección | 42000 | Mejillón al pil pil, vieiras parmesanas, mollejas salteadas, champiñón provenzal, langostinos al ajillo, lomo picante, papas al verdeo o papas bravas.
# Para picar
Langostinos rebozados | 26000 | Con mayonesa verde.
Rabas | 26000
Dedos de queso | 23000 | Muzzarella empanizada y frita, sobre salsa de tomates.
Provoleta | 21000 | Fundida, con hierbas, orégano y ají molido.
Alitas de pollo rebozadas | 19500
# Papas y batatas
Papas fritas con cheddar y panceta | 22000
Papas fritas con huevo | 22000
Papas bravas | 19500 | Papas rústicas con salsa picante.
Batatas con cheddar | 19500
Papas fritas | 19500` },

    { id: "sandwiches", tramo: "comer", titulo: "Sándwiches", foto: "sandwiches", platos: `
Gran Colo | 29000 | Croissant con salmón, queso crema con hierbas, cebolla encurtida, rúcula y sésamo. Con huevos revueltos y panceta, o rúcula y cherry.
Jamón crudo y rúcula | 29000 | Baguette tibia con manteca, jamón crudo, tomates secos y rúcula.
Bondiola | 29000
Primavera | 29000 | Pan integral, jamón cocido, queso, lechuga, tomate, huevo y papas fritas.
Orleans | 28000 | Pan casero de manteca, cerdo braseado, salsa tipo holandesa y huevos fritos. Con rúcula, pera, zanahoria y almendras.
Tostado con tomate | 23000 | En pan de miga, con jamón y queso.
Pancho alemán | 22000 | Salchicha alemana grillada con chucrut y mostaza.
Tostado | 21000 | En pan de miga, con jamón y queso.` },

    { id: "ensaladas", tramo: "comer", titulo: "Ensaladas", foto: "ensaladas", platos: `
Tabla de vegetales grillados | 34000 | Papa, batata, morrón, cebolla, zucchini, berenjena, zanahoria, tomate y zapallo, con chips de batata y mayonesa de tomates secos.
César | 26000 | Hojas verdes, parmesano, pan tostado, pollo y aderezo César.
De montaña | 26000 | Brie, hongos serranos hidratados en chardonnay, panceta crocante, tomates secos, almendras, rúcula y aderezo de zarzamoras.
De mar | 26000 | Pinchos de langostinos, ananá grillado con azúcar negra, hojas verdes, cebolla morada, pimientos y tomates cherry.
Tibia | 26000 | Pimientos, zucchini, zanahoria, cebolla y berenjena asados, con oliva y aceto en pan de campo.
De la Villa | 26000 | Pasta, tomates cherry, bocconcino, albahaca y aceitunas negras.
Siete elementos | 26000` },

    { id: "chicos", tramo: "comer", titulo: "Para chicos", foto: "chicos", platos: `
Milanesa con guarnición | 25000
Menú bebé con carne | 25000
Menú bebé con tallarines | 25000
Hamburguesa | 23000 | Casera, con cheddar y papas fritas.
Tiritas de pollo | 23000 | Rebozadas, con papas fritas.` },

    { id: "vegetariano", tramo: "comer", titulo: "Vegetariano y vegano", platos: `
Vegetariano completo | 25000 | Pan integral casero, caviar de berenjenas, lechuga, cherry, champiñones o rúcula, queso, huevo, chips de zanahoria y papas fritas caseras.
Hamburguesa vegetal | 25000 | De garbanzos, zanahoria, calabaza y morrones, en pan integral, con lechuga, tomate, huevo, queso, papas y batatas españolas.
Fajitas veganas | 25000 | Morrones, tomates secos, caviar de berenjenas con cherry, rúcula con semillas y chips de zanahoria.` },

    { id: "sin-tacc", tramo: "comer", titulo: "Sin TACC", nota: "Avisale siempre al personal que sos celíaco.", platos: `
Goulash | 29000
Pizza de roquefort | 28000
Tres empanadas | 24000 | De carne o de jamón y queso.
Canelones de verdura | 23000
Canelones de choclo | 23000
Postres | 12000
Colación Arte Bar | 10500 | Jamón, queso, yogur con frutas de estación y frutos secos, y alfajor de maicena.
Desayuno criollo | 10500
Cerveza | 9000
Alfajor | 4500 | De chocolate o de maicena.` },

    /* TOMAR */
    { id: "cervezas", tramo: "tomar", titulo: "Cervezas", nota: "La artesanal es de la casa. Preguntá qué variedades hay hoy.", foto: "cervezas", platos: `
Pinta Potre | 8000 | Cerveza artesanal.
Jarra Potre | 13000 | Cerveza artesanal.
Caja de dos artesanales | 13500
Patagonia, botella de 740 cc | 15000` },

    { id: "tragos", tramo: "tomar", titulo: "Tragos", foto: "tragos", platos: `
Negroni | 9100 | Gin, Campari y Carpano rosso.
Aperol spritz | 9100 | Aperol, espumante, soda y naranja.
Gin tonic | 9100 | Gin nacional con limón o pomelo.
Dry martini | 9100 | Gin, Martini dry, limón y aceitunas.
Mojito | 9100
Margarita | 9100
Caipirinha | 9100 | Limón, azúcar y cachaça.
Caipiroska | 9100 | Limón, azúcar y vodka.
Daiquiri | 9100 | De frutilla, durazno, ananá o limón.
Campari orange | 9100 | Campari con jugo de naranjas.
Absolut Campari | 9100 | Absolut pera, Campari y pomelo.
Sex on the beach | 9100 | Vodka, licor de durazno, jugo de naranja y granadina.
A day after beach | 9100 | Malibú, amaretto, jugo de naranjas y granadina.
Gancia batido | 9100
# Con helado
Bon o bon | 10000 | Helado de dulce de leche, ron y Baileys.
Lemon champ | 10000 | Helado de limón y champagne.
Dulce tentación | 10000 | Tía María cream, amaretto, helado de americana y chocolate rallado.
Scream | 10000 | Baileys, galletitas Oreo, helado de crema americana y chocolate rallado.
# En jarra
Clericó | 14000 | Vino blanco y frutas.
Clericó Potrerillo | 14000 | Vino blanco y frutos rojos.
# La medida
Malibú | 9000
Fernet Branca | 6800
Aperol, Cinzano o Gancia | 6800` },

    { id: "vinos", tramo: "tomar", titulo: "Vinos y espumantes", foto: "vinos", platos: `
Juan Cruz Navarro Torre, gran malbec | 39000
Durigutti, cabernet franc | 32000
Salentein Reserva, malbec o chardonnay | 25000
Escorihuela Gascón, malbec | 22000
Gascón Reserva, malbec | 22000
Santa Julia Reserva, malbec o cabernet | 19000
Cafayate Reserva, malbec o torrontés | 19000
Portillo, malbec o sauvignon blanc | 19000
Cañitas trivarietal | 19000
Cañitas María, chardonnay | 19000
Benjamín Nieto, chardonnay | 19000
Familia Gascón, chardonnay | 19000
Altos del Plata, chardonnay | 19000
Santa Julia, syrah rosé | 19000
Familia Gascón, malbec | 18000
Altos del Plata, malbec | 18000
Latitud 33, malbec, cabernet o chardonnay | 17000
Nieto Senetiner, malbec o merlot | 17000
Santa Julia, malbec o cabernet | 17000
Cafayate, cabernet o torrontés | 17000
Alambrado, malbec | 17000
Emilia, malbec o rosé | 17000
Cañitas Arabela, rosé | 17000
Santa Julia, chardonnay | 15000
Santa Julia, chenin dulce | 15000
Alaris, dulce cosecha | 15000
Santa Julia, tempranillo | 12000
Santa Julia malbec, botella de 3/8 | 11000
# Espumantes
Baron B brut nature | 66000
Baron B extra brut | 55000
Chandon extra brut | 32000
Chandon rosé | 29000
Nieto Senetiner brut nature | 28000
Mumm extra brut | 24000
Familia Navarro Torre extra brut, pinot noir | 17000
Chandon extra brut, 187 cc | 16000
Julia dulce natural | 15500` },

    { id: "sin-alcohol", tramo: "tomar", titulo: "Sin alcohol", foto: "sin-alcohol", platos: `
# Limonadas
Limonada Potre | Vaso 7000 / Jarra 14000 | Con jengibre y menta.
Limonada de frutos rojos | Vaso 7000 / Jarra 14000
Limonada | Vaso 6000 / Jarra 13000
# Licuados y jugos
Licuado Potrerillo | 9500 | Fruta de estación y jugo de naranjas.
Smoothie | 9500 | Maracuyá, arándanos, leche condensada, leche y semillas de amaranto.
Milkshake | 9500
Jugo de naranjas, copa | 9500
Licuado de agua, de leche o mixto | 9000
# Gaseosas y agua
Speed | 6500
Gaseosa de 350 cc | 6000
Agua mineral de 500 cc | 6000` },

    { id: "destilados", tramo: "tomar", titulo: "Whiskies y destilados", foto: "destilados", platos: `
# Whiskies
Jim Beam | 16000
Johnnie Walker Black Label | 12000
Johnnie Walker Red Label | 9800
Chivas Regal 12 años | 9800
Jameson | 9000
Old Smuggler | 7000
# Ron
Bacardi, blanco u oro | 9500
Havana Club, 3 años o añejo especial | 9500
Barceló, blanco o añejo | 9500
Malibú con coco | 7500
Captain Morgan | 6400
# Vodka
Absolut, saborizado | 9000
Smirnoff, saborizado | 6000
Nacional | 6000
# Gin
Bombay o Beefeater | 8500
Nacional | 6000
# Tequila y licores
Tequila José Cuervo Silver o Sauza | 8500
Amarula, Cointreau, Amaretto o Jägermeister | 7900
Tía María cream | 7500` },

    /* DULCE Y CAFÉ */
    { id: "desayunos", tramo: "dulce", titulo: "Desayunos y meriendas", foto: "desayunos", platos: `
Desayuno americano | 11500 | Café o té con leche, huevos revueltos, panceta y pancake con frutas y miel.
Tostón Potre | 11500
Desayuno saludable | 10500 | Infusión, tostadas de pan negro, queso untable, huevo y yogur.
Merienda alpina | 9500 | Submarino con cupcake de chocolate.
Desayuno criollo | 8500 | Café o té con leche, tostadas de pan casero, manteca y dulce.
Desayuno frutal | - | Frutas de estación, yogur con granola y café con leche.` },

    { id: "cafeteria", tramo: "dulce", titulo: "Cafetería", foto: "cafeteria", platos: `
Café | Chico 5000 / Jarro 5000 / Doble 7000
Café con crema | Chico 6000 / Jarro 6000 / Doble 7500
Capuchino | Chico 7000 / Doble 8500
# Especiales
Submarino | 8500
Café Potrerillo | 8200 | Baileys, licor de chocolate blanco, café, crema y canela.
Café Arte Bar | 8200 | Baileys, whisky, café, helado de dulce de leche, crema y chocolate rallado.
Irlandés | 8200 | Whisky irlandés, café, crema y canela.
Frapuccino | 8200 | Café, helado de chocolate, jalea de chocolate, canela y crema chantilly.
# Además
Té | 5000
Promo de yogur | 5000` },

    { id: "pasteleria", tramo: "dulce", titulo: "Pastelería", foto: "pasteleria", platos: `
Selva negra | 13000 | Bizcochuelo de chocolate con crema y guindas.
Torta Potrerillo | 13000 | Capas de brownie con crema de dulce de leche.
Rogel | 13000
Strudel | 13000
Streusel de manzanas | 13000
Cheesecake de vainilla | 13000 | Con frutos rojos.
Tarta de queso a la naranja | 13000 | Con dulce casero de naranjas y frutos secos.
Lemon pie | 13000
Key lime pie | 13000
Torta de avellanas | 13000
Mousse de chocolate y frambuesa | 13000
Marquise de chocolate | 13000
Tarteleta de ricota | 13000
Torta de chocolate y maracuyá | 11000
Carrot cake | 10000 | Torta de zanahoria rellena de queso crema alimonado.
Cremosa de naranja | 10000` },

    { id: "postres", tramo: "dulce", titulo: "Postres", foto: "postres", platos: `
Helado Potrerillo | 18000 | Tres bochas con frutos secos, frutos rojos y salsa de chocolate.
Morocha ácida | 18000 | Brownie, helados de frutilla y de limón, frutos rojos, salsa de chocolate y frutos secos.
Copa de frutos rojos | 16000 | Merengue, crema chantilly y frutos rojos.
Tiramisú | 13000
Copa de maracuyá y chocolate | 13000 | Mousse de los dos sabores.
Degustación en shots | 13000
Flan casero | 12000
Mousse de chocolate | 12000
Macedonia de frutas con helado | 12000
Crème brûlée de naranja | 11000 | Con un toque de frutos rojos.
Macedonia de frutas | 11000
Dos bochas de helado | 11000 | Frutilla, vainilla, dulce de leche, chocolate, crema americana o limón.` }
  ]
};
