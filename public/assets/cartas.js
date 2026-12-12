// El Turno Nocturno · contenido del juego (noches, cartas y finales).
// Las barras van de 0 a 100. Si una llega a 0 o a 100, el celador no termina el turno.
// Tono: el celador está solo. Los vivos solo llegan por la radio o el teléfono; lo demás son rastros.
// Lo que pasó en noviembre de hace cuarenta años nunca se nombra: se insinúa con fechas, arenilla gris, barro y una radio vieja.
// late: un segundo golpe que llega cuando el resultado ya parece tranquilo (ver LATE_SFX en solo.js).
(function (root) {
"use strict";

const nights = [
 {n:1,name:"La reja",place:"Recepción",art:"intro-1",
  intro:"13 de noviembre. Te contrataron de celador por cinco noches en el Santa Lucía, un sanatorio cerrado hace años. Vas a estar solo. Antes de salir, mamá te puso en la mano un recibo viejo: «Ruta del amanecer · 30 pasajeros». Al dorso, con su letra: «Eran 31».",
  dawn:"A las seis dejas las llaves en el buzón. Frente a la reja espera una buseta vieja. El letrero dice «Ruta del amanecer», como el recibo de mamá. No la oíste llegar. En la última ventana alguien limpió el vaho por dentro. Muy abajo."},
 {n:2,name:"Treinta camas",place:"Pabellón de camas",art:"intro-2",
  intro:"Ortega te manda al pabellón: treinta camas de hierro en dos filas y un escritorio al fondo. En la pared cuelga un plano viejo con los números de cada cama. Lo miras una vez y algo no te cuadra. Todavía no sabes qué.",
  dawn:"A las seis cuentas otra vez: treinta. La 04 tiene la sábana arrugada, como si alguien acabara de levantarse. Debajo hay un boleto de buseta con un dibujo a lápiz: una figura pequeña, un balde y una escalera que baja al agua."},
 {n:3,name:"La caldera",place:"Sala de calderas",art:"intro-3",
  intro:"Reconoces la escalera del dibujo. Baja a la sala de calderas y, más abajo, a una puerta con un letrero torcido: «Sector B». En la pared hay una marca de estatura con dos iniciales. I. R.",
  dawn:"La bomba de agua arranca sola. En la rejilla queda una tira de papel carbón. A contraluz se leen dos palabras al revés: «Traslado cancelado»."},
 {n:4,name:"Lo que se firmó",place:"Archivo y capilla",art:"intro-4",
  intro:"Mañana vienen por las cajas del archivo. En la de 1986 hay una cinta con la voz de mamá. Pregunta si debe esperar a una niña. Alguien contesta: «Ya va en otro carro». Detrás se oye una hebilla contra un vidrio.",
  dawn:"En tu casillero aparece una llave pequeña. Abre el cajón donde Ortega guarda el libro rojo del Santa Lucía. La cubierta tiene una marca redonda, como de hebilla."},
 {n:5,name:"El Sector B",place:"Sótano inundado",art:"intro-5",
  intro:"Último turno. En el libro rojo, bajo las firmas de los celadores, hay una hoja de traslados: treinta renglones y uno raspado con cuchilla. Por la radio, mamá pregunta si ya puede arrancar. Esta vez tú decides cuándo sale la buseta.",
  dawn:""}
];

// Finales. Los de barra cortan el turno: llega otro celador. Los de historia cierran la partida.
const endings = {
 luz0:{title:"A oscuras",art:"end-luz0",text:"Se fundió el último bombillo. En lo negro oíste una rueda acercarse, chirriando una vez por vuelta. En la mañana, tu silla estaba vacía y la cama 04, hecha, con un bulto de tu tamaño bajo la sábana."},
 luz100:{title:"Sobrecarga",art:"end-luz100",text:"Lo prendiste todo. El tablero estalló y, por un segundo, el monitor mostró las treinta y una camas ocupadas. Una era la tuya."},
 nervios0:{title:"Demasiada calma",art:"end-nervios0",text:"Estabas en tanta calma que cerraste los ojos. Te despertó una sábana mojada sobre la cara y una voz que te tachaba de una lista: «Todos afuera»."},
 nervios100:{title:"Pánico",art:"end-nervios100",text:"Saliste corriendo. La puerta principal daba al pasillo del sótano. La abriste otra vez: sótano. Y otra. El agua ya te llegaba a la cintura."},
 puertas0:{title:"Puertas abiertas",art:"end-puertas0",text:"Lo dejaste todo abierto. En la mañana encontraron el puesto vacío, la silla mirando a la escalera y unas huellas descalzas que bajaban. Solo bajaban."},
 puertas100:{title:"Bajo llave",art:"end-puertas100",text:"Cerraste cada puerta, cada ventana, cada rejilla. Ya no podía entrar nada. Tampoco salir. El agua ya estaba adentro."},
 empresa0:{title:"Despedido",art:"end-empresa0",text:"Ortega te despidió por radio: «Deje el uniforme en la silla». Al otro día, el celador nuevo encontró tu uniforme doblado en la silla tres. Mojado."},
 empresa100:{title:"Contrato indefinido",art:"end-empresa100",text:"Ortega te hizo fijo antes de tiempo. Firmaste. Era indefinido de verdad: sigues en la silla, mirando el monitor, mucho después de que se pudra la madera."},
 fijo:{title:"Otro nombre en el libro",art:"end-fijo",final:true,text:"Firmas. La tinta cruza la hoja y borra el renglón de abajo. En la radio suena tu voz diciéndole a mamá que arranque, que la niña va en otro carro. La buseta sale. Tú te quedas en la silla tres. A las once de la noche te vuelven a entregar las llaves."},
 amanecer:{title:"Turno cumplido",art:"end-amanecer",final:true,text:"Sales a las seis sin firmar. En casa, mamá alisa el recibo de la ruta con la palma. «¿Y cómo se llamaba?». Abres la boca. Del otro lado de la ventana, algo metálico toca el vidrio tres veces. Esperas el último golpe."},
 a_medias:{title:"La verdad, sola",art:"end-a_medias",final:true,text:"Reconstruyes el renglón 31. Por fin mamá sabe el nombre de la niña que faltaba y pone un aviso en la terminal. A la mañana siguiente la llaman de un teléfono sin servicio. Una voz pequeña pregunta si todavía la puede pasar a recoger."},
 verdad:{title:"Inés Ruiz, cama 04",art:"end-verdad",final:true,text:"Escribes «Inés Ruiz, cama 04. Pendiente de traslado». Esta vez esperas. Inés sube de tu mano, golpea el vidrio de la buseta con la hebilla y mamá abre la puerta. Solo cuando la ves sentada completas la línea: «06:00 · Salieron treinta y una personas»."}
};

// Atajo para escribir cartas.
const card=(id,o)=>({id,...o});

const cards = [
// ── Comunes ─────────────────────────────────────────────
card("relevo",{device:"radio",n:0,free:true,who:"Ortega · radio",art:"relevo",snd:"relay",
 text:"«Usted cubre a {anterior}», dice Ortega. «No pregunte. Dejó las llaves en el escritorio y el uniforme doblado en la silla».",
 L:{l:"¿Qué le pasó?",fx:{nervios:4},r:"«Nada. Se fue antes de las seis. Aquí nadie aguanta la primera semana»."},
 R:{l:"Empezar la ronda",fx:{empresa:6},r:"«Así me gusta. Cualquier cosa, me llama por esta radio»."}}),

card("g_cafe",{n:0,who:"Máquina de café",art:"g_cafe",snd:"cafetera",
 text:"La máquina de café suelta un vaso sola. Está lleno de agua tibia y turbia, con arenilla gris en el fondo.",
 L:{l:"Probarla",fx:{nervios:-18,luz:-4},r:"Sabe a tierra mojada. Te calma, y no sabes por qué."},
 R:{l:"Botarla",fx:{nervios:2},r:"La echas al lavamanos. El agua no baja. Se queda quieta en el fondo, aunque el tubo está destapado."}}),

card("g_camara",{n:0,who:"Cámara 3",art:"g_camara",snd:"relay",
 text:"La cámara 3 muestra tu escritorio desde atrás. Sobre tu silla hay una mancha oscura que no estaba. No se mueve con la estática.",
 L:{l:"Voltear despacio",fx:{nervios:18},r:"La silla está vacía. Todavía gira un poco. El asiento está mojado."},
 R:{l:"Apagar el monitor",fx:{luz:-8,nervios:2},r:"La pantalla se queda negra. Respiras.",late:{text:"En el vidrio negro está tu reflejo. Y, a tu lado, una mancha más baja que no se va.",cue:"aliento"}}}),

card("g_madre",{device:"telefono",n:0,who:"Mamá · línea interna",art:"g_madre",snd:"phone",
 text:"Mamá te llama a la línea interna. Oyes el agua del lavaplatos de su cocina. Entonces ves el cable del teléfono rojo: termina en dos hilos pelados sobre la mesa.",
 L:{l:"Preguntarle por la buseta",fx:{nervios:-18,empresa:-8},r:"«La vendí hace años». Pero detrás de su voz arranca un motor, se abre una puerta plegable y caen monedas."},
 R:{l:"Que llame mañana",fx:{empresa:8,nervios:6},r:"«Ya es mañana, mi amor. Llevo cuarenta años esperando que me digan que arranque»."}}),

card("g_ronda",{n:0,who:"Pasillo norte",art:"g_ronda",snd:"fluorescente",
 text:"Toca ronda por el pasillo norte. El tubo del fondo parpadea con un ritmo raro: tres cortos y uno largo.",
 L:{l:"Hacer la ronda",fx:{puertas:10,nervios:5,luz:-5},r:"Cierras ocho puertas. Al volver, una está abierta, con una silla atravesada delante."},
 R:{l:"Vigilar por cámara",fx:{empresa:-9,luz:-7},r:"En la pantalla, el tubo deja de parpadear justo cuando lo miras."}}),

card("g_portazos",{n:0,who:"Ala este",art:"g_portazos",snd:"portazo",
 text:"Una puerta del ala este se cierra de un golpe. Luego otra. Luego otra. Cada portazo, una puerta más cerca.",
 L:{l:"Cerrar la tuya primero",fx:{puertas:18,nervios:2},r:"El siguiente portazo es el de tu puerta. Desde afuera. Alguien prueba la manija y se va."},
 R:{l:"Gritar «¿Quién anda ahí?»",fx:{puertas:-14,nervios:-14},r:"Los portazos paran en seco. Esperas un rato largo. Nada.",late:{text:"La manija de tu puerta baja despacio. Y vuelve a subir.",cue:"manija"}}}),

card("g_sueldo",{device:"radio",n:0,who:"Ortega · radio",art:"g_sueldo",snd:"relay",
 text:"«La empresa cambió la forma de pago», dice Ortega. «¿Le sirven vales de comedor o quiere poner una queja?».",
 L:{l:"Los vales",fx:{empresa:6,nervios:-8},r:"El vale vence en noviembre del 86. Al respaldo alguien sumó treinta almuerzos y una sopa que nadie reclamó."},
 R:{l:"Quejarte",fx:{empresa:-14,nervios:-10},r:"«Llegó tarde. Usted ya se quejó de esto en septiembre del 86». Te lee la queja. Es tu letra."}}),

card("g_silla",{n:0,who:"Pasillo",art:"g_silla",snd:"arrastre",
 text:"La silla del pasillo cambió de sitio. Ahora está pegada a la ventanilla de tu puesto, mirando hacia adentro.",
 L:{l:"Devolverla a su sitio",fx:{nervios:6,puertas:4},r:"Pesa como si alguien siguiera sentado. Al soltarla, cruje aliviada."},
 R:{l:"Dejarla ahí",fx:{nervios:1,puertas:-6},r:"Pasas el resto de la hora sin mirar la ventanilla. Cada tanto, la silla cruje."}}),

card("g_ascensor",{n:0,who:"Montacamas",art:"g_ascensor",snd:"ascensor",
 text:"El montacamas llega a tu piso y abre las puertas. Está vacío. No se cierra. Espera.",
 L:{l:"Subirte",fx:{nervios:11,luz:-8},r:"Marcas el 1. El panel marca -2. Las puertas no se abren hasta que dices «por favor»."},
 R:{l:"Mandarlo abajo",fx:{nervios:2,puertas:6},r:"Baja. Al minuto vuelve con una sábana doblada en el piso. Huele a río."}}),

card("g_farola",{n:0,who:"Patio",art:"g_farola",snd:"chispas",
 text:"Se apaga el farol de la reja. El patio queda negro. En el medio, la lluvia suena distinto, como si cayera sobre algo.",
 L:{l:"Prender la luz de emergencia",fx:{luz:-10,nervios:-10},r:"La luz alcanza la puerta. Nada. Junto al umbral hay dos huellas hondas en el barro gris."},
 R:{l:"Quedarte a oscuras",fx:{nervios:6},r:"No prendes nada. Lo que sea que está en el patio no se mueve. Tú tampoco."}}),

card("g_canica",{n:0,who:"Escalera",art:"g_canica",snd:"metal",
 text:"Una canica baja rebotando por la escalera, cruza el piso y se detiene contra tu bota.",
 L:{l:"Devolverla rodando",fx:{nervios:-2},inc:{ines:1},r:"Al rato vuelve a bajar. Juegan así un buen rato. Es casi bonito, y eso es lo peor."},
 R:{l:"Guardártela",fx:{nervios:4,luz:4},r:"Arriba, alguien empieza a llorar muy bajito."}}),

card("g_sueno",{n:0,who:"Tus párpados",art:"g_sueno",snd:"breath",
 text:"Son casi las cuatro. Los párpados te pesan como si alguien los empujara con los pulgares.",
 L:{l:"Dormir cinco minutos",fx:{nervios:-28,puertas:-10},r:"Sueñas que alguien te tapa con una sábana mojada y te dice: «Ya, ya pasó»."},
 R:{l:"Café y más café",fx:{nervios:10,luz:-4},r:"Te tiembla el pulso. En el café ves una cara que no es la tuya."}}),

card("g_fichar",{n:0,who:"Reloj de asistencia",art:"g_fichar",snd:"paper",
 text:"El reloj de asistencia marca una tarjeta. La tuya está en tu bolsillo.",
 L:{l:"Pasar tu tarjeta",fx:{empresa:10,nervios:2},r:"Imprime «05:58 · 14 NOV». El año sale corrido, encima de otro."},
 R:{l:"Desconectarlo",fx:{empresa:-10,luz:-4},r:"Tiras del cable. El reloj vuelve a marcar. Te quedas mirando el enchufe en tu mano."}}),

card("g_walkie",{device:"radio",n:0,who:"Walkie",art:"g_walkie",snd:"tape",
 text:"Por el walkie entra una conversación vieja: «¿Pabellón B, queda alguien?» «Negativo, todos afuera.» «¿Y la cama cuatro?» «Táchela.»",
 L:{l:"«¡Queda una!»",fx:{nervios:5,empresa:-6},inc:{ines:1},r:"Silencio. Luego, una voz chiquita: «Gracias»."},
 R:{l:"Cambiar de canal",fx:{nervios:1},r:"En el canal siguiente alguien cuenta camas. Va en treinta y una."}}),

card("g_voz",{n:0,who:"Escalera",art:"g_voz",snd:"breath",
 text:"Desde la escalera, alguien te llama con tu propia voz: «{guardia}, baje un momento, que es importante».",
 L:{l:"Bajar",fx:{nervios:16,puertas:-10},r:"Abajo no hay nadie. Solo la escalera y el olor a humedad.",late:{text:"Arriba, la radio de tu puesto hace clic. Tu voz dice: «Todo en orden, jefe».",cue:"radio"}},
 R:{l:"«Suba usted»",fx:{nervios:12},r:"Silencio. Esperas. Te sientas otra vez.",late:{text:"Pegado a tu oreja, un susurro: «Bueno».",cue:"susurro"}}}),

card("g_cuadro",{n:0,who:"Tablero eléctrico",art:"g_cuadro",snd:"relay",
 text:"En el tablero eléctrico hay un interruptor sin etiqueta, bajado. Al lado, a lápiz: «NO».",
 L:{l:"Subirlo",fx:{luz:18,nervios:4},r:"Se prenden las luces del Sector B. Hace años que ahí no hay nadie. Una se apaga desde adentro."},
 R:{l:"Hacerle caso al lápiz",fx:{luz:-6,nervios:-8},r:"Al rato, el interruptor sube solo. Lo bajas. Él también tiene paciencia."}}),

card("g_gato_bufa",{n:0,who:"Lázaro",art:"g_gato_bufa",snd:"bufido",if:s=>s.flags.gato,
 text:"Lázaro se planta frente a la puerta del sótano con el lomo erizado. Le bufa a algo que tú no ves.",
 L:{l:"Hacerle caso y trancar",fx:{puertas:15,nervios:-2},r:"Al otro lado, algo se aleja chapoteando. Lázaro se lame una pata, como si nada."},
 R:{l:"Abrir para ver",fx:{puertas:-15,nervios:16},r:"El pasillo está vacío. Lázaro sale corriendo. Cierras.",late:{text:"Miras el piso: huellas de pies descalzos, mojadas. Todas suben. Todas terminan en tus botas.",cue:"goteo"}}}),

card("g_gato_monitor",{n:0,who:"Cámara 2",art:"g_gato_monitor",snd:"ronroneo",if:s=>!s.flags.gato,
 text:"En la cámara 2, un gato negro duerme sobre la cama 04. Cada tanto se estira hacia la almohada, como si alguien lo acariciara.",
 L:{l:"Ir por él",fx:{nervios:2,puertas:-6},set:{gato:true},r:"Te sigue sin protestar. Su chapa dice LÁZARO · STA. LUCÍA · 1984. Será otro gato con el mismo nombre."},
 R:{l:"Dejarlo dormir",fx:{nervios:-10},r:"Cuando vuelves a mirar, ya no está. En la almohada queda la marca de una cabeza pequeña."}}),

card("g_espejo",{n:0,who:"Baño",art:"g_espejo",snd:"water",
 text:"En el espejo del baño, tu reflejo tiene el uniforme empapado. El tuyo está seco.",
 L:{l:"Romper el espejo",fx:{nervios:-10,puertas:-6},r:"Cada pedazo en el piso refleja una cama distinta."},
 R:{l:"Secarte la cara",fx:{nervios:14},r:"Te secas con la manga. El reflejo tarda un segundo más en hacerlo."}}),

card("g_nada",{n:0,repeat:true,w:.3,who:"Puesto",art:"g_nada",snd:"air",
 text:"Un rato tranquilo. Solo la lluvia y el zumbido del monitor.",
 L:{l:"Revisar las cámaras",fx:{luz:-5,nervios:-2},r:"Patio, pabellón, tu escritorio. Todo en orden.",late:{text:"Vuelves a la cámara del escritorio. La silla está vacía. Tú estás sentado en ella.",cue:"estatica",p:.4}},
 R:{l:"Leer el periódico viejo",fx:{nervios:-10,empresa:-4},r:"Un boletín de noviembre del 86: «Santa Lucía: cero víctimas». Al pie, alguien dibujó un zapato."}}),

// ── Noche 1 · La reja ───────────────────────────────────
// Doce rondas fijas. Lluvia, reja, zapato, teléfono. Dos acertijos: la clave del celular y la cama de Inés.
card("n1_0",{device:"radio",n:1,beat:0,who:"Ortega · radio",art:"n1_0",snd:"relay",
 text:"«Habla Ortega. Anote cada ronda en el libro. No abra la reja: la calle se inunda. Y si suena el teléfono rojo, no conteste. Esa línea está cortada hace años».",
 L:{l:"¿Cortada?",fx:{nervios:2},r:"«Daba al sótano». Se queda callado. «Ahí abajo no hay nadie, {guardia}. Revise su reja»."},
 R:{l:"Anotar las instrucciones",fx:{empresa:5},snd:"escribir",r:"Escribes «23:00 · Recibo el turno». En la página anterior, la última línea dice lo mismo, con otra letra."}}),

card("n1_patrol",{n:1,beat:1,who:"Monitor",art:"n1_patrol",snd:"air",
 text:"El monitor tarda en prender. Cámara 1: el patio, la reja cerrada, el farol. En una esquina corre la fecha de la grabación: 13-11. El año no se alcanza a leer.",
 L:{l:"Bajar el brillo",fx:{luz:-3},r:"Ahora se lee la hora: 23:3… El último número tiembla. En la pantalla llueve más fuerte que afuera."},
 R:{l:"Mirar por la ventana",fx:{nervios:-2},r:"Afuera, la calle está a oscuras. En el monitor, dos faros alumbran la reja desde la calle."}}),

card("n1_gato",{n:1,beat:2,who:"Gato negro",art:"n1_gato",snd:"air",
 text:"Un gato negro se mete por la reja y cruza el patio pegado al muro. Se sienta junto a un plato viejo, al lado de la puerta, y te mira por el vidrio.",
 L:{l:"Dejarlo afuera",fx:{nervios:-2},r:"Se acomoda bajo el alero. Cuando vuelves a mirar, el plato sigue ahí y el gato no."},
 R:{l:"Darle de comer",fx:{nervios:-5},set:{gato:true},r:"Le das medio sándwich. En el collar tiene una chapa: «Lázaro · Santa Lucía · 1984». Mientras come, no le quita los ojos al pasillo que tienes detrás."}}),

card("n1_clip",{n:1,beat:3,who:"Ventana al patio",art:"n1_clip",snd:"air",
 text:"La lluvia arrecia. Entre el ruido hay un golpeteo de metal: el pestillo de la reja, flojo, pega contra el fierro con cada ráfaga. En el vidrio, el agua deja una arenilla gris.",
 L:{l:"Vigilar el pestillo",fx:{puertas:2},r:"Se mueve, pero no se sale. En el alféizar de adentro también hay arenilla. Huele a fósforo recién apagado."},
 R:{l:"Bajarle a la radio",fx:{nervios:-2},r:"Entre la estática se cuela una emisora vieja: «…conserven la calma. No hay motivo para salir de sus casas…». Mueves la perilla y se pierde."}}),

card("n1_4",{n:1,beat:4,who:"La reja",art:"n1_4",snd:"knock",
 text:"La reja suena otra vez. No es el viento: tres golpes seguidos, una pausa, uno más. Afuera no hay nadie. Entre los barrotes quedó enganchado un papel blanco.",
 L:{l:"Salir a la reja",fx:{nervios:2},next:"n1_reja",sameRound:true},
 R:{l:"Mirar desde la ventana",fx:{puertas:4},r:"Esperas. El viento suelta el papel y lo arrastra a la calle. La reja ya no suena."}}),

card("n1_reja",{n:1,chain:true,free:true,who:"La reja",art:"n1_reja",snd:"water",
 text:"Cruzas el patio bajo la lluvia. El papel cayó del lado de la calle. Con la luz del farol lees lo único que el agua no borró: «CAMA 04».",
 L:{l:"Sacarlo entre los barrotes",fx:{nervios:3},set:{etiqueta_reja:true},r:"Lo dejas secando en el alféizar. Por detrás tiene una fecha a máquina, 14-XI, y una palabra: TRASLADO."},
 R:{l:"Revisar el pestillo",fx:{puertas:4},r:"El pestillo aguanta. Vuelves a recepción empapado y cierras con llave.",late:{text:"Desde la reja, a tu espalda, llega el último golpe. El largo.",cue:"reja"}}}),

card("n1_desague",{n:1,beat:5,who:"Desagüe del patio",art:"n1_desague",snd:"water",
 text:"Entra un hilo de agua por debajo de la puerta. La rejilla de la entrada está tapada de hojas y el agua ya cubre el escalón.",
 L:{l:"Sacar las hojas con la mano",fx:{nervios:1},r:"Debajo de las hojas hay una capa de barro gris pegada al fierro. Cuando la despegas, el agua se va con un gorgoteo largo."},
 R:{l:"Barrer con la escoba",fx:{luz:-2},r:"Abres un hueco en la rejilla y el agua empieza a correr. Dejas la escoba atravesada, por si acaso."}}),

card("n1_zapato",{n:1,beat:6,who:"Escalón de la entrada",art:"n1_zapato",snd:"water",
 text:"El agua terminó de bajar. En el escalón quedó un zapato rojo, chiquito, con hebilla. Hace un rato no estaba. Por dentro dice, en pluma: «Inés · 04».",
 L:{l:"Guardarlo en el cajón",fx:{nervios:2},add:["zapato"],inc:{ines:1},r:"Lo envuelves en un trapo y cierras el cajón. Te sientas. Silencio.",late:{text:"Dentro del cajón, la hebilla golpea la madera. Una sola vez.",cue:"hebilla"}},
 R:{l:"Dejarlo en el escalón",fx:{},r:"Lo apartas del paso y cierras la puerta. Desde adentro lo oyes gotear un buen rato."}}),

card("n1_celular",{n:1,chain:true,free:true,device:"celular",who:"Mamá · nota de voz",art:"n1_celular",snd:"tape",
 text:"«Mi amor, alguien tocaba el vidrio de la buseta con la hebilla de un zapato. Tres cortitos y uno largo. Se bajó por el otro zapato. Me dijeron que se iba en otro carro y yo arranqué. Si oyes esos golpes, contesta igual». El celular se apaga solo.",
 L:{l:"Contestar en el vidrio",fx:{nervios:5},set:{clave:true},inc:{ines:1},r:"Golpeas el vidrio: tres cortos, uno largo. Nada. Entonces, debajo del escritorio, algo metálico contesta. Tres cortos. El largo no llega."},
 R:{l:"Guardar el celular",fx:{nervios:-4},r:"Lo guardas en el bolsillo. Al rato vibra contra tu pecho: tres cortos, uno largo. Está apagado."}}),

card("n1_wait",{n:1,beat:7,who:"Libro de rondas",art:"n1_wait",snd:"paper",
 text:"Entre las hojas del libro de rondas hay una nota a lápiz: «Antes de entregar, levanta el papel carbón de la última hoja. Guarda la copia. Que O. no la vea. — V.».",
 L:{l:"Dejar la nota en su sitio",fx:{empresa:5},r:"La devuelves a su página. Al cerrar el libro, la radio hace clic, como si alguien hubiera estado escuchando."},
 R:{l:"Guardar la nota",fx:{empresa:-6},set:{cotejo:true},r:"La doblas y la metes en la bota. «V.» debe ser Vera, la del turno anterior. Nadie te dijo por qué se fue."}}),

card("n1_8",{device:"telefono",n:1,beat:8,who:"Teléfono rojo",art:"n1_8",snd:"phone",
 text:"Suena el teléfono rojo: tres timbres cortos y uno largo. El mismo ritmo de la reja. Ortega dijo que esa línea está cortada.",
 L:{l:"Dejarlo sonar",fx:{nervios:5,empresa:3},r:"Deja de sonar. Anotas la hora. La lucecita de la línea tarda mucho en apagarse."},
 R:{l:"Contestar",fx:{empresa:-5},next:"n1_ines",sameRound:true}}),

// Acertijo: Inés solo habla con quien sepa su cama (lo dicen el papel de la reja y el zapato).
card("n1_ines",{device:"telefono",n:1,chain:true,free:true,who:"Teléfono rojo",art:"n1_ines",snd:"tape",puzzle:"cama",
 text:s=>"Agua corriendo. Después, una voz chiquita, muy bajito: «¿Recepción? Soy Inés. Mi papá dice que no le hable a nadie que no sepa mi cama. Márquela, porfa»."+(s.items.includes("zapato")?" En tu cajón, la hebilla golpea la madera.":""),
 L:s=>({l:"Marcar su cama",fx:{nervios:4},inc:{ines:1},set:{ines_hablo:true},
  r:s.items.includes("zapato")
   ?"«Esa es». Suelta el aire. «¿Y usted tiene mi zapato? Lo oigo sonar. Dígale a la señora de la buseta que ya voy. Me llamo Inés Ruiz»."
   :"«Esa es. Dígale a la señora de la buseta que me espere». Le preguntas dónde está. «Abajo, donde dejaron las camas. El agua no me deja subir»."}),
 R:{l:"Colgar",fx:{nervios:4},r:"Cuelgas. Te quedas mirando el aparato. La lucecita se apaga.",late:{text:"Un timbre. Corto. Solo uno.",cue:"timbre"}}}),

card("n1_quiet",{n:1,beat:9,who:"Recepción",art:"n1_quiet",snd:"air",
 text:s=>s.flags.clave
  ?"Pasan las cuatro. La lluvia afloja. Entonces, en el vidrio de la ventana, desde afuera: tres golpes cortos. Esperas el largo. No llega."
  :"Pasan las cuatro. La lluvia afloja por primera vez en la noche. En el monitor, el patio está quieto. Notas que llevas rato con los hombros tensos.",
 L:s=>s.flags.clave
  ?{l:"Dar el golpe largo",fx:{nervios:-2},set:{espera:true},inc:{ines:1},r:"Apoyas el nudillo y das el golpe largo. En el vaho del vidrio aparece una palabra: ESPERE. Tocas la primera letra. Está escrita de tu lado."}
  :{l:"Cerrar los ojos un momento",fx:{nervios:-6},r:"Solo la lluvia y el reloj de pared. Por fin.",late:{text:"Tres golpes en la ventana, justo a tu espalda. Cuando volteas, solo está tu reflejo.",cue:"vidrio"}},
 R:{l:"Revisar la puerta",fx:{puertas:2},r:"La cerradura está firme. Vuelves a la silla y tomas la pluma.",late:{text:"El teléfono rojo suena una sola vez. Corto.",cue:"timbre"}}}),

card("n1_registro",{n:1,beat:10,who:"Libro de rondas",art:"n1_registro",snd:"paper",
 text:s=>s.flags.cotejo
  ?"Toca cerrar el libro. Te acuerdas de la nota de V. y levantas el papel carbón de la última hoja. Debajo hay una copia vieja: «Traslado 31 · Inés Ruiz · Cama 04». Donde va la firma de quien la recibió, nada."
  :s.flags.ines_hablo?"Toca cerrar el libro. Queda una línea. Todavía oyes esa vocecita pidiéndote que marques su cama."
  :"Toca cerrar el libro de rondas. Queda una línea para lo más importante de la noche.",
 L:s=>s.flags.cotejo
  ?{l:"Guardar la copia",fx:{empresa:-4,nervios:2},add:["copia"],r:"La doblas y la escondes en la bota, junto a la nota. Si desaparece el original, queda esto."}
  :s.flags.ines_hablo
  ?{l:"Anotar el nombre de Inés",fx:{nervios:-2},r:"Escribes «03:40 · Llama Inés, cama 04». La tinta no se seca."}
  :{l:"Anotar la llamada",fx:{nervios:-2},r:"Anotas la hora de la reja y la del teléfono. Tres cortos, uno largo."},
 R:{l:"Escribir «Sin novedad»",fx:{empresa:4},r:"Escribes «Sin novedad» y firmas. Al soltar la pluma, oyes papel rozando papel.",late:{text:"Abres el libro otra vez. Tu línea está en blanco.",cue:"pagina"}}}),

card("n1_11",{n:1,beat:11,who:"Ventana de recepción",art:"n1_11",snd:"air",
 text:"Clarea. En el patio, una línea de hojas y barro gris marca hasta dónde subió el agua. Llega casi a la ventana. La reja nunca se abrió.",
 L:{l:"Dar una última vuelta",fx:{nervios:-4},r:"El agua corre hacia la rejilla. Cierras con llave y dejas el llavero junto al libro."},
 R:{l:"Dejarle una nota al relevo",fx:{empresa:4},r:"Escribes hasta dónde llegó el agua. Luego lo tachas. Nadie lo va a creer."}}),

// ── Noche 2 · Treinta camas ─────────────────────────────
// Acertijos: el plano (qué cama falta) y los pasos (de qué lado vienen, con audífonos).
card("n2_0",{device:"radio",n:2,beat:0,who:"Ortega · radio",art:"n2_0",snd:"relay",
 text:"«Hoy vigila el pabellón», dice Ortega. «Cuente las camas al empezar y al terminar. Son treinta. Si le salen treinta y una, cuente otra vez hasta que le den treinta».",
 L:{l:"¿Y si me siguen dando 31?",fx:{nervios:6,empresa:-5},r:"«Entonces anota treinta». Silencio. «Mi papá decía lo mismo»."},
 R:{l:"Treinta. Entendido",fx:{empresa:10},r:"«Usted va a durar más que los otros»."}}),

card("n2_4",{n:2,beat:4,who:"Pabellón de camas",art:"n2_4",snd:"pasos",puzzle:"plano",
 text:"Cuentas con la linterna, cama por cama. Treinta y una. Descuelgas el plano de la pared para compararlo: tiene treinta números. Uno no está.",
 L:{l:"Buscar el número que falta",fx:{nervios:4},next:"n2_sabana"},
 R:{l:"Anotar treinta",fx:{empresa:10,nervios:10},r:"Anotas treinta, como dijo Ortega. Apagas la linterna.",late:{text:"Al fondo, en lo oscuro, una cama cruje. Como alguien que se da la vuelta.",cue:"colchon"}}}),

card("n2_sabana",{n:2,chain:true,who:"Cama 04",art:"n2_sabana",snd:"water",
 text:"La cama que no está en el plano es la 04. Está hecha, con la sábana estirada y fría. Debajo se adivina algo pequeño.",
 L:{l:"Levantar la sábana",fx:{nervios:4},add:["pulsera"],inc:{ines:1},r:"Una mancha húmeda que no llega a la mitad del colchón, y una pulsera de plástico: INÉS RUIZ · SECTOR B · CAMA 04. Te la guardas.",late:{text:"Detrás de ti, el colchón de la 04 cede. Como cuando alguien se sienta.",cue:"colchon"}},
 R:{l:"No tocarla",fx:{nervios:-9},r:"La dejas como está. Cuando vuelves a mirar, hay huellas pequeñas y húmedas que se alejan hacia la escalera."}}),

// Los pasos suenan a un lado (s.lado). Sin sonido, el texto da la pista.
card("n2_8",{n:2,beat:8,who:"Pabellón a oscuras",art:"n2_8",snd:"air",lado:true,
 text:"Se va la luz del pabellón. En lo negro, pasos descalzos sobre la baldosa mojada. Se detienen. Vuelven a empezar. Quédate quieto y escucha: ¿de qué lado vienen?",
 L:s=>(s.lado||"L")==="L"
  ?{l:"Izquierda",fx:{nervios:-6},inc:{ines:1},r:"Alumbras a la izquierda. No hay nadie, pero en la baldosa brillan huellas pequeñas que van hacia la escalera. Se fueron por donde tú sabías."}
  :{l:"Izquierda",fx:{nervios:14},r:"Alumbras a la izquierda: nada. Los pasos se callan. Cuentas hasta diez.",late:{text:"El último paso suena a tu derecha. Pegado a tu bota.",cue:"paso"}},
 R:s=>(s.lado||"L")==="R"
  ?{l:"Derecha",fx:{nervios:-6},inc:{ines:1},r:"Alumbras a la derecha. No hay nadie, pero en la baldosa brillan huellas pequeñas que van hacia la escalera. Se fueron por donde tú sabías."}
  :{l:"Derecha",fx:{nervios:14},r:"Alumbras a la derecha: nada. Los pasos se callan. Cuentas hasta diez.",late:{text:"El último paso suena a tu izquierda. Pegado a tu bota.",cue:"paso"}}}),

card("n2_11",{n:2,beat:11,who:"Pizarra de turnos",art:"n2_11",snd:"paper",
 text:"Antes de salir miras la pizarra de turnos. Al llegar estaba borrada. Ahora, con tiza, alguien escribió tu nombre y pasó la mano encima. Debajo: ALTA: NUNCA.",
 L:{l:"Borrarlo",fx:{nervios:-10},r:"La pizarra queda limpia. La tiza cae al piso y rueda sola hasta la escalera."},
 R:{l:"Corregir: «Alta 06:00»",fx:{nervios:-14,empresa:-5},add:["tiza"],inc:{ines:1},r:"Escribes «ALTA: 06:00» y te guardas la tiza. Está mojada.",late:{text:"Cuando vuelves a mirar, debajo hay otra línea, en letras grandes y torcidas: «¿Y yo?».",cue:"tiza"}}}),

card("n2_cama",{n:2,w:2,who:"Cama de hierro",art:"n2_cama",snd:"ruedas",
 text:"Una cama de hierro rueda sola por el pasillo. Chirría una vez por cada vuelta. Viene hacia ti.",
 L:{l:"Frenarla con el pie",fx:{nervios:10,puertas:5},r:"Se detiene. La sábana sigue moviéndose un rato, como alguien que se acomoda."},
 R:{l:"Apartarte",fx:{puertas:-10},r:"Pasa de largo y entra al montacamas. Las puertas se cierran. El montacamas no tiene corriente."}}),

card("n2_tubos",{n:2,w:2,who:"Fluorescentes",art:"n2_tubos",snd:"fluorescente",
 text:"Los fluorescentes del pabellón parpadean. Con cada parpadeo, el fondo del pasillo parece más cerca.",
 L:{l:"Cambiar los tubos",fx:{luz:15,nervios:2},r:"Subes a la escalera de mano. Mientras cambias el último, algo respira justo debajo de ti."},
 R:{l:"Dejarlos así",fx:{luz:-10,nervios:6},r:"Al quinto parpadeo hay una cama atravesada al fondo. Al sexto, está más cerca."}}),

card("n2_vera",{n:2,w:2,who:"Casillero de Vera",art:"n2_vera",snd:"paper",
 text:"En el casillero de quien estuvo antes que tú hay una nota: «Soy Vera. NO firme el libro rojo. Dele comida al gato: él sabe por dónde se baja».",
 L:{l:"Guardar la nota",fx:{nervios:-9},set:{vera:true},r:"La doblas en cuatro. Cuando la vuelves a abrir, tiene una línea más: «Gracias»."},
 R:{l:"Contárselo a Ortega",fx:{empresa:15,nervios:2},r:"«Vera era muy imaginativa. Bótela». El resto de la noche, la radio sisea su nombre cada media hora."}}),

card("n2_radio",{device:"radio",n:2,w:2,who:"Radio del puesto",art:"n2_radio",snd:"tape",
 text:"La radio sintoniza sola un programa de madrugada. «…y esta va para {guardia}, que pasa la noche sin compañía en el Santa Lucía. Una canción de cuna».",
 L:{l:"Apagarla",fx:{nervios:6,luz:-3},r:"La apagas. La canción sigue, más bajito. Viene de la cama 04."},
 R:{l:"Escucharla",fx:{nervios:-16,empresa:-4},r:"Es bonita. Te recuestas en la silla y cierras los ojos.",late:{text:"La locutora susurra, muy cerca: «Ya se durmió. Ahora, despacito, voltee».",cue:"susurro"}}}),

card("n2_gotera",{n:2,w:2,who:"Techo",art:"n2_gotera",snd:"goteo",
 text:"Gotea del techo justo sobre el libro de rondas. Las gotas están tibias.",
 L:{l:"Mover el libro",fx:{empresa:5},r:"La gotera se mueve contigo. Medio metro. Otro medio metro."},
 R:{l:"Subir a mirar",fx:{nervios:16},r:"Arriba, el piso está seco. Solo hay dos huellas pequeñas de pies descalzos sobre la mancha. Bajas y te sientas.",late:{text:"Una gota tibia te cae en la nuca.",cue:"gota"}}}),

card("n2_carrito",{n:2,w:2,who:"Pasillo",art:"n2_carrito",snd:"ruedas",
 text:"Por el pasillo pasa un carrito de medicinas: ruedas, frascos que tintinean. Te asomas. No hay nada. En tu escritorio quedó un vasito de papel con una pastilla. Dice 04.",
 L:{l:"Tomarte la pastilla",fx:{nervios:-26,luz:-5},r:"Sabe a óxido. Todo se calma. Demasiado. Por un rato no oyes ni la lluvia."},
 R:{l:"Botarla",fx:{nervios:6},set:{remedios:true},r:"La botas en la caneca. Al fondo del pasillo, las ruedas vuelven a chirriar, alejándose."}}),

card("n2_relevo_monja",{n:2,who:"Escritorio del pabellón",art:"n2_relevo_monja",snd:"paper",if:s=>s.flags.remedios,
 text:"El vasito 04 está otra vez en tu escritorio, con la pastilla. Debajo, una nota con letra redonda: «¿Quiere dejar de verlas o quiere entenderlas?».",
 L:{l:"Dejar de verlas",fx:{nervios:-22,empresa:6},r:"Te la tomas. Cuando cuentas otra vez, son treinta camas exactas. Qué alivio. Qué raro."},
 R:{l:"Entenderlas",fx:{nervios:8},inc:{ines:1},r:"Le das la vuelta a la nota: «No quiere asustarlo. Quiere que alguien la anote bien»."}}),

// ── Noche 3 · La caldera ───────────────────────────────
card("n3_0",{device:"radio",n:3,beat:0,who:"Ortega · radio",art:"n3_0",snd:"relay",
 text:"«El generador está fallando. Hoy vigilas desde la sala de calderas. Hay que darle a la manivela de vez en cuando o se apaga el edificio entero. Y tú dentro.»",
 L:{l:"Eso no es mi trabajo",fx:{empresa:-14},r:"«Ahora sí. Enhorabuena por el ascenso. Mismo sueldo.»"},
 R:{l:"Está bien, jefe",fx:{empresa:10,luz:8},r:"«Así me gusta. Y si oyes algo en el sótano: son tuberías. Todo son tuberías.»"}}),

card("n3_4",{n:3,beat:4,who:"Generador",art:"n3_4",snd:"drag",
 text:"El generador tose. En el manómetro la aguja no marca presión: marca nombres. Avanza despacio por la esfera y se detiene en el tuyo.",
 L:{l:"Dar a la manivela",fx:{luz:20,nervios:6},r:"La aguja salta al siguiente nombre. Es el de Vera. Luego otro. Luego otro. Al final de la esfera no hay número: hay un dibujo a lápiz, muy pequeño."},
 R:{l:"Apagarlo un rato",fx:{luz:-24,nervios:-12},r:"En el silencio repentino oyes respirar las tuberías. Se acompasan con tu respiración. Luego te adelantan."}}),

card("n3_8",{n:3,beat:8,who:"El celador",art:"n3_8",snd:"water",
 text:"Un celador saca agua del sótano con un balde. En la pared alguien pintó «1986». Cada vez que el agua moja el seis, asoma un cinco por debajo.",
 L:{l:"Ayudarle",fx:{nervios:2},next:"n3_cubo"},
 R:{l:"No interrumpir",fx:{nervios:6,puertas:4},r:"No se gira. Pero al salir, el ruido del cubo se para y oyes que te sigue un rato con la mirada."}}),

card("n3_cubo",{n:3,chain:true,who:"El celador",art:"n3_cubo",snd:"water",
 text:"Te pasa el cubo. Su voz suena como una tubería: «La mandé abajo por su zapato. Cuando se rompió el tubo, Ortega dijo que ya la habían subido a otro carro. Firmé la salida sin mirar. Era mi hija».",
 L:{l:"«¿Quién te obligó?»",fx:{nervios:10,empresa:-8},set:{director:true},r:"«El director. Eugenio Ortega. Tu jefe tenía diez años y ya sabía imitar la firma de su papá». El balde rueda escaleras abajo."},
 R:{l:"«Ayúdame a sacarla»",fx:{nervios:-10},add:["llave"],inc:{ines:1},r:"Te pone algo frío en la mano: una llave de latón con una B. «Yo ya no puedo bajar. Me tiene miedo.»"}}),

card("n3_11",{n:3,beat:11,who:"Puerta del sótano",art:"n3_11",snd:"breath",
 text:"La puerta del sótano está entornada un dedo. Del hueco sale aire húmedo y una canción de cuna tarareada debajo del agua.",
 L:{l:"Cerrarla con llave",fx:{puertas:15,nervios:-9},r:"La canción se corta en seco, como alguien a quien mandaron a callar."},
 R:{l:"Tararear con ella",fx:{nervios:-12,puertas:-10},inc:{ines:1},r:"Se detiene un segundo. Luego sigue, más contenta. Y más cerca de la puerta."}}),

card("n3_rata",{n:3,who:"Rata",art:"n3_rata",snd:"drag",
 text:"Una rata del tamaño de un zapato sale de la caldera con algo brillante entre los dientes.",
 L:{l:"Espantarla",fx:{nervios:2},r:"Suelta un anillo de casado. Grabado por dentro: «Anselmo y Pilar, 1974». Anselmo. Ruiz. El celador."},
 R:{l:"Seguirla",fx:{nervios:8,luz:-5},add:["cuerda"],r:"Te lleva a un armario de mantenimiento. Dentro hay una cuerda de escalada nueva y un uniforme de celador doblado. Con tu talla."}}),

card("n3_golpes",{n:3,who:"Tuberías",art:"n3_golpes",snd:"knock",
 text:"Por las tuberías llegan golpes: tres rápidos y uno lento. Otra vez. Otra vez. Alguien está llamando.",
 L:{l:"Responder igual",fx:{nervios:2},inc:{ines:1},r:"Silencio. Luego tres rápidos, uno lento y una risa chiquita que recorre toda la instalación."},
 R:{l:"Aislar la tubería",fx:{puertas:10,luz:-5},r:"Los golpes se trasladan a otra tubería. Y luego a la pared. Y luego a tu silla."}}),

card("n3_visita",{device:"radio",n:3,w:2,who:"Ortega · radio",art:"n3_visita",snd:"relay",
 text:"En la sala de calderas encuentras un termo cerrado. La radio hace clic. «Te dejé café. Mi padre se sentaba allí cuando le tocaba vigilar».",
 L:{l:"Preguntar por su padre",fx:{empresa:15},r:"«Él también vigilaba. Bueno, vigila.» Después solo oyes la portadora."},
 R:{l:"Preguntar por 1985",fx:{empresa:-18,nervios:6},set:{director:true},r:"«Se equivoca de año. El sótano se inundó en el 86. Mi padre dejó todo por escrito». Le tiembla la voz."}}),

card("n3_horno",{n:3,who:"Caldera",art:"n3_horno",snd:"knock",
 text:"La caldera se calienta sola. El termómetro marca noventa grados. Desde dentro, algo golpea la compuerta con los nudillos.",
 L:{l:"Abrir la compuerta",fx:{nervios:18,luz:10},scare:true,r:"Sale vapor con forma de… no. Solo vapor. Solo era vapor."},
 R:{l:"Cortar el gas",fx:{luz:-14,nervios:2},r:"Los golpes siguen un rato cuando ya se ha enfriado. Luego, alguien suspira."}}),

// ── Noche 4 · Lo que se firmó ──────────────────────────
card("n4_0",{device:"radio",n:4,beat:0,who:"Ortega · radio",art:"n4_0",snd:"relay",
 text:"«A la trituradora con las cajas del 86. Si encuentra una cinta de la ruta del amanecer, empiece por esa». No le has contado a Ortega lo de la grabación.",
 L:{l:"A la trituradora",fx:{empresa:18},r:"La trituradora se atasca con la primera hoja, como si se agarrara al borde."},
 R:{l:"Luego lo hago",fx:{empresa:-10},r:"«Luego es ahora, {guardia}. En esta empresa siempre es ahora.»"}}),

card("n4_4",{n:4,beat:4,who:"Archivo",art:"n4_4",snd:"paper",
 text:s=>"La lista de traslados tiene la fecha cambiada. Dice 14 de noviembre de 1986. "+(s.items.includes("copia")?"Tu copia al carbón dice 1985. La pones a contraluz. Los renglones encajan hasta el último, que alguien tachó.":"La ruta de mamá salió un 14 de noviembre, pero no de ese año. Alguien corrió toda la ruta un año para esconder un renglón."),
 L:{l:"Llevarte la lista",fx:{empresa:-15,nervios:6},add:["lista"],r:"El seis está escrito sobre un cinco. Debajo del tachón, el nombre de Inés y dos firmas. A. Ruiz, celador. E. Ortega, director. Cambiaron el año para que nadie encontrara el traslado en la caja de 1985."},
 R:{l:"Triturarla",fx:{empresa:20,nervios:2},set:{triturada:true},r:"Mientras la trituradora la traga, del motor sale agua. Y un llanto que tarda mucho en callarse."}}),

card("n4_8",{n:4,beat:8,who:"Sor Remedios",art:"n4_8",snd:"air",
 text:"La cera que cruza el umbral del archivo te lleva hasta el altar. Sor Remedios reza ante treinta y una velas. «Una por cama. La última no prende. Ningún fuego prende en el agua.»",
 L:{l:"Encender la 31",fx:{luz:-10},inc:{ines:1},r:"Prende al tercer intento. Afuera, por primera vez en cuatro noches, deja de llover un minuto entero."},
 R:{l:"Apagarlas todas",fx:{luz:10,nervios:10},r:"En la oscuridad treinta voces dicen «gracias». Una no."}}),

card("n4_11",{device:"telefono",n:4,beat:11,who:"Teléfono rojo",art:"n4_11",snd:"phone",
 text:"Es Vera. «{guardia}, mañana Ortega te pedirá que firmes el libro rojo. Si firmas, te quedas, como yo.» ¿Dónde estás, Vera? «En la silla tres.»",
 L:{l:"«¿Cómo te saco?»",fx:{nervios:6},set:{plan:true},r:"«A mí no puedes. A ella sí. Baja, dale la mano y escribe la verdad donde te pidan la firma.»"},
 R:{l:"Colgar",fx:{nervios:-9,empresa:6},r:"Cuelgas. En la silla tres hay un uniforme doblado. Mañana lo mirarás. Hoy no."}}),

card("n4_foto",{n:4,who:"Foto de grupo",art:"n4_foto",snd:"paper",
 text:"La foto del personal también lleva el sello de 1986. El celador está de pie al fondo. A su lado, una niña lleva un solo zapato rojo. No ha crecido un centímetro.",
 L:{l:"Guardar la foto",fx:{nervios:1},inc:{ines:1},r:"La niña de la foto ya no mira a la cámara. Te mira a ti, que es distinto."},
 R:{l:"Darle la vuelta",fx:{nervios:14},scare:true,r:"Detrás pone: «Los que se quedaron». La lista acaba con un nombre recién escrito: {guardia}."}}),

card("n4_confesion",{n:4,who:"Confesionario",art:"n4_confesion",snd:"water",
 text:"Desde la nave de la capilla ves una sombra tras la cortina del confesionario. Al otro lado de la rejilla se oye correr agua.",
 L:{l:"Escuchar",fx:{nervios:6},set:{confesion:true},r:"«Padre, firmé sin mirar. Cuando oí la hebilla contra el vidrio ya habían cerrado el Sector B». Reconoces al celador."},
 R:{l:"Cerrar la capilla",fx:{puertas:15,nervios:-8},r:"Echas la llave. Desde dentro, alguien da las gracias. No sabes por qué."}}),

card("n4_mentira",{device:"radio",n:4,who:"Ortega · radio",art:"n4_mentira",snd:"relay",
 text:"«¿Has triturado ya lo del 86? Te recuerdo que mañana es el día del contrato. Indefinido, ¿eh? Muy indefinido.»",
 L:{l:"«Sí, todo» (mentir)",fx:{empresa:15,nervios:4},r:"«Así me gusta.» Detrás de él se oye un bolígrafo, rasgando, firmando algo."},
 R:{l:"«Todavía no»",fx:{empresa:-18},r:"Silencio largo. «Bueno. Ya lo hará el siguiente.»"}}),

card("n4_organo",{n:4,who:"Capilla",art:"n4_organo",snd:"air",
 text:"Desde el archivo oyes la primera nota. Te asomas a la capilla. El banco está vacío y el órgano toca solo la canción de cuna del sótano. Desafina en la misma nota, siempre.",
 L:{l:"Corregir la nota",fx:{nervios:-14},inc:{ines:1},r:"Pulsas la tecla buena. La canción se detiene y empieza otra vez desde el principio, ahora bien."},
 R:{l:"Cortar el fuelle",fx:{luz:6,nervios:6},r:"El órgano se calla. El tarareo, no. Viene de debajo del suelo."}}),

card("n4_relevos",{n:0,who:"Taquillas",art:"n4_relevos",snd:"paper",if:s=>s.guard.n>8&&s.night>=2,
 text:"En el cuarto de taquillas encuentras el uniforme de {anterior}, doblado sobre una silla. Todavía está tibio.",
 L:{l:"Revisar los bolsillos",fx:{nervios:8},inc:{ines:1},r:"Una nota a lápiz: «Ella no es mala. Solo quiere que alguien la apunte bien»."},
 R:{l:"No tocarlo",fx:{nervios:-10},r:"Al salir, oyes la silla crujir como si alguien se sentara."}}),

// ── Noche 5 · El Sector B ──────────────────────────────
card("n5_0",{device:"radio",n:5,beat:0,who:"Ortega · radio",art:"n5_0",snd:"relay",
 text:"En la primera hoja del libro de turnos queda una mancha de barro. Ortega llama por radio. «Si quiere el puesto fijo, firme donde le marqué. Y olvídese de su mamá y de esa buseta».",
 L:{l:"Firmaré al amanecer",fx:{empresa:15},r:"«Perfecto. La página ya está preparada.»"},
 R:{l:"Quiero ver el sótano",fx:{empresa:-15,nervios:2},r:"«Cierra la puerta del sótano antes de firmar». La radio se queda abierta. Oyes su respiración."}}),

card("n5_4",{n:5,beat:4,who:"Puerta del Sector B",art:"n5_4",snd:"knock",
 text:"La puerta del Sector B. Tras la mirilla, agua hasta la cintura. Desde dentro llaman: tres golpes rápidos y uno lento.",
 L:s=>s.items.includes("llave")
  ?{l:"Abrir con la llave B",r:"La llave B gira. La puerta cede hacia dentro.",fx:{nervios:4},next:"n5_bajar"}
  :{l:"Forzar la puerta",r:"Empujas con el hombro hasta que la puerta cede.",fx:{nervios:12,puertas:-20},next:"n5_bajar"},
 R:{l:"No abrir",fx:{puertas:14,nervios:6},r:"Los golpes paran. Arriba se oye el clic de la radio."}}),

card("n5_bajar",{n:5,chain:true,who:"Sector B",art:"n5_bajar",snd:"water",
 text:s=>"Bajas. El agua está templada, como una bañera olvidada. En la cama 04, bajo la superficie, una niña con "+(s.items.includes("zapato")?"un solo zapato":"los pies descalzos")+" te mira sin parpadear."+(s.items.includes("cuerda")?" Atas la cuerda a la barandilla.":""),
 L:s=>({l:"Darle la mano",fx:{nervios:s.items.includes("cuerda")?6:22},set:{de_la_mano:true},inc:{ines:s.items.includes("zapato")?2:1},
  r:(s.items.includes("zapato")?"Le pones su zapato. ":"")+"Su mano no pesa nada. «¿Me sacas? Papá no se atreve.»"}),
 R:{l:"Subir corriendo",fx:{nervios:16},r:"Subes de espaldas, sin quitarle ojo. No te sigue. Todavía."}}),

card("n5_8",{n:5,beat:8,who:"El celador",art:"n5_8",snd:"water",
 text:"El celador te corta el paso en la escalera, chorreando. «Si sacas a mi hija, todos sabrán lo que firmé.»",
 L:s=>s.flags.confesion||s.flags.director
  ?{l:"«Ya lo sé todo»",fx:{nervios:-12},inc:{ines:1},r:"Baja la cabeza. Por primera vez en cuarenta años, se aparta de la escalera."}
  :{l:"Empujarle",fx:{nervios:14,puertas:-8},r:"Es como empujar una ola. Te deja pasar, pero te moja hasta los huesos."},
 R:{l:"Volver al puesto",fx:{empresa:10,nervios:4},r:"Asiente. «Así es mejor. Así nadie se entera.» Y vuelve a su cubo."}}),

card("n5_11",{n:5,beat:11,who:"El libro rojo",art:"n5_11",snd:"paper",
 text:"Llegas a la página 31 del registro de Santa Lucía. El papel carbón está puesto al revés. Si firmas, tu nombre va a quedar escrito sobre el de la última pasajera. Afuera se oye el motor de la buseta.",
 L:{l:"Firmar",end:"fijo"},
 R:s=>{
  const truth=s.items.some(k=>["lista","tiza","copia"].includes(k));
  if(!truth)return {l:"Negarte y salir",end:"amanecer"};
  return {l:s.items.includes("lista")?"Transcribir la lista":s.items.includes("copia")?"Usar la copia al carbón":"Escribir la verdad con tiza",
   end:(s.flags.de_la_mano&&(s.flags.ines||0)>=4)?"verdad":"a_medias"};
 }}),

card("n5_nivel",{n:5,w:2,who:"Sótano",art:"n5_nivel",snd:"water",
 text:"El agua sube un peldaño más. Ya se oye desde el puesto, chapoteando contra la puerta como algo que pide pasar.",
 L:{l:"Abrir el desagüe",fx:{puertas:-12,nervios:-10},r:"El nivel baja. En el sumidero, algo pequeño se agarra a la rejilla y no se deja tragar."},
 R:{l:"Tapar con sacos",fx:{puertas:14,luz:-6},r:"Los sacos aguantan. Al otro lado, alguien los va abriendo con las uñas, de uno en uno."}}),

card("n5_sillas",{n:5,who:"Puesto de guardia",art:"n5_sillas",snd:"breath",
 text:"Las tres sillas del fondo tienen un uniforme de celador doblado cada una. En el monitor, las tres están ocupadas. En el puesto, vacías.",
 L:{l:"Hablarles",fx:{nervios:8},inc:{ines:1},r:"Una voz, la de Vera: «No firmes. Llévatela. Y apaga la luz al salir, que aquí se ve todo»."},
 R:{l:"Tapar el monitor",fx:{luz:-8,nervios:-8},r:"Por debajo de la tela se cuela un murmullo: siguen contándose, uno, dos, tres. Y cuatro."}}),

card("n5_luz",{n:5,who:"Generador",art:"n5_luz",snd:"drag",
 text:"El generador ruge como nunca. Todas las luces del Santa Lucía se encienden a la vez, incluso las del Sector B, incluso las que no tienen bombilla.",
 L:{l:"Bajar la potencia",fx:{luz:-16},r:"Las luces se van apagando por plantas. La última en apagarse es la de la cama 04."},
 R:{l:"Dejarlo todo encendido",fx:{luz:16,nervios:-10},r:"Con tanta luz se ve todo. Se ve demasiado. Se ve quién está sentado en cada cama."}}),

card("n5_ortega",{device:"radio",n:5,who:"Ortega · radio",art:"n5_ortega",snd:"relay",
 text:"Ortega llama por radio. «Mi padre firmó por mí, ¿sabes? Para que yo heredara la empresa. Alguien tiene que estar siempre dentro. Si no, ella sale.»",
 L:{l:"«¿Y qué pasa si sale?»",fx:{empresa:-12,nervios:4},set:{director:true},r:"Se le quiebra la voz. «Pues que todos sabrán que hubo una víctima. Y que la tachamos.»"},
 R:{l:"«Tranquilo, jefe»",fx:{empresa:12,nervios:-8},r:"«Es buen celador. Lo noto. Va a quedar muy bien en la silla.»"}})
];

// Cada id de escena (carta, carta-l/-r, intro-N, dawn-N, end-x) apunta a una placa de sanatorio/.
// Las placas salen de una cámara de la maqueta (arte/noche-1/camaras.json) o de fotos antiguas
// sin personas armonizadas con arte/placas/armonizar.py. Si un id no está, se busca su base
// quitando sufijos (n2-4-r → n2-4). Solo si nada coincide se usa la ilustración antigua escena-*.webp.
const cameraShots={
 celular:["n1-celular","n1-celular-l","n1-celular-r"],
 copia:["n1-copia"],
 buseta:["dawn-1","n1-buseta"],
 recepcion:["intro-1","relevo-r","n1-0-r","n1-quiet-l","g-sueno","g-sueno-r","g-nada","n5-sillas","g-camara-l"],
 radio:["relevo","relevo-l","n1-0","n1-0-l","n1-clip-r","n2-0","n2-radio","n2-vera-r","g-sueldo","n3-0","n4-0","n4-mentira","n5-ortega"],
 monitor:["n1-patrol","n1-patrol-l","n1-quiet","g-nada-l"],
 "monitor-escritorio":["g-camara"],
 "monitor-negro":["g-camara-r"],
 "monitor-pasillo":["g-ronda-r"],
 "monitor-gato":["g-gato-monitor"],
 "monitor-almohada":["g-gato-monitor-r"],
 gato:["n1-gato","n1-gato-l","n1-gato-r","g-gato-monitor-l"],
 ventana:["n1-patrol-r","n1-clip","n1-clip-l","n1-4-r"],
 "ventana-oscura":["g-farola","g-farola-r"],
 "reja-papel":["n1-4"],
 "reja-cerca":["n1-reja","n1-reja-r"],
 "puerta-patio":["n1-quiet-r","g-farola-l"],
 "papel-alfeizar":["n1-reja-l"],
 desague:["n1-desague"],
 "desague-limpio":["n1-desague-l","n1-desague-r","n1-11-l"],
 zapato:["n1-zapato","n1-zapato-r"],
 "zapato-cajon":["n1-zapato-l"],
 telefono:["n1-8","n1-8-l","n1-ines-r","g-madre","n4-11"],
 "telefono-descolgado":["n1-ines","n1-ines-l"],
 registro:["n1-registro","n1-registro-l","n1-registro-r","n1-wait","n1-11-r","n2-relevo-monja-r"],
 amanecer:["n1-11","end-amanecer"],
 pasillo:["g-ronda","g-portazos-l","n2-carrito","n2-carrito-r"],
 aseo:["g-espejo","g-espejo-r"],
 "espejo-roto":["g-espejo-l"],
 montacamas:["g-ascensor","n2-cama-r"],
 "tablero-electrico":["g-cuadro"],
 taquillas:["n4-relevos"],
 "nota-vera":["n2-vera"],
 pabellon:["intro-2","n2-4","n2-carrito-l","n2-relevo-monja","n2-relevo-monja-l","g-sueno-l"],
 "pabellon-oscuro":["n2-8","n2-8-mal","n2-4-r"],
 "cama-04":["dawn-2","n2-sabana","n2-radio-l"],
 pulsera:["n2-sabana-l"],
 escalera:["n2-sabana-r","n2-8-ok","n2-gotera-r","g-voz","g-canica-l"],
 "escalera-sector-b":["n3-11","n3-8","n5-4","n5-8"],
 "pizarra-nunca":["n2-11"],
 pizarra:["n2-11-l"],
 "pizarra-0600":["n2-11-r"],
 "cama-pasillo":["n2-cama","n2-tubos-r"],
 fluorescentes:["n2-tubos"],
 gotera:["n2-gotera"],
 "vaso-agua":["g-cafe"],
 lavamanos:["g-cafe-r"],
 "silla-pasillo":["g-silla","g-ronda-l"],
 canica:["g-canica"],
 walkie:["g-walkie"],
 "ala-este":["g-portazos"],
 "reloj-fichar":["g-fichar"],
 boletin:["g-nada-r"],
 "gato-sotano":["g-gato-bufa"],
 "gato-cama-04":["g-gato-monitor"],
 "almohada-04":["g-gato-monitor-r"],
 archivo:["intro-4","n4-4","n4-foto"],
 capilla:["n4-8","n4-organo","n4-confesion"],
 calderas:["intro-3","dawn-3","n3-4","n3-horno","n5-luz"],
 "sector-b":["intro-5","n3-cubo","n5-nivel","n5-bajar","n5-bajar-zapato","n5-bajar-cuerda","n5-bajar-zapato-cuerda"],
 "libro-rojo":["n5-0","n5-11","end-fijo"],
 "termo-calderas":["n3-visita"],
 "final-luz0":["end-luz0"],
 "final-luz100":["end-luz100"],
 "final-nervios0":["end-nervios0"],
 "final-nervios100":["end-nervios100"],
 "final-puertas0":["end-puertas0"],
 "final-puertas100":["end-puertas100"],
 "final-empresa0":["end-empresa0"],
 "final-empresa100":["end-empresa100"],
 "final-a-medias":["end-a-medias"],
 "final-verdad":["end-verdad"],
};
const artFiles=new Map(Object.entries(cameraShots).flatMap(([camera,ids])=>ids.map(id=>[id,camera])));
function artFile(id){
 const full=id.replaceAll("_","-").toLowerCase();
 for(let key=full;key;key=key.includes("-")?key.slice(0,key.lastIndexOf("-")):""){
  const camera=artFiles.get(key);
  if(camera)return "sanatorio/"+camera+".webp";
 }
 return "escena-"+full+".webp";
}
const api={nights,endings,cards,artFile};
if(typeof module!=="undefined")module.exports=api;else root.Cartas=api;
})(globalThis);
