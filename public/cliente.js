let selT=null,hecho=null,aviso="",menu=false;
function ver(){
 const v={};["n","tl","ev","evx","iv"].forEach(i=>{const e=$(i);if(e)v[i]=e.value});
 const paso=hecho?4:(selD&&selT)?2:1,sp=(i,t)=>'<span class="sp '+(i<paso?"dn":i==paso?"on":"")+'">'+(i<paso?"✓":i)+'</span><span class="sl'+(i>paso?" n":"")+'">'+t+"</span>";
 let h='<div class="top"><div class="wrap bar2"><div class="brand2"><span class="lg">'+logoHTML()+"</span><div><b>"+esc(S.nombre)+"</b><small>"+esc(S.tipo)+'</small></div></div><div class="cons'+(menu?" abierto":"")+'"><span class="mut">¿Tenés alguna consulta?</span><a class="btn s2" href="https://wa.me/'+S.tel.replace(/\D/g,"")+'" target="_blank" rel="noopener">Contactar al salón ↗</a></div><button class="hbg" data-a="menu" aria-label="Menú" aria-expanded="'+menu+'">'+(menu?"✕":"☰")+'</button></div></div>';
 h+='<div class="wrap"><div class="hero"><div><div class="eye">Reservá tu fecha</div><h1>Hacé lugar para un<br>momento inolvidable.</h1><p class="mut">Elegí el día, encontrá tu turno y empezá a planear tu celebración.</p></div><div class="steps">'+sp(1,"Fecha y turno")+'<span class="sd">—</span>'+sp(2,"Tus datos")+'<span class="sd">—</span>'+sp(3,"Listo")+"</div></div>";
 if(hecho){const msg="Hola! Quiero confirmar mi reserva en "+S.nombre+":\n\n📅 "+hecho.f+"\n🕒 Turno "+hecho.t+" ("+hecho.h+")\n👤 "+hecho.n+"\n📞 "+hecho.tl+"\n🎉 "+hecho.ev+"\n👥 "+hecho.iv+" invitados",wa="https://wa.me/"+S.tel.replace(/\D/g,"")+"?text="+encodeURIComponent(msg);h+='<div class="card ok"><div class="big">🎉</div><h2>¡Reserva enviada!</h2><p>'+esc(hecho.f)+" · turno "+esc(hecho.t)+'.<br>Tu fecha queda reservada de forma provisoria.</p><p class="mut">'+esc(S.sena)+"<br>Envianos los datos de la reserva 👇"+'</p><a class="btn" style="display:block;max-width:280px;margin:0 auto 12px;background:#25d366;text-decoration:none" href="'+wa+'" target="_blank" rel="noopener">Enviar datos por WhatsApp</a><button class="btn o" style="max-width:280px" data-a="nueva">Hacer otra reserva</button></div></div>';$("app").innerHTML=h;document.querySelector(".steps").style.display="none";return}
 if(aviso)h+='<p class="aviso" role="alert">'+esc(aviso)+"</p>";
 h+='<div class="cols"><div class="card"><div class="hd"><i>01</i><h2>Elegí tu fecha y turno</h2></div><p class="mut">Los mejores momentos ya tienen lugar. Solo falta la fecha.</p>'+calendario(false);
 if(selD){h+="<hr><b>Turnos del "+diaSem(selD)+" "+selD.slice(8).replace(/^0/,"")+'</b><div class="tns">';
  T.forEach(t=>{const o=O[selD+"|"+t.id],s=selT===t.id;h+='<button class="tn'+(s?" sel":"")+'" data-t="'+t.id+'"'+(o?" disabled":"")+'><span class="tn-check" aria-hidden="true">'+(s?"✓":"")+'</span><span class="tx2"><b>'+esc(t.nombre)+"</b><small>"+hh(t.desde)+" a "+hh(t.hasta)+' hs</small></span><span class="tg">'+(o?"Ocupado":s?"Seleccionado":"")+"</span></button>"});h+="</div>"}
 h+='</div><div class="card"><div class="hd"><i>02</i><h2>Contanos sobre tu evento</h2></div><p class="mut">Completá tus datos para solicitar la reserva.</p><label for="n">Nombre y apellido</label><input id="n" autocomplete="name"><label for="tl">Teléfono o WhatsApp</label><input id="tl" type="tel" placeholder="Ej. +54 9 11 1234-5678" autocomplete="tel"><div class="r2"><div><label for="ev">Tipo de evento</label><select class="f" id="ev"><option>Cumpleaños</option><option>Casamiento</option><option>Cumpleaños de 15</option><option>Bautismo</option><option>Otro</option></select></div><div><label for="iv">Invitados</label><input id="iv" type="number" min="1" max="'+S.maxInv+'"><small>Hasta '+S.maxInv+' invitados.</small></div></div><div id="evo" hidden><label for="evx">Contanos qué tipo de evento es</label><input id="evx" maxlength="60"></div>';
 h+='<div class="sum"><span class="eye">Tu fecha elegida</span>'+(selD&&selT?"<b>"+cap(diaSem(selD))+" "+fechaTxt(selD)+"</b><span>Turno "+esc(T.find(x=>x.id==selT).nombre.toLowerCase())+" · "+hh(T.find(x=>x.id==selT).desde)+" a "+hh(T.find(x=>x.id==selT).hasta)+" hs</span>":"<span>Elegí una fecha y un turno en el calendario.</span>")+'</div><p class="mut" style="color:var(--p)">'+esc(S.sena)+'</p><p class="mut" id="er" role="alert"></p><button class="btn" id="bt" data-a="reservar">Reservar esta fecha →</button><p class="mut" style="margin-top:14px">Tu reserva será provisoria hasta confirmar la seña.<br>Te contactaremos por WhatsApp para coordinar.</p></div></div></div>';
 $("app").innerHTML=h;
 for(const i in v)$(i).value=v[i];$("evo").hidden=$("ev").value!="Otro"}
async function reservar(){
 if(!selD||!selT){$("er").textContent="Primero elegí una fecha y un turno en el calendario.";return}
 const n=$("n").value.trim(),tl=$("tl").value.trim(),iv=parseInt($("iv").value,10),ev=$("ev").value=="Otro"?$("evx").value.trim():$("ev").value;
if(!n||!tl||!ev||!iv||iv<1){$("er").textContent="Completá todos los datos.";return}
if(iv>S.maxInv){$("er").textContent="Esa cantidad de invitados supera la capacidad del salón.";return} $("bt").disabled=true;const t=T.find(x=>x.id==selT);
 const r=await api("/api/reservar",{fecha:selD,turno_id:selT,nombre:n,telefono:tl,tipo_evento:ev,invitados:iv});
 if(!r.ok){aviso=r.status==409?"Ese turno se acaba de ocupar. Elegí otro.":"No pudimos guardar la reserva. Probá de nuevo.";selT=null}
 else{aviso="";hecho={f:cap(diaSem(selD))+" "+fechaTxt(selD),t:t.nombre,h:hh(t.desde)+" a "+hh(t.hasta)+" hs",n:n,tl:tl,ev:ev,iv:iv}}
 await cargar("disponibilidad");ver()}
document.addEventListener("click",async e=>{const b=e.target.closest("[data-a],[data-d],[data-t]");if(!b)return;const a=b.dataset.a;
 if(b.dataset.d){selD=b.dataset.d;selT=null;aviso=""}
 else if(b.dataset.t){selT=b.dataset.t}
 else if(a=="prev"||a=="next"){mes=new Date(mes.getFullYear(),mes.getMonth()+(a=="next"?1:-1),1)}
 else if(a=="nueva"){hecho=null;selD=null;selT=null;for(const i of ["n","tl","iv","evx"])if($(i))$(i).value=""}
else if(a=="menu"){menu=!menu}
else if(a=="reservar"){await reservar();return} ver()});
document.addEventListener("change",e=>{if(e.target.id=="ev")$("evo").hidden=e.target.value!="Otro"});
tema(S.tipo);cargar("disponibilidad").then(ver);
async function refrescar(){
 if(document.hidden||hecho||($("bt")&&$("bt").disabled))return;
 const a=document.activeElement;if(a&&["INPUT","SELECT","TEXTAREA"].includes(a.tagName))return;
 if(!(await cargar("disponibilidad")))return;
 if(selD&&selT&&O[selD+"|"+selT]){selT=null;aviso="Ese turno se acaba de ocupar. Elegí otro."}
 ver()}
setInterval(refrescar,30000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refrescar()});
