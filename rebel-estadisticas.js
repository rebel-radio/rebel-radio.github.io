/* Rebel Radio: medición dual GA4, consentimiento básico sin publicidad. */
(() => {
"use strict";
const ID = "G-X7PBB9NMD2";
const KEY = "rebel_medicion_consentimiento_v1";
const DURACION = 180 * 86400 * 1000;
let active = false, initiated = false, googleLoaded = false, panel = null, button = null, refreshLegacy = null;
const safeGet = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return v && (v.choice === "accept" || v.choice === "reject") && v.until > Date.now() ? v.choice : null;
  } catch (_) { return null; }
};
function eraseTracking() {
  try { localStorage.removeItem("rebel_cliente_id"); } catch (_) {}
  for (const pair of document.cookie.split(";")) {
    const name = pair.split("=")[0].trim();
    if (!/^_ga(?:_|$)/.test(name)) continue;
    for (const domain of ["", "; domain=" + location.hostname, "; domain=rebelradio.es", "; domain=.rebelradio.es"]) {
      document.cookie = name + "=; Max-Age=0; path=/" + domain;
    }
  }
}
function initGoogle() {
  window["ga-disable-" + ID] = false;
  if (googleLoaded) return;
  googleLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag("consent", "default", {analytics_storage:"denied", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied"});
  window.gtag("consent", "update", {analytics_storage:"granted"});
  window.gtag("js", new Date());
  window.gtag("config", ID, {
    send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false,
    cookie_expires: 180 * 86400, cookie_update:false
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
  document.head.appendChild(script);
}
function reportGoogle(tipo, extra) {
  if (!active || !window.gtag) return;
  const params = {};
  for (const k of ["programa_id", "episodio_id", "plataforma"]) {
    if (typeof extra[k] === "string" && extra[k]) params[k] = extra[k].slice(0,100);
  }
  window.gtag("event", tipo === "pagina_vista" ? "page_view" : tipo, params);
}
function activate() {
  if (active) return;
  active = true;
  initGoogle();
  if (!initiated) { initiated = true; refreshLegacy = startLegacy(); }
  else if (refreshLegacy) refreshLegacy();
}
function deactivate() {
  active = false;
  window["ga-disable-" + ID] = true;
  eraseTracking();
}
function choose(choice) {
  try { localStorage.setItem(KEY, JSON.stringify({choice, until:Date.now()+DURACION})); } catch (_) {}
  if (choice === "accept") activate(); else deactivate();
  closePanel();
}
function closePanel() { if (panel) { panel.remove(); panel = null; } }
function openPanel() {
  if (panel) return;
  panel = document.createElement("section");
  panel.id = "rr-medicion-aviso";
  panel.setAttribute("aria-label", "Preferencias de estadísticas");
  panel.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;margin:0 auto;max-width:660px;z-index:2147483640;padding:16px;box-sizing:border-box;background:#171717;color:#fff;border:1px solid #e67e22;border-radius:12px;box-shadow:0 6px 26px #0009;font:15px/1.45 system-ui,sans-serif;text-align:left;";
  const title = document.createElement("strong");
  title.textContent = "¡Ayúdanos a mejorar Rebel Radio! 🎸";
  const desc = document.createElement("p");
  desc.style.cssText = "margin:8px 0 12px;color:#fff;";
  desc.append("Conocer qué programas y contenidos os gustan más nos ayuda a seguir mejorando nuestra radio. Utilizamos estadísticas propias y Google Analytics. ");
  const info = document.createElement("a");
  info.href = "/privacidad.html"; info.textContent = "Más información";
  info.style.cssText = "color:#ffd19d;text-decoration:underline;";
  desc.append(info);
  const privacyBadge = document.createElement("div");
  privacyBadge.textContent = "SIN PUBLICIDAD PERSONALIZADA";
  privacyBadge.style.cssText = "background:#163b2a;color:#a8f4bc;border:1px solid #318a59;border-radius:6px;padding:8px 10px;margin:0 0 12px;font-weight:800;text-align:center;";
  const footnote = document.createElement("p");
  footnote.textContent = "Puedes seguir usando la radio sin aceptar y cambiar tu decisión cuando quieras.";
  footnote.style.cssText = "font-size:13px;margin:10px 0 0;color:#ddd;";
  const actions = document.createElement("div");
  actions.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;";
  for (const [label, value] of [["Aceptar estadísticas","accept"],["Rechazar estadísticas","reject"]]) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = label;
    b.style.cssText = "flex:1 1 190px;background:#282828;color:#fff;border:1px solid #ddd;border-radius:6px;padding:10px 12px;font:inherit;cursor:pointer;";
    b.addEventListener("click", () => choose(value));
    actions.append(b);
  }
  panel.append(title, desc, privacyBadge, actions, footnote);
  document.body.append(panel);
}
function setupUI() {
  if (button) return;
  button = document.createElement("button");
  button.type = "button"; button.textContent = "Preferencias de estadísticas";
  button.id = "rr-medicion-preferencias";
  button.style.cssText = "font:inherit;background:#262626;color:#ffd19d;border:1px solid #e67e22;border-radius:6px;padding:8px 12px;margin:4px;cursor:pointer;";
  button.addEventListener("click", openPanel);
  const footer = document.querySelector(".rr-legal-links") || document.querySelector("footer") || document.body;
  footer.append(button);
  const choice = safeGet();
  if (choice === "accept") activate();
  else { deactivate(); if (choice === null) openPanel(); }
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY && e.key !== null) return;
    const value = safeGet();
    if (value === "accept") { activate(); closePanel(); }
    else { deactivate(); if (value === null) openPanel(); else closePanel(); }
  });
}
function startLegacy() {
const RECEPTOR="https://rebelradio-estadisticas.duckdns.org";
const CLAVE_CLIENTE="rebel_cliente_id";
const MESES_ID=13;
let idSesion=null;
function crearId(){return(window.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).substring(2);}
function nuevoRegistro(){const creado=new Date(),expira=new Date(creado);expira.setMonth(expira.getMonth()+MESES_ID);return{id:crearId(),creado:creado.toISOString(),expira:expira.toISOString()};}
function obtenerClienteId(){try{const raw=localStorage.getItem(CLAVE_CLIENTE);if(raw){try{const r=JSON.parse(raw);if(r&&typeof r.id==="string"&&r.expira&&Date.parse(r.expira)>Date.now())return r.id;}catch(_){}}const r=nuevoRegistro();localStorage.setItem(CLAVE_CLIENTE,JSON.stringify(r));return r.id;}catch(_){if(!idSesion)idSesion=crearId();return idSesion;}}
function procedenciaLimitada(){if(!document.referrer)return null;try{const u=new URL(document.referrer);return u.origin+u.pathname;}catch(_){return null;}}
function enviar(tipo,extra={}){if(!active)return;reportGoogle(tipo,extra);fetch(RECEPTOR+"/evento",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",referrerPolicy:"no-referrer",keepalive:true,body:JSON.stringify({cliente_id:obtenerClienteId(),tipo,pagina:location.pathname+location.search,...extra})}).catch(()=>{});}
function inicial(){enviar("pagina_vista",{procedencia:procedenciaLimitada()});
if(["/programa","/programa.html"].includes(location.pathname.replace(/\/$/,""))){const p=new URLSearchParams(location.search).get("id");if(p)enviar("visita_programa",{programa_id:p});}
}
inicial();
document.addEventListener("click",event=>{const cartel=event.target.closest(".cartel");if(cartel&&["/eventos","/eventos.html"].includes(location.pathname.replace(/\/$/,"")))enviar("abre_cartel",{episodio_id:cartel.dataset.eventoImagen||null,programa_id:null});const enlace=event.target.closest("a");if(enlace){const href=enlace.href||"";if(href.includes("mixcloud.com/live/Rock_and_Roll_Rebel_Radio")){enviar("clic_directo");return;}if(href.includes("programa.html?id=")){try{const u=new URL(href),p=u.searchParams.get("id");if(p)enviar(["/programacion","/programacion.html"].includes(location.pathname.replace(/\/$/,""))?"clic_programa_parrilla":"clic_programa",{programa_id:p});}catch(_){}}}const episodio=event.target.closest(".episodio, .tarjeta");if(episodio&&!event.target.closest(".ver-programa")){const p=new URLSearchParams(location.search).get("id");enviar("clic_reproducir",{programa_id:episodio.dataset.programaId||p||null,episodio_id:episodio.dataset.episodioId||null,episodio_fecha:episodio.dataset.episodioFecha||null,episodio_titulo:episodio.dataset.episodioTitulo||null,plataforma:episodio.dataset.proveedor||null});}});

return inicial;
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded",setupUI,{once:true});
else setupUI();
})();
