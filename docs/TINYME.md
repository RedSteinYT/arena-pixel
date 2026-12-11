# TinyME — documento de diseño

> Estado: **diseño en curso** (aún no hay código). Este documento es la referencia para todo lo que
> se programe de los TinyME: si algo cambia, se cambia aquí primero.

## 1. Qué son

Los **TinyME** son una raza de pequeños **maestros del disfraz**. Todos son iguales por naturaleza:
cuerpo blanco, **sin cara**, mismo tamaño que un luchador estándar. Lo que los hace únicos es:

1. **Su disfraz**: ropa y accesorios que el jugador elige libremente (muchísimas piezas).
2. **Su estilo de pelea**: uno de 5, cada uno con animaciones propias en *todo*.

Como no tienen cara, **el cuerpo es la cara**: sus animaciones son más detalladas y exageradas que
las de cualquier otro luchador (anticipación, rebote, movimiento secundario, poses con carácter).

### Reglas de oro

- **Nada depende de la ropa.** Un TinyME desnudo (blanco, por defecto) pelea y se ve igual de bien
  que uno con el disfraz más loco. Ningún ataque, animación ni efecto usa una prenda.
- **Utilería:** todo objeto que usan al pelear (brocha, mazo, guitarra, sábana…) lo sacan de la
  nada al empezar el movimiento y lo guardan al terminar. La utilería se dibuja **encima** del
  disfraz y nunca lo reemplaza (excepción controlada: el Ultimate del Luchador, ver §3).
- **Nada en las manos.** Ninguna prenda ni accesorio se sostiene con las manos: las manos son de
  la utilería de los ataques. (Guantes sí: son prendas de la ranura *Manos*.)
- **No se puede cambiar el cuerpo.** Ni color de piel, ni rasgos, ni cara. Si quieres "otra cara",
  usa una **máscara** de la ranura *Cara*, y se nota que es una máscara (tira o elástico visible).
- **Un solo TinyME por navegador.** Viene por defecto (blanco, desnudo) y solo se puede
  personalizar, no se crean otros (ver §10).

## 2. Los 5 estilos

| Estilo | Juego | Emblema en la tarjeta |
|---|---|---|
| 🎭 **Pillo** | escapista: rápido, tramposo, señuelos | caja sorpresa con "?" |
| 🤼 **Luchador** | lucha libre: agarres, golpes pesados | cinturón de campeón |
| 🎨 **Pintor** | artista: pintura, manchas en el suelo, distancia media | paleta con manchas |
| 🧱 **Constructor** | obrero: bloques desde la grúa, andamios, golpes que agrietan | ladrillo con martillo cruzado |
| 🎸 **Rockero** | guitarra: ondas de sonido, ritmo | guitarra con rayo |

Los emblemas son **objetos**, nunca prendas (un casco de obra se confundiría con un casco puesto).

Cada estilo tiene **su set completo de animaciones**: reposo, caminar, correr, saltar, caer,
aterrizar, agacharse, escudo, esquivar, recibir golpe, salir volando, todos sus ataques, burla,
victoria, derrota y pose del menú. Cada estilo tiene además **su fondo propio** en el panel grande
de la selección de personaje.

## 3. Ataques rubí

Mismas reglas que todos: Comeback (≥100 %, un golpe rápido que puede fallar, una vez por vida) y
Ultimate (se carga ~3 s; empieza con un golpe y, si acierta, cinemática). Ninguno es KO directo.

### 🎭 Pillo — desconfiado y travieso
*Reposo:* mira a los lados, y a ratos se tapa "la cara" con las manos creyendo que así no lo ven.
- **Comeback — ¡SORPRESA!** Saca una caja de regalo, se mete de un salto y la caja sale disparada;
  él asoma con un puñetazo de resorte. Si falla: la caja se abre con confeti y queda en ridículo.
- **Ultimate — ¡TODOS SON PILLO!** Golpe inicial: sacude una sábana a cuadros como torero. Si acierta:
  la sábana **envuelve al rival** (inmóvil), aparecen 6 Pillos de cartón **pintados con su disfraz
  actual** que lo golpean por turnos; al final caen todos como fichas de dominó, el real hace una
  reverencia teatral y un "¡ta-dá!" con los brazos abiertos y da el último golpe.
  - **La sábana se arma desde la caja de colisión del rival** (ancho × alto), con piezas fijas de
    pixel art (tela a cuadros, pliegues, nudo arriba, puntas colgando). Nunca se dibuja sobre la
    silueta concreta de un personaje: a Coloso le toca un bulto enorme, a RedStein uno normal, y
    nada del personaje asoma por donde no debe.

### 🤼 Luchador — fanfarrón
*Reposo:* saca pecho, saluda a un público imaginario, flexiona los bracitos.
- **Comeback — ¡LAZO DE CAMPEÓN!** Carrera corta y clotheslínea. Si falla, se pasa de largo frenando.
- **Ultimate — SÚPER SUPLEX ESTELAR.** Golpe inicial: agarre en carrera. Si conecta: **se ocultan
  todas sus ranuras de cabeza** (*Cabeza* y *Cara*) y se pone la máscara de lucha (utilería); suena
  una campana, aparecen cuerdas de ring, rebota, sube con el rival fuera de pantalla y cae en un
  suplex que hace temblar la arena. Al terminar se quita la máscara y vuelven sus accesorios.

### 🎨 Pintor — soñador y dramático
*Reposo:* enmarca a los rivales con los dedos, da pinceladas al aire.
- **Comeback — ¡OBRA MAESTRA!** Brocha gigante, brochazo horizontal con estela de pintura. Si falla,
  la pintura chorrea y deja una mancha en el suelo.
- **Ultimate — ¡GALERÍA DE ARTE!** Golpe inicial: lanza un tarro de pintura. Si acierta: todo se
  congela, aparece un lienzo sobre el rival, lo pinta a brochazos rápidos, lo enmarca en dorado y
  el cuadro estalla en una lluvia de colores.
- **Colores:** cada brochazo/tarro toma un color **al azar entre los 7 del arcoíris**. El azar sale
  de una semilla basada en el **frame de la partida** (nunca `Math.random()`), para que en línea
  todos vean los mismos colores.

### 🧱 Constructor — trabajador y serio
*Reposo:* mide cosas con los dedos, se apoya en un martillo de utilería.
- **Comeback — ¡DEMOLICIÓN!** Mazo enorme de arriba abajo que agrieta el suelo. Si falla, el mazo
  queda clavado un instante y tiene que arrancarlo.
- **Ultimate — ¡OBRA EXPRÉS!** Golpe inicial: martillazo. Si acierta: levanta a toda velocidad un
  edificio de bloques encima del rival (andamio y grúa incluidos), pone una bandera en la cima,
  aprieta un detonador y el edificio se le derrumba encima en una nube de polvo.

### 🎸 Rockero — intenso y escandaloso
*Reposo:* mueve la cabeza al ritmo de la música, hace la señal de los cuernos.
- **Comeback — ¡ACORDE DE PODER!** Guitarra eléctrica, acorde brutal: onda corta y fortísima.
  Si falla, suena igual de fuerte pero no golpea nada.
- **Ultimate — ¡CONCIERTO FINAL!** Golpe inicial: guitarrazo. Si acierta: se apaga todo, aparecen
  reflectores y altavoces gigantes, toca un solo que lanza ondas, remata con salto y último acorde,
  y termina arrodillado con la guitarra en alto.
  - **La música de la arena se calla de golpe** al empezar (corte seco) y vuelve con fade al terminar.
  - El solo es un **efecto de sonido**, no música: respeta el volumen de efectos y llega a los
    invitados por el reenvío de efectos que ya existe.
- **Ritmo:** sus golpes pegan un poco más en el pulso de la música. El pulso se calcula por
  **frames de la partida** (no por el audio), idéntico en todas las pantallas.

## 3b. Especiales normales

Son movimientos **rápidos y muy frecuentes**: animaciones cortas, claras y legibles, sin
coreografías. Lo elaborado queda para el Comeback, el Ultimate y las ¡¡¡DUPLA!!!. El especial hacia
arriba es la recuperación de cada estilo.

| | Neutral | Lateral | Arriba | Abajo |
|---|---|---|---|---|
| 🎭 **Pillo** | **Cambiazo**: sacude la sábana; si lo golpean en ese instante deja un muñeco de cartón y aparece detrás del atacante con una patada | **Bomba de humo**: rueda a través del humo, intangible al empezar, golpecito al salir | **Caja sorpresa**: un resorte lo lanza arriba; la caja vacía cae y golpea abajo | **Cáscara**: deja una cáscara (una a la vez); el rival que la pisa resbala y cae, el Pillo la salta |
| 🤼 **Luchador** | **Agarre de comando**: corto, no se escuda; quebradora y lanzamiento hacia adelante | **Placaje**: embiste aguantando golpes débiles; si toca, derriba y estrella | **Desde la tercera cuerda**: espiral hacia arriba con los brazos abiertos, varios golpes | **Plancha**: en suelo cae de panza con onda a los lados; en el aire cae en picada y entierra |
| 🎨 **Pintor** | **Gota de pintura**: proyectil cargable (más carga, más grande); color del arcoíris con semilla | **Rodillo**: avanza dejando una franja **resbalosa** unos segundos | **Trazo veloz**: brochazo diagonal hacia arriba que lo impulsa y golpea | **Charco pegajoso**: los rivales caminan lento y solo dan saltitos diminutos dentro (pies pegados; el doble salto que sigue va a la mitad). Nunca se sale de la plataforma |
| 🧱 **Constructor** | **Bloque desde la grúa**: silba y cae un bloque de ladrillo delante (más lejos si lo carga); atraviesa plataformas finas, levanta al que está en el suelo y estrella hacia abajo al que está en el aire | **Carretilla**: embiste y los ladrillos se desparraman al chocar | **Andamio**: lo sube rápido y queda unos segundos como plataforma para todos | **Martillazo**: en suelo saltan escombros a ambos lados; en el aire cae con el martillo y entierra |
| 🎸 **Rockero** | **Acorde**: onda que crece al avanzar y se debilita con la distancia; más fuerte en el pulso | **Deslizada de rodillas**: arrastra al rival | **Salto de escenario**: un altavoz lo lanza arriba con un estallido que golpea cerca | **Amplificador**: retumba al ritmo unos segundos y empuja a los cercanos (uno a la vez) |

## 3c. Ataques en dupla

- Por ahora los TinyME **no tienen ¡¡¡DUPLA!!!** (técnica especial con animación propia): esas
  técnicas dependen de la pareja exacta de personajes y aún no hay ninguna con TinyME.
- Si un TinyME intenta una dupla con cualquier compañero (incluido otro TinyME), sale la
  **¡DUPLA! simple** por defecto, como cualquier pareja no compatible.
- Más adelante se podrán diseñar ¡¡¡DUPLA!!! para parejas concretas (p. ej. Constructor + Bloque).

## 4. Mascota

- Criatura pequeña que sigue al TinyME. **Solo decorativa**: sin colisión, no golpea ni la golpean.
- Su posición se calcula dentro de la simulación a partir de la de su dueño (igual en todas las
  pantallas).
- **Durante cualquier Ultimate Rubí en curso, todas las mascotas se esfuman** (puf de humo) y
  reaparecen al terminar.

## 5. Ranuras de personalización

Orden en el editor:

| # | Ranura | Qué va | Ejemplos |
|---|---|---|---|
| 0 | **Conjuntos** | disfraces completos ya pensados | Bombero, Surfista, Astronauta |
| 1 | **Cabeza** | sombreros, cascos, pelucas, gorros | gorra, casco de bombero, peluca afro |
| 2 | **Cara** | máscaras, gafas, bigotes postizos | máscara de hockey, gafas de sol |
| 3 | **Cuello** | bufandas, corbatas, collares | pajarita, collar de flores |
| 4 | **Torso** | camisas, chaquetas, armaduras, batas | sudadera, camisa hawaiana |
| 5 | **Manos** | guantes | guantes de cocina, guanteletes |
| 6 | **Piernas** | pantalones, shorts, faldas | calzoncillos de corazones, jean |
| 7 | **Pies** | zapatos, botas, sandalias | pantuflas de conejo, aletas |
| 8 | **Espalda** | capas, mochilas, alas, tablas | tabla de surf, capa, alas |
| 9 | **Mascota** | criatura que lo sigue | cuy, pollito, mini-dron |

Toda ranura puede quedar **vacía**.

### Conjuntos

- Un conjunto es **solo una receta**: una lista de piezas que ya existen en sus ranuras.
- **Cada pieza de un conjunto también aparece suelta en su ranura** (el casco de bombero está en
  *Conjuntos → Bombero* y también en *Cabeza*). Así se puede mezclar todo con todo.
- Un conjunto **no siempre llena las mismas ranuras**: el Surfista no lleva torso pero sí tabla en
  la espalda; el Astronauta lleva casco que tapa la cara, etc.
- **Al elegir un conjunto se vacían todas las ranuras de ropa** (1 a 8) y se ponen las piezas del
  conjunto. La **mascota se conserva**, salvo que el conjunto traiga una (p. ej. el Pirata trae loro).
- Elegir un conjunto no "bloquea" nada: después se puede cambiar cualquier pieza.
- Hay también **piezas sueltas** que no pertenecen a ningún conjunto (máscara de hockey, calzoncillos…).

### Variantes de color

Muchas piezas tienen **2 a 4 variantes de color** fijas, elegidas a mano para que se vean bien
(no hay selector de color libre). Ejemplo: gorra roja / azul / verde / negra.

## 6. Reglas de dibujo (para que todas las pantallas vean el mismo TinyME, píxel por píxel)

1. **Sin dibujo suave.** Nada de `arc`, curvas, escalado, rotación ni `drawImage` con suavizado.
   Las piezas de Cabeza, Cara, Cuello, Pies y Espalda son **matrices de píxeles fijas** con letras en vez
   de colores (`.` transparente, `l` luz, `m` base, `d` sombra, `k` sombra fuerte, más colores fijos).
   Las de Torso, Manos y Piernas siguen al esqueleto con **solo píxeles enteros** (`rect`, `px`, `pline`):
   la prenda se pinta fila por fila sobre el torso y las mangas/perneras van por la línea del brazo o la
   pierna. Todo sale de la paleta de la variante, así que el mismo código dibuja lo mismo en todas partes.
   (Código: `js/characters/tinyme_wardrobe.js` el sistema, `tinyme_catalog.js` las piezas.)
2. **Paletas cerradas.** Cada variante de color es una paleta numerada con sus matices definidos a
   mano. Sin colores libres.
3. **Sin azar sin semilla.** Si una pieza o efecto necesita variación, la semilla sale del código del
   TinyME o del frame de la partida.
4. **Esqueleto con anclajes.** Cada estilo define, **pose por pose**, dónde están cabeza, cuello,
   torso, cada mano y cada pie. Las piezas se pegan a esos anclajes (con variantes de frente y de
   perfil donde haga falta). Una pieza se diseña una vez y sigue todas las animaciones de los 5 estilos.
5. **Orden de capas fijo**, de atrás hacia adelante:

   ```
   espalda (parte trasera: capa, mochila, alas, tabla, cola)
   → brazo trasero (piel → manga del torso → guante)
   → cuerpo blanco (piernas, torso, cabeza)
   → piernas (prenda)
   → pies (prenda)
   → torso (prenda)
   → cuello
   → espalda (parte delantera, si tiene: tirantes de mochila, broche de capa)
   → cara
   → cabeza
   → brazo delantero (piel → manga del torso → guante)
   → utilería del ataque en curso
   ```
6. **Ocultar, nunca mezclar.** Si una pieza necesita tapar otra ranura, lo declara con una bandera
   en sus datos, y la otra ranura simplemente no se dibuja:
   - `tapaCara` (Cabeza): cascos integrales, cabeza de dinosaurio, casco espacial → no se dibuja *Cara*.
   - `largo` (Torso): batas, túnicas, vestidos → se dibuja encima de la parte alta de *Piernas*.
   - `sinMangas` (Torso): se ven los brazos blancos.
   - El Ultimate del Luchador oculta *Cabeza* y *Cara* mientras dura.
7. **Se pre-dibuja una vez.** Al cargar un TinyME se genera su hoja de sprites completa a partir del
   código y se guarda en caché; durante la pelea solo se copian esos sprites.

## 7. El código del TinyME

- Lo que viaja por la red y lo que se comparte es un **código de texto**, nunca la imagen.
- Contenido: `versión · (pieza + variante) por cada ranura · checksum`. El **estilo no va en el
  código**: se elige en cada pelea y viaja con la selección de personaje.
- Formato v1: `versión (4 bits) · 9 × (pieza 10 bits + variante 2 bits) · control (12 bits)` = 124 bits →
  25 letras en Base32 sin caracteres confusos (sin O/0, I/1): `TM-XXXXX-XXXXX-XXXXX-XXXXX-XXXXX`.
- **Los números de pieza son permanentes**: las piezas nuevas se agregan al final, nunca se reordenan
  ni se reutilizan números. Así un código viejo siempre dibuja lo mismo.
- **La versión** permite cambiar el formato más adelante sin romper códigos viejos.
- **Hash de verificación:** al dibujar un TinyME cada equipo calcula un hash de sus píxeles. En línea
  el anfitrión manda código + hash; si al invitado le sale otro hash, se detecta al instante.
- **Test de oro** (`pruebas/test_oro.html`, abrir con el servidor local): dibuja la base, cada conjunto,
  cada pieza en cada color y cada mascota, y compara el hash de sus píxeles con `pruebas/oro.json`.
  Si un cambio mueve un solo píxel de algo que ya existía, el test falla y dice qué pieza fue. Las piezas
  nuevas salen como «nuevo»; con el botón se descarga el `oro.json` actualizado para guardarlo.
- **Pruebas de integración** (`pruebas/test_tinyme.html`, ~80 s; `?f=texto` corre solo las que lo
  contienen). El código está en `pruebas/tiny_tests.js`, que se carga dentro del juego. Comprueba:
  - los 5 estilos completos (todas las ranuras, combo de rubí, Ultimate, poses, fondo y emblema), y
    que solo hay un TinyME en la rejilla;
  - que ni los estilos ni sus Ultimates usan `Math.random`;
  - que los códigos de disfraz van y vuelven iguales;
  - **nada depende de la ropa**: la misma pelea, desnudo o con 3 disfraces, da exactamente lo mismo;
  - todos los golpes en todas las arenas contra varios rivales, sin errores;
  - cada Ultimate contra 7 rivales, en arena ancha (Hielo) y estrecha (Balanza). Nadie sale de la
    plataforma, no hay KO directo, la mascota se esfuma, la cabeza vuelve y la música se calla y
    vuelve;
  - **en línea simulada**: anfitrión → mensajes JSON → invitado; lo que ve el invitado tiene que ser
    píxel por píxel lo del anfitrión, golpes y Ultimates incluidos;
  - las reglas de cada estilo (charco del Pintor, bloque y martillazo del Constructor, pulso y
    amplificador del Rockero, una cáscara del Pillo);
  - **con 3 y 4 jugadores** (todos contra todos y 2 contra 2, con TinyME y otros personajes):
    - golpes y el Ultimate de cada uno, sin errores;
    - los que no participan en un Ultimate se quedan quietos y todas las mascotas se esfuman;
    - nadie usa el Ultimate contra un compañero, y nada depende de la ropa;
    - en línea simulada el invitado ve lo mismo;
    - la ¡DUPLA! funciona con un TinyME agarrando, ayudando a agarrar o como víctima.
  - Ojo: en la Galería de Arte (Pintor) el lienzo se hace a la medida del rival, sombrero incluido.
    Por eso, durante esa cinemática el pintor sube más o menos la escalera. Al terminar, todo queda igual.
- **Prueba en línea real** (`pruebas/test_online.html`, ~8 min, necesita internet; `?solo=4` hace solo
  las rondas de 4). Son tres juegos conectados por PeerJS: anfitrión y 2 invitados. Cada invitado manda su
  TinyME, se cambia de ropa en la sala y juega con botones de verdad. Hay 5 rondas 1 contra 1 (cada
  estilo como anfitrión y como invitado) y luego 2 rondas de 4 jugadores con una CPU (todos contra
  todos y 2 contra 2). Sigue andando aunque el panel del navegador esté oculto. Se comprueba:
  - que los disfraces son los correctos (la CPU, uno al azar) y que se ve lo mismo en todas las pantallas;
  - que los Ultimates, los sonidos (acorde del Rockero incluido) y el silencio de la música llegan;
  - que no aparece el aviso «dibuja distinto el disfraz».

## 8. Pantalla de selección y HUD

- **Retratos de abajo (la lista de luchadores):** el TinyME aparece **siempre blanco, por defecto**.
  En línea todos ven la misma lista, así que no se dibuja ahí el disfraz de nadie.
- **Panel grande de arriba (el del jugador):** al elegir TinyME, se dibuja **con el disfraz de ese
  jugador**, con su animación y el fondo propio de su estilo. El estilo se elige ahí mismo.
- **Tarjeta de daño del HUD:** retrato de la cabeza blanca **con sus accesorios de Cabeza y Cara**,
  y en una esquina el **emblema del estilo**, con borde para leerse sobre cualquier color de tarjeta.

## 9. Catálogo (primera versión)

Meta: que sea **muy difícil** encontrar dos TinyME iguales. Con 9 ranuras y decenas de piezas cada
una, las combinaciones son miles de millones. Las piezas marcadas con ★ salen en algún conjunto;
el resto son sueltas.

### 9.1 Conjuntos (40)

**Oficios**
| Conjunto | Cabeza | Cara | Cuello | Torso | Manos | Piernas | Pies | Espalda | Mascota |
|---|---|---|---|---|---|---|---|---|---|
| Bombero | casco de bombero | — | — | chaqueta de bombero | guantes gruesos | pantalón de bombero | botas de goma | tanque de aire | — |
| Chef | gorro de chef | — | pañuelo de chef | chaqueta de chef | — | pantalón a cuadros | zuecos | — | — |
| Médico | gorro quirúrgico | mascarilla | — | bata (largo) | guantes de látex | pantalón quirúrgico | zuecos | — | — |
| Científico | — | gafas protectoras | — | bata de laboratorio (largo) | guantes de goma | pantalón de vestir | zapatos de charol | — | — |
| Detective | sombrero de detective | bigote postizo | — | gabardina (largo) | guantes de cuero | pantalón de vestir | zapatos de charol | — | — |
| Granjero | sombrero de paja | — | pañuelo | overol con tirantes | — | jean | botas de campo | — | pollito |
| Apicultor | sombrero con velo (tapaCara) | — | — | traje de apicultor | guantes gruesos | pantalón de apicultor | botas de goma | — | abejita |
| Obrero | casco de obra | gafas protectoras | — | chaleco reflectante | guantes de trabajo | jean | botas de seguridad | — | — |
| Marinero | gorro de marinero | — | pañuelo marinero | camisa marinera | — | pantalón campana | zapatos náuticos | salvavidas | — |
| Cartero | gorra de cartero | — | — | chaqueta de cartero | — | pantalón de vestir | zapatillas | bolsa de cartas | — |

**Aventura y fantasía**
| Conjunto | Cabeza | Cara | Cuello | Torso | Manos | Piernas | Pies | Espalda | Mascota |
|---|---|---|---|---|---|---|---|---|---|
| Astronauta | casco espacial (tapaCara) | — | — | traje espacial | guantes espaciales | pantalón espacial | botas lunares | mochila de oxígeno | mini-dron |
| Pirata | tricornio | parche | — | chaleco pirata | — | pantalón rasgado | botas altas | — | loro |
| Caballero | yelmo (tapaCara) | — | — | armadura | guanteletes | grebas | escarpes | escudo | — |
| Ninja | capucha ninja | máscara ninja | — | traje ninja | vendas | pantalón ninja | tabi | — | — |
| Samurái | kabuto | — | — | armadura samurái | — | hakama | sandalias de madera | — | — |
| Vikingo | casco con cuernos | barba postiza | — | chaleco de piel | brazales | pantalón de piel | botas de piel | escudo redondo | — |
| Vaquero | sombrero vaquero | — | pañuelo | chaleco vaquero | — | jean | botas con espuelas | — | — |
| Explorador | salacot | — | — | camisa de explorador | — | bermuda | botas de campo | mochila grande | — |
| Mago | sombrero de mago | barba postiza | — | túnica estrellada (largo) | — | — | sandalias | capa estrellada | búho |
| Rey | corona | — | gorguera | camisa de gala | guantes blancos | pantalón de gala | zapatos de charol | capa real | — |
| Hada | corona de flores | — | — | vestido de pétalos (largo) | — | — | zapatillas de ballet | alas de hada | mariposa |
| Superhéroe | — | antifaz | — | traje de héroe | guantes de héroe | mallas de héroe | botas de héroe | capa | — |
| Faraón | nemes | — | collar ancho | — | brazaletes dorados | falda egipcia | sandalias | — | gato |

**Monstruos y disfraces de fiesta**
| Conjunto | Cabeza | Cara | Cuello | Torso | Manos | Piernas | Pies | Espalda | Mascota |
|---|---|---|---|---|---|---|---|---|---|
| Dinosaurio | cabeza de dino (tapaCara) | — | — | mameluco de dino | — | pantalón de dino | patas de dino | cola de dino | — |
| Momia | vendas de cabeza | — | — | vendas de torso | vendas | vendas de piernas | — | — | — |
| Vampiro | peluca engominada | colmillos de plástico | cuello alto | traje de gala | guantes blancos | pantalón de gala | zapatos de charol | capa de vampiro | murciélago |
| Payaso | peluca de payaso | nariz roja | gorguera | traje de lunares | guantes blancos | pantalón de payaso | zapatones | — | — |
| Abeja | antenas | — | — | traje rayado de abeja | — | mallas negras | — | alas de abeja | — |
| Robot de cartón | caja-casco (tapaCara) | — | — | caja-torso | guantes de lata | tubos | latas | antena de cartón | — |
| Calabaza | calabaza (tapaCara) | — | — | sudadera naranja | — | pantalón negro | zapatillas | — | gato |
| Pijama | gorro de dormir | antifaz de dormir | — | pijama a rayas | — | pantalón de pijama | pantuflas de conejo | — | osito |

**Deportes y estilo**
| Conjunto | Cabeza | Cara | Cuello | Torso | Manos | Piernas | Pies | Espalda | Mascota |
|---|---|---|---|---|---|---|---|---|---|
| Surfista | — | gafas de sol | collar de flores | — | — | bañador floreado | sandalias | tabla de surf | — |
| Futbolista | — | — | — | camiseta de fútbol | — | short deportivo | chimpunes | — | — |
| Beisbolista | gorra de béisbol | — | — | camiseta de béisbol | guante de béisbol | pantalón de béisbol | chimpunes | — | — |
| Esquiador | gorro con pompón | gafas de esquí | bufanda larga | chaqueta acolchada | mitones | pantalón de nieve | botas de esquí | esquís | — |
| Buzo | careta de buceo | — | — | traje de neopreno | — | neopreno | aletas | tanque de buceo | pez |
| Rapero | gorra al revés | gafas de sol | cadena dorada | sudadera ancha | — | pantalón ancho | zapatillas altas | — | — |
| Estrella de rock | peluca larga | gafas de estrella | — | chaqueta de cuero | guantes sin dedos | pantalón con parches | botas | — | — |
| Elegante | sombrero de copa | monóculo | pajarita | frac | guantes blancos | pantalón de gala | zapatos de charol | — | — |

**Con sabor a casa**
| Conjunto | Cabeza | Cara | Cuello | Torso | Manos | Piernas | Pies | Espalda | Mascota |
|---|---|---|---|---|---|---|---|---|---|
| Andino | chullo | — | — | poncho | — | pantalón de bayeta | ojotas | — | llamita |
| Fan de RedStein | audífonos rojos | — | — | polera del canal (logo R) | — | jean | zapatillas rojas | mochila roja | — |

### 9.2 Piezas sueltas (además de las ★ de los conjuntos)

**Cabeza:** gorra, boina, bombín, sombrero de charro, gorro de fiesta, gorro con hélice, maceta con
flor, cono de tráfico, olla, balde, diadema con orejas de gato, orejas de conejo, cuernos de diablo,
aureola, peluca afro, peluca rubia larga, cresta punk, moño, pañuelo pirata, vincha deportiva,
corona de papel, gorro de Papá Noel, antenas de alien.

**Cara:** máscara de hockey, máscara de lucha libre, máscara de zorro, máscara tiki, máscara de
teatro (comedia), máscara de teatro (tragedia), máscara de gas, careta de soldador, gafas-nariz-bigote,
gafas redondas, gafas 3D, gafas de corazón, bigote de manubrio, barba de chivo, **cara de papel**
(una hoja con una carita dibujada, pegada con cinta).

**Cuello:** corbata, collar de perlas, medalla de oro, cascabel, collar de pinchos, estola de plumas,
lazo, silbato.

**Torso:** polo básico, camiseta a rayas, camisa hawaiana, sudadera con capucha, suéter navideño,
camiseta de tirantes, chaleco de punto, chaqueta vaquera, camiseta con estrella, chaleco salvavidas,
camisa de leñador, corsé de pirata, top de bailarina.

**Manos:** guantes de cocina, guantes de boxeo, garras de monstruo, anillos dorados, muñequeras,
guantes de esgrima.

**Piernas:** **calzoncillos de corazones**, jean rasgado, short, falda, falda escocesa, tutú,
pantalón de chándal, mallas de rayas, pantalón de cuadros escoceses, bermuda de playa.

**Pies:** zapatillas, chanclas, patines, botas de lluvia, tacones, calcetines solos (de colores),
pantuflas de garra, zapatos de duende (con punta enrollada).

**Espalda:** mochila escolar, alas de ángel, alas de murciélago, caparazón de tortuga, globo atado,
bandera, cohete de cartón, paraguas, espada de cartón, carcaj de flechas de goma, osito colgado.

**Mascotas:** pollito, gato, perrito, cuy, llamita, búho, loro, murciélago, mariposa, abejita, pez
(en pecera flotante), osito, mini-dron, fantasmita, slime, caracol.

## 10. A quién pertenece cada TinyME

- **El TinyME está ligado al navegador**, igual que el nombre que se cambia en la esquina superior
  derecha del menú de inicio. Se guarda en el navegador junto a ese nombre.
- **Partidas locales:** todos los que elijan TinyME en ese navegador (J1, J2, J3…) usan **el mismo
  disfraz**. Cada uno puede escoger **su propio estilo**: el estilo se elige en la selección de
  personaje para cada pelea y no forma parte del disfraz.
- **CPU local:** si una CPU elige TinyME, lleva el disfraz de ese navegador; su estilo sale al azar.
- **CPU en línea:** solo el anfitrión puede poner CPU, así que una CPU TinyME lleva **el TinyME del
  anfitrión** (su código viaja con la selección, como el de cualquier jugador). Ya no hace falta azar
  con semilla.
- **Jugador en línea:** lleva el disfraz de **su** navegador; su código viaja a los demás al entrar a
  la sala (ver §7).
- **Vistas previas con bots** (fondo del menú de inicio y selección de arena): **no salen TinyMEs**.
  Si algún día hiciera falta mostrar uno, sería siempre el TinyME **por defecto** (blanco, desnudo)
  y de estilo **Pillo**, para que ninguna pantalla tenga que adivinar qué disfraz dibujar.

## 10b. Recompensas de logros (V1 Update)

- Viven en `js/characters/tinyme_premios.js` y usan los id **500 en adelante** de cada ranura (permanentes, como todos).
- Cada pieza lleva `reward: '<id del logro>'` (ver `js/logros.js`). Los conjuntos de premio también (`Guardián de la Torre` → `senor`, `Dios de Rubí` → `dios`).
- `dios` además da dos premios que no son piezas: **KO de rubí** (`rubyKO()` en `js/game.js`, dibujo `drawRubyKO` en `js/art.js`; en línea viaja como `cfg.ruby` de cada jugador) y **Portada de rubí** (clase `rubyGod` en el `<body>`: título de gema con brillos y el sello «¡DIOS DE RUBÍ!»).

### Códigos secretos (contenido extra, aparte de los logros)
- Piezas con `def.code = 'id'` en `js/characters/tinyme_codigos.js` (ahí está `Codigos`: guardado en `arenaPixel.codigos`, solo la huella cyrb53 de cada código, nunca el texto). Se bloquean igual que las de logros (`Logros.itemLocked`), pero el aviso dice «código secreto»; no salen al azar ni cuentan para «Mi propio estilo».
- Se canjean con el botón del regalo junto al volumen de la portada (`js/codigos.js`, reutiliza el teclado `NickKb` con su propia config). Se escribe sin importar mayúsculas, espacios ni guiones.
- `v1` (V1 Update): Gorrito de fiesta (head 507), Insignia de pionero (neck 504), Corneta de fiesta (hands 503), Globos de fiesta (back 506), Capa de pionero (back 507), Cohetín (pet 505, `burlaLoop`: con la burla de su dueño da una vuelta y suelta confeti) y el conjunto «Fiesta de estreno».
- **Homenajes** (`js/characters/tinyme_homenajes.js`, piezas 600+): 10 conjuntos-disfraz de los youtubers de la infancia de RedStein (Germán Garmendia, Mikecrack, MrBeast, Top Manías, Biología desde Cero, Dross, El Bananero, Fernanfloo, Aquino y BobiCraft). Son cosas que los representan, nunca su cara. Sus códigos SÍ se muestran en el README (el de la V1 va escondido). Algunos tienen otra forma de escribirse (`h` puede ser una lista de huellas).
- En el editor, lo de un código sin canjear sale como silueta con candado y el nombre «???».
- El texto se normaliza: mayúsculas, sin tildes (la Ñ se queda) y solo letras y números; máximo 16 (lo que cabe en el teclado).
- Para añadir uno: calcula la huella con `Codigos._test.hash(Codigos.norm('TEXTO'))` y agrégalo a `LIST`.
- Hasta tener el logro: candado en el editor, no salen en «al azar», y un código que las traiga muestra «LO SIENTO. PERO ESTE CÓDIGO POSEE ACCESORIOS QUE AÚN NO HAS DESBLOQUEADO.» En línea, en cambio, todos las ven (el disfraz viaja como código).
- Se distinguen de la ropa normal: materiales propios (rubí, piedra de la Torre, oro, fuego, neón), casi todas animadas, y un destello blanco periódico. Todo sale de `animT` (nada de `Math.random`).
- Las mascotas pueden tener más de 2 cuadros y `fx` / `fxBack` (brillos delante y detrás).

## 11. Pendiente

- Hecho: TinyME base, estilo Pillo con sus ataques rubí, sistema de ropa por capas, código, editor
  (portada → 👕 TU TINYME), disfraz en la selección, el HUD, la pelea y en línea, los 10 conjuntos de **Oficios**,
  los 13 de **Aventura y fantasía** (capas que vuelan al correr, faldas, brazaletes…) y los 8 de
  **Monstruos y fiesta** (máscaras de dino, calabaza y caja que tapan la cara como un disfraz de verdad),
  los 8 de **Deportes y estilo** y los 2 de **Con sabor a casa** (Andino con chullo y poncho, Fan de RedStein
  con audífonos rojos y la polera de la R). Las piezas de Cabeza pueden tener una parte `behind` que se dibuja
  detrás de la cabeza (melena larga, el mechón lejano de la peluca de payaso).
- Hecho también: las **piezas sueltas** de §9.2 (~90: gorros, máscaras, gafas, collares, poleras, guantes,
  faldas, calzado y cosas para la espalda; algunas se mueven: hélice, aureola, globo, bandera, cohete).
  No se repitieron las que ya existían: la gorra (= gorra de béisbol), la peluca rubia larga (= peluca larga
  rubia), la sudadera con capucha y las zapatillas.
- Hecho también: las **16 mascotas** (`js/tinypets.js`): pollito, gato, perrito, cuy, llamita, osito, slime,
  caracol, búho, loro, murciélago, mariposa, abejita, pez en pecera, mini-dron y fantasmita. Siguen al dueño
  desde atrás (las voladoras flotan a la altura del hombro), no chocan con nada y se esfuman con un puf durante
  cualquier Ultimate Rubí, para volver al terminar. Varios conjuntos ya traen la suya (Pirata → loro, Mago → búho…).
- Hecho también: el **test de oro** (971 casos). Las 919 piezas y conjuntos que existían antes de las mascotas
  se dibujan idénticos a como se dibujaban antes.
- Hecho también: el estilo **Luchador** (`js/characters/tinyme_luchador.js`). Pesado y lento, gana con agarres:
  el especial neutro es un agarre de comando (rompe-espaldas), el lateral una embestida con armadura contra
  golpes débiles, el de arriba un giro desde la tercera cuerda y el de abajo una plancha (en el aire es un
  pincho). Ruby: **¡LAZO DE CAMPEÓN!** y el Ultimate **SÚPER SUPLEX
  ESTELAR** (se pone la máscara, sale un ring, rebota en las cuerdas, sube hasta las estrellas y clava al
  rival de cabeza en la lona con cuenta de tres). El ring siempre cabe sobre la plataforma. Fondo de selección:
  arena con pantalla gigante, público, focos y flashes.
- En la selección, los TinyME tienen una fila **◀ ESTILO ▶** para cambiar de estilo en cada pelea; la CPU
  elige uno al azar. Los agarres de comando usan `cmdGrab:'movimiento'` (al atrapar empieza ese movimiento).
- Hecho también: el estilo **Pintor** (`js/characters/tinyme_pintor.js`). Distancia media; siempre lleva su
  pincel (y la paleta en la otra mano). Gota de pintura cargable (mantener ESPECIAL), rodillo que deja una franja
  **resbalosa**, trazo veloz con estela de arcoíris y charco **pegajoso** (en el aire, la gota cae y se hace
  charco donde aterriza). Ruby: **¡OBRA MAESTRA!** (brocha gigante; si falla deja una mancha) y el Ultimate
  **GALERÍA DE ARTE** (cae un lienzo con caballete sobre el rival, lo pinta a brochazos con su retrato, lo
  enmarca en dorado y estalla en una lluvia de colores). Todos los colores salen de `g.frame` (iguales en línea).
  El lienzo se mide con los píxeles reales del rival en su pose de selección (sombreros, alas, máscaras,
  el tamaño de Coloso) y el retrato va a tamaño 1:1; con lienzos altos, el Pintor sube a una escalera de tijera.
  Fondo de selección: estudio en una buhardilla con la ventana al atardecer.
- Motor: **zonas en el suelo** (`g.zones`, `g.addZone`, `ZONE_DRAW`): quien pisa la zona de otro resbala
  (`fric`/`acc`) o va lento (`walk`/`jump`); se sincronizan en línea. `wait` = la zona aún va cayendo.
  La CPU pone trampas con `aiDown: 'tipo'` en su especial abajo.
- Hecho también: el estilo **Constructor** (`js/characters/tinyme_constructor.js`). Sólido y de golpes con
  martillo (los fuertes, con mazo); en reposo se apoya en el martillo y a ratos mide con los dedos. Bloque
  desde la grúa (silba, una mira amarilla marca el sitio y cae un bloque de 44 a 120 px delante según la carga;
  cae hasta la superficie señalada aunque haya plataformas finas en medio, 11 de daño, meteórico en el aire),
  carretilla que embiste y desparrama los ladrillos, andamio colgante que lo sube y queda ~5 s como plataforma
  para todos (uno cada 5 s; si no, un salto con el martillo en alto) y martillazo (en el suelo, cascotes a los
  dos lados; en el aire cae y **entierra** a quien esté en el suelo). Ruby: **¡DEMOLICIÓN!** (mazo enorme que
  agrieta el suelo; si falla, queda clavado y tiene que arrancarlo) y el Ultimate **OBRA EXPRÉS** (sale una grúa,
  levanta un edificio de bloques a la medida del rival, clava la bandera en la cima, aprieta el detonador y el
  edificio se derrumba en una nube de polvo). Fondo de selección: obra al atardecer con grúa y andamios.
- Motor: **plataformas temporales** (`g.addPlat`, en `STAGE.tplats`, `PLAT_DRAW`; `ty`/`rise` para que suban),
  **proyectiles que caen a un suelo concreto** (`p.landY`; al morir llaman a `PROJ_END[kind]`) y **enterrar** (golpe con `bury: frames` a quien está en el
  suelo: queda clavado, se dibuja hundido con un montón de tierra y sale de un salto). Todo se sincroniza en línea.
- La primera versión tenía una pared de 3 bloques como especial neutral; se quitó (casi no estorbaba en un
  juego donde todos saltan) y con ella el motor de paredes.
- Hecho también: el estilo **Rockero** (`js/characters/tinyme_rockero.js`), el último de los 5. Guitarra
  eléctrica en V dibujada píxel a píxel en cualquier ángulo (en bandolera, tocando o agarrada del mástil para
  los guitarrazos). Reposo: cabecea al ritmo y a ratos hace los cuernos. **Ritmo**: un pulso cada 30 frames de
  la partida; sus golpes normales pegan un 20 % más en el pulso (salen notas) y una notita sobre su cabeza marca
  el pulso. Acorde (onda que crece y se debilita: 8 de daño cerca, ~4 lejos; en el pulso, dorada y de 11),
  deslizada de rodillas (arrastra al rival por delante y lo lanza al final), salto de escenario (altavoz bajo
  los pies, estallido que golpea cerca, ~118 px de subida) y amplificador (retumba en cada pulso ~4 s y empuja a
  los rivales cercanos; uno a la vez; la CPU lo pone como trampa). Ruby: **¡ACORDE DE PODER!** (24 de daño;
  si falla suena igual) y el Ultimate **CONCIERTO FINAL** (la música se calla de golpe, se apaga todo,
  reflectores, dos torres de altavoces, solo de 20 notas con ondas, salto y último acorde, de rodillas con la
  guitarra en alto; la música vuelve con fundido). Fondo de selección: escenario de concierto.
- Motor: `PROJ_STEP[kind]` (proyectiles que cambian cada frame), `ZONE_STEP[kind]` (zonas con efecto propio),
  `ch.hitMul(a, g, h)` (multiplicador de daño por luchador; `h.noBeat` lo evita), `Music.hush(on)` (activado
  con `D.hush` en una técnica), sonidos de guitarra con distorsión (`Sfx.powerChord`, `gtrNote`…) y el gancho
  `mid` de `tinyDraw` (utilería entre el cuerpo y el brazo delantero).
- Los 5 estilos están hechos. Correr el test de oro tras cada cambio.
- El editor (👕 TU TINYME) tiene su propia escena: una **tienda de disfraces** (probador, estantes de sombreros,
  espejo con destello y tarima de terciopelo), para no confundirse con el fondo de ningún estilo. `drawSelectScene`
  acepta también una escena suelta `{ id, base, anim, platform }`. Las mascotas pueden llevar `spd` (el pez cambia de
  cuadro más despacio y ya no salta de un lado a otro de la pecera; su entrada del test de oro se actualizó).
