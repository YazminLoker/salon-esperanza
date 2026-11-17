const S=window.SALON;
async function api(url,body){try{const r=await fetch(url,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{});let j={};try{j=await r.json()}catch(e){}return {...j,ok:r.ok,status:r.status}}catch(e){return {ok:false,status:0}}}
const $=i=>document.getElementById(i);
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const K=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const hoy=new Date();hoy.setHours(0,0,0,0);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const hh=t=>String(t).slice(0,5);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const fechaTxt=k=>{const p=k.split("-");return +p[2]+" de "+MESES[+p[1]-1]};
const diaSem=k=>new Date(k+"T00:00:00").toLocaleDateString("es-AR",{weekday:"long"});
let T=[],O={},R=[],mes=new Date(hoy.getFullYear(),hoy.getMonth(),1),selD=null;
const logoHTML=()=>/^(https?:|\/|.*\.(png|jpe?g|svg|webp))/i.test(S.logo)?'<img src="'+esc(S.logo)+'" alt="">':esc(S.logo);
function tema(sub){const r=document.documentElement.style;r.setProperty("--p",S.colores.p);r.setProperty("--a",S.colores.a);document.title=S.nombre+" · "+sub}
async function cargar(tabla){
 const r=await api(tabla=="reservas"?"/api/admin":"/api/disponibilidad");
 if(!r.ok)return false;
 T=r.turnos;R=r.filas;O={};R.forEach(x=>O[x.fecha+"|"+x.turno_id]=x);return true}
const libres=k=>T.filter(t=>!O[k+"|"+t.id]).length;
function calendario(admin){
 const y=mes.getFullYear(),m=mes.getMonth(),n=new Date(y,m+1,0).getDate(),ini=(new Date(y,m,1).getDay()+6)%7;let disp=0;
 let h='<div class="mh"><h2 class="mn">'+MESES[m]+" "+y+'</h2><span class="nvb"><button data-a="prev" aria-label="Mes anterior">‹</button><button data-a="next" aria-label="Mes siguiente">›</button>'+(admin?'<button class="hoy" data-a="hoy">Hoy</button>':"")+"</span>"+(admin?'<span class="lg2"><i class="c-ok"></i>Confirmada <i class="c-w"></i>Pendiente <i class="c-g"></i>Bloqueada</span>':"")+'</div><div class="g">';
 ["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"].forEach(w=>h+='<div class="wd">'+w+"</div>");
 for(let i=0;i<ini;i++)h+="<div></div>";
 for(let d=1;d<=n;d++){const dt=new Date(y,m,d),k=K(dt),past=dt<hoy,f=libres(k);
  const es=T.map(t=>O[k+"|"+t.id]).filter(Boolean),nr=es.filter(e=>e.estado!="bloqueada").length,nb=es.length-nr,pd=es.some(e=>e.estado=="pendiente");
  let c;if(admin)c=past?"off":T.length&&nb==T.length?"blk":nr?"rs"+(pd?" pd":""):"fr";else c=past?"off":f==0?"full":f<T.length?"part":"free";
  if(k===selD)c+=" sel";if(!past&&f>0)disp++;
  h+='<button class="dy '+c+'" data-d="'+k+'"'+(past||(!admin&&f==0)?" disabled":"")+"><b>"+d+"</b>"+(admin&&!past?(nr?'<i class="dot '+(pd?"w":"ok")+'"></i><small>'+nr+(nr==1?" reserva":" reservas")+"</small>":T.length&&nb==T.length?"<small>Bloqueado</small>":"<small>Disponible</small>"):"")+"</button>"}
 h+="</div>";
 if(!admin)h+='<div class="leg"><span><i class="f"></i>Disponible</span><span><i class="p"></i>Algún turno libre</span><span><i class="n"></i>No disponible</span></div>'+(!disp?'<p class="mut">No hay fechas disponibles en este mes. Probá con el mes siguiente.</p>':"");
 return h}
