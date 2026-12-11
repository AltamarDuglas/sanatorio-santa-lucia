# Pautas para las noches 3, 4 y 5

Las noches 1 y 2 ya siguen estas reglas. Las noches 3 a 5 todavía tienen el texto anterior y el juego las tapa con un «Continuará» (`ULTIMA_NOCHE` en `public/assets/solo.js`). Para abrir la noche 3, sube ese número.

## Reglas que no se rompen

1. **El celador está solo.** Nadie vivo entra al sanatorio. Ortega habla por radio y mamá por el celular o la línea interna. Vera, el papá de Inés y la monja solo dejan rastros: notas, objetos, voces grabadas y huellas. Ninguna carta debe decir «aparece alguien».
2. **Lo de hace cuarenta años nunca se nombra.** No pueden aparecer Armero, Tolima, volcán, avalancha, erupción ni Nevado. Sí valen las fechas 13 y 14 de noviembre, la arenilla gris en el vidrio, el olor a fósforo, el barro gris, el río que suena más que la lluvia, una emisora que pide calma («no hay motivo para salir de sus casas»), los niños anotados en un libro rojo, los traslados sin firma y el año corrido de 1985 a 1986. La prueba `las noches 1 y 2 son breves…` vigila esto; amplíala a cada noche que abras.
3. **Los textos son cortos.** La carta tiene como máximo 250 caracteres, dos o tres frases. El resultado, como máximo 160. La intro y el amanecer, como máximo 260. Ortega trata de «usted». Usa vocabulario colombiano: balde, casillero, celular, botar, voltear y bombillo.
4. **El susto se prepara.** Primero llega un resultado tranquilo y la lluvia baja. Después, a los 3 o 5 segundos, aparece una línea `late` con su sonido. Usa dos o tres por noche, nunca en cartas seguidas. Que haya momentos tranquilos de verdad para que el jugador baje la guardia.
5. **El sonido sale de la escena.** Cada carta nueva lleva su entrada en `SCENE_SFX` y `OUTCOME_SFX`. Si falta una grabación, conviene conseguirla en Freesound con licencia CC0 antes que sintetizarla.
6. **Cada noche tiene uno o dos acertijos.** Se resuelven con algo que el jugador ya vio u oyó: un número, un ritmo o un lado. Si se equivoca, se asusta; si se rinde, la carta sale por la derecha.

## Hilo de la historia (lo que el jugador va sabiendo)

| Noche | Lugar | Lo que se descubre | Rastro del papá (Anselmo Ruiz, celador en 1985) |
|---|---|---|---|
| 1 | Recepción | Hubo una niña 31, «Inés · 04», y una clave de golpes | Solo la voz de Inés: «mi papá dice…» |
| 2 | Pabellón | La cama 04 no está en el plano: la borraron | La pulsera y el dibujo de la escalera con un balde |
| 3 | Calderas | La niña bajó al Sector B por su zapato y el agua subió | Su balde, que vuelve solo al mismo peldaño, y su anillo en la caldera |
| 4 | Archivo y capilla | En la cinta, Ortega padre dice «ya va en otro carro». Corrieron el año para esconder el traslado | Su voz en la cinta del confesionario: «firmé sin mirar» |
| 5 | Sector B | La decisión: firmar, irse o anotar la verdad | Su uniforme mojado en la silla tres. El celador anterior a todos |

## Noche 3 · La caldera (propuesta)

- **Cambiar a otra cosa:** `n3_8` y `n3_cubo`, donde el papá aparece en persona. Debe quedar como un balde lleno en la escalera que vuelve a su sitio cada vez que lo mueves. Al lado, una linterna vieja encendida. `n3_cubo` puede ser su voz en el walkie: «La mandé abajo por el zapato…». La llave B aparece colgada del asa del balde. La prueba exige que `n3_cubo` R dé la `llave`.
- **Acertijo, el manómetro:** la aguja marca presión y hay que mantenerla entre dos rayas con tres pulsaciones a ritmo (corto, corto, largo). Si se pasa, revienta una tubería. Si se queda corto, la luz baja.
- **Acertijo, la marca de estatura:** en la pared hay rayas con fechas. La última, «I. R. 13-XI», está más baja que la anterior. La respuesta es la cama: quien recuerde el 04 abre el cajón de herramientas.
- **Susto diferido:** después de apagar la caldera queda el silencio y el agua goteando. Entonces, desde dentro de la compuerta, tres golpes cortos.
- **Fuera:** `n3_mateo` ya no existe.

## Noche 4 · Lo que se firmó (propuesta)

- **Cambiar a otra cosa:** `n4_8` y `n4_confesion`, donde está Sor Remedios. Deben quedar como treinta y una velas, una que no prende, y una grabadora dentro del confesionario. `n4_foto` no puede mostrar personas: la foto está velada y solo se distingue un zapato.
- **Acertijo, la cinta:** hay que rebobinar hasta el segundo exacto en que se oye la hebilla y contar los golpes antes de que Ortega llame por radio.
- **Acertijo, el año:** la lista dice 1986. La copia al carbón, si la tienes, dice 1985. Con la lista a contraluz hay que encontrar el renglón tachado.
- **Susto diferido:** el órgano se calla, todo queda en silencio y el tarareo sigue bajo el piso.

## Noche 5 · El Sector B (propuesta)

- **Cambiar a otra cosa:** `n5_8`, donde el celador le corta el paso al jugador. Debe quedar como el balde y el uniforme del papá en la escalera. Si sabes la verdad (`confesion` o `director`), lo dices en voz alta y el balde rueda escaleras abajo. `n5_bajar` no muestra a la niña: solo la cama 04 bajo el agua y una mano pequeña en la baranda, fuera de cuadro.
- **Acertijo final:** el libro rojo pide el renglón 31. Lo que el jugador conserva (copia, lista o tiza) le da los datos, y hay que escribirlos en el orden del formulario.
- Los finales `fijo`, `amanecer`, `a_medias` y `verdad` se mantienen. Solo hay que acortarlos.

## Imágenes

- Las noches 1 y 2 y las cartas comunes ya usan solo placas de `public/assets/sanatorio/`, en el mismo estilo: fotografía de compacta de 2004, luz ámbar, sombras verdes y sin personas.
- Para las noches 3 a 5, `Cartas.artFile` ya manda a placas las cartas que tenían personas. Faltan placas propias para el balde en la escalera, la compuerta de la caldera, la grabadora del confesionario, la marca de estatura y el Sector B con la cama 04 bajo el agua.
- Las fotos antiguas sin personas se pueden aprovechar con `python arte/placas/armonizar.py public/assets`, que las recorta a 4:3, ajusta la paleta y añade grano.

## Hacia un sanatorio en 3D

La maqueta `arte/noche-1/sanatorio.obj` ya modela el edificio completo, con recepción, patio, pabellón, calderas, Sector B y capilla. `camaras.json` guarda una cámara por toma. Hay dos caminos, de menor a mayor esfuerzo:

1. **Fotos sacadas de la maqueta (recomendado para empezar).** Cada carta tiene una cámara en `camaras.json`. `maqueta.py` la renderiza como referencia de encuadre y esa imagen se convierte en la placa final. Así, la ventana, la reja y el teléfono están siempre en el mismo lugar entre placas. Para cada carta nueva de las noches 3 a 5, primero se coloca la cámara en la maqueta y luego se encarga la placa.
2. **Un modo de cámara 3D dentro del juego.** Se carga la maqueta con three.js (formato `.glb`) en el área de la carta. El jugador gira la vista desde la posición del celador y toma la «foto» de la escena. Esa toma queda en el expediente como prueba. Esto encaja con la cámara del monitor y con los acertijos de mirar (el lado de los pasos o el papel en la reja). Requiere texturas y luz dentro de la maqueta, porque hoy es low poly y gris.
