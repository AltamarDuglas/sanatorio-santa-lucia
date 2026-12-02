(function (root) {
"use strict";

const initialMinutes=6;
const routes={
 lift:{place:"Montacargas del sótano",alone:{rosa:1,ada:4,both:2},crew:{rosa:1,ada:3,both:1}},
 stairs:{place:"Escalera de servicio",alone:{rosa:2,ada:3,both:4},crew:{rosa:1,ada:2,both:2}}
};
const option=(label,cost,hint,result,changes={},ending=null)=>({label,cost,hint,result,changes,ending});
const fresh=()=>({minutes:initialMinutes,route:null,help:false,rope:false,rosa:false,ada:"below",log:[],ending:null});

function scene(state){
 const route=routes[state.route];
 const costs=route?.[state.help?"crew":"alone"];
 switch(state.log.length){
  case 0:
   return {
    speaker:"Puesto de guardia",title:"El agua entró en la 04",
    line:"Ada llama desde el sótano. Está con Rosa, que usa silla de ruedas. «El agua ya llega a la cama. Ven por las dos».",
    art:"incidente-3",sound:"phone",
    choices:[
     option("Arrancar el montacargas",2,"Vía rápida para la silla","El motor arranca. Puedes subir la silla sin cargarla.",{route:"lift"}),
     option("Despejar la escalera",1,"Paso rápido para ir a pie","Retiras las cajas. La escalera queda libre.",{route:"stairs"})
    ]
   };
  case 1:
   return {
    speaker:"Cuadro de bombas",title:"Ayuda o tiempo",
    line:"Los bomberos están a una calle. Pueden tirar desde arriba. Si abres el desagüe en vez de llamarlos, ganas tiempo.",
    art:"incidente-2",sound:"relay",
    choices:[
     option("Llamar a los bomberos",1,"Ayuda para subirlas","Los bomberos se colocan arriba para ayudar a tirar.",{help:true}),
     option("Abrir el desagüe",-1,"Retrasa la inundación","El nivel baja un peldaño. Ganas un minuto.")
    ]
   };
  case 2:
   return {
    speaker:route.place,title:"Rosa está lista para subir",
    line:"Ada empuja la silla hasta ti. Una puerta del pasillo empieza a doblarse bajo el agua.",
    art:"sotano",sound:"drag",
    choices:[
     option("Subir a Rosa",costs.rosa,"Rosa a salvo · Ada sigue abajo","Rosa llega arriba. Ada se queda sujetando la reja para que puedas volver.",{rosa:true,ada:"trapped"}),
     option("Tensar una cuerda",1,"Facilita subirlas juntas","Anclas una cuerda desde arriba hasta el sótano. Rosa se agarra a ella.",{rope:true,ada:"trapped"})
    ]
   };
  case 3:
   if(state.rosa)return {
    speaker:route.place,title:"Ada se queda atrás",
    line:"La puerta cede. Un carro arrastrado por el agua le atrapa el pie a Ada. Rosa la llama desde arriba.",
    art:"incidente-4",sound:"metal",
    choices:[
     option("Liberar y subir a Ada",costs.ada,"Las dos a salvo","Apartas el carro. Ada consigue subir.",{ada:"safe"},"evacuated"),
     option("Evacuar con Rosa",0,"Rosa a salvo · Ada sigue abajo","Llevas a Rosa a la calle. Ada queda al otro lado.",{},"leftAda")
    ]
   };
   return {
    speaker:route.place,title:"Cede la puerta",
    line:"El agua arrastra un carro y le atrapa el pie a Ada. Rosa agarra la cuerda desde su silla. «Ve por ella», te dice.",
    art:"incidente-4",sound:"metal",
    choices:[
     option("Liberar a Ada",state.help?1:2,"Podrás subirlas juntas","Ada se suelta del carro y agarra la cuerda.",{ada:"free"}),
     option("Subir a Rosa primero",costs.rosa,"Rosa a salvo · Ada sigue atrapada","Rosa llega arriba. Ada sigue con el pie atrapado.",{rosa:true})
    ]
   };
  case 4:
   if(state.rosa)return {
    speaker:route.place,title:"La cuerda sigue tensa",
    line:"Rosa está arriba. Ada se sostiene de la cuerda. Antes de subirla, todavía tienes que levantar el carro.",
    art:"sotano",sound:"drag",
    choices:[
     option("Liberar y subir a Ada",costs.ada-1,"Las dos a salvo","La cuerda guía a Ada hasta el último tramo seco.",{ada:"safe"},"evacuated"),
     option("Evacuar con Rosa",0,"Rosa a salvo · Ada sigue abajo","Sales con Rosa. El agua bloquea el acceso a Ada.",{},"leftAda")
    ]
   };
   return {
    speaker:route.place,title:"El último tirón",
    line:"Ada no puede apoyar el pie. El agua toca la silla de Rosa. Las dos se agarran a la cuerda.",
    art:"sotano",sound:"drag",
    choices:[
     option("Subir a las dos juntas",costs.both,"Las dos a salvo","Ada y Rosa cruzan antes de que se cierre el paso.",{ada:"safe",rosa:true},"evacuated"),
     option("Subir solo a Rosa",costs.rosa,"Rosa a salvo · Ada sigue abajo","Rosa llega arriba. La cuerda se queda con Ada.",{rosa:true},"leftAda")
    ]
   };
 }
}

function select(state,index){
 if(state.ending)return state;
 const pick=scene(state).choices[index];
 if(!pick)return state;
 const minutes=Math.max(0,state.minutes-pick.cost);
 const blocked=pick.cost>state.minutes;
 const result=blocked?"El agua cerró el paso antes de que pudieras terminar.":pick.result;
 const next={...state,...(blocked?{}:pick.changes),minutes,log:[...state.log,{label:pick.label,result}]};
 const ending=blocked||(!pick.ending&&minutes===0)?(next.rosa?"leftAda":"flooded"):pick.ending;
 return {...next,ending};
}

function outcome(state){
 if(state.ending==="evacuated"){
  const assist=state.help?"Los bomberos sostienen la cuerda hasta que pisas la calle. ":"Al salir, oyes el agua cerrar el paso a tus espaldas. ";
  return {title:"Las dos están a salvo",line:assist+"Rosa estira la mano desde su silla. Ada se la aprieta.",art:"cam-1",sound:"air"};
 }
 if(state.rosa)return {
  title:"Rosa salió. Ada sigue abajo",
  line:(state.help?"Los bomberos buscan otra entrada. ":"Ya en la calle, avisas a los bomberos. ")+"Rosa sostiene la radio y sigue llamando a Ada.",
  art:"huellas",sound:"relay"
 };
 return {
  title:"El agua cerró el paso",
  line:"Tuviste que salir sin ellas. Llamas a los bomberos por radio. Del otro lado, Ada aún responde.",
  art:"cam-2",sound:"drag"
 };
}

const api={fresh,scene,select,outcome};
if(typeof module!=="undefined")module.exports=api;else root.Rescate=api;
})(globalThis);
