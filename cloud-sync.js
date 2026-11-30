/* RealRata Cloud Sync — Supabase Auth + per-user snapshots */
(()=>{"use strict";
const URL="https://qzdovauymyjzvybezvln.supabase.co",KEY="sb_publishable_pfmCe0RIK8Ke1vzvmHWxhw_2NTLao-p",APP="ciencia-datos",KEYS=["data-quest-practicas-v2","datos-desde-cero-calculator-level-v1","datos-desde-cero-calculator-done-v1","ciencia-datos-plan-semanal-v1","datos-desde-cero-route-v1","datos-desde-cero-projects-v1","datos-cero-weekly-goal-v1"];
const box=document.createElement("section");box.id="rr-cloud-sync";
box.innerHTML=`<style>
#rr-cloud-sync{position:fixed;right:18px;bottom:18px;z-index:2147483646;width:min(340px,calc(100vw - 28px));font:13px/1.45 Inter,system-ui,sans-serif;color:#edf2f7}
#rr-cloud-sync .card{background:#171d25;border:1px solid #394656;border-radius:14px;padding:14px;box-shadow:0 14px 45px #0008}
#rr-cloud-sync h3{margin:0 0 7px;font-size:14px}#rr-cloud-sync p{margin:5px 0 10px;color:#aeb9c8}
#rr-cloud-sync input{display:block;box-sizing:border-box;width:100%;margin:7px 0;padding:9px 10px;border:1px solid #435164;border-radius:8px;background:#10161e;color:#fff}
#rr-cloud-sync button{border:1px solid #536477;border-radius:8px;padding:8px 10px;margin:4px 4px 0 0;background:#263444;color:#f4f7fb;cursor:pointer}
#rr-cloud-sync button.primary{background:#9bd5c2;color:#10201b;border-color:#9bd5c2;font-weight:700}
#rr-cloud-sync .status{font-size:12px;color:#b9d9ce;min-height:18px}#rr-cloud-sync .toggle{float:right}
</style><div class="card"><button class="toggle" id="collapse">−</button><h3>☁ Sincronización en la nube</h3>
<p id="caption">Usa la misma cuenta en tus dispositivos para sincronizar esta aplicación.</p>
<div id="auth"><input id="email" type="email" autocomplete="email" placeholder="Correo electrónico"><input id="password" type="password" autocomplete="current-password" placeholder="Contraseña (mín. 6 caracteres)"><button class="primary" id="login">Iniciar sesión</button><button id="signup">Crear cuenta</button></div>
<div id="session" hidden><p id="user"></p><button class="primary" id="upload">Guardar en la nube</button><button id="restore">Restaurar desde la nube</button><button id="logout">Cerrar sesión</button></div>
<p class="status" id="status" role="status">Conectando…</p></div>`;
document.body.appendChild(box);const $=id=>box.querySelector("#"+id);let db,user,busy=false,collapsed=false;
const say=t=>$("status").textContent=t;
const snap=()=>{const o={};KEYS.forEach(k=>{const v=localStorage.getItem(k);if(v!==null)o[k]=v;});return o;};
async function cloud(){const {data,error}=await db.from("app_sync").select("payload,updated_at").eq("app_id",APP).maybeSingle();if(error)throw error;return data;}
async function upload(){if(!user||busy)return;busy=true;$("upload").disabled=true;say("Guardando datos…");try{const {error}=await db.from("app_sync").upsert({user_id:user.id,app_id:APP,payload:snap(),updated_at:new Date().toISOString()},{onConflict:"user_id,app_id"});if(error)throw error;say("✓ Respaldo guardado en la nube.");}catch(e){say("Error al guardar: "+e.message);}finally{busy=false;$("upload").disabled=false;}}
async function restore(){if(!user||busy)return;busy=true;$("restore").disabled=true;say("Buscando respaldo…");try{const row=await cloud();if(!row?.payload||!Object.keys(row.payload).length){say("Todavía no existe respaldo para esta aplicación.");return;}if(!confirm("Se reemplazarán los datos locales de esta aplicación por los datos de la nube. ¿Continuar?")){say("Restauración cancelada.");return;}KEYS.forEach(k=>localStorage.removeItem(k));Object.entries(row.payload).forEach(([k,v])=>{if(KEYS.includes(k)&&typeof v==="string")localStorage.setItem(k,v);});say("Respaldo restaurado. Actualizando…");location.reload();}catch(e){say("Error al restaurar: "+e.message);}finally{busy=false;$("restore").disabled=false;}}
function session(u){user=u;$("auth").hidden=!!u;$("session").hidden=!u;$("user").textContent=u?"Sesión: "+u.email:"";$("caption").textContent=u?"Usa esta misma cuenta en tus otros dispositivos.":"Usa la misma cuenta en tus dispositivos para sincronizar.";if(u)say("Sesión iniciada. Guarda o restaura tus datos.");}
$("login").onclick=async()=>{try{say("Iniciando sesión…");const {data,error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error)throw error;session(data.user);}catch(e){say(e.message);}};
$("signup").onclick=async()=>{try{say("Creando cuenta…");const {data,error}=await db.auth.signUp({email:$("email").value.trim(),password:$("password").value});if(error)throw error;if(data.session)session(data.user);say(data.session?"Cuenta creada. Ya puedes guardar tus datos.":"Cuenta creada. Confirma tu correo y después inicia sesión.");}catch(e){say(e.message);}};
$("upload").onclick=upload;$("restore").onclick=restore;$("logout").onclick=async()=>{await db.auth.signOut();session(null);say("Sesión cerrada.");};
$("collapse").onclick=()=>{collapsed=!collapsed;box.querySelector(".card").style.padding=collapsed?"8px 12px":"14px";["caption","auth","session","status"].forEach(id=>$(id).hidden=collapsed||(id==="auth"&&!!user)||(id==="session"&&!user));$("collapse").textContent=collapsed?"+":"−";};
const original=Storage.prototype.setItem;let timer;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&KEYS.includes(k)&&user){clearTimeout(timer);timer=setTimeout(upload,1800);}return r;};
window.addEventListener("storage",e=>{if(e.storageArea===localStorage&&KEYS.includes(e.key)&&user){clearTimeout(timer);timer=setTimeout(upload,1800);}});
const sdk=document.createElement("script");sdk.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";sdk.onload=async()=>{try{db=window.supabase.createClient(URL,KEY);const {data}=await db.auth.getSession();session(data.session?.user||null);db.auth.onAuthStateChange((_e,s)=>session(s?.user||null));if(!user)say("Servicio listo. Inicia sesión o crea una cuenta.");}catch(e){say("Error de conexión: "+e.message);}};sdk.onerror=()=>say("No se pudo cargar Supabase.");document.head.appendChild(sdk);
})();