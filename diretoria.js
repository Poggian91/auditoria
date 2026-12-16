/* Agroquima Auditoria – Apresentação semanal da Diretoria (prints + observações) */
{
const A=window.APP;
if(A){
const {sb,msg}=A;
A.MODULOS.push({id:"diretoria",i:"📊",t:"Apresentação semanal da Diretoria",d:"Prints e observações da semana para a Diretoria: alvarás vencidos, horas dos colaboradores, contratações de ERC's, notas fiscais pendentes, auditoria e resumo, com apresentação em estilo painel.",h:"#diretoria"});

const TOP=[
 {k:"alvaras",n:"Alvarás vencidos",e:"📄",c:"#e5484d"},
 {k:"horas",n:"Horas dos colaboradores",e:"⏱️",c:"#f2b93b"},
 {k:"ercs",n:"Contratações de ERC's",e:"🤝",c:"#2fb36a"},
 {k:"nfs",n:"Notas fiscais pendentes",e:"🧾",c:"#a78bfa"},
 {k:"auditoria",n:"Auditoria",e:"🔎",c:"#3d9be0"},
 {k:"resumo",n:"Resumo da semana",e:"📝",c:"#38c6d9"}
];
const BUCKET="diretoria",NK=4;
const dEsc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const dl=s=>{const [a,m,d]=String(s).split("-").map(Number);return new Date(a,m-1,d)};
const segunda=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-(x.getDay()+6)%7);return x};
const rotSem=id=>{const a=dl(id),b=new Date(a.getFullYear(),a.getMonth(),a.getDate()+6);return `Semana de ${a.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})} a ${b.toLocaleDateString("pt-BR")}`};
const vazioT=()=>({prints:[],obs:"",kpis:[]});
const vazio=id=>{const o={semana:id,t:{}};for(const t of TOP)o.t[t.k]=vazioT();return o};
const norm=(id,d)=>{const o=vazio(id);if(d&&d.t)for(const t of TOP){const x=d.t[t.k]||{};o.t[t.k]={prints:Array.isArray(x.prints)?x.prints.filter(p=>p&&p.path):[],obs:String(x.obs||""),kpis:Array.isArray(x.kpis)?x.kpis.slice(0,NK):[]}}return o};
const LOGO=()=>(document.querySelector("img[data-logo]")||{}).src||"";
let EDITA=false,PRONTO=false,SEMS={},CUR=null,SID=iso(segunda(new Date())),pend=null,AVISO="",ATIVO="",carregado=false,ligadoGlobal=false;

/* links temporários das imagens */
const URLS={};
async function assina(paths){
 const ag=Date.now(),falta=[...new Set(paths.filter(p=>p&&(!URLS[p]||URLS[p].t<ag)))];
 for(let i=0;i<falta.length;i+=50){const {data}=await sb.storage.from(BUCKET).createSignedUrls(falta.slice(i,i+50),3600);for(const d of data||[])if(d.signedUrl)URLS[d.path]={u:d.signedUrl,t:ag+50*60e3}}
}
const UA=p=>(URLS[p]||{}).u||"";
const todosPaths=()=>TOP.flatMap(t=>CUR.t[t.k].prints.map(p=>p.path));

/* ---------- tela de preenchimento ---------- */
function estrutura(){
 return`<div id="dir">
<div class="dtop"><div class="dtl"><img src="${dEsc(LOGO())}" alt="Agroquima" class="dlogo"><div><h3 class="dtit">Apresentação semanal da Diretoria</h3><p class="dsub" id="dSem"></p></div></div>
<div class="dact"><label class="dlab">Semana<select id="dLista"></select></label><label class="dlab">Outra semana<input type="date" id="dData"></label>
<button type="button" class="pri" id="dApr">▶ Apresentar</button><button type="button" id="dImp">Imprimir / PDF</button></div></div>
<p class="dst" id="dSt" role="status"></p>
<div class="tps">${TOP.map((t,i)=>`<section class="tp" data-tp="${t.k}" style="--c:${t.c}">
<div class="tph"><span class="num">${i+1}</span><span class="ico" aria-hidden="true">${t.e}</span><h3>${t.n}</h3><span class="qt" id="qt-${t.k}"></span></div>
<div class="drop" data-drop="${t.k}" tabindex="0" role="button" aria-label="Anexar print em ${dEsc(t.n)}"><b>📷 Anexar print</b><small>Clique para escolher, arraste a imagem aqui ou clique e cole com Ctrl+V</small></div>
<input type="file" class="hide" data-file="${t.k}" accept="image/png,image/jpeg,image/webp,image/gif" multiple>
<div class="ths" id="th-${t.k}"></div>
<label class="dlab full">Observações<textarea data-obs="${t.k}" rows="4" placeholder="O que a Diretoria precisa saber sobre este tópico. Cada linha vira um item na apresentação."></textarea></label>
<details class="kd"><summary>Números em destaque (opcional)</summary><p class="kdd">Aparecem como cartões grandes no topo do slide. Ex.: "Alvarás vencidos" = "3".</p>
${Array.from({length:NK},(_,j)=>`<div class="kr"><input data-kr="${t.k}" data-j="${j}" placeholder="Indicador" maxlength="40"><input data-kv="${t.k}" data-j="${j}" placeholder="Valor" maxlength="20"></div>`).join("")}</details>
</section>`).join("")}</div>
</div>`;
}
function status(t){const e=document.getElementById("dSt");if(e)e.textContent=t}
function listaSemanas(){const s=document.getElementById("dLista");if(!s)return;s.innerHTML=Object.keys(SEMS).concat(SEMS[SID]?[]:[SID]).sort().reverse().map(i=>`<option value="${i}"${i===SID?" selected":""}>${dEsc(rotSem(i))}${SEMS[i]?"":" (nova)"}</option>`).join("")}
async function miniaturas(k){
 const box=document.getElementById("th-"+k);if(!box)return;const P=CUR.t[k].prints;
 document.getElementById("qt-"+k).textContent=P.length?`${P.length} print${P.length>1?"s":""}`:"";
 if(!P.length){box.innerHTML="";return}
 await assina(P.map(p=>p.path));
 box.innerHTML=P.map((p,i)=>`<figure><img src="${dEsc(UA(p.path))}" alt="Print ${i+1}" data-zoom="${dEsc(p.path)}" loading="lazy"><button type="button" class="rm" data-rm="${k}" data-i="${i}" aria-label="Remover print ${i+1}">✕</button></figure>`).join("");
}
function desenha(){
 if(!document.getElementById("dir")||!CUR)return;
 document.getElementById("dSem").textContent=rotSem(SID);listaSemanas();
 for(const t of TOP){const x=CUR.t[t.k];
  document.querySelector(`[data-obs="${t.k}"]`).value=x.obs;
  for(let j=0;j<NK;j++){document.querySelector(`[data-kr="${t.k}"][data-j="${j}"]`).value=(x.kpis[j]||{}).r||"";document.querySelector(`[data-kv="${t.k}"][data-j="${j}"]`).value=(x.kpis[j]||{}).v||""}
  if(x.kpis.some(q=>q&&(q.r||q.v)))document.querySelector(`[data-tp="${t.k}"] .kd`).open=true;
  miniaturas(t.k);
 }
 const box=document.getElementById("dir");box.classList.toggle("ro",!EDITA);
 for(const el of box.querySelectorAll(".tp textarea,.tp input"))el.disabled=!EDITA;
}
function salvar(){
 if(!EDITA)return;if(!PRONTO)return status("Aguarde terminar de carregar.");
 clearTimeout(pend);status("Salvando…");
 pend=setTimeout(async()=>{pend=null;const id=SID,dados=JSON.parse(JSON.stringify(CUR));
  const {error}=await sb.from("diretoria_semanal").upsert({semana:id,dados});
  if(error)return status("Não foi possível salvar: "+error.message);
  SEMS[id]=dados;listaSemanas();status("Salvo às "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})+(AVISO?". "+AVISO:""));AVISO=""},700);
}
function abreSemana(id){PRONTO=true;SID=id;CUR=norm(id,SEMS[id]);desenha();status(SEMS[id]?"":"Semana nova: anexe os prints e escreva as observações.")}
function marcaAtivo(k){ATIVO=k;for(const s of document.querySelectorAll("#dir .tp"))s.classList.toggle("at",s.dataset.tp===k)}

/* envio dos prints */
async function prepara(file){
 if(file.size<=4_000_000)return {blob:file,tipo:file.type,ext:(file.type.split("/")[1]||"png").replace("jpeg","jpg")};
 const img=await createImageBitmap(file);const k=Math.min(1,2800/img.width);const c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);
 return {blob:await new Promise(r=>c.toBlob(r,"image/jpeg",.88)),tipo:"image/jpeg",ext:"jpg"};
}
let enviando=0;
async function anexa(k,files){
 if(!EDITA||!PRONTO)return;
 const L=[...files].filter(f=>/^image\/(png|jpeg|webp|gif)$/.test(f.type));
 if(!L.length)return status("Envie imagens PNG, JPG ou WEBP.");
 marcaAtivo(k);enviando++;let ok=0;
 for(const [n,f] of L.entries()){
  status(`Enviando print ${n+1} de ${L.length}…`);
  try{const p=await prepara(f);const path=`${SID}/${k}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${p.ext}`;
   const {error}=await sb.storage.from(BUCKET).upload(path,p.blob,{contentType:p.tipo,upsert:false});
   if(error)throw error;CUR.t[k].prints.push({path,nome:(f.name||"print").slice(0,80)});ok++;
  }catch(e){status("Não foi possível enviar um print: "+(e&&e.message||e))}
 }
 enviando--;await miniaturas(k);
 if(ok){AVISO=`${ok} print${ok>1?"s":""} anexado${ok>1?"s":""} em ${TOP.find(t=>t.k===k).n}`;salvar()}
}
let delOk="";
function liga(){
 const box=document.getElementById("dir");
 box.addEventListener("input",e=>{const el=e.target;
  if(el.dataset.obs){CUR.t[el.dataset.obs].obs=el.value;return salvar()}
  const k=el.dataset.kr||el.dataset.kv;if(k){const j=+el.dataset.j,q=CUR.t[k].kpis;while(q.length<=j)q.push({r:"",v:""});q[j][el.dataset.kr?"r":"v"]=el.value;CUR.t[k].kpis=q.slice(0,NK);salvar()}
 });
 box.addEventListener("click",e=>{
  const tp=e.target.closest(".tp");if(tp)marcaAtivo(tp.dataset.tp);
  const d=e.target.closest("[data-drop]");if(d&&EDITA){document.querySelector(`[data-file="${d.dataset.drop}"]`).click();return}
  const r=e.target.closest("[data-rm]");if(r){const k=r.dataset.rm,i=+r.dataset.i,p=CUR.t[k].prints[i];if(!p)return;
   if(delOk!==p.path){delOk=p.path;status("Toque em ✕ de novo para remover este print.");setTimeout(()=>{if(delOk===p.path)delOk=""},4000);return}
   delOk="";CUR.t[k].prints.splice(i,1);sb.storage.from(BUCKET).remove([p.path]).catch(()=>{});miniaturas(k);AVISO="Print removido";salvar();return}
  const z=e.target.closest("[data-zoom]");if(z)zoom(UA(z.dataset.zoom));
 });
 box.addEventListener("keydown",e=>{const d=e.target.closest("[data-drop]");if(d&&(e.key==="Enter"||e.key===" ")){e.preventDefault();if(EDITA)document.querySelector(`[data-file="${d.dataset.drop}"]`).click()}});
 box.addEventListener("focusin",e=>{const tp=e.target.closest(".tp");if(tp)marcaAtivo(tp.dataset.tp)});
 box.addEventListener("change",e=>{const f=e.target.closest("[data-file]");if(f){const fs=[...f.files];f.value="";anexa(f.dataset.file,fs)}});
 box.addEventListener("dragover",e=>{const d=e.target.closest("[data-drop]");if(d&&EDITA){e.preventDefault();d.classList.add("sob")}});
 box.addEventListener("dragleave",e=>{const d=e.target.closest("[data-drop]");if(d)d.classList.remove("sob")});
 box.addEventListener("drop",e=>{const d=e.target.closest("[data-drop]");if(d&&EDITA){e.preventDefault();d.classList.remove("sob");anexa(d.dataset.drop,e.dataTransfer.files)}});
 document.getElementById("dLista").addEventListener("change",e=>abreSemana(e.target.value));
 document.getElementById("dData").addEventListener("change",e=>{if(e.target.value)abreSemana(iso(segunda(dl(e.target.value))));e.target.value=""});
 document.getElementById("dApr").addEventListener("click",()=>apresenta(0));
 document.getElementById("dImp").addEventListener("click",imprime);
 if(ligadoGlobal)return;ligadoGlobal=true;
 document.body.insertAdjacentHTML("beforeend",`<div id="apr" class="hide" role="dialog" aria-modal="true" aria-label="Apresentação semanal da Diretoria"><img class="wm" alt="" aria-hidden="true"><div class="sl" id="slide"></div><div class="anav"><div class="dots" id="aDots"></div><div class="abt"><button type="button" id="aAnt">◀ Anterior</button><span id="aCont"></span><button type="button" id="aPro">Próximo ▶</button><button type="button" id="aSai">Sair</button></div></div></div><div id="zoom" class="hide" role="dialog" aria-label="Print ampliado"><img alt="Print ampliado"><button type="button">Fechar ✕</button></div><div id="prt" aria-hidden="true"></div>`);
 document.getElementById("aAnt").addEventListener("click",()=>apresenta(AI-1));
 document.getElementById("aPro").addEventListener("click",()=>apresenta(AI+1));
 document.getElementById("aSai").addEventListener("click",fechaApr);
 document.getElementById("aDots").addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)apresenta(+b.dataset.go)});
 document.getElementById("slide").addEventListener("click",e=>{const z=e.target.closest("[data-zoom]");if(z)zoom(UA(z.dataset.zoom))});
 document.getElementById("zoom").addEventListener("click",()=>document.getElementById("zoom").classList.add("hide"));
 document.addEventListener("keydown",e=>{
  const zm=document.getElementById("zoom");if(!zm.classList.contains("hide")){if(e.key==="Escape")zm.classList.add("hide");return}
  if(document.getElementById("apr").classList.contains("hide"))return;
  if(e.key==="ArrowRight"||e.key===" "||e.key==="PageDown"){e.preventDefault();apresenta(AI+1)}else if(e.key==="ArrowLeft"||e.key==="PageUp")apresenta(AI-1);else if(e.key==="Escape")fechaApr()});
 document.addEventListener("paste",e=>{
  const v=document.getElementById("vDir");if(!v||v.classList.contains("hide")||!EDITA)return;
  const fs=[...(e.clipboardData?.files||[])].filter(x=>x.type.startsWith("image/"));if(!fs.length)return;
  e.preventDefault();if(!ATIVO)return status("Clique primeiro no tópico onde o print vai entrar e cole de novo.");anexa(ATIVO,fs);
 });
}
function zoom(u){if(!u)return;const z=document.getElementById("zoom");z.querySelector("img").src=u;z.classList.remove("hide")}

/* ---------- apresentação (estilo painel) ---------- */
const itens=t=>String(t||"").split(/\n+/).map(s=>s.replace(/^\s*[-•*]\s*/,"").trim()).filter(Boolean);
function kpiHtml(x,c){const q=(x.kpis||[]).filter(k=>k&&(k.r||k.v));return q.length?`<div class="pk">${q.map(k=>`<div style="--c:${c}"><b>${dEsc(k.v||"—")}</b><span>${dEsc(k.r||"")}</span></div>`).join("")}</div>`:""}
function printsHtml(P){
 if(!P.length)return`<div class="pv">Nenhum print anexado neste tópico.</div>`;
 const cls=P.length===1?"g1":P.length===2?"g2":P.length<=4?"g4":"gn";
 return`<div class="pgr ${cls}">${P.map((p,i)=>`<figure data-zoom="${dEsc(p.path)}"><img src="${dEsc(UA(p.path))}" alt="Print ${i+1}"><figcaption>Print ${i+1} · clique para ampliar</figcaption></figure>`).join("")}</div>`;
}
const topo=(t,i)=>`<header class="ph"><img src="${dEsc(LOGO())}" alt="Agroquima" class="plogo"><span class="psep"></span><div class="pti"><small>Apresentação semanal da Diretoria · ${dEsc(rotSem(SID))}</small><h2><span class="pn" style="--c:${t.c}">${i+1}</span>${t.e} ${dEsc(t.n)}</h2></div></header>`;
function slides(){
 const S=[];
 S.push(`<div class="capa"><img src="${dEsc(LOGO())}" alt="Agroquima" class="clogo"><h1>Apresentação semanal da Diretoria</h1><p>${dEsc(rotSem(SID))}</p>
 <div class="ct">${TOP.map((t,i)=>{const x=CUR.t[t.k],q=x.prints.length,o=itens(x.obs).length,k1=(x.kpis||[]).find(k=>k&&(k.r||k.v));
  return`<div style="--c:${t.c}"><span class="ce">${t.e}</span><b>${i+1}. ${dEsc(t.n)}</b><em>${k1?`${dEsc(k1.v)} <small>${dEsc(k1.r)}</small>`:q?`${q} print${q>1?"s":""}`:"—"}</em><small>${q} print${q===1?"":"s"} · ${o} observaç${o===1?"ão":"ões"}</small></div>`}).join("")}</div></div>`);
 TOP.forEach((t,i)=>{const x=CUR.t[t.k],ob=itens(x.obs);
  S.push(`${topo(t,i)}${kpiHtml(x,t.c)}<div class="pb${ob.length?"":" so"}" style="--c:${t.c}">${printsHtml(x.prints)}${ob.length?`<aside class="po"><h4>Observações</h4><ul>${ob.map(s=>`<li>${dEsc(s)}</li>`).join("")}</ul></aside>`:""}</div>`)});
 return S;
}
let AI=0,SL=[];
async function apresenta(i){
 const a=document.getElementById("apr");
 if(a.classList.contains("hide")){status("Preparando a apresentação…");await assina(todosPaths());SL=slides();a.querySelector(".wm").src=LOGO();a.classList.remove("hide");a.requestFullscreen?.().catch(()=>{});status("")}
 AI=Math.max(0,Math.min(SL.length-1,i));const s=document.getElementById("slide");s.innerHTML=SL[AI];s.classList.remove("in");void s.offsetWidth;s.classList.add("in");
 document.getElementById("aCont").textContent=`${AI+1} / ${SL.length}`;
 document.getElementById("aDots").innerHTML=SL.map((_,j)=>`<button type="button" data-go="${j}" aria-label="Slide ${j+1}"${j===AI?' aria-current="true"':""}></button>`).join("");
 document.getElementById("aAnt").disabled=AI===0;document.getElementById("aPro").disabled=AI===SL.length-1;
}
function fechaApr(){document.getElementById("apr").classList.add("hide");if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
async function imprime(){
 status("Preparando o PDF…");await assina(todosPaths());
 const p=document.getElementById("prt");p.innerHTML=slides().map(s=>`<div class="sl pgp"><img class="wm" src="${dEsc(LOGO())}" alt="">${s}</div>`).join("");
 await Promise.all([...p.querySelectorAll("img")].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r})));
 status("");document.body.classList.add("imprimindo");setTimeout(()=>{print();document.body.classList.remove("imprimindo")},150);
}

/* ---------- estilos ---------- */
const st=document.createElement("style");st.textContent=`
#dir{margin-top:4px}
.dtop{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;align-items:center;background:linear-gradient(135deg,rgba(24,48,82,.95),rgba(14,26,45,.95));border:1px solid var(--ln);border-radius:14px;padding:16px 18px}
.dtl{display:flex;align-items:center;gap:16px}.dlogo{height:54px;filter:drop-shadow(0 0 10px rgba(61,155,224,.45))}
.dtit{margin:0;font-size:22px}.dsub{margin:2px 0 0;color:var(--mut)}
.dact{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
#dir button,#apr button,#zoom button{font:inherit;font-size:14px;cursor:pointer;min-height:42px;border-radius:9px;border:1px solid var(--ln);background:rgba(30,45,72,.9);color:#fff;padding:8px 14px;font-weight:500}
#dir button:hover,#apr button:hover{border-color:#fff}
#dir .pri{background:var(--az);border-color:var(--az);font-weight:700}
#dir :focus-visible,#apr :focus-visible{outline:3px solid var(--az);outline-offset:2px}
.dlab{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.5px}
.dlab.full{margin-top:12px;text-transform:none;letter-spacing:0;font-size:14px;font-weight:500}
#dir select,#dir input,#dir textarea{box-sizing:border-box;font:inherit;font-size:14px;color:#fff;background:rgba(8,15,28,.75);border:1px solid var(--ln);border-radius:8px;padding:8px 10px;min-height:40px;color-scheme:dark}
#dir textarea{width:100%;resize:vertical;text-align:justify}
#dir select option{background:#14233a}
.dst{min-height:22px;margin:10px 2px;color:#9fd0f5;font-size:14px}
.tps{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,460px),1fr));gap:16px}
.tp{background:var(--card);border:1px solid var(--ln);border-top:4px solid var(--c);border-radius:12px;padding:16px 18px;transition:box-shadow .15s}
.tp.at{box-shadow:0 0 0 2px var(--c)}
.tph{display:flex;align-items:center;gap:10px;margin-bottom:12px}.tph h3{margin:0;font-size:18px;flex:1}.tph .ico{font-size:22px}
.tph .num{width:30px;height:30px;border-radius:50%;background:var(--c);color:#0b1322;font-weight:700;display:grid;place-items:center;flex:0 0 auto}
.tph .qt{font-size:12px;color:var(--mut);background:rgba(255,255,255,.06);border-radius:20px;padding:3px 10px}.tph .qt:empty{display:none}
.drop{border:2px dashed var(--ln);border-radius:12px;padding:18px;text-align:center;cursor:pointer;display:flex;flex-direction:column;gap:4px;background:rgba(8,15,28,.35)}
.drop b{font-size:16px}.drop small{color:var(--mut);font-size:13px}
.drop:hover,.drop.sob{border-color:var(--c);background:rgba(61,155,224,.08)}
.ths{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:10px}
.ths figure{margin:0;position:relative;border:1px solid var(--ln);border-radius:10px;overflow:hidden;aspect-ratio:16/10;background:#0b1322}
.ths img{width:100%;height:100%;object-fit:cover;display:block;cursor:zoom-in}
#dir .rm{position:absolute;top:6px;right:6px;min-height:30px;padding:2px 9px;background:rgba(0,0,0,.65);border:0;color:#ff8a8d}
.kd{margin-top:12px;font-size:14px}.kd summary{cursor:pointer;color:#9fd0f5;min-height:32px}
.kdd{color:var(--mut);font-size:13px;margin:4px 0 8px;text-align:justify}
.kr{display:grid;grid-template-columns:2fr 1fr;gap:8px;margin-bottom:6px}
#dir.ro .drop,#dir.ro .rm{display:none}
#dir textarea:disabled,#dir input:disabled{opacity:1;cursor:default}
.hide{display:none!important}
/* apresentação */
#apr{position:fixed;inset:0;z-index:100;color:#fff;background:radial-gradient(1100px 600px at 15% -10%,#1f4a80 0%,transparent 60%),radial-gradient(900px 500px at 110% 110%,#123a63 0%,transparent 60%),#08111f;display:flex;flex-direction:column;padding:22px 34px 12px;overflow:auto}
#apr .wm,#prt .wm{position:absolute;right:-60px;bottom:-40px;width:560px;opacity:.05;pointer-events:none}
#apr .sl{flex:1;position:relative;z-index:1}
#slide.in{animation:entra .45s ease-out}@keyframes entra{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.anav{display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:10px;position:relative;z-index:1}
.abt{display:flex;gap:10px;align-items:center;color:#aab6c8}
.dots{display:flex;gap:6px}.dots button{min-height:12px!important;width:12px;height:12px;padding:0!important;border-radius:50%!important;background:rgba(255,255,255,.25)!important;border:0!important}
.dots button[aria-current=true]{background:#3d9be0!important;width:28px;border-radius:8px!important}
#apr button:disabled{opacity:.35;cursor:default}
.capa{text-align:center;padding-top:2vh}
.clogo{width:min(320px,60vw);filter:drop-shadow(0 0 26px rgba(61,155,224,.65));animation:brilho 3s ease-in-out infinite alternate}
@keyframes brilho{to{filter:drop-shadow(0 0 40px rgba(61,155,224,.9))}}
.capa h1{font-size:clamp(30px,4.6vw,56px);margin:22px 0 4px;letter-spacing:.3px}
.capa>p{font-size:clamp(17px,2vw,24px);color:#9fd0f5;margin:0 0 28px}
.ct{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;max-width:1150px;margin:0 auto;text-align:left}
.ct>div{background:linear-gradient(160deg,rgba(30,52,86,.95),rgba(16,28,48,.95));border:1px solid rgba(140,160,190,.25);border-top:5px solid var(--c);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:2px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.ct .ce{font-size:26px}.ct b{font-size:17px}.ct em{font-style:normal;font-size:28px;font-weight:700;color:var(--c)}.ct em small{font-size:14px;color:#dfe6f0;font-weight:500}.ct small{color:#aab6c8;font-size:13px}
.ph{display:flex;align-items:center;gap:18px;padding:6px 0 14px;border-bottom:2px solid rgba(61,155,224,.55);margin-bottom:16px}
.plogo{height:64px;filter:drop-shadow(0 0 16px rgba(61,155,224,.6))}.psep{width:2px;height:54px;background:linear-gradient(#3d9be0,transparent)}
.pti small{color:#9fd0f5;font-size:14px;letter-spacing:.3px}.pti h2{margin:2px 0 0;font-size:clamp(24px,3.2vw,40px);display:flex;align-items:center;gap:12px;color:#fff;border:0;padding:0;font-weight:700}
.pn{width:44px;height:44px;border-radius:12px;background:var(--c);color:#08111f;display:grid;place-items:center;font-size:24px;box-shadow:0 0 18px var(--c)}
.pk{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:16px}
.pk div{background:linear-gradient(160deg,rgba(30,52,86,.95),rgba(16,28,48,.95));border:1px solid rgba(140,160,190,.25);border-left:6px solid var(--c);border-radius:14px;padding:14px 18px;box-shadow:0 10px 26px rgba(0,0,0,.35)}
.pk b{display:block;font-size:clamp(30px,3.6vw,48px);line-height:1.05;color:#fff}.pk span{color:#aab6c8;font-size:15px}
.pb{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(260px,1fr);gap:18px;align-items:start}.pb.so{grid-template-columns:1fr}
.pgr{display:grid;gap:12px}.pgr.g1{grid-template-columns:1fr}.pgr.g2{grid-template-columns:1fr 1fr}.pgr.g4{grid-template-columns:1fr 1fr}.pgr.gn{grid-template-columns:repeat(3,1fr)}
.pgr figure{margin:0;background:#fff;border-radius:12px;padding:6px;box-shadow:0 12px 30px rgba(0,0,0,.45);cursor:zoom-in;position:relative}
.pgr img{width:100%;display:block;border-radius:8px;max-height:62vh;object-fit:contain;background:#fff}
.pgr.g4 img,.pgr.gn img{max-height:30vh}
.pgr figcaption{position:absolute;left:12px;bottom:10px;font-size:11px;color:#fff;background:rgba(8,17,31,.75);padding:2px 8px;border-radius:10px;opacity:0;transition:opacity .15s}.pgr figure:hover figcaption{opacity:1}
.pv{border:2px dashed rgba(140,160,190,.35);border-radius:14px;padding:50px 20px;text-align:center;color:#aab6c8;font-size:18px}
.po{background:linear-gradient(160deg,rgba(30,52,86,.95),rgba(16,28,48,.95));border:1px solid rgba(140,160,190,.25);border-top:5px solid var(--c);border-radius:14px;padding:16px 18px;box-shadow:0 10px 26px rgba(0,0,0,.35)}
.po h4{margin:0 0 10px;font-size:18px;color:#9fd0f5}
.po ul{margin:0;padding:0;list-style:none;display:grid;gap:10px}
.po li{position:relative;padding-left:20px;font-size:17px;line-height:1.45;text-align:justify}
.po li::before{content:"";position:absolute;left:0;top:.5em;width:10px;height:10px;border-radius:3px;background:var(--c)}
#zoom{position:fixed;inset:0;z-index:200;background:rgba(4,8,15,.92);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:20px;cursor:zoom-out}
#zoom img{max-width:96vw;max-height:86vh;background:#fff;border-radius:8px}
#prt{display:none}
@media (max-width:900px){.pb{grid-template-columns:1fr}.ct{grid-template-columns:1fr 1fr}#apr{padding:14px}.pgr.gn{grid-template-columns:1fr 1fr}}
@media print{
 @page{size:A4 landscape;margin:8mm}
 body.imprimindo>*:not(#prt){display:none!important}
 body.imprimindo{background:#08111f!important}
 body.imprimindo #prt{display:block!important}
 #prt .pgp{position:relative;overflow:hidden;break-after:page;padding:14px 18px;min-height:180mm;color:#fff;background:radial-gradient(900px 500px at 15% -10%,#1f4a80 0%,transparent 60%),#08111f;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 #prt .clogo{animation:none}
 #prt .pgr img{max-height:120mm}
 #prt .pgr.g4 img,#prt .pgr.gn img{max-height:60mm}
 #prt figcaption{display:none}
}`;
document.head.appendChild(st);

/* ---------- rota ---------- */
const sec=document.createElement("section");sec.id="vDir";sec.className="w pg hide";
sec.innerHTML=`<a href="#inicio" class="vt">← Início</a><div id="dirBox"></div>`;
document.querySelector("#app").insertBefore(sec,document.querySelector("#vSenha"));
A.VIEWS.push("vDir");
async function carregaSemanas(){
 const {data,error}=await sb.from("diretoria_semanal").select("semana,dados").order("semana",{ascending:false});
 if(error){status("Não foi possível carregar: "+error.message);return false}
 SEMS={};for(const r of data||[])SEMS[r.semana]=r.dados||{};return true;
}
async function abre(){
 const box=document.getElementById("dirBox");
 if(!document.getElementById("dir")){box.innerHTML=estrutura();liga()}
 EDITA=A.podeEditar();
 if(!carregado){CUR=vazio(SID);desenha();status("Carregando…");if(await carregaSemanas()){carregado=true;abreSemana(SID);if(!EDITA)status("Modo de consulta: só administradores e auditores anexam prints e escrevem observações.")}}
 else desenha();
}
const ant=window.APP_ROTA;
window.APP_ROTA=h=>{
 if(h==="diretoria"){
  if(!A.temMod("diretoria")){location.hash="#inicio";msg("Você não tem acesso a este painel.");return true}
  A.mostra("vDir");abre();return true;
 }
 const ap=document.getElementById("apr");if(ap&&!ap.classList.contains("hide"))fechaApr();
 return ant?ant(h):false;
};
}
}
