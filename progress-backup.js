(() => {
  "use strict";
  const keys = [
    "data-quest-practicas-v2",
    "datos-desde-cero-calculator-level-v1",
    "datos-desde-cero-calculator-done-v1",
    "ciencia-datos-plan-semanal-v1",
    "datos-desde-cero-route-v1",
    "datos-desde-cero-projects-v1",
    "datos-cero-weekly-goal-v1"
  ];
  const hero=document.querySelector(".work-hero");
  if(!hero)return;
  const panel=document.createElement("section");
  panel.className="rr-progress-backup";
  panel.innerHTML='<div><span class="eyebrow">TUS AVANCES</span><h2>Respalda tu aprendizaje</h2><p>Exporta o recupera tu progreso, prácticas, ruta, proyectos y objetivo semanal. El archivo se genera en este navegador.</p></div><div class="rr-backup-actions"><button type="button" id="rr-export-progress" class="button button-primary">Exportar mi progreso</button><button type="button" id="rr-import-progress" class="button button-quiet">Importar respaldo</button><input id="rr-progress-file" type="file" accept=".json,application/json" hidden></div><p id="rr-progress-status" role="status" aria-live="polite">Tus datos actuales no se modifican al exportar.</p>';
  hero.insertAdjacentElement("afterend",panel);
  const style=document.createElement("style");
  style.textContent='.rr-progress-backup{display:flex;justify-content:space-between;align-items:center;gap:22px;flex-wrap:wrap;margin:24px auto;padding:22px;max-width:1200px;border:1px solid var(--line,#39414b);border-radius:16px;background:var(--panel,#20252b);color:inherit}.rr-progress-backup h2{margin:5px 0;font-size:1.25rem}.rr-progress-backup p{max-width:680px;margin:6px 0;color:var(--muted,#aeb7c2);font-size:.92rem}.rr-backup-actions{display:flex;gap:10px;flex-wrap:wrap}.rr-progress-backup #rr-progress-status{flex-basis:100%;margin:0;font-size:.82rem}.rr-progress-backup button{cursor:pointer}@media(max-width:600px){.rr-progress-backup{margin:16px 12px;padding:16px}.rr-backup-actions{width:100%}.rr-backup-actions button{flex:1}}';
  document.head.append(style);
  const status=panel.querySelector("#rr-progress-status"),file=panel.querySelector("#rr-progress-file");
  function snapshot(){const data={};keys.forEach(key=>{const value=localStorage.getItem(key);if(value!==null)data[key]=value;});return {app:"RealRata-Ciencia-de-Datos",version:1,exportedAt:new Date().toISOString(),data};}
  function download(payload,name){const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  panel.querySelector("#rr-export-progress").addEventListener("click",()=>{try{const data=snapshot();download(data,"realrata-ciencia-datos-respaldo.json");status.textContent="Respaldo exportado correctamente ("+Object.keys(data.data).length+" apartados).";}catch(e){status.textContent="No se pudo exportar: "+e.message;}});
  panel.querySelector("#rr-import-progress").addEventListener("click",()=>file.click());
  file.addEventListener("change",async()=>{const chosen=file.files?.[0];if(!chosen)return;try{const backup=JSON.parse(await chosen.text());if(backup?.app!=="RealRata-Ciencia-de-Datos"||backup.version!==1||!backup.data||typeof backup.data!=="object"||Array.isArray(backup.data))throw new Error("El archivo no es un respaldo válido de Ciencia de Datos.");const entries=Object.entries(backup.data);if(!entries.length||entries.some(([key,value])=>!keys.includes(key)||typeof value!=="string"))throw new Error("El respaldo contiene datos no reconocidos.");if(!confirm("Se descargará una copia de seguridad de tu progreso actual y después se reemplazarán los apartados incluidos en el archivo. ¿Continuar?"))return;download(snapshot(),"realrata-ciencia-datos-antes-de-restaurar.json");keys.forEach(key=>{if(Object.prototype.hasOwnProperty.call(backup.data,key))localStorage.setItem(key,backup.data[key]);else localStorage.removeItem(key);});status.textContent="Respaldo restaurado. Recarga la página para actualizar todos los módulos."; }catch(e){status.textContent="No se pudo importar: "+e.message;}finally{file.value="";}});
})();