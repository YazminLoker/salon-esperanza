
let aviso="",logged=false,irDet=false;

const PG=["calendario","reservas","turnos","bloqueos"],
TIT={
  calendario:"Calendario",
  reservas:"Reservas",
  turnos:"Turnos y horarios",
  bloqueos:"Bloquear fechas"
};

const pgn=()=>PG.includes(location.hash.slice(1))?location.hash.slice(1):"calendario";
const turnoNom=id=>(T.find(t=>t.id==id)||{}).nombre||"";

async function guardar(q,txt){
  const r=await q;
  if(r.status==401){login();return}
  aviso=r.ok?txt:"No se pudo guardar. Probá de nuevo.";
  await cargar("reservas");
  dibujar();
}

function login(){
  logged=false;
  $("app").innerHTML='<div class="wrap" style="max-width:420px;padding-top:12vh"><div class="card"><h2>Ingresar al panel</h2><p class="mut">'+esc(S.nombre)+'</p><label for="em">Email</label><input id="em" type="email" autocomplete="username"><label for="pw">Contraseña</label><input id="pw" type="password" autocomplete="current-password"><p class="mut" id="er" role="alert"></p><button class="btn" data-a="login">Entrar</button></div></div>';
}

async function panel(){
  logged=true;
  selD=selD||K(hoy);
  await cargar("reservas");
  dibujar();
}

function detalle(){
  const es=T.map(t=>O[selD+"|"+t.id]).filter(e=>e&&e.estado!="bloqueada").length,
  lib=libres(selD);

  let h='<div class="card det"><div class="eye">'+diaSem(selD)+"</div><h2>"+fechaTxt(selD)+'</h2><p class="mut">'+es+(es==1?" reserva":" reservas")+" · "+(lib?lib+(lib==1?" turno libre":" turnos libres"):"Sin turnos libres")+"</p>";

  T.forEach(t=>{
    const o=O[selD+"|"+t.id],b=o&&o.estado=="bloqueada";

    h+='<div class="tc"><div class="tt"><div><b>'+esc(t.nombre)+"</b><small>"+hh(t.desde)+" a "+hh(t.hasta)+' hs</small></div><span class="pill '+(o?o.estado:"libre")+'">'+(o?{confirmada:"Confirmada",pendiente:"Pendiente",bloqueada:"Bloqueado"}[o.estado]:"Libre")+"</span></div>"
    +(o&&!b?"<b>"+esc(o.nombre)+"</b><small>"+esc(o.tipo_evento)+" · "+o.invitados+" invitados</small><small>"+esc(o.telefono)+"</small>":"")
    +'<div class="acts">'+(o&&o.estado=="pendiente"?'<button class="lk" data-a="conf" data-id="'+o.id+'">Confirmar →</button>':"")+(o?'<button class="lk g" data-a="del" data-id="'+o.id+'">'+(b?"Liberar":"Cancelar")+"</button>":'<button class="lk" data-a="blq" data-t="'+t.id+'">Bloquear</button>')+"</div></div>";
  });

  const todo=T.length&&T.every(t=>O[selD+"|"+t.id]?.estado=="bloqueada");

  return h+'<button class="btn o blk" data-a="'+(todo?"ldia":"bdia")+'">'+(todo?"Liberar todo el día":"Bloquear todo el día (no se alquila)")+"</button></div>";
}

function proximas(n){
  const l=R.filter(r=>r.estado!="bloqueada").sort((a,b)=>a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0),
  L=n?l.slice(0,n):l;

  let h='<div class="card tb"><div class="mh"><h2 style="margin-right:auto">'+(n?"Próximas reservas":"Todas las reservas")+"</h2>"+(n?'<a href="#reservas">Ver todas las reservas →</a>':"")+'</div><div class="ov"><table><thead><tr><th>Fecha y turno</th><th>Cliente</th><th>Evento</th><th>Invitados</th><th>Estado</th><th>Acción</th></tr></thead><tbody>';

  if(!L.length)h+='<tr><td colspan="6" class="mut">Todavía no hay reservas. Cuando un cliente reserve, va a aparecer acá.</td></tr>';

  L.forEach(o=>{
    const f=o.fecha.split("-");
    h+="<tr><td>"+(+f[2])+" "+MESES[+f[1]-1].slice(0,3)+" · "+esc(turnoNom(o.turno_id))+"</td><td><b>"+esc(o.nombre)+"</b><small>"+esc(o.telefono)+"</small></td><td>"+esc(o.tipo_evento)+"</td><td>"+o.invitados+'</td><td><span class="pill '+o.estado+'">'+(o.estado=="confirmada"?"Confirmada":"Pendiente")+'</span></td><td><div class="acts" style="margin:0">'+(o.estado=="pendiente"?'<button class="lk" data-a="conf" data-id="'+o.id+'">Confirmar →</button>':'<button class="lk" data-a="ver" data-k="'+o.fecha+'">Ver detalle →</button>')+'<button class="lk g" data-a="del" data-id="'+o.id+'">Cancelar</button></div></td></tr>';
  });

  return h+"</tbody></table></div></div>";
}

function pCal(){
  const y=mes.getFullYear(),
  m=mes.getMonth(),
  pre=y+"-"+String(m+1).padStart(2,"0"),
  rm=R.filter(r=>r.fecha.startsWith(pre)&&r.estado!="bloqueada"),
  dd=new Date(y,m+1,0).getDate();

  let disp=0;

  for(let d=1;d<=dd;d++){
    const dt=new Date(y,m,d);
    if(dt>=hoy&&libres(K(dt))>0)disp++;
  }

  const st=(n,t,s,c)=>'<div class="st '+c+'"><b>'+n+"</b><span><strong>"+t+"</strong><small>"+s+"</small></span></div>";

  return '<h1>Calendario de reservas</h1><div class="sts">'+
  st(rm.length,"Reservas del mes",MESES[m]+" "+y,"s1")+
  st(rm.filter(r=>r.estado=="confirmada").length,"Confirmadas","Listas para celebrar","s2")+
  st(rm.filter(r=>r.estado=="pendiente").length,"Pendientes","Esperando la seña","s3")+
  st(disp,"Días con disponibilidad","Todavía podés reservar","s4")+
  '</div><div class="two"><div class="card adm">'+calendario(true)+'<hr><p class="mut" style="margin:0">Seleccioná un día para gestionar sus turnos. '+T.length+(T.length==1?" turno":" turnos")+" por día.</p></div>"+detalle()+"</div>"+proximas(5);
}

function pRes(){
  return '<h1>Reservas</h1>'+proximas(0);
}

function pTur(){
  let h='<h1>Turnos y horarios</h1><div class="card">';

  T.forEach(t=>{
    h+='<div class="trow"><label for="n'+t.id+'">Turno</label><input id="n'+t.id+'" data-id="'+t.id+'" data-f="nombre" value="'+esc(t.nombre)+'" maxlength="20"><div class="r2" style="grid-template-columns:1fr 1fr"><div><label for="d'+t.id+'">Desde</label><input id="d'+t.id+'" type="time" data-id="'+t.id+'" data-f="desde" value="'+hh(t.desde)+'"></div><div><label for="h'+t.id+'">Hasta</label><input id="h'+t.id+'" type="time" data-id="'+t.id+'" data-f="hasta" value="'+hh(t.hasta)+'"></div></div><button class="lk g" style="margin-top:10px" data-a="deltn" data-id="'+t.id+'">Eliminar turno</button></div>';
  });

  return h+'<button class="btn o" data-a="addtn">+ Agregar turno</button></div>';
}

function pBlq(){
  const m=K(hoy);

  return '<h1>Bloquear fechas</h1><div class="card" style="max-width:520px"><p class="mut" style="margin-top:0">Los días elegidos dejan de estar disponibles para los clientes. Las reservas ya hechas no se tocan.</p><label for="d1">Desde</label><input id="d1" type="date" min="'+m+'"><label for="d2">Hasta</label><input id="d2" type="date" min="'+m+'"><div class="acts" style="margin-top:18px"><button class="btn" data-a="brango">Bloquear esos días</button><button class="btn o" data-a="lrango">Liberar esos días</button></div></div>';
}

function dibujar(){
  const pg=pgn(),
  pgs={
    calendario:pCal,
    reservas:pRes,
    turnos:pTur,
    bloqueos:pBlq
  },
  ic={
    calendario:"📅",
    reservas:"📋",
    turnos:"🕒",
    bloqueos:"🔒"
  };

  $("app").innerHTML=
  '<div class="shell">'+
    '<aside class="side">'+
      '<div class="brand"><span class="lg">'+logoHTML()+'</span><b>'+esc(S.nombre)+'</b></div>'+
      '<button class="menu-toggle" type="button" data-a="menu" aria-label="Abrir menú" aria-expanded="false">☰</button>'+
      '<div class="sec">Espacio de gestión</div>'+
      PG.map(p=>'<a class="nv'+(pg==p?" on":"")+'" href="#'+p+'"><span>'+ic[p]+"</span>"+TIT[p]+"</a>").join("")+
      '<div class="promo"><b>Tu salón, a un clic</b><p>Compartí el enlace para recibir nuevas reservas.</p><a href="index.html" target="_blank">Ver página del cliente ↗</a></div>'+
      '<div class="usr"><div><b>Administración</b><small>Sesión iniciada</small></div><button class="lk" data-a="salir">Salir</button></div>'+
    '</aside>'+
    '<main class="main">'+
      '<div class="bar"><span class="mut">Mi salón / <b style="color:var(--tx)">'+TIT[pg]+'</b></span></div>'+
      '<div class="cnt">'+
        (aviso?'<p class="aviso" role="status">'+esc(aviso)+'</p>':"")+
        pgs[pg]()+"</div>"+
    '</main>'+
  '</div>';

  if(irDet){
    irDet=false;
    const e=document.querySelector(".det");
    if(e)e.scrollIntoView({behavior:"smooth",block:"center"});
  }
}

window.addEventListener("hashchange",()=>{
  if(logged){
    aviso="";
    dibujar();
  }
});

document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-a],[data-d]");
  if(!b)return;

  const a=b.dataset.a,D=b.dataset;
  aviso="";

  // Menú hamburguesa
  if(a=="menu"){
    const side=b.closest(".side");
    const abierto=side.classList.toggle("menu-abierto");

    b.textContent=abierto?"✕":"☰";
    b.setAttribute("aria-expanded",String(abierto));
    b.setAttribute("aria-label",abierto?"Cerrar menú":"Abrir menú");

    return;
  }

  if(D.d){
    selD=D.d;
    dibujar();
    return;
  }

  if(a=="prev"||a=="next"){
    mes=new Date(mes.getFullYear(),mes.getMonth()+(a=="next"?1:-1),1);
    dibujar();
    return;
  }

  if(a=="hoy"){
    mes=new Date(hoy.getFullYear(),hoy.getMonth(),1);
    selD=K(hoy);
    dibujar();
    return;
  }

  if(a=="ver"){
    irDet=true;
    selD=D.k;
    const d=new Date(D.k+"T00:00:00");
    mes=new Date(d.getFullYear(),d.getMonth(),1);
    if(pgn()=="calendario")dibujar();
    else location.hash="#calendario";
    return;
  }

  if(a=="login"){
    const r=await api("/api/login",{
      email:$("em").value.trim(),
      password:$("pw").value
    });

    if(!r.ok){
      $("er").textContent=r.status==401?"Email o contraseña incorrectos.":r.status==503?"El panel todavía no tiene email y contraseña configurados en Cloudflare.":"No se pudo conectar. Probá de nuevo.";
      return;
    }

    await panel();
    return;
  }

  if(a=="salir"){
    await api("/api/logout",{});
    login();
    return;
  }

  const ac=(o,t)=>guardar(api("/api/admin",o),t);

  if(a=="conf")return ac({accion:"confirmar",id:D.id},"Reserva confirmada.");
  if(a=="del")return ac({accion:"eliminar",id:D.id},"Listo.");
  if(a=="blq")return ac({accion:"bloquear",fecha:selD,turno_id:D.t},"Turno bloqueado.");
  if(a=="bdia")return ac({accion:"bloquear_dia",fecha:selD},"Día bloqueado. Las reservas ya hechas no se tocan.");
  if(a=="ldia")return ac({accion:"liberar_dia",fecha:selD},"Día liberado.");

  if(a=="brango"||a=="lrango"){
    const d1=$("d1").value,d2=$("d2").value;

    if(!d1||!d2||d2<d1){
      aviso="Elegí la fecha de inicio y una final igual o posterior.";
      dibujar();
      return;
    }

    const r=await api("/api/admin",{
      accion:a=="brango"?"bloquear_rango":"liberar_rango",
      desde:d1,
      hasta:d2
    });

    if(r.status==401){
      login();
      return;
    }

    aviso=r.ok?(a=="brango"?"Bloqueado: ":"Liberado: ")+r.n+(r.n==1?" turno":" turnos")+(a=="brango"?". Las reservas ya hechas no se tocan.":"."):(r.error=="rango"?"El rango es demasiado largo (máximo 1 año).":"No se pudo guardar.");

    await cargar("reservas");
    dibujar();
    return;
  }

  if(a=="addtn")return ac({accion:"turno_nuevo"},"Turno agregado. Ponele nombre y horario.");

  if(a=="deltn"){
    const r=await api("/api/admin",{accion:"turno_eliminar",id:D.id});

    if(r.status==401){
      login();
      return;
    }

    aviso=r.ok?"Turno eliminado.":r.error=="reservas"?"No se puede eliminar ese turno porque tiene reservas. Cancelalas primero.":r.error=="ultimo"?"Tiene que quedar al menos un turno.":"No se pudo eliminar.";

    await cargar("reservas");
    dibujar();
  }
});

document.addEventListener("change",async e=>{
  const x=e.target;

  if(!x.dataset.f)return;

  const v=x.value.trim();
  if(!v)return;

  const r=await api("/api/admin",{
    accion:"turno_editar",
    id:x.dataset.id,
    campo:x.dataset.f,
    valor:v
  });

  aviso=r.ok?"Cambios guardados.":"No se pudo guardar.";

  const id=document.activeElement&&document.activeElement.id;

  await cargar("reservas");
  dibujar();

  if(id&&$(id))$(id).focus();
});

tema("Panel de administración");

(async()=>{
  (await cargar("reservas"))?panel():login();
})();

async function refrescar(){
  if(!logged||document.hidden||!["calendario","reservas"].includes(pgn()))return;

  const a=document.activeElement;
  if(a&&["INPUT","SELECT","TEXTAREA"].includes(a.tagName))return;

  const antes=new Set(R.map(r=>r.id));

  if(!(await cargar("reservas")))return;

  const n=R.filter(r=>!antes.has(r.id)&&r.estado!="bloqueada").length;

  if(n)aviso=n==1?"Entró una reserva nueva.":"Entraron "+n+" reservas nuevas.";

  dibujar();
}

setInterval(refrescar,20000);

document.addEventListener("visibilitychange",()=>{
  if(!document.hidden)refrescar();
});
