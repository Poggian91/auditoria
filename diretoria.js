/* Agroquima Auditoria – Apresentação semanal da Diretoria */
{
const A=window.APP;
if(A){
const {sb,msg}=A;
A.MODULOS.push({id:"diretoria",i:"📊",t:"Apresentação semanal da Diretoria",d:"Relatório da semana para a Diretoria: alvarás vencidos, horas dos colaboradores, contratações de ERC's, notas fiscais pendentes, auditoria e resumo, com modo apresentação.",h:"#diretoria"});
/* ===== Apresentação semanal da Diretoria ===== */
const FIL=A.FILIAIS;
const TOP=[
 {k:"alvaras",n:"Alvarás vencidos",e:"📄",cols:[["filial","Filial","fil"],["tipo","Tipo de alvará","sel",["Funcionamento","Vigilância Sanitária","Corpo de Bombeiros","Ambiental","Agrodefesa / IMA","Outro"]],["venc","Vencimento","date"],["dias","Dias vencido","calc"],["sit","Situação","sel",["Vencido","Vence em até 30 dias","Em renovação","Renovado"]],["resp","Responsável","text"],["obs","Observação","text"]]},
 {k:"horas",n:"Horas dos colaboradores",e:"⏱️",cols:[["filial","Filial","fil"],["colab","Colaborador","text"],["cargo","Cargo","text"],["supervisor","Supervisor","text"],["credito","Crédito","hora"],["debito","Débito","hora"],["saldo","Saldo","hora"],["status","Status","sel",["CRÍTICO","ATENÇÃO","OK"]],["obs","Observação","text"]]},
 {k:"ercs",n:"Contratações de ERC's",e:"🤝",cols:[["filial","Filial","fil"],["nome","Nome do ERC / candidato","text"],["etapa","Etapa","sel",["Vaga aberta","Em seleção","Entrevista","Documentação / admissão","Contratado","Desistência"]],["data","Data","date"],["obs","Observação","text"]]},
 {k:"nfs",n:"Notas fiscais pendentes",e:"🧾",cols:[["filial","Filial","fil"],["num","Nº da NF","text"],["parc","Fornecedor / cliente","text"],["valor","Valor (R$)","num"],["emis","Emissão","date"],["dias","Dias pendente","calc"],["motivo","Motivo","sel",["Falta de lançamento","Divergência de valor / quantidade","Aguardando aprovação","Aguardando mercadoria","Cancelamento pendente","Outro"]],["obs","Observação","text"]]},
 {k:"auditoria",n:"Auditoria",e:"🔎",cols:[["filial","Filial","fil"],["data","Data da visita","date"],["nota","Nota (%)","num"],["pontos","Pontos críticos","text"],["plano","Plano de ação","sel",["Não iniciado","Em andamento","Concluído","Atrasado"]],["obs","Observação","text"]]}
];
const RES=[["destaques","Destaques da semana"],["atencao","Pontos de atenção"],["proximos","Próximos passos e decisões da Diretoria"]];
const dEsc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>{const s=String(v??"").trim().replace(/\s/g,"");if(!s)return 0;const n=Number(s.includes(",")?s.replace(/\./g,"").replace(",","."):s);return isFinite(n)?n:0};
const minH=v=>{const m=String(v??"").trim().match(/^(-?)(\d{1,4}):(\d{2})$/);return m?(m[1]?-1:1)*(Number(m[2])*60+Number(m[3])):0};
const fH=m=>{const n=m<0;m=Math.abs(Math.round(m));return (n?"-":"")+String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")};
const semAc=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim();
const fN=(v,d=1)=>Number(v||0).toLocaleString("pt-BR",{maximumFractionDigits:d});
const fR=v=>Number(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const dl=s=>{const [a,m,d]=String(s).split("-").map(Number);return new Date(a,m-1,d)};
const fD=s=>s?dl(s).toLocaleDateString("pt-BR"):"";
const segunda=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());const w=(x.getDay()+6)%7;x.setDate(x.getDate()-w);return x};
const rotSem=id=>{const a=dl(id),b=new Date(a.getFullYear(),a.getMonth(),a.getDate()+6);return `Semana de ${a.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})} a ${b.toLocaleDateString("pt-BR")}`};
const diasDesde=s=>{if(!s)return null;const h=new Date();h.setHours(0,0,0,0);return Math.round((h-dl(s))/864e5)};
const novoId=()=>Math.random().toString(36).slice(2,10);
const vazio=id=>{const o={semana:id,coment:{},resumo:{}};for(const t of TOP)o[t.k]=[];return o};
let EDITA=false,PRONTO=false,TECLA=false,DB=null,SEMS={},CUR=null,SID=iso(segunda(new Date())),pend=null,montado=false;

function calc(t,r,f){
 if(t==="alvaras"&&f==="dias"){const d=diasDesde(r.venc);return d==null?"":d>0?`${d} dia${d>1?"s":""}`:d===0?"vence hoje":`faltam ${-d}`}
 if(t==="nfs"&&f==="dias"){const d=diasDesde(r.emis);return d==null?"":`${Math.max(d,0)} dia${d===1?"":"s"}`}
 return ""
}
function kpis(t,L){
 L=L||CUR[t];const c=(f,v)=>L.filter(r=>r[f]===v).length;
 if(t==="alvaras")return[["Vencidos",L.filter(r=>r.sit==="Vencido"||(r.sit!=="Renovado"&&diasDesde(r.venc)>0)).length,"#e5484d"],["Vencem em 30 dias",c("sit","Vence em até 30 dias"),"#f2b93b"],["Em renovação",c("sit","Em renovação"),"#3d9be0"],["Renovados",c("sit","Renovado"),"#2fb36a"]];
 if(t==="horas")return[["Críticos",c("status","CRÍTICO"),"#e5484d"],["Atenção",c("status","ATENÇÃO"),"#f2b93b"],["OK",c("status","OK"),"#2fb36a"],["Saldo total",fH(L.reduce((a,r)=>a+minH(r.saldo),0))+" h","#3d9be0"]];
 if(t==="ercs")return[["Contratados",c("etapa","Contratado"),"#2fb36a"],["Em processo",L.filter(r=>["Em seleção","Entrevista","Documentação / admissão"].includes(r.etapa)).length,"#3d9be0"],["Vagas abertas",c("etapa","Vaga aberta"),"#f2b93b"],["Desistências",c("etapa","Desistência"),"#e5484d"]];
 if(t==="nfs"){const d=L.map(r=>diasDesde(r.emis)).filter(x=>x!=null);return[["NFs pendentes",L.length,"#e5484d"],["Valor total",fR(L.reduce((a,r)=>a+num(r.valor),0)),"#f2b93b"],["Mais antiga",d.length?Math.max(...d)+" dias":"—","#a78bfa"],["Filiais envolvidas",new Set(L.map(r=>r.filial).filter(Boolean)).size,"#3d9be0"]]}
 if(t==="auditoria"){const n=L.filter(r=>String(r.nota??"").trim()!=="");return[["Auditorias",L.length,"#3d9be0"],["Nota média",n.length?fN(n.reduce((a,r)=>a+num(r.nota),0)/n.length)+"%":"—","#2fb36a"],["Planos atrasados",c("plano","Atrasado"),"#e5484d"],["Planos concluídos",c("plano","Concluído"),"#2fb36a"]]}
 return[]
}
const chips=t=>kpis(t).map(([n,v,c])=>`<span class="dk" style="--c:${c}"><b>${dEsc(v)}</b>${dEsc(n)}</span>`).join("");

function celula(t,r,[f,,tp,op]){
 const v=r[f]??"",a=`data-t="${t}" data-f="${f}"`;
 if(tp==="fil")return`<select ${a}><option value=""></option>${FIL.map(x=>`<option${x===v?" selected":""}>${dEsc(x)}</option>`).join("")}${v&&!FIL.includes(v)?`<option selected>${dEsc(v)}</option>`:""}</select>`;
 if(tp==="sel")return`<select ${a}><option value=""></option>${op.map(x=>`<option${x===v?" selected":""}>${dEsc(x)}</option>`).join("")}</select>`;
 if(tp==="date")return`<input type="date" ${a} value="${dEsc(v)}">`;
 if(tp==="num")return`<input ${a} inputmode="decimal" value="${dEsc(v)}" class="nu">`;
 if(tp==="hora")return`<input ${a} value="${dEsc(v)}" class="nu hh" placeholder="hh:mm">`;
 if(tp==="calc")return`<span class="cc" data-calc="${f}">${dEsc(calc(t,r,f))}</span>`;
 return`<input ${a} value="${dEsc(v)}">`;
}
const linha=(t,r)=>`<tr data-id="${dEsc(r.id)}">${TOP.find(x=>x.k===t).cols.map(c=>`<td>${celula(t,r,c)}</td>`).join("")}<td><button type="button" class="del" data-del="${t}" aria-label="Excluir linha">✕</button></td></tr>`;
function tabela(t){setTimeout(somenteLeitura);
 const T=TOP.find(x=>x.k===t),L=CUR[t];
 document.getElementById("tb-"+t).innerHTML=L.length?L.map(r=>linha(t,r)).join(""):`<tr class="vz"><td colspan="${T.cols.length+1}">Nenhum item nesta semana. Toque em "Adicionar linha".</td></tr>`;
 document.getElementById("kp-"+t).innerHTML=chips(t);
}
function desenha(){
 const box=document.getElementById("dir");if(!box||!CUR)return;
 document.getElementById("dSem").textContent=rotSem(SID);
 const sel=document.getElementById("dLista"),ids=Object.keys(SEMS).concat(SEMS[SID]?[]:[SID]).sort().reverse();
 sel.innerHTML=ids.map(i=>`<option value="${i}"${i===SID?" selected":""}>${dEsc(rotSem(i))}${SEMS[i]?"":" (nova)"}</option>`).join("");
 for(const t of TOP)tabela(t.k);
 for(const t of TOP)document.querySelector(`[data-com="${t.k}"]`).value=CUR.coment[t.k]||"";
 for(const [k] of RES)document.querySelector(`[data-res="${k}"]`).value=CUR.resumo[k]||"";
 somenteLeitura();
}
function somenteLeitura(){const box=document.getElementById("dir");if(!box)return;box.classList.toggle("ro",!EDITA);if(!EDITA)for(const el of box.querySelectorAll("#dir .tp input,#dir .tp select,#dir .tp textarea"))el.disabled=true}
function estrutura(){
 return`<div id="dir">
<div class="dtop"><div><h3 class="dtit">Apresentação semanal da Diretoria</h3><p class="dsub" id="dSem"></p></div>
<div class="dact"><label class="dlab">Semana<select id="dLista"></select></label><label class="dlab">Outra semana<input type="date" id="dData"></label>
<button type="button" id="dCop">Trazer pendências da semana anterior</button><button type="button" class="pri" id="dApr">▶ Apresentar</button><button type="button" id="dImp">Imprimir / PDF</button></div></div>
<p class="dst" id="dSt" role="status"></p>
${TOP.map((t,i)=>`<section class="tp"><div class="tph"><span class="ico" aria-hidden="true">${t.e}</span><h3>${i+1}. ${t.n}</h3></div><div class="dks" id="kp-${t.k}"></div>
<div class="tw"><table class="dt"><thead><tr>${t.cols.map(c=>`<th>${c[1]}</th>`).join("")}<th></th></tr></thead><tbody id="tb-${t.k}"></tbody></table></div>
<button type="button" class="add" data-add="${t.k}">+ Adicionar linha</button>${t.k==="horas"?`<button type="button" class="add lp" id="dPrintBt">📷 Ler print da lista de colaboradores</button><input type="file" id="dPrint" accept="image/png,image/jpeg,image/webp" class="hide"><span class="lpd">ou copie o print e cole aqui com Ctrl+V</span>`:""}
<label class="dlab full">Comentário para a Diretoria<textarea data-com="${t.k}" rows="2" placeholder="Resumo do tópico, causas e ações."></textarea></label></section>`).join("")}
<section class="tp"><div class="tph"><span class="ico" aria-hidden="true">📝</span><h3>6. Resumo da semana</h3></div>
${RES.map(([k,n])=>`<label class="dlab full">${n}<textarea data-res="${k}" rows="3"></textarea></label>`).join("")}</section>
</div>`;
}
function status(t){const e=document.getElementById("dSt");if(e)e.textContent=t}
function salvar(){
 if(!EDITA)return;
 if(!PRONTO){status("Aguarde terminar de carregar para editar.");return}
 clearTimeout(pend);status("Salvando…");
 pend=setTimeout(async()=>{pend=null;const id=SID,dados=JSON.parse(JSON.stringify(CUR));
  const {error}=await sb.from("diretoria_semanal").upsert({semana:id,dados});
  if(error)return status("Não foi possível salvar: "+error.message);
  SEMS[id]=dados;atualizaLista();status("Salvo às "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})+(AVISO?". "+AVISO:""));AVISO=""},900);
}
function atualizaLista(){const s=document.getElementById("dLista");if(!s)return;s.innerHTML=Object.keys(SEMS).concat(SEMS[SID]?[]:[SID]).sort().reverse().map(i=>`<option value="${i}"${i===SID?" selected":""}>${dEsc(rotSem(i))}${SEMS[i]?"":" (nova)"}</option>`).join("")}
function abreSemana(id){PRONTO=true;SID=id;CUR=SEMS[id]?JSON.parse(JSON.stringify(SEMS[id])):vazio(id);for(const t of TOP)CUR[t.k]=CUR[t.k]||[];CUR.coment=CUR.coment||{};CUR.resumo=CUR.resumo||{};desenha();status(SEMS[id]?"":"Semana nova: comece a preencher.")}
function liga(){
 const box=document.getElementById("dir");
 box.addEventListener("input",e=>{const el=e.target;
  if(el.dataset.com){CUR.coment[el.dataset.com]=el.value;return salvar()}
  if(el.dataset.res){CUR.resumo[el.dataset.res]=el.value;return salvar()}
  const t=el.dataset.t,f=el.dataset.f;if(!t)return;const tr=el.closest("tr"),r=CUR[t].find(x=>x.id===tr.dataset.id);if(!r)return;
  r[f]=el.value;for(const s of tr.querySelectorAll("[data-calc]"))s.textContent=calc(t,r,s.dataset.calc);
  document.getElementById("kp-"+t).innerHTML=chips(t);salvar();
 });
 box.addEventListener("change",e=>{if(e.target.matches("select[data-t]"))e.target.dispatchEvent(new Event("input",{bubbles:true}))});
 box.addEventListener("click",e=>{
  const a=e.target.closest("[data-add]");if(a){const t=a.dataset.add;CUR[t].push({id:novoId()});tabela(t);salvar();const tb=document.getElementById("tb-"+t);tb.lastElementChild.querySelector("select,input")?.focus();return}
  const d=e.target.closest("[data-del]");if(d){const t=d.dataset.del,id=d.closest("tr").dataset.id;if(!confirmaDel())return;CUR[t]=CUR[t].filter(x=>x.id!==id);tabela(t);salvar()}
 });
 document.getElementById("dLista").addEventListener("change",e=>abreSemana(e.target.value));
 document.getElementById("dData").addEventListener("change",e=>{if(e.target.value)abreSemana(iso(segunda(dl(e.target.value))));e.target.value=""});
 document.getElementById("dCop").addEventListener("click",()=>{
  const ant=Object.keys(SEMS).filter(i=>i<SID).sort().pop();if(!ant)return status("Não há semana anterior salva.");
  const A=SEMS[ant],n=x=>({...x,id:novoId()});let q=0;
  const add=(t,f)=>{for(const r of (A[t]||[]).filter(f)){CUR[t].push(n(r));q++}};
  add("alvaras",r=>r.sit!=="Renovado");add("ercs",r=>!["Contratado","Desistência"].includes(r.etapa));add("nfs",()=>true);add("auditoria",r=>r.plano!=="Concluído");
  for(const t of TOP)tabela(t.k);salvar();status(`${q} pendência${q===1?"":"s"} trazida${q===1?"":"s"} da ${rotSem(ant).toLowerCase()}.`);
 });
 document.getElementById("dApr").addEventListener("click",()=>apresenta(0));
 document.getElementById("dPrintBt").addEventListener("click",()=>document.getElementById("dPrint").click());
 document.getElementById("dPrint").addEventListener("change",e=>{const f=e.target.files[0];e.target.value="";if(f)lePrint(f)});
 document.getElementById("dImp").addEventListener("click",()=>{document.getElementById("prt").innerHTML=slides().map(s=>`<div class="sl pg">${s}</div>`).join("");document.body.classList.add("imprimindo");setTimeout(()=>{print();document.body.classList.remove("imprimindo")},100)});
 if(!TECLA){TECLA=true;
 document.addEventListener("paste",e=>{const v=document.getElementById("vDir");if(!v||v.classList.contains("hide")||!EDITA)return;const f=[...(e.clipboardData?.files||[])].find(x=>x.type.startsWith("image/"));if(f){e.preventDefault();lePrint(f)}});
 document.body.insertAdjacentHTML("beforeend",`<div id="apr" class="hide" role="dialog" aria-modal="true" aria-label="Apresentação"><div class="sl" id="slide"></div><div class="anav"><button type="button" id="aAnt">◀ Anterior</button><span id="aCont"></span><button type="button" id="aPro">Próximo ▶</button><button type="button" id="aSai">Sair</button></div></div><div id="prt" aria-hidden="true"></div>`);
 document.getElementById("aAnt").addEventListener("click",()=>apresenta(AI-1));
 document.getElementById("aPro").addEventListener("click",()=>apresenta(AI+1));
 document.getElementById("aSai").addEventListener("click",fechaApr);document.addEventListener("keydown",e=>{if(document.getElementById("apr").classList.contains("hide"))return;if(e.key==="ArrowRight"||e.key===" "||e.key==="PageDown"){e.preventDefault();apresenta(AI+1)}else if(e.key==="ArrowLeft"||e.key==="PageUp")apresenta(AI-1);else if(e.key==="Escape")fechaApr()})}
}
/* leitura do print */
async function imagemB64(file){
 let blob=file,tipo=file.type;
 const img=await createImageBitmap(file).catch(()=>null);
 if(img&&(file.size>3_500_000||img.width>3000)){const k=Math.min(1,3000/img.width);const c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.9));tipo="image/jpeg"}
 const b=new Uint8Array(await blob.arrayBuffer());let s="";for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode(...b.subarray(i,i+0x8000));
 return {tipo,imagem:btoa(s)};
}
let lendo=false,AVISO="";
async function lePrint(file){
 if(!EDITA||!PRONTO||lendo)return;
 if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type))return status("Envie uma imagem PNG ou JPG do print.");
 lendo=true;const bt=document.getElementById("dPrintBt");if(bt){bt.disabled=true;bt.textContent="Lendo o print…"}
 status("Lendo o print com a IA… isso leva alguns segundos.");
 try{
  const corpo=await imagemB64(file);
  const {data,error}=await sb.functions.invoke("ler-print",{body:corpo});
  if(error){let m=error.message;try{const j=await error.context.json();if(j&&j.erro)m=j.erro}catch{}throw new Error(m)}
  const L=(data&&data.linhas)||[];
  if(!L.length)return status("Não encontrei colaboradores nesse print. Tente um print só da tabela.");
  let novos=0,atual=0;
  for(const l of L){
   const fil=FIL.find(f=>f.startsWith((l.filial||"").toUpperCase()+" –"))||l.filial||"";
   const st=semAc(l.status).toUpperCase();const status_=st.startsWith("CRIT")?"CRÍTICO":st.startsWith("ATEN")?"ATENÇÃO":st==="OK"?"OK":"";
   const novo={filial:fil,colab:l.colaborador||"",cargo:l.cargo||"",supervisor:l.supervisor||"",credito:l.credito||"",debito:l.debito||"",saldo:l.saldo||"",status:status_};
   if(l.observacao)novo.obs=l.observacao;
   const ex=CUR.horas.find(r=>semAc(r.colab)===semAc(novo.colab)&&r.filial===novo.filial);
   if(ex){Object.assign(ex,novo);atual++}else{CUR.horas.push({id:novoId(),...novo});novos++}
  }
  AVISO=`Print lido: ${L.length} colaborador${L.length>1?"es":""} (${novos} novo${novos===1?"":"s"}, ${atual} atualizado${atual===1?"":"s"}). Confira os dados na tabela.`;status(AVISO);tabela("horas");salvar();
 }catch(e){status("Não foi possível ler o print: "+(e&&e.message||e))}
 finally{lendo=false;if(bt){bt.disabled=false;bt.textContent="📷 Ler print da lista de colaboradores"}}
}
let delOk=0;const confirmaDel=()=>{const agora=Date.now();if(agora-delOk<4000)return true;delOk=agora;status("Toque em ✕ de novo para confirmar a exclusão.");return false};

/* apresentação */
const LOGO=()=>(document.querySelector("img[data-logo]")||{}).src||"";
function barras(L,val,fmt){const m=new Map();for(const r of L){if(!r.filial)continue;m.set(r.filial,(m.get(r.filial)||0)+val(r))}const a=[...m.entries()].filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,6),mx=Math.max(1,...a.map(x=>x[1]));
 return a.length?`<div class="sb">${a.map(([f,v])=>`<div class="sbr"><span>${dEsc(f)}</span><i style="width:${v/mx*100}%"></i><b>${dEsc(fmt(v))}</b></div>`).join("")}</div>`:""}
function tabSlide(t,L){const T=TOP.find(x=>x.k===t),cs=T.cols.filter(c=>c[0]!=="obs");if(!L.length)return`<p class="sv">Nada a reportar nesta semana.</p>`;
 const val=(r,[f,,tp])=>tp==="calc"?calc(t,r,f):tp==="date"?fD(r[f]):tp==="num"&&f==="valor"?fR(num(r[f])):tp==="num"?(String(r[f]??"").trim()?fN(num(r[f])):""):r[f]||"";
 const max=10;return`<table class="st"><thead><tr>${cs.map(c=>`<th>${c[1]}</th>`).join("")}</tr></thead><tbody>${L.slice(0,max).map(r=>`<tr>${cs.map(c=>`<td>${dEsc(val(r,c))}</td>`).join("")}</tr>`).join("")}</tbody></table>${L.length>max?`<p class="sv">e mais ${L.length-max} ite${L.length-max>1?"ns":"m"} na planilha da semana.</p>`:""}`}
function slides(){
 const S=[`<div class="capa"><img src="${dEsc(LOGO())}" alt="Agroquima"><h2>Apresentação semanal da Diretoria</h2><p>${dEsc(rotSem(SID))}</p><ol>${TOP.map(t=>`<li>${t.e} ${t.n}</li>`).join("")}<li>📝 Resumo da semana</li></ol></div>`];
 const extra={alvaras:L=>barras(L.filter(r=>r.sit!=="Renovado"),()=>1,v=>v+""),horas:L=>barras(L.filter(r=>r.status==="CRÍTICO"),()=>1,v=>v+""),ercs:L=>barras(L.filter(r=>r.etapa==="Contratado"),()=>1,v=>v+""),nfs:L=>barras(L,r=>num(r.valor),fR),auditoria:L=>barras(L.filter(r=>String(r.nota??"").trim()!==""),r=>num(r.nota),v=>fN(v)+"%")};
 const tit={alvaras:"Alvarás pendentes por filial",horas:"Colaboradores críticos por filial",ercs:"Contratados por filial",nfs:"Valor pendente por filial",auditoria:"Nota por filial"};
 TOP.forEach((t,i)=>{const L=CUR[t.k],b=extra[t.k](L);
  S.push(`<div class="sh"><span>${t.e}</span><h2>${i+1}. ${t.n}</h2></div><div class="sk">${kpis(t.k).map(([n,v,c])=>`<div style="--c:${c}"><b>${dEsc(v)}</b><span>${dEsc(n)}</span></div>`).join("")}</div>
  <div class="sg${b?"":" um"}">${b?`<div><h4>${tit[t.k]}</h4>${b}</div>`:""}<div>${tabSlide(t.k,L)}</div></div>${CUR.coment[t.k]?`<div class="sc"><b>Comentário:</b> ${dEsc(CUR.coment[t.k])}</div>`:""}`)});
 S.push(`<div class="sh"><span>📝</span><h2>6. Resumo da semana</h2></div><div class="sr">${RES.map(([k,n])=>`<div><h4>${n}</h4><p>${dEsc(CUR.resumo[k]||"—")}</p></div>`).join("")}</div>`);
 return S;
}
let AI=0,SL=[];
function apresenta(i){const a=document.getElementById("apr");if(a.classList.contains("hide")){SL=slides();a.classList.remove("hide");a.requestFullscreen?.().catch(()=>{})}
 AI=Math.max(0,Math.min(SL.length-1,i));document.getElementById("slide").innerHTML=SL[AI];document.getElementById("aCont").textContent=`${AI+1} / ${SL.length}`;
 document.getElementById("aAnt").disabled=AI===0;document.getElementById("aPro").disabled=AI===SL.length-1}
function fechaApr(){document.getElementById("apr").classList.add("hide");if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}


const st=document.createElement("style");st.textContent=`#dir{margin-top:4px}
.dtop{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;align-items:flex-end;background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:16px 18px}
.dtit{margin:0;font-size:22px}.dsub{margin:2px 0 0;color:var(--mut)}
.dact{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
#dir button,#apr button{font:inherit;font-size:14px;cursor:pointer;min-height:42px;border-radius:9px;border:1px solid var(--ln);background:rgba(30,45,72,.9);color:#fff;padding:8px 14px;font-weight:500}
#dir button:hover{border-color:#fff}
#dir .pri{background:var(--az);border-color:var(--az);font-weight:700}
#dir button:focus-visible,#dir input:focus-visible,#dir select:focus-visible,#dir textarea:focus-visible{outline:3px solid var(--az);outline-offset:2px}
.dlab{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.5px}
.dlab.full{margin-top:12px;text-transform:none;letter-spacing:0;font-size:14px;font-weight:500}
#dir select,#dir input,#dir textarea{font:inherit;font-size:14px;color:#fff;background:rgba(8,15,28,.75);border:1px solid var(--ln);border-radius:8px;padding:8px 10px;min-height:40px;color-scheme:dark}
#dir textarea{width:100%;resize:vertical;text-align:justify}
#dir select option{background:#14233a}
.dst{min-height:22px;margin:10px 2px;color:#9fd0f5;font-size:14px}
.tp{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:16px 18px;margin-bottom:16px}
.tph{display:flex;align-items:center;gap:10px;margin-bottom:10px}.tph h3{margin:0;font-size:19px}.tph .ico{font-size:24px}
.dks{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.dk{display:flex;flex-direction:column;min-width:130px;flex:1 1 130px;background:rgba(8,15,28,.5);border:1px solid var(--ln);border-top:3px solid var(--c);border-radius:10px;padding:8px 12px;font-size:12px;color:var(--mut)}
.dk b{font-size:22px;color:#fff;line-height:1.2}
.tw{overflow-x:auto}
.dt{width:max-content;min-width:100%;border-collapse:collapse;font-size:14px}
.dt th{text-align:left;color:var(--mut);font-weight:500;font-size:12px;text-transform:uppercase;letter-spacing:.4px;padding:6px 6px;border-bottom:1px solid var(--ln);white-space:nowrap}
.dt td{padding:4px;border-bottom:1px solid rgba(140,160,190,.12);vertical-align:middle}
.dt td input,.dt td select{width:100%;min-width:120px}
.dt td input.nu{min-width:90px;text-align:right}
.dt td input[type=date]{min-width:140px}
.dt .cc{display:block;min-width:90px;color:#ffb3b5;font-size:13px;white-space:nowrap}
.dt tr.vz td{color:var(--mut);text-align:center;padding:16px}
#dir .del{min-height:38px;padding:4px 10px;color:#ff8a8d;background:none}
#dir .add{margin-top:10px;background:none;border-style:dashed}
.hide{display:none!important}
#apr{position:fixed;inset:0;z-index:100;background:radial-gradient(1200px 600px at 50% -10%,#24406a 0%,transparent 70%),#0c1524;display:flex;flex-direction:column;padding:26px 34px 14px;overflow:auto}
#apr .sl{flex:1}
.anav{display:flex;gap:10px;justify-content:center;align-items:center;padding-top:12px;color:var(--mut)}
#apr button:disabled{opacity:.35;cursor:default}
.sl{color:#fff}
.capa{text-align:center;padding-top:5vh}.capa img{width:180px}.capa h2{font-size:clamp(28px,4.5vw,50px);margin:24px 0 6px}.capa p{font-size:22px;color:#9fd0f5;margin:0 0 26px}
.capa ol{display:inline-block;text-align:left;font-size:20px;line-height:1.9;margin:0;padding-left:28px;color:#dfe6f0}
.sh{display:flex;align-items:center;gap:14px;border-bottom:2px solid var(--az);padding-bottom:10px;margin-bottom:18px}.sh span{font-size:36px}.sh h2{margin:0;font-size:clamp(24px,3.4vw,38px)}
.sk{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin-bottom:18px}
.sk div{background:rgba(22,33,54,.9);border:1px solid var(--ln);border-top:5px solid var(--c);border-radius:12px;padding:14px 16px}
.sk b{display:block;font-size:clamp(26px,3.2vw,40px);line-height:1.1}.sk span{color:var(--mut);font-size:15px}
.sg{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:20px}.sg.um{grid-template-columns:1fr}
.sg h4,.sr h4{margin:0 0 10px;color:#9fd0f5;font-size:16px}
.sb{display:grid;gap:8px}.sbr{display:grid;grid-template-columns:minmax(0,42%) 1fr auto;gap:8px;align-items:center;font-size:14px}
.sbr span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sbr i{display:block;height:16px;border-radius:4px;background:var(--az);min-width:3px}.sbr b{font-size:14px}
.st{width:100%;border-collapse:collapse;font-size:14px}.st th{text-align:left;color:var(--mut);font-weight:500;border-bottom:1px solid var(--ln);padding:6px 8px}.st td{padding:6px 8px;border-bottom:1px solid rgba(140,160,190,.15)}
.sv{color:var(--mut);margin:8px 0 0}
.sc{margin-top:16px;background:rgba(61,155,224,.12);border-left:4px solid var(--az);border-radius:8px;padding:12px 14px;text-align:justify;font-size:16px;white-space:pre-wrap}
.sr{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}.sr div{background:rgba(22,33,54,.9);border:1px solid var(--ln);border-radius:12px;padding:16px}.sr p{margin:0;white-space:pre-wrap;text-align:justify;font-size:16px}
#prt{display:none}
@media (max-width:760px){.sg{grid-template-columns:1fr}#apr{padding:16px}}
@media print{
 body.imprimindo>*:not(#prt){display:none!important}
 body.imprimindo main,body.imprimindo header,body.imprimindo footer{display:none!important}
 body.imprimindo{background:#fff!important}
 body.imprimindo #prt{display:block!important}
 #prt .pg{break-after:page;padding:10px;color:#000}
 #prt .pg *{color:#000!important;background:#fff!important;border-color:#999!important}
 #prt .pg .sbr i{background:#555!important}
 #prt .capa img{filter:invert(1)}
}

#dir.ro .add,#dir.ro .del,#dir.ro #dCop,#dir.ro .lpd{display:none}
#dir .lp{margin-left:8px;border-style:solid;border-color:var(--az);color:#9fd0f5}
.lpd{margin-left:10px;color:var(--mut);font-size:13px}
.dt td input.hh{min-width:80px}
#dir input:disabled,#dir select:disabled,#dir textarea:disabled{opacity:1;color:#fff;cursor:default}`;
document.head.appendChild(st);
const sec=document.createElement("section");sec.id="vDir";sec.className="w pg hide";
sec.innerHTML=`<a href="#inicio" class="vt">← Início</a><div id="dirBox"></div>`;
document.querySelector("#app").insertBefore(sec,document.querySelector("#vSenha"));
A.VIEWS.push("vDir");
let carregado=false;
async function carregaSemanas(){
 const {data,error}=await sb.from("diretoria_semanal").select("semana,dados").order("semana",{ascending:false});
 if(error){status("Não foi possível carregar: "+error.message);return false}
 SEMS={};for(const r of data||[])SEMS[r.semana]=r.dados||{};return true;
}
async function abre(){
 const box=document.getElementById("dirBox");
 if(!document.getElementById("dir")){box.innerHTML=estrutura();liga()}
 EDITA=A.podeEditar();
 if(!carregado){CUR=vazio(SID);desenha();status("Carregando…");if(await carregaSemanas()){carregado=true;abreSemana(SID);if(!EDITA)status("Você está no modo de consulta: só administradores e auditores editam.")}}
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
