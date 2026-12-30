/* Agroquima Auditoria – Apresentação semanal da Diretoria (prints + observações) */
{
const A=window.APP;
if(A){
const {sb,msg}=A;
A.MODULOS.push({id:"diretoria",i:"📊",t:"Apresentação semanal da Diretoria",d:"Prints, observações e indicadores da semana para a Diretoria, com comparação com a semana anterior, farol de metas, gráfico de evolução e tópicos editáveis.",h:"#diretoria"});

const TOP0=[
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
const CORES=["#e5484d","#f2b93b","#2fb36a","#a78bfa","#3d9be0","#38c6d9","#f97316","#ec4899","#84cc16","#94a3b8"];
const clone=x=>JSON.parse(JSON.stringify(x));
const semAnt=id=>Object.keys(SEMS).filter(s=>s<id).sort().pop()||null;
/* tópicos: cada semana guarda os seus; semana nova herda da última semana salva que tiver tópicos editados */
function topsDe(id,d){
 const ok=L=>Array.isArray(L)&&L.length&&L.every(t=>t&&t.k&&t.n);
 if(d&&ok(d.tops))return clone(d.tops);
 if(!d||!d.t)for(const s of Object.keys(SEMS).filter(s=>s<id).sort().reverse())if(ok(SEMS[s]&&SEMS[s].tops))return clone(SEMS[s].tops);
 return clone(TOP0);
}
const kq=q=>({r:String(q&&q.r||"").slice(0,40),v:String(q&&q.v||"").slice(0,20),meta:String(q&&q.meta||"").slice(0,20),dir:q&&q.dir==="-"?"-":"+"});
function norm(id,d){
 const tops=topsDe(id,d),o={semana:id,tops,t:{}};
 for(const t of tops){const x=(d&&d.t&&d.t[t.k])||{};o.t[t.k]={prints:Array.isArray(x.prints)?x.prints.filter(p=>p&&p.path):[],obs:String(x.obs||""),kpis:(Array.isArray(x.kpis)?x.kpis:[]).slice(0,NK).map(kq)}}
 if(!d){const p=semAnt(id),P=p&&SEMS[p];/* semana nova: repete só o nome, a meta e o sentido dos indicadores, com o valor em branco */
  if(P&&P.t)for(const t of tops){const q=(P.t[t.k]&&P.t[t.k].kpis)||[];o.t[t.k].kpis=q.filter(z=>z&&z.r).slice(0,NK).map(z=>({...kq(z),v:""}))}}
 return o;
}
const vazio=id=>norm(id,null);
const TOPS=()=>(CUR&&CUR.tops)||TOP0;
const VIS=()=>TOPS().filter(t=>!t.oc);
/* comparação e evolução */
const chave=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const num=v=>{let s=String(v??"").replace(/[^\d,.\-]/g,"");if(!/\d/.test(s))return null;if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,"");const n=parseFloat(s);return isFinite(n)?n:null};
const fN=n=>n.toLocaleString("pt-BR",{maximumFractionDigits:2});
const kpiDe=(d,k,r)=>((d&&d.t&&d.t[k]&&d.t[k].kpis)||[]).find(z=>z&&z.r&&chave(z.r)===chave(r));
function compara(k,q){
 const n=num(q.v),p=semAnt(SID),x=p?kpiDe(SEMS[p],k,q.r):null,pv=x?num(x.v):null,m=num(q.meta);
 const d=n!=null&&pv!=null?n-pv:null,bom=d==null||d===0?null:(q.dir==="-"?d<0:d>0);
 let far=null;if(n!=null&&m!=null)far=q.dir==="-"?(n<=m?"ok":n<=m+Math.max(Math.abs(m)*.1,1)?"wa":"no"):(n>=m?"ok":n>=m-Math.max(Math.abs(m)*.1,1)?"wa":"no");
 return {n,pv,d,bom,far,m,p};
}
const SETA=c=>c.d==null?"":c.d===0?"= igual":`${c.d>0?"▲":"▼"} ${c.d>0?"+":""}${fN(c.d)}${c.pv?` (${c.d>0?"+":""}${(c.d/Math.abs(c.pv)*100).toLocaleString("pt-BR",{maximumFractionDigits:1})}%)`:""}`;
const FAROL={ok:["#2fb36a","dentro da meta"],wa:["#f2b93b","perto da meta"],no:["#e5484d","fora da meta"]};
function serie(k,r){
 const out=[];for(const s of Object.keys(SEMS).filter(s=>s<SID).sort().slice(-11)){const z=kpiDe(SEMS[s],k,r),n=z?num(z.v):null;if(n!=null)out.push({id:s,v:n})}
 const z=kpiDe(CUR,k,r),n=z?num(z.v):null;if(n!=null)out.push({id:SID,v:n});return out;
}
const dm=id=>dl(id).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"});
function spark(S,c,w,h,meta){
 if(S.length<2)return"";
 const vs=S.map(p=>p.v).concat(meta!=null?[meta]:[]),mn=Math.min(...vs),mx=Math.max(...vs),pad=6,ry=mx-mn||1;
 const X=i=>pad+i*(w-2*pad)/(S.length-1),Y=v=>h-pad-(v-mn)*(h-2*pad)/ry;
 const pts=S.map((p,i)=>`${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(" ");
 return`<svg class="spk" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Evolução: ${S.map(p=>dm(p.id)+" "+fN(p.v)).join("; ")}">${meta!=null?`<line x1="${pad}" x2="${w-pad}" y1="${Y(meta).toFixed(1)}" y2="${Y(meta).toFixed(1)}" stroke="#aab6c8" stroke-dasharray="4 4" stroke-width="1"><title>Meta ${fN(meta)}</title></line>`:""}<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${S.map((p,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${i===S.length-1?4:2.5}" fill="${i===S.length-1?c:"#0b1322"}" stroke="${c}" stroke-width="2"><title>${dm(p.id)}: ${fN(p.v)}</title></circle>`).join("")}</svg>`;
}
function compTxt(k,q,c){
 const r=compara(k,q),S=serie(k,q.r);
 const a=r.d==null?(r.n==null?"":r.p?"sem esse indicador na semana anterior":"primeira semana com dados"):`<b style="color:${r.bom==null?"#dfe6f0":r.bom?"#2fb36a":"#e5484d"}">${SETA(r)}</b> em relação à semana anterior (${fN(r.pv)})`;
 const f=r.far?`<span class="far" style="--f:${FAROL[r.far][0]}">${FAROL[r.far][1]} (meta ${fN(r.m)})</span>`:"";
 return`${a||f?`<div class="kcl">${a}${f}</div>`:""}${S.length>1?`<div class="kcs">${spark(S,c,180,42,r.m)}<small>${S.length} semanas</small></div>`:""}`;
}
const LOGO=()=>(document.querySelector("img[data-logo]")||{}).src||"";
let EDITA=false,PRONTO=false,SEMS={},CUR=null,SID=iso(segunda(new Date())),pend=null,AVISO="",ATIVO="",carregado=false,ligadoGlobal=false;

/* links temporários das imagens */
const URLS={};
async function assina(paths){
 const ag=Date.now(),falta=[...new Set(paths.filter(p=>p&&(!URLS[p]||URLS[p].t<ag)))];
 for(let i=0;i<falta.length;i+=50){const {data}=await sb.storage.from(BUCKET).createSignedUrls(falta.slice(i,i+50),3600);for(const d of data||[])if(d.signedUrl)URLS[d.path]={u:d.signedUrl,t:ag+50*60e3}}
}
const UA=p=>(URLS[p]||{}).u||"";
const todosPaths=()=>VIS().flatMap(t=>CUR.t[t.k].prints.map(p=>p.path));

/* ---------- tela de preenchimento ---------- */
function estrutura(){
 return`<div id="dir">
<div class="dtop"><div class="dtl"><img src="${dEsc(LOGO())}" alt="Agroquima" class="dlogo"><div><h3 class="dtit">Apresentação semanal da Diretoria</h3><p class="dsub" id="dSem"></p></div></div>
<div class="dact"><label class="dlab">Semana<select id="dLista"></select></label><label class="dlab">Outra semana<input type="date" id="dData"></label>
<button type="button" id="dTop">⚙ Editar tópicos</button><button type="button" class="pri" id="dApr">▶ Apresentar</button><button type="button" id="dImp">Imprimir / PDF</button></div></div>
<p class="dst" id="dSt" role="status"></p>
<div class="ted hide" id="dTed"></div>
<div class="tps" id="dTps"></div>
</div>`;
}
function topicoHtml(t,i){return`<section class="tp" data-tp="${t.k}" style="--c:${t.c}">
<div class="tph"><span class="num">${i+1}</span><span class="ico" aria-hidden="true">${dEsc(t.e)}</span><h3>${dEsc(t.n)}</h3><span class="qt" id="qt-${t.k}"></span></div>
<div class="drop" data-drop="${t.k}" tabindex="0" role="button" aria-label="Anexar print em ${dEsc(t.n)}"><b>📷 Anexar print</b><small>Clique para escolher, arraste a imagem aqui ou clique e cole com Ctrl+V</small></div>
<input type="file" class="hide" data-file="${t.k}" accept="image/png,image/jpeg,image/webp,image/gif" multiple>
<div class="ths" id="th-${t.k}"></div>
<label class="dlab full">Observações<textarea data-obs="${t.k}" rows="4" placeholder="O que a Diretoria precisa saber sobre este tópico. Cada linha vira um item na apresentação."></textarea></label>
<details class="kd"><summary>Números em destaque, com comparação e evolução</summary><p class="kdd">Aparecem como cartões grandes no topo do slide. Com a meta preenchida, o cartão ganha a cor de farol. A seta compara com a semana anterior, e o gráfico mostra as últimas semanas do mesmo indicador.</p>
<div class="krh" aria-hidden="true"><span>Indicador</span><span>Valor</span><span>Meta</span><span>Melhor quando</span></div>
${Array.from({length:NK},(_,j)=>`<div class="kr"><input data-kr="${t.k}" data-j="${j}" placeholder="Indicador" aria-label="Indicador ${j+1}" maxlength="40"><input data-kv="${t.k}" data-j="${j}" placeholder="Valor" aria-label="Valor ${j+1}" maxlength="20"><input data-km="${t.k}" data-j="${j}" placeholder="Meta" aria-label="Meta ${j+1}" maxlength="20"><select data-kd="${t.k}" data-j="${j}" aria-label="Melhor quando, indicador ${j+1}"><option value="+">▲ Maior</option><option value="-">▼ Menor</option></select></div><div class="kc" id="kc-${t.k}-${j}"></div>`).join("")}</details>
</section>`}
function montaTopicos(){const b=document.getElementById("dTps");if(b)b.innerHTML=VIS().map(topicoHtml).join("")||`<p class="dst">Todos os tópicos estão ocultos. Use "Editar tópicos" para mostrar algum.</p>`}
function atualizaKpi(k,j){const el=document.getElementById(`kc-${k}-${j}`);if(!el)return;const q=CUR.t[k].kpis[j],t=TOPS().find(x=>x.k===k);el.innerHTML=q&&q.r&&q.v?compTxt(k,q,t?t.c:"#3d9be0"):""}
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
 montaTopicos();if(!document.getElementById("dTed").classList.contains("hide"))editorTopicos();
 for(const t of VIS()){const x=CUR.t[t.k];
  document.querySelector(`[data-obs="${t.k}"]`).value=x.obs;
  for(let j=0;j<NK;j++){const q=x.kpis[j]||{};document.querySelector(`[data-kr="${t.k}"][data-j="${j}"]`).value=q.r||"";document.querySelector(`[data-kv="${t.k}"][data-j="${j}"]`).value=q.v||"";document.querySelector(`[data-km="${t.k}"][data-j="${j}"]`).value=q.meta||"";document.querySelector(`[data-kd="${t.k}"][data-j="${j}"]`).value=q.dir==="-"?"-":"+";atualizaKpi(t.k,j)}
  if(x.kpis.some(q=>q&&(q.r||q.v)))document.querySelector(`[data-tp="${t.k}"] .kd`).open=true;
  miniaturas(t.k);
 }
 const box=document.getElementById("dir");box.classList.toggle("ro",!EDITA);
 for(const el of box.querySelectorAll(".tp textarea,.tp input,.tp select"))el.disabled=!EDITA;
 document.getElementById("dTop").classList.toggle("hide",!EDITA);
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
 if(ok){AVISO=`${ok} print${ok>1?"s":""} anexado${ok>1?"s":""} em ${(TOPS().find(t=>t.k===k)||{n:"tópico"}).n}`;salvar()}
}
let delOk="";
function liga(){
 const box=document.getElementById("dir");
 box.addEventListener("input",e=>{const el=e.target;
  if(el.dataset.obs){CUR.t[el.dataset.obs].obs=el.value;return salvar()}
  const k=el.dataset.kr||el.dataset.kv||el.dataset.km||el.dataset.kd;if(k){const j=+el.dataset.j,q=CUR.t[k].kpis;while(q.length<=j)q.push({r:"",v:"",meta:"",dir:"+"});q[j][el.dataset.kr?"r":el.dataset.kv?"v":el.dataset.km?"meta":"dir"]=el.value;CUR.t[k].kpis=q.slice(0,NK);atualizaKpi(k,j);salvar()}
 });
 document.getElementById("dTed").addEventListener("input",e=>edTop(e));document.getElementById("dTed").addEventListener("change",e=>edTop(e));document.getElementById("dTed").addEventListener("click",e=>edTop(e));
 document.getElementById("dTop").addEventListener("click",()=>{const t=document.getElementById("dTed");t.classList.toggle("hide");if(!t.classList.contains("hide")){editorTopicos();t.scrollIntoView({behavior:"smooth",block:"start"})}});
 box.addEventListener("click",e=>{
  const tp=e.target.closest(".tp");if(tp)marcaAtivo(tp.dataset.tp);
  const d=e.target.closest("[data-drop]");if(d&&EDITA){document.querySelector(`[data-file="${d.dataset.drop}"]`).click();return}
  const r=e.target.closest("[data-rm]");if(r){const k=r.dataset.rm,i=+r.dataset.i,p=CUR.t[k].prints[i];if(!p)return;
   if(delOk!==p.path){delOk=p.path;status("Toque em ✕ de novo para remover este print.");setTimeout(()=>{if(delOk===p.path)delOk=""},4000);return}
   delOk="";CUR.t[k].prints.splice(i,1);sb.storage.from(BUCKET).remove([p.path]).catch(()=>{});miniaturas(k);AVISO="Print removido";salvar();return}
  const z=e.target.closest("[data-zoom]");if(z)zoomDe(z);
 });
 box.addEventListener("keydown",e=>{const d=e.target.closest("[data-drop]");if(d&&(e.key==="Enter"||e.key===" ")){e.preventDefault();if(EDITA)document.querySelector(`[data-file="${d.dataset.drop}"]`).click()}});
 box.addEventListener("focusin",e=>{const tp=e.target.closest(".tp");if(tp)marcaAtivo(tp.dataset.tp)});
 box.addEventListener("change",e=>{if(e.target.dataset.kd)return;const f=e.target.closest("[data-file]");if(f){const fs=[...f.files];f.value="";anexa(f.dataset.file,fs)}});
 box.addEventListener("dragover",e=>{const d=e.target.closest("[data-drop]");if(d&&EDITA){e.preventDefault();d.classList.add("sob")}});
 box.addEventListener("dragleave",e=>{const d=e.target.closest("[data-drop]");if(d)d.classList.remove("sob")});
 box.addEventListener("drop",e=>{const d=e.target.closest("[data-drop]");if(d&&EDITA){e.preventDefault();d.classList.remove("sob");anexa(d.dataset.drop,e.dataTransfer.files)}});
 document.getElementById("dLista").addEventListener("change",e=>abreSemana(e.target.value));
 document.getElementById("dData").addEventListener("change",e=>{if(e.target.value)abreSemana(iso(segunda(dl(e.target.value))));e.target.value=""});
 document.getElementById("dApr").addEventListener("click",()=>apresenta(0));
 document.getElementById("dImp").addEventListener("click",imprime);
 if(ligadoGlobal)return;ligadoGlobal=true;
 document.body.insertAdjacentHTML("beforeend",`<div id="apr" class="hide" role="dialog" aria-modal="true" aria-label="Apresentação semanal da Diretoria"><img class="wm" alt="" aria-hidden="true"><div class="sl" id="slide"></div><div class="anav"><div class="dots" id="aDots"></div><div class="abt"><button type="button" id="aAnt">◀ Anterior</button><span id="aCont"></span><button type="button" id="aPro">Próximo ▶</button><button type="button" id="aSai">Sair</button></div></div></div><div id="zoom" class="hide" role="dialog" aria-modal="true" aria-label="Print ampliado"><div class="zbar"><button type="button" data-z="ant" aria-label="Print anterior">◀</button><span id="zCont" aria-live="polite"></span><button type="button" data-z="pro" aria-label="Próximo print">▶</button><button type="button" data-z="tam" id="zTam">🔍 Tamanho real</button><a id="zAbre" target="_blank" rel="noopener">Abrir em nova aba</a><button type="button" data-z="sai">Fechar ✕</button></div><div class="zimg" id="zImg"><img alt="Print ampliado"></div><p class="zdica">Clique na imagem para ver no tamanho real. Use as setas do teclado para passar os prints e Esc para fechar.</p></div><div id="prt" aria-hidden="true"></div>`);
 document.getElementById("aAnt").addEventListener("click",()=>apresenta(AI-1));
 document.getElementById("aPro").addEventListener("click",()=>apresenta(AI+1));
 document.getElementById("aSai").addEventListener("click",fechaApr);
 document.getElementById("aDots").addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)apresenta(+b.dataset.go)});
 document.getElementById("slide").addEventListener("click",e=>{const z=e.target.closest("[data-zoom]");if(z)zoomDe(z)});
 document.getElementById("zoom").addEventListener("click",e=>{
  const b=e.target.closest("[data-z]");if(b){const a=b.dataset.z;if(a==="sai")fechaZoom();else if(a==="ant")mostraZoom(ZI-1);else if(a==="pro")mostraZoom(ZI+1);else if(a==="tam")tamZoom();return}
  if(e.target.closest("#zAbre"))return;
  if(e.target.tagName==="IMG"){tamZoom();return}
  fechaZoom()});
 document.addEventListener("keydown",e=>{
  const zm=document.getElementById("zoom");if(!zm.classList.contains("hide")){if(e.key==="Escape"){e.preventDefault();fechaZoom()}else if(e.key==="ArrowRight"){e.preventDefault();mostraZoom(ZI+1)}else if(e.key==="ArrowLeft"){e.preventDefault();mostraZoom(ZI-1)}return}
  if(document.getElementById("apr").classList.contains("hide"))return;
  if(e.key==="ArrowRight"||e.key===" "||e.key==="PageDown"){e.preventDefault();apresenta(AI+1)}else if(e.key==="ArrowLeft"||e.key==="PageUp")apresenta(AI-1);else if(e.key==="Escape")fechaApr()});
 document.addEventListener("paste",e=>{
  const v=document.getElementById("vDir");if(!v||v.classList.contains("hide")||!EDITA)return;
  const fs=[...(e.clipboardData?.files||[])].filter(x=>x.type.startsWith("image/"));if(!fs.length)return;
  e.preventDefault();if(!ATIVO)return status("Clique primeiro no tópico onde o print vai entrar e cole de novo.");anexa(ATIVO,fs);
 });
}
/* ---------- editor de tópicos ---------- */
function editorTopicos(){
 const L=TOPS();document.getElementById("dTed").innerHTML=`<div class="tedh"><h3>Tópicos da apresentação</h3><button type="button" data-tx="fechar">Fechar</button></div>
<p class="kdd">As mudanças valem para esta semana e para as próximas. As semanas anteriores continuam com os tópicos que tinham. Ocultar tira o tópico da apresentação sem apagar o que já foi preenchido.</p>
<div class="tedl">${L.map((t,i)=>{const cheio=CUR.t[t.k]&&(CUR.t[t.k].prints.length||CUR.t[t.k].obs.trim()||CUR.t[t.k].kpis.some(q=>q.v));return`<div class="tedr${t.oc?" oc":""}" data-tk="${t.k}">
<div class="tedo"><button type="button" data-tx="sobe" aria-label="Subir ${dEsc(t.n)}"${i?"":" disabled"}>▲</button><button type="button" data-tx="desce" aria-label="Descer ${dEsc(t.n)}"${i<L.length-1?"":" disabled"}>▼</button></div>
<input data-tf="e" value="${dEsc(t.e)}" maxlength="4" aria-label="Ícone de ${dEsc(t.n)}" class="tede">
<input data-tf="n" value="${dEsc(t.n)}" maxlength="60" aria-label="Nome do tópico" class="tedn">
<input type="color" data-tf="c" value="${dEsc(t.c)}" aria-label="Cor de ${dEsc(t.n)}">
<label class="tedv"><input type="checkbox" data-tf="oc"${t.oc?"":" checked"}> Mostrar</label>
${!cheio&&!TOP0.some(z=>z.k===t.k)?`<button type="button" data-tx="apaga" aria-label="Apagar ${dEsc(t.n)}">Apagar</button>`:""}</div>`}).join("")}</div>
<div class="tedadd"><input id="dTn" maxlength="60" placeholder="Nome do novo tópico" aria-label="Nome do novo tópico"><input id="dTe" maxlength="4" placeholder="📌" aria-label="Ícone do novo tópico" class="tede"><button type="button" class="pri" data-tx="novo">+ Adicionar tópico</button></div>`;
}
let edT=null;
function edTop(e){
 if(!EDITA||!CUR)return;const el=e.target,L=CUR.tops,row=el.closest("[data-tk]"),i=row?L.findIndex(t=>t.k===row.dataset.tk):-1;
 if(e.type==="click"){const b=el.closest("[data-tx]");if(!b)return;const a=b.dataset.tx;
  if(a==="fechar"){document.getElementById("dTed").classList.add("hide");return}
  if(a==="novo"){const n=document.getElementById("dTn").value.trim();if(n.length<2)return status("Escreva o nome do novo tópico.");if(L.some(t=>chave(t.n)===chave(n)))return status("Já existe um tópico com esse nome.");
   const k="t"+Date.now().toString(36),c=CORES.find(c=>!L.some(t=>t.c===c))||CORES[L.length%CORES.length];
   L.push({k,n,e:document.getElementById("dTe").value.trim()||"📌",c});CUR.t[k]=vazioT();AVISO=`Tópico "${n}" adicionado`;
  }else if(i<0)return;
  else if(a==="sobe"&&i>0)[L[i-1],L[i]]=[L[i],L[i-1]];
  else if(a==="desce"&&i<L.length-1)[L[i+1],L[i]]=[L[i],L[i+1]];
  else if(a==="apaga"){const t=L[i];L.splice(i,1);delete CUR.t[t.k];AVISO=`Tópico "${t.n}" apagado`}
  else return;
  desenha();editorTopicos();salvar();return}
 if(!row||i<0||!el.dataset.tf)return;const f=el.dataset.tf,t=L[i];
 if(f==="oc"){if(e.type!=="change")return;t.oc=!el.checked;row.classList.toggle("oc",t.oc);desenha();return salvar()}
 if(f==="c"){if(e.type!=="change")return;t.c=el.value}
 else{if(e.type!=="input")return;const v=el.value.trim();if(f==="n"&&v.length<2)return;t[f]=v||(f==="e"?"📌":t[f])}
 clearTimeout(edT);edT=setTimeout(()=>{const ae=document.activeElement,id=ae&&ae.closest&&ae.closest("[data-tk]")?[ae.closest("[data-tk]").dataset.tk,ae.dataset.tf]:null;desenha();if(id){const r=document.querySelector(`#dTed [data-tk="${id[0]}"] [data-tf="${id[1]}"]`);if(r){r.focus();if(r.setSelectionRange&&r.type==="text")r.setSelectionRange(r.value.length,r.value.length)}}},500);salvar();
}
/* print ampliado: abre dentro da apresentação em tela cheia (fora dela o navegador não mostra nada) e passa os prints do mesmo tópico */
let ZL=[],ZI=0,ZFOCO=null;
function zoomDe(el){const box=el.closest(".ths,.pgr")||el.parentNode;ZL=[...box.querySelectorAll("[data-zoom]")].map(x=>x.dataset.zoom);ZI=Math.max(0,ZL.indexOf(el.dataset.zoom));ZFOCO=document.activeElement;abreZoom()}
async function abreZoom(){
 const z=document.getElementById("zoom");if(!z||!ZL.length)return;
 const host=document.fullscreenElement||document.body;if(z.parentNode!==host)host.appendChild(z);
 await assina(ZL);z.classList.remove("hide");mostraZoom(ZI);z.querySelector('[data-z="sai"]').focus();
}
function mostraZoom(i){
 if(!ZL.length)return;ZI=(i+ZL.length)%ZL.length;const u=UA(ZL[ZI]),z=document.getElementById("zoom");
 const im=z.querySelector("img");im.src=u;im.alt=`Print ${ZI+1} de ${ZL.length} ampliado`;
 document.getElementById("zAbre").href=u||"#";document.getElementById("zCont").textContent=ZL.length>1?`${ZI+1} de ${ZL.length}`:"";
 for(const b of z.querySelectorAll('[data-z="ant"],[data-z="pro"]'))b.classList.toggle("hide",ZL.length<2);
 document.getElementById("zImg").classList.remove("real");document.getElementById("zTam").textContent="🔍 Tamanho real";
}
function tamZoom(){const c=document.getElementById("zImg"),r=c.classList.toggle("real");document.getElementById("zTam").textContent=r?"↔ Ajustar à tela":"🔍 Tamanho real";if(r)c.scrollTo(0,0)}
function fechaZoom(){const z=document.getElementById("zoom");z.classList.add("hide");z.querySelector("img").removeAttribute("src");if(ZFOCO&&ZFOCO.focus)ZFOCO.focus();ZFOCO=null}
function zoom(u){if(!u)return;ZL=[];const p=Object.keys(URLS).find(k=>URLS[k].u===u);if(p){ZL=[p];ZI=0;abreZoom()}}

/* ---------- apresentação (estilo painel) ---------- */
const itens=t=>String(t||"").split(/\n+/).map(s=>s.replace(/^\s*[-•*]\s*/,"").trim()).filter(Boolean);
function kpiHtml(x,c,tk){const q=(x.kpis||[]).filter(k=>k&&(k.r||k.v));return q.length?`<div class="pk">${q.map(k=>{const r=compara(tk,k),S=serie(tk,k.r),cc=r.far?FAROL[r.far][0]:c;
 return`<div style="--c:${cc}"><b>${dEsc(k.v||"—")}</b><span>${dEsc(k.r||"")}</span>${r.d!=null?`<em class="pd" style="color:${r.bom==null?"#dfe6f0":r.bom?"#4ade80":"#ff6b6f"}">${SETA(r)} <small>vs. semana anterior</small></em>`:""}${r.far?`<small class="pm"><i style="background:${cc}"></i>${FAROL[r.far][1]} · meta ${fN(r.m)}</small>`:""}${S.length>1?`<div class="ps">${spark(S,cc,240,54,r.m)}<small>${dm(S[0].id)} a ${dm(S[S.length-1].id)}</small></div>`:""}</div>`}).join("")}</div>`:""}
function printsHtml(P){
 if(!P.length)return`<div class="pv">Nenhum print anexado neste tópico.</div>`;
 const cls=P.length===1?"g1":P.length===2?"g2":P.length<=4?"g4":"gn";
 return`<div class="pgr ${cls}">${P.map((p,i)=>`<figure data-zoom="${dEsc(p.path)}"><img src="${dEsc(UA(p.path))}" alt="Print ${i+1}"><figcaption>Print ${i+1} · clique para ampliar</figcaption></figure>`).join("")}</div>`;
}
const topo=(t,i)=>`<header class="ph"><img src="${dEsc(LOGO())}" alt="Agroquima" class="plogo"><span class="psep"></span><div class="pti"><small>Apresentação semanal da Diretoria · ${dEsc(rotSem(SID))}</small><h2><span class="pn" style="--c:${t.c}">${i+1}</span>${dEsc(t.e)} ${dEsc(t.n)}</h2></div></header>`;
function slides(){
 const S=[];
 S.push(`<div class="capa"><img src="${dEsc(LOGO())}" alt="Agroquima" class="clogo"><h1>Apresentação semanal da Diretoria</h1><p>${dEsc(rotSem(SID))}</p>
 <div class="ct">${VIS().map((t,i)=>{const x=CUR.t[t.k],q=x.prints.length,o=itens(x.obs).length,k1=(x.kpis||[]).find(k=>k&&(k.r||k.v)),c1=k1?compara(t.k,k1):null;
  return`<div style="--c:${t.c}"><span class="ce">${dEsc(t.e)}</span><b>${i+1}. ${dEsc(t.n)}</b><em>${k1?`${dEsc(k1.v)} <small>${dEsc(k1.r)}${c1&&c1.d!=null?` · <span style="color:${c1.bom==null?"#dfe6f0":c1.bom?"#4ade80":"#ff6b6f"}">${SETA(c1).split(" (")[0]}</span>`:""}</small>`:q?`${q} print${q>1?"s":""}`:"—"}</em><small>${q} print${q===1?"":"s"} · ${o} observaç${o===1?"ão":"ões"}</small></div>`}).join("")}</div></div>`);
 VIS().forEach((t,i)=>{const x=CUR.t[t.k],ob=itens(x.obs);
  S.push(`${topo(t,i)}${kpiHtml(x,t.c,t.k)}<div class="pb${ob.length?"":" so"}" style="--c:${t.c}">${printsHtml(x.prints)}${ob.length?`<aside class="po"><h4>Observações</h4><ul>${ob.map(s=>`<li>${dEsc(s)}</li>`).join("")}</ul></aside>`:""}</div>`)});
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
function fechaApr(){const z=document.getElementById("zoom");if(z&&!z.classList.contains("hide"))fechaZoom();document.getElementById("apr").classList.add("hide");if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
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
.kr,.krh{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1.1fr);gap:6px;margin-bottom:4px}
.krh span{font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.4px}
.kc{margin:0 0 10px;font-size:13px;color:#c3cbd8}.kc:empty{display:none}.kcl{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center}
.far{display:inline-flex;align-items:center;gap:6px}.far::before{content:"";width:10px;height:10px;border-radius:50%;background:var(--f)}
.kcs{display:flex;align-items:center;gap:8px;margin-top:4px}.kcs small{color:var(--mut)}.spk{display:block;max-width:100%;height:auto}
.ted{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:14px 16px;margin-bottom:16px}
.tedh{display:flex;justify-content:space-between;align-items:center;gap:10px}.tedh h3{margin:0;font-size:18px}
.tedl{display:grid;gap:8px;margin:10px 0}
.tedr{display:grid;grid-template-columns:auto 56px minmax(0,1fr) 48px auto auto;gap:8px;align-items:center;background:rgba(8,15,28,.35);border:1px solid var(--ln);border-radius:10px;padding:6px 8px}
.tedr.oc{opacity:.55}.tedo{display:flex;gap:4px}#dir .tedo button{min-height:34px;padding:2px 9px}
#dir .tede{text-align:center;font-size:18px;padding:4px}#dir input[type=color]{width:44px;height:38px;padding:2px;min-height:38px}
.tedv{display:flex;gap:6px;align-items:center;font-size:14px;color:var(--mut);cursor:pointer;white-space:nowrap}
.tedadd{display:grid;grid-template-columns:minmax(0,1fr) 64px auto;gap:8px}
@media (max-width:640px){.tedr{grid-template-columns:auto 50px minmax(0,1fr) 44px;}.tedr .tedv,.tedr [data-tx=apaga]{grid-column:span 2}.kr,.krh{grid-template-columns:1fr 1fr}.krh{display:none}}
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
.pk b{display:block;font-size:clamp(30px,3.6vw,48px);line-height:1.05;color:#fff}.pk span{color:#aab6c8;font-size:15px;display:block}
.pk .pd{display:block;font-style:normal;font-weight:700;font-size:16px;margin-top:6px}.pk .pd small{font-weight:400;color:#aab6c8;font-size:12px}
.pk .pm{display:flex;align-items:center;gap:6px;color:#dfe6f0;font-size:13px;margin-top:4px}.pk .pm i{width:10px;height:10px;border-radius:50%;display:inline-block}
.pk .ps{margin-top:8px}.pk .ps small{color:#8b97aa;font-size:11px}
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
#zoom{position:fixed;inset:0;z-index:300;background:rgba(4,8,15,.94);display:flex;align-items:center;flex-direction:column;gap:10px;padding:14px 16px;cursor:zoom-out;color:#fff}
#zoom .zbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;cursor:default}
#zoom .zbar button,#zoom .zbar a{font:inherit;font-size:14px;min-height:40px;border-radius:9px;border:1px solid rgba(140,160,190,.4);background:rgba(30,45,72,.95);color:#fff;padding:8px 14px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
#zoom .zbar button:hover,#zoom .zbar a:hover{border-color:#fff}#zoom :focus-visible{outline:3px solid #3d9be0;outline-offset:2px}
#zCont{min-width:64px;text-align:center;color:#9fd0f5}
#zoom .zimg{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}
#zoom .zimg img{max-width:100%;max-height:100%;background:#fff;border-radius:8px;cursor:zoom-in;box-shadow:0 12px 40px rgba(0,0,0,.6)}
#zoom .zimg.real{overflow:auto;display:block;text-align:center}#zoom .zimg.real img{max-width:none;max-height:none;cursor:zoom-out}
#zoom .zdica{margin:0;font-size:12px;color:#8b97aa;text-align:center}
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
