const J=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{"Content-Type":"application/json","Cache-Control":"no-store",...h}});
const enc=new TextEncoder();
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
async function firmar(txt,secret){const k=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return b64(await crypto.subtle.sign("HMAC",k,enc.encode(txt)))}
function igual(a,b){a=String(a);b=String(b);let r=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)r|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return r===0}
const hoyAR=env=>new Date().toLocaleDateString("sv-SE",{timeZone:env.ZONA_HORARIA||"America/Argentina/Buenos_Aires"});
const esFecha=f=>/^\d{4}-\d{2}-\d{2}$/.test(String(f))&&!isNaN(Date.parse(f+"T00:00:00Z"));
const esHora=h=>/^([01]\d|2[0-3]):[0-5]\d$/.test(String(h));
async function esAdmin(req,env){
 const m=(req.headers.get("Cookie")||"").match(/(?:^|; )sid=([^;]+)/);
 if(!m||!env.SESSION_SECRET)return false;
 const [exp,sig]=m[1].split(".");
 if(!exp||!sig||!(+exp>Date.now()))return false;
 return igual(sig,await firmar(exp,env.SESSION_SECRET))}
async function bloquear(env,desde,hasta){
 const r=await env.DB.prepare("WITH RECURSIVE d(f) AS (SELECT ? UNION ALL SELECT date(f,'+1 day') FROM d WHERE f<?) INSERT OR IGNORE INTO reservas(fecha,turno_id,estado) SELECT d.f,t.id,'bloqueada' FROM d CROSS JOIN turnos t").bind(desde,hasta).run();
 return r.meta.changes}
async function liberar(env,desde,hasta){
 const r=await env.DB.prepare("DELETE FROM reservas WHERE estado='bloqueada' AND fecha>=? AND fecha<=?").bind(desde,hasta).run();
 return r.meta.changes}
export async function onRequest({request:req,env}){
 try{
 if(new URL(req.url).pathname=="/api/diagnostico")return J({base_conectada:!!env.DB,hay_email:!!env.ADMIN_EMAIL,largo_email:String(env.ADMIN_EMAIL||"").length,hay_password:!!env.ADMIN_PASSWORD,largo_password:String(env.ADMIN_PASSWORD||"").length,hay_secreto:!!env.SESSION_SECRET});
 if(new URL(req.url).pathname=="/api/diagnostico")return J({base_conectada:!!env.DB,hay_email:!!env.ADMIN_EMAIL,largo_email:String(env.ADMIN_EMAIL||"").length,hay_password:!!env.ADMIN_PASSWORD,largo_password:String(env.ADMIN_PASSWORD||"").length,hay_secreto:!!env.SESSION_SECRET});
 if(!env.DB)return J({error:"sin_base"},500);
 const ruta=new URL(req.url).pathname.replace(/^\/api\/?/,"").replace(/\/$/,""),m=req.method,hoy=hoyAR(env);
 if(ruta=="disponibilidad"&&m=="GET"){
  const t=await env.DB.prepare("SELECT id,nombre,desde,hasta FROM turnos ORDER BY orden,desde").all();
  const f=await env.DB.prepare("SELECT fecha,turno_id,estado FROM reservas WHERE fecha>=?").bind(hoy).all();
  return J({turnos:t.results,filas:f.results})}
 if(ruta=="reservar"&&m=="POST"){
  const b=await req.json().catch(()=>({}));
  const fecha=String(b.fecha||""),tid=parseInt(b.turno_id,10),n=String(b.nombre||"").trim().slice(0,80),tl=String(b.telefono||"").trim().slice(0,40),ev=String(b.tipo_evento||"").trim().slice(0,60),iv=parseInt(b.invitados,10),max=+env.MAX_INVITADOS||1000;
  if(!esFecha(fecha)||fecha<hoy||!tid||!n||!tl||!ev||!(iv>=1&&iv<=max))return J({error:"datos"},400);
  if(!await env.DB.prepare("SELECT id FROM turnos WHERE id=?").bind(tid).first())return J({error:"turno"},400);
  try{await env.DB.prepare("INSERT INTO reservas(fecha,turno_id,estado,nombre,telefono,tipo_evento,invitados) VALUES(?,?,'pendiente',?,?,?,?)").bind(fecha,tid,n,tl,ev,iv).run()}
  catch(e){if(/UNIQUE/i.test(String(e.message)))return J({error:"ocupado"},409);throw e}
  return J({ok:true})}
 if(ruta=="login"&&m=="POST"){
  const b=await req.json().catch(()=>({}));
  const okE=igual(String(b.email||"").trim().toLowerCase(),String(env.ADMIN_EMAIL||"").trim().toLowerCase()),okP=igual(String(b.password||""),String(env.ADMIN_PASSWORD||""));
  if(!env.ADMIN_EMAIL||!env.ADMIN_PASSWORD||!env.SESSION_SECRET)return J({error:"sin_configurar"},503); if(!(okE&&okP)){await new Promise(r=>setTimeout(r,800));return J({error:"credenciales"},401)}
  const exp=String(Date.now()+7*864e5);
  return J({ok:true},200,{"Set-Cookie":"sid="+exp+"."+await firmar(exp,env.SESSION_SECRET)+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800"})}
 if(ruta=="logout"&&m=="POST")return J({ok:true},200,{"Set-Cookie":"sid=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0"});
 if(ruta=="admin"){
  if(!await esAdmin(req,env))return J({error:"sesion"},401);
  if(m=="GET"){
   const t=await env.DB.prepare("SELECT id,nombre,desde,hasta FROM turnos ORDER BY orden,desde").all();
   const f=await env.DB.prepare("SELECT * FROM reservas WHERE fecha>=?").bind(hoy).all();
   return J({turnos:t.results,filas:f.results})}
  if(m=="POST"){
   const b=await req.json().catch(()=>({})),a=b.accion,DB=env.DB,id=parseInt(b.id,10);
   if(a=="confirmar"){await DB.prepare("UPDATE reservas SET estado='confirmada' WHERE id=? AND estado='pendiente'").bind(id).run();return J({ok:true})}
   if(a=="eliminar"){await DB.prepare("DELETE FROM reservas WHERE id=?").bind(id).run();return J({ok:true})}
   if(a=="bloquear"){
    const tid=parseInt(b.turno_id,10);if(!esFecha(b.fecha)||!tid)return J({error:"datos"},400);
    await DB.prepare("INSERT OR IGNORE INTO reservas(fecha,turno_id,estado) VALUES(?,?,'bloqueada')").bind(b.fecha,tid).run();return J({ok:true})}
   if(a=="bloquear_dia"||a=="liberar_dia"){
    if(!esFecha(b.fecha))return J({error:"datos"},400);
    const n=a=="bloquear_dia"?await bloquear(env,b.fecha,b.fecha):await liberar(env,b.fecha,b.fecha);return J({ok:true,n})}
   if(a=="bloquear_rango"||a=="liberar_rango"){
    if(!esFecha(b.desde)||!esFecha(b.hasta)||b.hasta<b.desde)return J({error:"datos"},400);
    const d=b.desde<hoy?hoy:b.desde;
    if(b.hasta<d)return J({ok:true,n:0});
    if((Date.parse(b.hasta)-Date.parse(d))/864e5>366)return J({error:"rango"},400);
    const n=a=="bloquear_rango"?await bloquear(env,d,b.hasta):await liberar(env,d,b.hasta);return J({ok:true,n})}
   if(a=="turno_nuevo"){await DB.prepare("INSERT INTO turnos(nombre,desde,hasta,orden) VALUES('Turno nuevo','12:00','18:00',(SELECT COALESCE(MAX(orden),0)+1 FROM turnos))").run();return J({ok:true})}
   if(a=="turno_editar"){
    const c=b.campo,v=String(b.valor||"").trim();
    if(!["nombre","desde","hasta"].includes(c)||!id||!v||(c!="nombre"&&!esHora(v)))return J({error:"datos"},400);
    await DB.prepare("UPDATE turnos SET "+c+"=? WHERE id=?").bind(c=="nombre"?v.slice(0,20):v,id).run();return J({ok:true})}
   if(a=="turno_eliminar"){
    if(!id)return J({error:"datos"},400);
    if((await DB.prepare("SELECT COUNT(*) c FROM turnos").first()).c<2)return J({error:"ultimo"},400);
    await DB.prepare("DELETE FROM reservas WHERE turno_id=? AND estado='bloqueada'").bind(id).run();
    if((await DB.prepare("SELECT COUNT(*) c FROM reservas WHERE turno_id=?").bind(id).first()).c>0)return J({error:"reservas"},409);
    await DB.prepare("DELETE FROM turnos WHERE id=?").bind(id).run();return J({ok:true})}
   return J({error:"accion"},400)}}
 return J({error:"no_encontrado"},404)
 }catch(e){return J({error:"servidor"},500)}}
