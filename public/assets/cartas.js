// El Turno Nocturno · contenido del juego (noches, cartas y finales).
// Las barras van de 0 a 100. Si una llega a 0 o a 100, el guardia no termina el turno.
(function (root) {
"use strict";

const nights = [
 {n:1,name:"La reja",place:"Recepción",art:"intro-1",
  intro:"Tu primer turno empieza a las once de la noche. El Santa Lucía está cerrado desde la inundación de 1986. Desde tu silla ves el patio y, al fondo, la reja de la calle. A la derecha de la ventana está la puerta para salir. Dejas tu celular junto al registro. El teléfono rojo del escritorio solo sirve para llamadas internas.",
  dawn:"Amanece. La lluvia no para, pero se vuelve gris en lugar de negra. Ortega deja un mensaje. «Ya llegó el relevo. Esta noche te toca vigilar el pabellón de camas»."},
 {n:2,name:"Treinta camas",place:"Pabellón de camas",art:"intro-2",
  intro:"El pabellón tiene treinta camas de hierro y olor a lejía vieja. Esta noche tu puesto está al fondo, junto a la cama 04. Frente al control están las taquillas del personal; por el cristal se ve la pizarra de turnos.",
  dawn:"A las seis, las treinta y una camas están hechas. Tú no has hecho ninguna."},
 {n:3,name:"La caldera",place:"Sala de calderas",art:"intro-3",
  intro:"El generador falla. Esta noche vigilas desde la sala de calderas, a un tramo de escalera del sótano inundado. Desde aquí se oye el agua respirar. El generador está junto al horno; las tuberías atraviesan el muro hacia el Sector B.",
  dawn:"El generador aguanta hasta el amanecer. Tú también, por poco. En tus botas hay barro del sótano y no recuerdas haber bajado."},
 {n:4,name:"Lo que se firmó",place:"Archivo y capilla",art:"intro-4",
  intro:"Ortega quiere el archivo vacío antes del lunes. Sigues el pasillo de las taquillas hasta las cajas de 1986. Una puerta lateral lleva a la antigua capilla. Desde el archivo ves el órgano, el confesionario y un hilo de cera bajo los bancos. Una tecla suena antes de que entres.",
  dawn:"Sale el sol, o algo parecido. Mañana es la última noche de prueba. Ortega dice que traerá «el libro»."},
 {n:5,name:"El Sector B",place:"Sótano inundado",art:"intro-5",
  intro:"Última noche. Ortega espera en el puesto con un libro de tapas rojas. El agua del sótano ha subido tres peldaños. Desde el puesto bajas hasta el rellano de calderas. La escalera sigue bajo el agua hasta la puerta del Sector B. Al otro lado está la última fila de camas.",
  dawn:""}
];

// Finales. Los de barra cortan el turno: llega un relevo. Los de historia cierran la partida.
const endings = {
 luz0:{title:"A oscuras",art:"end-luz0",text:"Se fundió la última bombilla. En la negrura oíste una rueda acercarse, chirriando una vez por cada vuelta. Por la mañana tu silla estaba vacía, y la cama 04 hecha, con un bulto de tu tamaño bajo la sábana."},
 luz100:{title:"Sobrecarga",art:"end-luz100",text:"Lo encendiste todo. El cuadro eléctrico ardió, y durante un segundo, en cada monitor, las treinta y una camas estaban ocupadas. Una de ellas eras tú."},
 nervios0:{title:"Demasiada calma",art:"end-nervios0",text:"Estabas tan en paz que cerraste los ojos un momento. Al abrirlos, alguien te arropaba con una sábana mojada y te tachaba de una lista. «Fuera», susurró. «Todos fuera»."},
 nervios100:{title:"Pánico",art:"end-nervios100",text:"Echaste a correr. La puerta principal se abrió sin resistencia y daba al pasillo del sótano. Volviste a abrirla. Sótano. Y otra vez. El agua ya te llegaba por la cintura."},
 puertas0:{title:"Puertas abiertas",art:"end-puertas0",text:"Lo dejaste todo abierto. El relevo encontró el puesto vacío, la silla girada hacia la escalera y un rastro de pies descalzos que bajaba. Solo bajaba."},
 puertas100:{title:"Bajo llave",art:"end-puertas100",text:"Sellaste cada puerta, cada ventana, cada rejilla. Ya no podía entrar nada. Tampoco salir. Lo malo es que el agua ya estaba dentro, y empezó a subir."},
 empresa0:{title:"Despido procedente",art:"end-empresa0",text:"Ortega te despidió por radio: «Deja el uniforme en la silla al salir». Al día siguiente, el nuevo guardia encontró tu uniforme doblado en la silla tres. Dentro seguías tú."},
 empresa100:{title:"Contrato indefinido",art:"end-empresa100",text:"Ortega quedó tan contento que te hizo fijo antes de tiempo. Firmaste. Era indefinido de verdad: sigues en el puesto, vigilando las cámaras, mucho después de que se pudra la silla."},
 fijo:{title:"El libro rojo",art:"end-fijo",final:true,text:"Firmas en la página 31. Ortega sonríe y cierra el libro. Amanece, pero por la ventana el sol no se mueve. Te sientas en la silla del fondo y doblas tu uniforme con cuidado. La empresa siempre tiene a alguien dentro. Ahora eres tú."},
 amanecer:{title:"Turno cumplido",art:"end-amanecer",final:true,text:"No firmas. Sales por la verja a las 06:00 sin mirar atrás. Ortega ya habla por teléfono con el siguiente candidato. Esa tarde, en tu casa, el grifo gotea toda la noche: tres gotas rápidas y una lenta. Sabes perfectamente quién pregunta por qué no la sacaste."},
 a_medias:{title:"La verdad, sola",art:"end-a_medias",final:true,text:"Escribes en la página 31 lo que pasó en 1986. Ortega se pone pálido. El libro empieza a gotear, pero nadie sube del sótano: la niña no te conoce lo suficiente para fiarse. Sales a la calle. Abajo, alguien sigue esperando a que vuelvan por ella."},
 verdad:{title:"Inés Ruiz, cama 04",art:"end-verdad",final:true,text:"En la página 31 escribes: «Inés Ruiz, cama 04. No evacuada». La tinta no se corre. El agua del sótano baja de golpe, como un suspiro. Inés sube la escalera de tu mano, dejando huellas mojadas en cada peldaño, y cruza la verja con el sol. Las tres sillas del puesto quedan vacías. Por primera vez desde 1986, en el Santa Lucía no queda nadie de guardia."}
};

// Atajo para escribir cartas.
const card=(id,o)=>({id,...o});

const cards = [
// ── Comunes ─────────────────────────────────────────────
card("relevo",{device:"radio",n:0,free:true,who:"Ortega · radio",art:"relevo",snd:"relay",
 text:"Ortega te llama por radio. «{guardia}, hoy cubres a {anterior}. El uniforme está en el casillero. Toma asiento. La silla número tres se queda vacía».",
 L:{l:"¿Por qué se fue?",fx:{nervios:4},r:"«Cuando llegué, ya se había ido. Dejó el uniforme doblado. Hasta dejó las llaves»."},
 R:{l:"Empezar la ronda",fx:{empresa:6},r:"«Bien. Si necesitas algo, llámame por esta radio»."}}),

card("g_cafe",{n:0,who:"Máquina de café",art:"g_cafe",snd:"water",
 text:"La máquina junto a recepción deja caer un vaso. Nadie apretó el botón. Te acercas. Está lleno de agua tibia y turbia.",
 L:{l:"Probar el agua",fx:{nervios:-18,luz:-4},r:"Sabe a tierra mojada. Dejas el vaso en el escritorio y te sientas un momento."},
 R:{l:"Vaciar el vaso",fx:{nervios:2},r:"Lo vacías en el lavamanos. El agua se queda en el fondo aunque el desagüe está destapado."}}),

card("g_camara",{n:0,who:"Cámara 3",art:"g_camara",snd:"relay",scare:true,
 text:"En el monitor ves tu escritorio desde atrás. Estás de pie frente a la pantalla. En la silla que acabas de dejar hay alguien sentado.",
 L:{l:"Voltear despacio",fx:{nervios:18},r:"La silla está vacía. Todavía gira un poco. El asiento está mojado."},
 R:{l:"Apagar el monitor",fx:{luz:-8,nervios:2},r:"La pantalla se pone negra. En el reflejo ves tu cara. Al lado aparece una segunda silueta, mucho más baja."}}),

card("g_madre",{device:"celular",n:0,who:"Mamá · celular",art:"g_madre",snd:"phone",
 text:"Vibra tu celular. Es tu mamá. «¿Ya comiste?», te pregunta. Reconoces el ruido de su cocina. Está lavando los platos.",
 L:{l:"Hablar un rato",fx:{nervios:-18,empresa:-8},r:"Le cuentas que la lluvia no para. «Entonces abrígate bien». Se despiden. Dejas el celular junto al registro y vuelves a revisar la entrada."},
 R:{l:"Decirle que estás trabajando",fx:{empresa:8,nervios:6},r:"«Bueno, hablamos cuando salgas. Cuídate». Esperas a que cuelgue. La pantalla se apaga y sigues con la ronda."}}),

card("g_ronda",{n:0,who:"Pasillo norte",art:"g_ronda",snd:"drag",
 text:"Toca ronda por el pasillo norte. El fluorescente del fondo parpadea con un ritmo extraño. Casi parece morse.",
 L:{l:"Hacer la ronda",fx:{puertas:10,nervios:5,luz:-5},r:"Cierras ocho puertas. Al volver, una está abierta y tiene una silla delante."},
 R:{l:"Vigilar por cámara",fx:{empresa:-9,luz:-7},r:"En la pantalla, el fluorescente deja de parpadear justo cuando lo miras. Educado."}}),

card("g_portazos",{n:0,who:"Ala este",art:"g_portazos",snd:"knock",
 text:"Una puerta del ala este se cierra de golpe. Luego otra. Luego otra. Cada portazo suena una puerta más cerca de ti.",
 L:{l:"Cerrar la tuya antes",fx:{puertas:18,nervios:2},r:"El siguiente portazo es el de tu puerta. Desde fuera. Alguien comprueba el picaporte y se va."},
 R:{l:"Gritar: «¿Hola?»",fx:{puertas:-14,nervios:-14},r:"Los portazos se detienen en seco, como si alguien se hubiera avergonzado."}}),

card("g_sueldo",{device:"radio",n:0,who:"Ortega · radio",art:"g_sueldo",snd:"relay",
 text:"«Te informo de que este mes la nómina se paga en especie. ¿Prefieres vales de comedor o una placa conmemorativa del Santa Lucía?»",
 L:{l:"Los vales",fx:{empresa:6,nervios:-8},r:"«Buena elección. Caducan en 1987, pero buena elección.»"},
 R:{l:"Protestar",fx:{empresa:-14,nervios:-10},r:"«Tu queja queda registrada. Bueno, registrada no. Oída.»"}}),

card("g_silla",{n:0,who:"Pasillo",art:"g_silla",snd:"drag",
 text:"La silla del pasillo ha cambiado de sitio. Ahora está pegada a la ventanilla de tu puesto, mirando hacia dentro.",
 L:{l:"Devolverla a su sitio",fx:{nervios:6,puertas:4},r:"Pesa como si alguien siguiera sentado. Al soltarla, cruje aliviada."},
 R:{l:"Dejarla donde está",fx:{nervios:1,puertas:-6},r:"Pasas el resto de la hora sin mirar hacia la ventanilla. Notas que la silla sí te mira."}}),

card("g_ascensor",{n:0,who:"Montacamas",art:"g_ascensor",snd:"wheel",
 text:"El montacamas llega a tu planta y abre las puertas. Está vacío. No se cierra. Espera.",
 L:{l:"Subir",fx:{nervios:11,luz:-8},r:"Pulsas la planta 1. El panel marca -2. Las puertas no se abren hasta que dices «por favor»."},
 R:{l:"Mandarlo abajo",fx:{nervios:2,puertas:6},r:"Baja. Al minuto vuelve. Ahora hay una sábana doblada en el suelo, y huele a río."}}),

card("g_farola",{n:0,who:"Patio",art:"g_farola",snd:"air",
 text:"La luz junto a la reja se apaga. Desde la ventana ves un espacio entre las gotas, como si la lluvia cayera sobre un paraguas invisible.",
 L:{l:"Encender la luz de emergencia",fx:{luz:-10,nervios:-10},r:"La luz de emergencia alcanza el patio. Está vacío. Cerca de la reja distingues dos huellas en el agua."},
 R:{l:"Escuchar desde el escritorio",fx:{nervios:6},r:"Apartas la vista. Oyes caer la lluvia sobre la piedra. Junto a la reja suena distinta, como si golpeara una tela."}}),

card("g_canica",{n:0,who:"Escalera",art:"g_canica",snd:"knock",
 text:"Una canica baja rebotando por la escalera, cruza el puesto y se para contra tu bota.",
 L:{l:"Devolverla rodando",fx:{nervios:-2},inc:{ines:1},r:"A los pocos segundos vuelve a bajar. Os pasáis un rato así. Es casi agradable, y eso es lo peor."},
 R:{l:"Guardártela",fx:{nervios:4,luz:4},r:"Arriba, alguien empieza a llorar muy bajito porque le falta una."}}),

card("g_sueno",{n:0,who:"Tus párpados",art:"g_sueno",snd:"breath",
 text:"Son las tantas. Te pesan los párpados como si los empujara alguien con los pulgares.",
 L:{l:"Echar una cabezada",fx:{nervios:-28,puertas:-10},r:"Sueñas que alguien te tapa con una sábana mojada y te dice «ya está, ya pasó»."},
 R:{l:"Café y más café",fx:{nervios:10,luz:-4},r:"Te tiembla el pulso. En el temblor de la taza ves una cara que no es la tuya."}}),

card("g_fichar",{n:0,who:"Reloj de asistencia",art:"g_fichar",snd:"paper",
 text:"Junto a la entrada, el reloj de asistencia marca una tarjeta. La tuya sigue en tu bolsillo. Oyes un segundo clic.",
 L:{l:"Pasar tu tarjeta",fx:{empresa:10,nervios:2},r:"Tu tarjeta sale marcada con una fecha antigua. Dice «05:58 · 14 de noviembre de 1986»."},
 R:{l:"Desconectar el reloj",fx:{empresa:-10,luz:-4},r:"Sacas el cable del enchufe. El reloj vuelve a marcar. Esta vez te quedas mirando la ranura vacía."}}),

card("g_walkie",{device:"radio",n:0,who:"Walkie",art:"g_walkie",snd:"tape",
 text:"Por el walkie se cuela una conversación vieja: «Pabellón B, ¿queda alguien?» «Negativo, todos fuera.» «¿Y la cama cuatro?» «Táchala.»",
 L:{l:"«¡Queda una!»",fx:{nervios:5,empresa:-6},inc:{ines:1},r:"Silencio en la frecuencia. Luego, una voz pequeña: «Gracias.»"},
 R:{l:"Cambiar de canal",fx:{nervios:1},r:"En el canal siguiente alguien cuenta camas. Va por la treinta y una."}}),

card("g_voz",{n:0,who:"Escalera",art:"g_voz",snd:"breath",scare:true,
 text:"Desde la escalera alguien te llama con tu propia voz: «{guardia}, baja un momento, que es importante.»",
 L:{l:"Bajar",fx:{nervios:16,puertas:-10},r:"Abajo no hay nadie. Arriba, en tu puesto, alguien coge la radio con tu voz: «Todo en orden, jefe.»"},
 R:{l:"«Sube tú»",fx:{nervios:12},r:"Silencio. Luego, pegado a tu oreja: «Vale.»"}}),

card("g_inspectora",{n:0,who:"Inspectora",art:"g_inspectora",snd:"paper",
 text:"A las tantas llega una inspectora de la aseguradora. Peinado de 1986, carpeta empapada. «¿Hubo víctimas en la riada?»",
 L:{l:"«No lo sé»",fx:{empresa:-12,nervios:-8},inc:{ines:1},r:"Te mira mucho rato. «Primera vez que alguien no dice que ninguna.» Se va dejando charcos."},
 R:{l:"«Ninguna»",fx:{empresa:14,nervios:4},r:"Apunta «ninguna». La tinta se escurre por la hoja como si llorara."}}),

card("g_cuadro",{n:0,who:"Cuadro eléctrico",art:"g_cuadro",snd:"relay",
 text:"El cuadro eléctrico zumba. Un interruptor sin etiqueta está bajado. Al lado alguien ha escrito a lápiz: «NO».",
 L:{l:"Subirlo",fx:{luz:18,nervios:4},r:"Se encienden las luces del Sector B. Nadie trabaja allí desde 1986. Alguien apaga una desde dentro."},
 R:{l:"Hacer caso al lápiz",fx:{luz:-6,nervios:-8},r:"Sabia decisión. Al rato, el interruptor sube solo. Lo vuelves a bajar. Él también es paciente."}}),

card("g_gato_bufa",{n:0,who:"Lázaro",art:"g_gato_bufa",snd:"breath",if:s=>s.flags.gato,
 text:"Lázaro se planta delante de la puerta del sótano con el lomo erizado como un cepillo, bufando a algo que tú no ves.",
 L:{l:"Hacerle caso y atrancar",fx:{puertas:15,nervios:-2},r:"Al otro lado algo se aleja chapoteando. Lázaro se lame una pata, muy profesional."},
 R:{l:"Abrir a ver qué es",fx:{puertas:-15,nervios:16},scare:true,r:"El pasillo está vacío y lleno de huellas de pies descalzos. Todas suben. Todas acaban en ti."}}),

card("g_gato_monitor",{n:0,who:"Cámara 2",art:"g_gato_monitor",snd:"air",if:s=>!s.flags.gato,
 text:"En la cámara 2 ves a un gato negro que duerme sobre la cama 04. De vez en cuando se gira y ronronea a la almohada, como si alguien lo acariciara.",
 L:{l:"Ir a por él",fx:{nervios:2,puertas:-6},set:{gato:true},r:"Te sigue sin protestar. Su chapa dice LÁZARO · STA. LUCÍA · 1984. Será otro gato con el mismo nombre. Será."},
 R:{l:"Dejarlo dormir",fx:{nervios:-10},r:"Cuando vuelves a mirar, el gato ya se fue. En la almohada hay pelos negros y la marca de una cabeza pequeña."}}),

card("g_espejo",{n:0,who:"Baño del personal",art:"g_espejo",snd:"water",scare:true,
 text:"En el espejo del baño tu reflejo lleva otro uniforme: el de celador. Sonríe con la boca llena de agua.",
 L:{l:"Romper el espejo",fx:{nervios:-10,puertas:-6},r:"Cada trozo en el suelo refleja una cama distinta."},
 R:{l:"Devolverle la sonrisa",fx:{nervios:14},r:"Sonreís a la vez. Luego él lo deja de hacer un segundo después que tú. Luego un segundo antes."}}),

card("g_nada",{n:0,repeat:true,w:.3,who:"Puesto de guardia",art:"g_nada",snd:"air",
 text:"Tienes un momento tranquilo en recepción. Se oye la lluvia contra la ventana y el zumbido del monitor.",
 L:{l:"Revisar las cámaras",fx:{luz:-5,nervios:-2},r:"Cambias de cámara. En la primera ves el patio; en la segunda, las camas. La tercera muestra tu escritorio. Las tres tienen señal."},
 R:{l:"Leer el periódico",fx:{nervios:-10,empresa:-4},r:"Es de noviembre de 1986. La nota sobre la inundación dice que lograron sacar a todos del sanatorio."}}),

// ── Noche 1 · La verja ──────────────────────────────────
card("n1_0",{device:"radio",n:1,beat:0,who:"Ortega · radio",art:"n1_0",snd:"relay",
 text:"La radio del escritorio hace clic. «{guardia}, soy Ortega. Firma el registro en cada ronda. Si suena el teléfono rojo, déjalo sonar. Y mantén cerrada la puerta del sótano».",
 L:{l:"Preguntar por el teléfono",fx:{nervios:6,empresa:-6},r:"«Es una línea interna. Antes conectaba con el sótano». Oyes el clic de la radio. Te quedas mirando el teléfono."},
 R:{l:"Confirmar las instrucciones",fx:{empresa:10},snd:"escribir",r:"«Bien. A las seis paso por el registro». Sueltas el botón de la radio y anotas la hora."}}),

card("n1_4",{n:1,beat:4,who:"La reja",art:"n1_4",snd:"knock",
 text:"Algo golpea la reja bajo la lluvia. Desde la silla no ves nada, así que te acercas a la ventana: al otro lado del patio, algo blanco asoma entre los barrotes. Dudas si quedarte adentro o salir a ver.",
 L:{l:"Salir a ver",fx:{nervios:2},next:"n1_reja"},
 R:{l:"Quedarte adentro",fx:{puertas:14,nervios:6},r:"Te quedas junto a la ventana. Los golpes siguen un rato y se detienen. Cuando vuelves a mirar, la cosa blanca es una hoja y está dentro del patio, pegada al suelo mojado. Al otro lado de la reja, un hombre de impermeable te mira con la mano vacía."}}),

card("n1_reja",{n:1,chain:true,free:true,who:"Hombre en la reja",art:"n1_reja",snd:"water",
 text:"Cruzas el patio bajo el agua y llegas a la reja. En la acera, un hombre de impermeable recoge una hoja mojada del suelo y te mira. «¿Sabe dónde está la cama cuatro?»",
 L:{l:"Abrirle la reja",fx:{puertas:-18,nervios:2},set:{celador:true},r:"Abres. El hombre pasa a tu lado con la hoja pegada al pecho, sin esperar respuesta. Cierras la reja y vuelves corriendo. Cuando llegas a recepción, la puerta del pasillo se está cerrando."},
 R:{l:"Dejarla cerrada",fx:{puertas:12,nervios:8},r:"Le dices que el sanatorio está cerrado. Él asiente, dobla la hoja y se la guarda. Vuelves a recepción sin darle la espalda. Desde la ventana, la acera ya está vacía, pero la hoja está dentro del patio, pegada al suelo."}}),

card("n1_8",{device:"telefono",n:1,beat:8,who:"Teléfono rojo",art:"n1_8",snd:"phone",
 text:"Desde el escritorio llega un timbre. Es el teléfono rojo. En la pantalla dice «SÓTANO». Recuerdas la instrucción de Ortega.",
 L:{l:"Dejarlo sonar",fx:{nervios:10,empresa:6},r:"Te quedas con la mano sobre el escritorio. El timbre se corta. Por un momento, la lucecita de la línea sigue encendida."},
 R:{l:"Contestar",fx:{empresa:-8},next:"n1_ines"}}),

card("n1_ines",{device:"telefono",n:1,chain:true,free:true,who:"Teléfono rojo",art:"n1_ines",snd:"tape",
 text:"Del otro lado habla una niña. «¿Tú cuidas la entrada? Perdí un zapato rojo. ¿Lo viste por ahí?»",
 L:s=>({l:s.items.includes("zapato")?"Decirle que guardaste el zapato":"Preguntarle su nombre",fx:{nervios:4},inc:{ines:1},set:{ines_hablo:true},
  r:s.items.includes("zapato")?"«¿Lo tienes tú? Gracias. Soy Inés, la de la cama cuatro». Se oye un clic y la línea queda en silencio.":"«Me llamo Inés. Mi cama es la cuatro». Quieres preguntarle en qué piso está. La llamada se corta."}),
 R:{l:"Colgar",fx:{nervios:8},r:"Dejas el auricular en su base. Está húmedo. La luz de la línea sigue encendida."}}),

card("n1_11",{n:1,beat:11,who:"Puerta principal",art:"n1_11",snd:"air",
 text:"Antes de entregar el turno, revisas la ventana de recepción. Hay dos marcas de manos en el vidrio. Pasas un dedo por el borde de una. El vaho se borra de tu lado.",
 L:{l:"Limpiar el vidrio",fx:{nervios:-14},r:"Pasas el trapo. El vidrio se empaña otra vez. Entre las dos marcas aparece una tercera, pequeña como la palma de un niño."},
 R:{l:"Enviarle una foto a Ortega",fx:{empresa:10,nervios:2},r:"Ortega responde casi de inmediato. «Debe ser humedad. Deja la foto en el registro». Guardas el celular."}}),

card("n1_zapato",{n:1,w:3,who:"Entrada",art:"n1_zapato",snd:"water",
 text:"En el tapete de la entrada encuentras un zapato rojo de niña. Está empapado. Levantas la lengüeta. Alguien escribió «Inés · cama 04».",
 L:{l:"Guardarlo",fx:{nervios:4},add:["zapato"],inc:{ines:1},r:"Envuelves el zapato en un trapo y lo guardas en el cajón. Al cerrarlo, oyes un chapoteo. Lo abres otra vez. El zapato está flotando."},
 R:{l:"Tirarlo a la basura",fx:{nervios:-2,puertas:4},r:"Lo tiras en el bote del patio. Al volver a recepción, encuentras el mismo zapato en el tapete. La punta ahora toca la puerta."}}),

card("n1_gato",{n:1,w:2,who:"Gato negro",art:"n1_gato",snd:"air",if:s=>!s.flags.gato,
 text:"Un gato negro pasa entre los barrotes. Te sigue hasta recepción, salta a la silla y se pone cómodo. La placa del collar dice «Lázaro · Santa Lucía · 1984».",
 L:{l:"Dejarlo salir",fx:{nervios:1},r:"Le abres la puerta. El gato cruza el patio y se pierde entre los barrotes."},
 R:{l:"Darle un poco de comida",fx:{nervios:-14,empresa:-4},set:{gato:true},r:"Come de tu mano. De pronto levanta las orejas y bufa mirando por encima de tu hombro. Te das vuelta. La puerta está cerrada."}}),

card("n1_mateo",{n:1,w:2,who:"Mateo",art:"n1_mateo",snd:"knock",
 text:"Un muchacho toca la reja. Trae un celular y un aro de luz. «Soy Mateo. Grabo videos de lugares abandonados. ¿Me dejas grabar el patio? Solo diez minutos».",
 L:{l:"Pedirle que se vaya",fx:{puertas:10,empresa:5},r:"Mateo apaga el aro y se aleja hablando a la cámara. A través de la reja ves cómo se pierde su luz."},
 R:{l:"Dejarlo grabar",fx:{puertas:-10,empresa:-10,nervios:-10},set:{mateo:true},r:"Le abres. Mateo empieza a grabar junto a la entrada. Cuando vuelves al escritorio, su luz ya se ve al fondo del pasillo."}}),

card("n1_mateo2",{device:"celular",n:0,who:"Celular de Mateo",art:"n1_mateo2",snd:"tape",if:s=>s.flags.mateo&&!s.flags.mateo2&&s.log.at(-1)?.who!=="Mateo",set:{mateo2:true},
 text:"Reconoces el aro de luz de Mateo sobre el mostrador. Su celular sigue transmitiendo. Hay una sola persona conectada. Deja un mensaje: «Mira detrás de ti».",
 L:{l:"Voltear",fx:{nervios:16},scare:true,set:{mateo2:true},r:"Miras. Solo está tu silla. Al volver a la pantalla, hay otro mensaje: «Ahora mira al frente»."},
 R:{l:"Cerrar la transmisión",fx:{nervios:-8,empresa:5},set:{mateo2:true},r:"Justo antes de que se apague la pantalla, ves a Mateo acostado. En la cabecera se alcanza a leer «04»."}}),

card("n1_desague",{n:1,who:"Patio",art:"n1_desague",snd:"water",
 text:"Por debajo de la puerta entra un hilo de agua. Desde la ventana ves la coladera del patio tapada. La lluvia ya alcanzó el primer escalón.",
 L:{l:"Destapar el desagüe",fx:{puertas:-8,nervios:8},r:"Sales y levantas la rejilla. Lo que parecía un trapo es un mechón de pelo. Tiras. Todavía queda más bajo la rejilla."},
 R:{l:"Poner sacos en la puerta",fx:{puertas:12,luz:-5},r:"Acomodas los sacos por fuera. El agua queda del otro lado. Antes de entrar, revisas que la puerta cierre bien."}}),

card("n1_registro",{n:1,who:"Libro de rondas",art:"n1_registro",snd:"paper",
 text:"Abres el registro para firmar la ronda. En la hoja de hoy hay una línea que dice «04:15». Ya tiene tu firma. Reconoces hasta el punto que dejaste torcido.",
 L:{l:"Firmar en la misma línea",fx:{empresa:14,nervios:6},r:"Repasas la firma con la punta del bolígrafo. Tu mano sigue cada curva como si ya la hubiera hecho."},
 R:{l:"Cerrar el registro",fx:{empresa:-14,nervios:-8},r:"Dejas el bolígrafo sobre la mesa. Adentro del libro cerrado, algo raspa el papel."}}),

card("n1_celador",{n:0,who:"Piso de arriba",art:"n1_celador",snd:"wheel",if:s=>s.flags.celador&&s.night<=2,
 text:"Desde recepción oyes rodar una camilla en el piso de arriba. Una voz de hombre cuenta: «Veintinueve, treinta. Ya salieron todos». Reconoces la voz del hombre al que le abriste.",
 L:{l:"Subir a revisar",fx:{nervios:11},r:"Subes por la escalera. La camilla está vacía. Sobre la sábana hay una lista mojada. Alguien tachó una línea con tanta fuerza que rompió la hoja."},
 R:{l:"Preguntar por la cama cuatro",fx:{nervios:2},inc:{ines:1},r:"Las ruedas se detienen. Esperas. Arriba, el hombre empieza a contar otra vez, desde uno."}}),

// ── Noche 2 · Treinta camas ─────────────────────────────
card("n2_0",{device:"radio",n:2,beat:0,who:"Ortega · radio",art:"n2_0",snd:"relay",
 text:"«Hoy, ronda por el Pabellón de camas. Cuéntalas. Son treinta. Si te salen treinta y una, no vuelvas a contar.»",
 L:{l:"¿Y si salen 31?",fx:{nervios:6,empresa:-5},r:"«Pues apuntas treinta. Para eso te pago. Bueno. Para eso te pagaré.»"},
 R:{l:"Treinta. Entendido",fx:{empresa:10},r:"«Excelente. Eres de los míos.» No sabes si eso es bueno."}}),

card("n2_4",{n:2,beat:4,who:"Pabellón de camas",art:"n2_4",snd:"wheel",
 text:"Cuentas. Treinta y una. La 04 está hecha, con la sábana recién planchada y un bulto pequeño debajo que sube y baja.",
 L:{l:"Levantar la sábana",fx:{nervios:8},next:"n2_sabana"},
 R:{l:"Apuntar treinta",fx:{empresa:10,nervios:10},r:"Apuntas treinta. El bulto deja de respirar, aliviado o decepcionado."}}),

card("n2_sabana",{n:2,chain:true,who:"Cama 04",art:"n2_sabana",snd:"water",
 text:"Debajo hay un charco con forma de niña dormida y una pulsera de plástico: INÉS RUIZ · SECTOR B · CAMA 04.",
 L:{l:"Guardar la pulsera",fx:{nervios:4},add:["pulsera"],inc:{ines:1},r:"Está fría como agua de pozo. Al fondo del pabellón alguien susurra «es mía, pero vale»."},
 R:{l:"Dejarla donde está",fx:{nervios:-9},r:"Vuelves a tapar el charco. Cuando miras otra vez, el charco tiene huellas que se van."}}),

card("n2_8",{n:2,beat:8,who:"Sor Remedios",art:"n2_8",snd:"wheel",
 text:"Una monja con la toca chorreando empuja un carrito de medicinas. «La medicación, criatura. ¿Tú también te tomas la tuya?» Las ruedas no hacen ruido.",
 L:{l:"Tomar la pastilla",fx:{nervios:-26,luz:-5},r:"Sabe a óxido. Todo se calma. Todo. Demasiado."},
 R:{l:"Rechazarla",fx:{nervios:6},set:{remedios:true},r:"«Allá tú. Los que no se la toman ven cosas. Luego no vengas llorando al Sector B.»"}}),

card("n2_11",{n:2,beat:11,who:"Pizarra de turnos",art:"n2_11",snd:"paper",
 text:"Alguien ha escrito con tiza azul en la pizarra de turnos: GUARDIA DE NOCHE: {guardia}. ALTA: NUNCA.",
 L:{l:"Borrarlo",fx:{nervios:-10},r:"La pizarra queda limpia. La tiza azul cae al suelo y rueda sola hasta la escalera."},
 R:{l:"Corregir: «Alta 06:00»",fx:{nervios:-14,empresa:-5},add:["tiza"],inc:{ines:1},r:"Una mano pequeña tacha tu hora y escribe debajo: «¿Y yo?»"}}),

card("n2_cama",{n:2,who:"Cama de hierro",art:"n2_cama",snd:"wheel",
 text:"Una cama de hierro rueda sola por el pasillo, despacio, chirriando una vez por vuelta. Viene hacia tu puesto.",
 L:{l:"Pararla con el pie",fx:{nervios:10,puertas:5},r:"Se detiene. Las sábanas siguen moviéndose un rato, como alguien que se acomoda."},
 R:{l:"Apartarte",fx:{puertas:-10},r:"Pasa a tu lado y se mete en el montacamas. El montacamas baja. No tiene corriente."}}),

card("n2_tubos",{n:2,who:"Fluorescentes",art:"n2_tubos",snd:"relay",
 text:"Los fluorescentes del pabellón parpadean. En cada parpadeo, el pasillo parece un poco más corto.",
 L:{l:"Cambiar los tubos",fx:{luz:15,nervios:2},r:"Mientras cambias el último, algo respira en la escalera de mano, justo debajo de ti."},
 R:{l:"Dejarlos así",fx:{luz:-10,nervios:6},r:"Al quinto parpadeo, al fondo del pasillo, hay una cama que antes no estaba. Al sexto, está más cerca."}}),

card("n2_vera",{n:2,w:2,who:"Taquilla de Vera",art:"n2_vera",snd:"paper",
 text:"En la taquilla del guardia anterior hay una nota: «Soy Vera, guardia nº 7. NO firmes el libro rojo. Dale de comer al gato, él sabe.»",
 L:{l:"Guardar la nota",fx:{nervios:-9},set:{vera:true},r:"La doblas en cuatro. Cuando la abres de nuevo, al final hay una línea más: «Gracias»."},
 R:{l:"Dársela a Ortega",fx:{empresa:15,nervios:2},r:"«Vera era muy creativa. Tírala.» Esa noche, la radio sisea su nombre cada media hora."}}),

card("n2_radio",{device:"radio",n:2,who:"Radio del puesto",art:"n2_radio",snd:"tape",
 text:"La radio sintoniza sola un programa de madrugada. La locutora: «Y para {guardia}, que pasa la noche a solas en el Santa Lucía, una canción… de cuna.»",
 L:{l:"Apagar la radio",fx:{nervios:6,luz:-3},r:"Apagada, la canción sigue sonando. Más bajito. Desde la cama 04."},
 R:{l:"Escucharla",fx:{nervios:-16,empresa:-4},r:"Es preciosa. Al terminar, la locutora dice: «Ya se ha dormido. Ahora, {guardia}, despacito, gira la cabeza.»"}}),

card("n2_gotera",{n:2,who:"Techo",art:"n2_gotera",snd:"water",
 text:"Gotea del techo justo sobre el libro de registro. Las gotas están templadas.",
 L:{l:"Mover el libro",fx:{empresa:5},r:"La gotera se mueve contigo. Medio metro. Otro medio metro."},
 R:{l:"Subir a mirar",fx:{nervios:16},scare:true,r:"Arriba no hay agua. Hay una niña descalza, de pie sobre la mancha, mirando el suelo. Mirándote a ti."}}),

card("n2_relevo_monja",{n:2,who:"Sor Remedios",art:"n2_relevo_monja",snd:"breath",if:s=>s.flags.remedios,
 text:"Sor Remedios te espera junto a tu silla. «¿Ya ves cosas? Te lo dije. Ahora dime: ¿quieres dejar de verlas o quieres entenderlas?»",
 L:{l:"Dejar de verlas",fx:{nervios:-22,empresa:6},r:"Te pone una mano helada en los ojos. Cuando la quita, el pabellón tiene treinta camas exactas. Qué alivio. Qué raro."},
 R:{l:"Entenderlas",fx:{nervios:8},inc:{ines:1},r:"«La niña no quiere asustarte. Quiere que alguien la apunte bien.» Y se va sin ruedas, sin pies."}}),

// ── Noche 3 · La caldera ───────────────────────────────
card("n3_0",{device:"radio",n:3,beat:0,who:"Ortega · radio",art:"n3_0",snd:"relay",
 text:"«El generador está fallando. Hoy vigilas desde la sala de calderas. Hay que darle a la manivela de vez en cuando o se apaga el edificio entero. Y tú dentro.»",
 L:{l:"Eso no es mi trabajo",fx:{empresa:-14},r:"«Ahora sí. Enhorabuena por el ascenso. Mismo sueldo.»"},
 R:{l:"Vale, jefe",fx:{empresa:10,luz:8},r:"«Así me gusta. Y si oyes algo en el sótano: son tuberías. Todo son tuberías.»"}}),

card("n3_4",{n:3,beat:4,who:"Generador",art:"n3_4",snd:"drag",
 text:"El generador tose. En el manómetro la aguja no marca presión: marca nombres. Avanza despacio por la esfera y se detiene en el tuyo.",
 L:{l:"Dar a la manivela",fx:{luz:20,nervios:6},r:"La aguja salta al siguiente nombre. Es el de Vera. Luego otro. Luego otro. Al final de la esfera no hay número: hay un dibujo de una niña."},
 R:{l:"Apagarlo un rato",fx:{luz:-24,nervios:-12},r:"En el silencio repentino oyes respirar las tuberías. Se acompasan con tu respiración. Luego te adelantan."}}),

card("n3_8",{n:3,beat:8,who:"El celador",art:"n3_8",snd:"water",
 text:"El celador está en la sala, de espaldas, sacando agua del sótano con un cubo. Un cubo. Lleva así desde 1986, a juzgar por el pantalón.",
 L:{l:"Ayudarle",fx:{nervios:2},next:"n3_cubo"},
 R:{l:"No interrumpir",fx:{nervios:6,puertas:4},r:"No se gira. Pero al salir, el ruido del cubo se para y oyes que te sigue un rato con la mirada."}}),

card("n3_cubo",{n:3,chain:true,who:"El celador",art:"n3_cubo",snd:"water",
 text:"Te pasa el cubo. Su voz suena como una tubería: «Yo la taché. Me dijeron que firmara que todos estaban fuera. Firmé. Mi hija estaba abajo.»",
 L:{l:"«¿Quién te obligó?»",fx:{nervios:10,empresa:-8},set:{director:true},r:"«El director. Eugenio Ortega.» Se le cae el cubo. Ortega. Como tu jefe. Exactamente como tu jefe."},
 R:{l:"«Ayúdame a sacarla»",fx:{nervios:-10},add:["llave"],inc:{ines:1},r:"Te pone algo frío en la mano: una llave de latón con una B. «Yo ya no puedo bajar. Me tiene miedo.»"}}),

card("n3_11",{n:3,beat:11,who:"Puerta del sótano",art:"n3_11",snd:"breath",
 text:"La puerta del sótano está entornada un dedo. Del hueco sale aire húmedo y una canción de cuna tarareada debajo del agua.",
 L:{l:"Cerrarla con llave",fx:{puertas:15,nervios:-9},r:"La canción se corta en seco, como una niña a la que han mandado a callar."},
 R:{l:"Tararear con ella",fx:{nervios:-12,puertas:-10},inc:{ines:1},r:"Se detiene un segundo. Luego sigue, más contenta. Y más cerca de la puerta."}}),

card("n3_rata",{n:3,who:"Rata",art:"n3_rata",snd:"drag",
 text:"Una rata del tamaño de un zapato sale de la caldera con algo brillante entre los dientes.",
 L:{l:"Espantarla",fx:{nervios:2},r:"Suelta un anillo de casado. Grabado por dentro: «Anselmo y Pilar, 1974». Anselmo. Ruiz. El celador."},
 R:{l:"Seguirla",fx:{nervios:8,luz:-5},add:["cuerda"],r:"Te lleva a un armario de mantenimiento. Dentro hay una cuerda de escalada nueva y un uniforme de guardia doblado. Con tu talla."}}),

card("n3_golpes",{n:3,who:"Tuberías",art:"n3_golpes",snd:"knock",
 text:"Por las tuberías llegan golpes: tres rápidos y uno lento. Otra vez. Otra vez. Alguien está llamando.",
 L:{l:"Responder igual",fx:{nervios:2},inc:{ines:1},r:"Silencio. Luego tres rápidos, uno lento y una risa de niña que recorre toda la instalación."},
 R:{l:"Aislar la tubería",fx:{puertas:10,luz:-5},r:"Los golpes se trasladan a otra tubería. Y luego a la pared. Y luego a tu silla."}}),

card("n3_visita",{n:3,w:2,who:"Ortega",art:"n3_visita",snd:"knock",
 text:"Ortega aparece en persona. Nunca había venido. Trae un termo y, aunque diluvia, no está mojado.",
 L:{l:"Ofrecerle tu silla",fx:{empresa:15},r:"Se sienta. «Mi padre se sentaba aquí. Él también vigilaba. Bueno, vigila.»"},
 R:{l:"Preguntar por 1986",fx:{empresa:-18,nervios:6},set:{director:true},r:"Deja de sonreír. «En 1986 no pasó nada. Está todo firmado. Lo firmó mi padre.»"}}),

card("n3_horno",{n:3,who:"Caldera",art:"n3_horno",snd:"knock",
 text:"La caldera se calienta sola. El termómetro marca noventa grados. Desde dentro, algo golpea la compuerta con los nudillos.",
 L:{l:"Abrir la compuerta",fx:{nervios:18,luz:10},scare:true,r:"Sale vapor con forma de… no. Solo vapor. Solo era vapor."},
 R:{l:"Cortar el gas",fx:{luz:-14,nervios:2},r:"Los golpes siguen un rato cuando ya se ha enfriado. Luego, alguien suspira."}}),

card("n3_mateo",{n:3,who:"Mateo",art:"n3_mateo",snd:"breath",if:s=>s.flags.mateo&&!s.flags.mateo_fin,
 text:"Mateo aparece por el pasillo de calderas, empapado, con el aro de luz apagado. «Oye, ¿qué hora es? Creo que llevo aquí abajo tres noches.»",
 L:{l:"Sacarlo a la calle",fx:{puertas:-10,nervios:-14},set:{mateo_fin:true},r:"Lo acompañas a la verja. Sale corriendo. No vuelve a por el móvil. El móvil sigue emitiendo."},
 R:{l:"Que siga grabando",fx:{empresa:-5,nervios:8},set:{mateo_fin:true},r:"«Esto lo peta», susurra, y vuelve a bajar. Es lo último que le oyes decir."}}),

// ── Noche 4 · Lo que se firmó ──────────────────────────
card("n4_0",{device:"radio",n:4,beat:0,who:"Ortega · radio",art:"n4_0",snd:"relay",
 text:"«Esta noche toca vaciar el archivo. Todo lo de 1986, a la trituradora. Órdenes de arriba. De muy arriba.»",
 L:{l:"A la trituradora",fx:{empresa:18},r:"La trituradora se atasca con la primera hoja, como si se agarrara al borde."},
 R:{l:"Luego lo hago",fx:{empresa:-10},r:"«Luego es ahora, {guardia}. En esta empresa siempre es ahora.»"}}),

card("n4_4",{n:4,beat:4,who:"Archivo",art:"n4_4",snd:"paper",
 text:"Al fondo del archivo, una caja sellada: LISTA DE EVACUACIÓN · RIADA 14-XI-1986. Hay una única línea tachada con tinta azul.",
 L:{l:"Llevarte la lista",fx:{empresa:-15,nervios:6},add:["lista"],r:"Junto al tachón, dos firmas: A. Ruiz, celador. Debajo, más grande: E. Ortega, director."},
 R:{l:"Triturarla",fx:{empresa:20,nervios:2},set:{triturada:true},r:"Mientras la trituradora la traga, del motor sale agua. Y un llanto que tarda mucho en callarse."}}),

card("n4_8",{n:4,beat:8,who:"Sor Remedios",art:"n4_8",snd:"air",
 text:"La cera que cruza el umbral del archivo te lleva hasta el altar. Sor Remedios reza ante treinta y una velas. «Una por cama. La última no prende. Ningún fuego prende en el agua.»",
 L:{l:"Encender la 31",fx:{luz:-10},inc:{ines:1},r:"Prende al tercer intento. Afuera, por primera vez en cuatro noches, deja de llover un minuto entero."},
 R:{l:"Apagarlas todas",fx:{luz:10,nervios:10},r:"En la oscuridad treinta voces dicen «gracias». Una no."}}),

card("n4_11",{device:"telefono",n:4,beat:11,who:"Teléfono rojo",art:"n4_11",snd:"phone",
 text:"Es Vera. «{guardia}, mañana Ortega te pedirá que firmes el libro rojo. Si firmas, te quedas, como yo.» ¿Dónde estás, Vera? «En la silla tres.»",
 L:{l:"«¿Cómo te saco?»",fx:{nervios:6},set:{plan:true},r:"«A mí no puedes. A ella sí. Baja de su mano y escribe la verdad donde te pidan la firma.»"},
 R:{l:"Colgar",fx:{nervios:-9,empresa:6},r:"Cuelgas. En la silla tres hay un uniforme doblado. Mañana lo mirarás. Hoy no."}}),

card("n4_foto",{n:4,who:"Foto de grupo",art:"n4_foto",snd:"paper",
 text:"Una foto del personal, 1986. Todos sonríen menos un celador al fondo. A su lado, una niña con un solo zapato rojo.",
 L:{l:"Guardar la foto",fx:{nervios:1},inc:{ines:1},r:"La niña de la foto ya no mira a la cámara. Te mira a ti, que es distinto."},
 R:{l:"Darle la vuelta",fx:{nervios:14},scare:true,r:"Detrás pone: «Los que se quedaron». La lista acaba con un nombre recién escrito: {guardia}."}}),

card("n4_confesion",{n:4,who:"Confesionario",art:"n4_confesion",snd:"water",
 text:"Desde la nave de la capilla ves una sombra tras la cortina del confesionario. Al otro lado de la rejilla se oye correr agua.",
 L:{l:"Escuchar",fx:{nervios:6},set:{confesion:true},r:"«Perdóneme, padre, porque taché a mi hija para salvar mi puesto.» El celador llora como un grifo mal cerrado."},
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
card("n5_0",{n:5,beat:0,who:"Ortega",art:"n5_0",snd:"paper",
 text:"Ortega te espera en el puesto con un libro de tapas rojas. «Última noche de prueba. Al amanecer firmas aquí y pasas a fijo. Para siempre.»",
 L:{l:"Firmaré al amanecer",fx:{empresa:15},r:"«Perfecto.» Acaricia el libro como a un perro viejo."},
 R:{l:"Quiero ver el sótano",fx:{empresa:-15,nervios:2},r:"«Nadie baja al sótano.» Le tiembla el termo. A él también le da miedo."}}),

card("n5_4",{n:5,beat:4,who:"Puerta del Sector B",art:"n5_4",snd:"knock",
 text:"La puerta del Sector B. Tras la mirilla, agua hasta la cintura. Desde dentro llaman: tres golpes rápidos y uno lento.",
 L:s=>s.items.includes("llave")
  ?{l:"Abrir con la llave B",r:"La llave B gira. La puerta cede hacia dentro.",fx:{nervios:4},next:"n5_bajar"}
  :{l:"Forzar la puerta",r:"Empujas con el hombro hasta que la puerta cede.",fx:{nervios:12,puertas:-20},next:"n5_bajar"},
 R:{l:"No abrir",fx:{puertas:14,nervios:6},r:"Los golpes paran. Arriba, Ortega aplaude muy despacio."}}),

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
 text:"Ortega abre el libro rojo. Treinta páginas, treinta firmas de guardias. La 31 lleva tu nombre impreso. Faltan treinta y cinco minutos para el amanecer.",
 L:{l:"Firmar",end:"fijo"},
 R:s=>{
  const truth=s.items.includes("lista")||s.items.includes("tiza");
  if(!truth)return {l:"Negarte y salir",end:"amanecer"};
  return {l:s.items.includes("lista")?"Copiar la verdad de la lista":"Escribir la verdad con tiza",
   end:(s.flags.de_la_mano&&(s.flags.ines||0)>=4)?"verdad":"a_medias"};
 }}),

card("n5_nivel",{n:5,w:2,who:"Sótano",art:"n5_nivel",snd:"water",
 text:"El agua sube un peldaño más. Ya se oye desde el puesto, chapoteando contra la puerta como algo que pide pasar.",
 L:{l:"Abrir el desagüe",fx:{puertas:-12,nervios:-10},r:"El nivel baja. En el sumidero, algo pequeño se agarra a la rejilla y no se deja tragar."},
 R:{l:"Tapar con sacos",fx:{puertas:14,luz:-6},r:"Los sacos aguantan. Al otro lado, alguien los va abriendo con las uñas, de uno en uno."}}),

card("n5_sillas",{n:5,who:"Puesto de guardia",art:"n5_sillas",snd:"breath",
 text:"Las tres sillas del fondo tienen un uniforme doblado cada una. En el monitor, las tres están ocupadas. En el puesto, vacías.",
 L:{l:"Hablarles",fx:{nervios:8},inc:{ines:1},r:"Una voz, la de Vera: «No firmes. Llévatela. Y apaga la luz al salir, que aquí se ve todo»."},
 R:{l:"Tapar el monitor",fx:{luz:-8,nervios:-8},r:"Por debajo de la tela se cuela un murmullo: siguen contándose, uno, dos, tres. Y cuatro."}}),

card("n5_luz",{n:5,who:"Generador",art:"n5_luz",snd:"drag",
 text:"El generador ruge como nunca. Todas las luces del Santa Lucía se encienden a la vez, incluso las del Sector B, incluso las que no tienen bombilla.",
 L:{l:"Bajar la potencia",fx:{luz:-16},r:"Las luces se van apagando por plantas. La última en apagarse es la de la cama 04."},
 R:{l:"Dejarlo todo encendido",fx:{luz:16,nervios:-10},r:"Con tanta luz se ve todo. Se ve demasiado. Se ve quién está sentado en cada cama."}}),

card("n5_ortega",{n:5,who:"Ortega",art:"n5_ortega",snd:"knock",
 text:"Ortega da vueltas por el puesto mirando el reloj. «Mi padre firmó por mí, ¿sabes? Para que yo heredara la empresa. Alguien tiene que estar siempre dentro. Si no, ella sale.»",
 L:{l:"«¿Y qué pasa si sale?»",fx:{empresa:-12,nervios:4},set:{director:true},r:"Se le quiebra la voz. «Pues que todo el mundo sabrá que hubo una víctima. Y que la tachamos.»"},
 R:{l:"«Tranquilo, jefe»",fx:{empresa:12,nervios:-8},r:"«Eres buen guardia. Lo noto. Vas a quedar muy bien en la silla.»"}})
];

const api={nights,endings,cards};
if(typeof module!=="undefined")module.exports=api;else root.Cartas=api;
})(globalThis);
