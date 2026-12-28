/* Agroquima Auditoria – Tarefas do depósito (painel com login; o encarregado registra pelo link tarefa.html?k=…) */
{
const A=window.APP;
if(A){
const {sb,msg}=A;
A.MODULOS.push({id:"tarefas_deposito",i:"📋",t:"Tarefas do depósito",d:"Atividades do dia registradas pelos encarregados de depósito pelo link da filial, com fotos de evidência, conferência e relatórios.",h:"#tarefas"});
const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=s=>document.getElementById(s);
const SIT={concluida:["Concluída","ok"],andamento:["Em andamento","wa"],problema:["Com problema","no"]};
const dia=d=>{const x=new Date(d);return `${String(x.getDate()).padStart(2,"0")}/${String(x.getMonth()+1).padStart(2,"0")}/${x.getFullYear()}`};
const hora=d=>new Date(d).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
const isoLocal=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const MB=b=>b==null?"—":(b/1048576).toLocaleString("pt-BR",{maximumFractionDigits:1})+" MB";
const linkDe=t=>location.origin+location.pathname.replace(/[^/]*$/,"")+"tarefa.html?k="+t;
const LIMITE_GB=1,AVISO_HORA=17;
const pergunta=(t,ok)=>new Promise(r=>A.confirma?A.confirma(t,()=>r(true),ok):r(confirm(t)));
function lerXLSX(){return window.XLSX?Promise.resolve(window.XLSX):new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";s.integrity="sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw";s.crossOrigin="anonymous";s.onload=()=>ok(window.XLSX);s.onerror=()=>no(new Error("xlsx"));document.head.appendChild(s)})}

/* ---------- estado ---------- */
const hoje=isoLocal(new Date());
let F={de:hoje,ate:hoje,fil:"",tipo:"",sit:"",pend:false},TAR=[],LINKS=[],TIPOS=[],USO=null,URLS={},MOSTRA=60,ABA="tarefas";

async function carrega(){
 $("tdLista")&&($("tdLista").innerHTML=`<div class="vz">Carregando…</div>`);
 const ini=new Date(F.de+"T00:00:00"),fim=new Date(F.ate+"T00:00:00");fim.setDate(fim.getDate()+1);
 let q=sb.from("dep_tarefas").select("*").gte("criado_em",ini.toISOString()).lt("criado_em",fim.toISOString()).order("criado_em",{ascending:false}).limit(3000);
 const [r1,r2,r3,r4]=await Promise.all([q,sb.from("dep_tipos").select("*").order("ordem").order("nome"),A.ehAdmin()?sb.rpc("dep_links_lista"):Promise.resolve({data:[]}),sb.rpc("dep_uso")]);
 if(r1.error){return msg("Não foi possível carregar as tarefas: "+r1.error.message)}
 TAR=r1.data||[];TIPOS=r2.data||[];LINKS=r3.data||[];USO=r4.data;MOSTRA=60;
 desenha();
}
const filtra=()=>TAR.filter(t=>(!F.fil||t.filial===F.fil)&&(!F.tipo||t.tipo===F.tipo)&&(!F.sit||t.situacao===F.sit)&&(!F.pend||(t.situacao==="problema"&&!t.conferido_em&&!t.anulada)));

async function urls(paths){
 const falta=paths.filter(p=>!URLS[p]);
 for(let i=0;i<falta.length;i+=100){const {data}=await sb.storage.from("deposito").createSignedUrls(falta.slice(i,i+100),3600);for(const d of data||[])if(d.signedUrl)URLS[d.path]=d.signedUrl}
}

/* ---------- telas ---------- */
function estrutura(){return`<div id="td">
<div class="tdh"><h2>Tarefas do depósito</h2><div class="tdbt" id="tdAbas"></div></div>
<div id="tdCorpo"></div></div>`}
function abas(){
 const a=[["tarefas","Tarefas"]];if(A.ehAdmin())a.push(["links","Links das filiais"],["tipos","Tipos de tarefa"]);
 $("tdAbas").innerHTML=a.map(([k,t])=>`<button type="button" data-ab="${k}" class="${ABA===k?"p":""}">${t}</button>`).join("");
 for(const b of document.querySelectorAll("#tdAbas [data-ab]"))b.onclick=()=>{ABA=b.dataset.ab;desenha()};
}
function desenha(){
 abas();
 if(ABA==="links")return telaLinks();if(ABA==="tipos")return telaTipos();
 const fils=[...new Set([...TAR.map(t=>t.filial),...LINKS.filter(l=>l.ativo).map(l=>l.filial)])].sort();
 const tipos=[...new Set([...TIPOS.map(t=>t.nome),...TAR.map(t=>t.tipo)])];
 $("tdCorpo").innerHTML=`
<section class="tdbox tdfil">
 <label>De<input type="date" class="f" id="tdDe" value="${F.de}" max="${hoje}"></label>
 <label>Até<input type="date" class="f" id="tdAte" value="${F.ate}" max="${hoje}"></label>
 <label>Filial<select class="f" id="tdF"><option value="">Todas</option>${fils.map(f=>`<option${f===F.fil?" selected":""}>${E(f)}</option>`).join("")}</select></label>
 <label>Tipo<select class="f" id="tdT"><option value="">Todos</option>${tipos.map(f=>`<option${f===F.tipo?" selected":""}>${E(f)}</option>`).join("")}</select></label>
 <label>Situação<select class="f" id="tdS"><option value="">Todas</option>${Object.entries(SIT).map(([k,v])=>`<option value="${k}"${k===F.sit?" selected":""}>${v[0]}</option>`).join("")}</select></label>
 <label class="tdck"><input type="checkbox" id="tdP"${F.pend?" checked":""}> Só problemas não conferidos</label>
 <div class="tdbt"><button type="button" id="tdHoje">Hoje</button><button type="button" id="tdXl">⬇ Excel</button><button type="button" id="tdPdf">⬇ PDF com fotos</button></div>
</section>
<div id="tdRes"></div><div id="tdLista"></div>`;
 $("tdDe").onchange=e=>{F.de=e.target.value||hoje;if(F.ate<F.de)F.ate=F.de;carrega()};
 $("tdAte").onchange=e=>{F.ate=e.target.value||hoje;if(F.ate<F.de)F.de=F.ate;carrega()};
 $("tdF").onchange=e=>{F.fil=e.target.value;MOSTRA=60;lista()};$("tdT").onchange=e=>{F.tipo=e.target.value;MOSTRA=60;lista()};
 $("tdS").onchange=e=>{F.sit=e.target.value;MOSTRA=60;lista()};$("tdP").onchange=e=>{F.pend=e.target.checked;MOSTRA=60;lista()};
 $("tdHoje").onclick=()=>{F.de=F.ate=hoje;carrega()};$("tdXl").onclick=excel;$("tdPdf").onclick=pdf;
 lista();
}
function resumo(L){
 const por={};for(const t of TAR.filter(t=>!t.anulada&&(!F.fil||t.filial===F.fil))){const o=por[t.filial]=por[t.filial]||{n:0,f:0,p:0,ult:null};o.n++;o.f+=t.fotos.length;if(t.situacao==="problema"&&!t.conferido_em)o.p++;if(!o.ult||t.criado_em>o.ult)o.ult=t.criado_em}
 const umDia=F.de===F.ate,ehHoje=umDia&&F.de===hoje,tarde=new Date().getHours()>=AVISO_HORA;
 const semReg=umDia?LINKS.filter(l=>l.ativo&&!por[l.filial]&&(!F.fil||l.filial===F.fil)).map(l=>l.filial):[];
 const lin=Object.entries(por).sort((a,b)=>a[0].localeCompare(b[0]));
 const tot=L.filter(t=>!t.anulada),pend=TAR.filter(t=>t.situacao==="problema"&&!t.conferido_em&&!t.anulada).length,semFoto=tot.filter(t=>t.foto_obrig&&!t.fotos.length).length;
 const uso=USO!=null?USO/(LIMITE_GB*1073741824)*100:null;
 return`<div class="tdkp"><div><b>${tot.length}</b><span>tarefas</span></div><div><b>${tot.reduce((a,t)=>a+t.fotos.length,0)}</b><span>fotos</span></div><div class="${pend?"no":""}"><b>${pend}</b><span>problemas sem conferência</span></div><div class="${semFoto?"wa":""}"><b>${semFoto}</b><span>sem a foto obrigatória</span></div><div class="${uso>80?"no":uso>60?"wa":""}"><b>${MB(USO)}</b><span>de fotos guardadas${uso!=null?` (${uso.toLocaleString("pt-BR",{maximumFractionDigits:0})}% de ${LIMITE_GB} GB)`:""}</span></div></div>
${semReg.length?`<p class="tdal ${ehHoje&&!tarde?"":"no"}">${ehHoje&&!tarde?"Ainda sem registro hoje":"Sem nenhum registro"}${umDia&&!ehHoje?` em ${dia(F.de+"T12:00")}`:""}: <b>${semReg.map(E).join(", ")}</b>${ehHoje&&!tarde?` (aviso fica vermelho a partir das ${AVISO_HORA}h)`:""}.</p>`:""}
${lin.length?`<div class="tdtw"><table class="tdt"><thead><tr><th>Filial</th><th class="n">Tarefas</th><th class="n">Fotos</th><th class="n">Problemas sem conferência</th><th>Último registro</th></tr></thead><tbody>${lin.map(([f,o])=>`<tr data-tf="${E(f)}"><td><b>${E(f)}</b></td><td class="n">${o.n}</td><td class="n">${o.f}</td><td class="n">${o.p?`<span class="tag no">${o.p}</span>`:"0"}</td><td>${umDia?hora(o.ult):dia(o.ult)+" "+hora(o.ult)}</td></tr>`).join("")}</tbody></table></div>`:""}`;
}
async function lista(){
 const L=filtra();$("tdRes").innerHTML=resumo(L);
 for(const tr of document.querySelectorAll("#tdRes tr[data-tf]"))tr.onclick=()=>{F.fil=F.fil===tr.dataset.tf?"":tr.dataset.tf;$("tdF").value=F.fil;lista()};
 if(!L.length){$("tdLista").innerHTML=`<div class="vz">Nenhuma tarefa ${F.de===F.ate?`em ${dia(F.de+"T12:00")}`:"no período"} com os filtros escolhidos.</div>`;return}
 const vis=L.slice(0,MOSTRA);await urls(vis.flatMap(t=>t.fotos));
 const pe=A.podeEditar();
 $("tdLista").innerHTML=vis.map(t=>{const s=SIT[t.situacao]||[t.situacao,""];return`<article class="tdc${t.anulada?" anu":""}" data-id="${t.id}">
<div class="tdch"><b>${E(t.tipo)}</b><span class="tag ${s[1]}">${s[0]}</span>${t.anulada?`<span class="tag no">Anulada</span>`:""}${t.conferido_em?`<span class="tag ok">Conferida</span>`:""}${t.foto_obrig&&!t.fotos.length?`<span class="tag wa">Sem foto</span>`:""}<span class="dica">${E(t.filial)} · ${dia(t.criado_em)} ${hora(t.criado_em)} · ${E(t.informante)}</span></div>
<p class="tdd">${E(t.descricao)}</p>${t.obs?`<p class="tdo"><b>Observação:</b> ${E(t.obs)}</p>`:""}
${t.fotos.length?`<div class="tdfs">${t.fotos.map((p,i)=>URLS[p]?`<a href="${E(URLS[p])}" target="_blank" rel="noopener"><img src="${E(URLS[p])}" alt="Foto ${i+1} da tarefa" loading="lazy"></a>`:`<span class="dica">foto ${i+1} indisponível</span>`).join("")}</div>`:""}
${t.anulada?`<p class="tdo no"><b>Anulada:</b> ${E(t.anulada_motivo)}${t.anulada_em?` · ${dia(t.anulada_em)} ${E(A.nomeDe?.(t.anulada_por)||"")}`:""}</p>`:""}
${t.conferido_em?`<p class="dica">Conferida em ${dia(t.conferido_em)} ${hora(t.conferido_em)}${A.nomeDe?.(t.conferido_por)?" por "+E(A.nomeDe(t.conferido_por)):""}</p>`:""}
${t.comentario?`<p class="tdo"><b>Comentário da auditoria:</b> ${E(t.comentario)}</p>`:""}
${pe&&!t.anulada?`<div class="tdbt"><button type="button" data-ac="conf">${t.conferido_em?"Desfazer conferência":"✔ Conferido"}</button><button type="button" data-ac="com">💬 Comentar</button><button type="button" data-ac="anu">Anular</button></div>`:""}
</article>`}).join("")+(L.length>MOSTRA?`<button type="button" class="tdmais" id="tdMais">Mostrar mais ${Math.min(60,L.length-MOSTRA)} de ${L.length-MOSTRA}</button>`:"");
 $("tdMais")&&($("tdMais").onclick=()=>{MOSTRA+=60;lista()});
 for(const b of document.querySelectorAll("#tdLista [data-ac]"))b.onclick=()=>acao(b.closest("[data-id]").dataset.id,b.dataset.ac);
}
async function salva(id,campos){
 const {data,error}=await sb.from("dep_tarefas").update(campos).eq("id",id).select().single();
 if(error)return msg("Não foi possível salvar: "+error.message),false;
 const i=TAR.findIndex(t=>t.id===id);if(i>=0)TAR[i]=data;lista();return true;
}
async function acao(id,ac){
 const t=TAR.find(x=>x.id===id);if(!t)return;
 if(ac==="conf")return salva(id,{conferido_em:t.conferido_em?null:new Date().toISOString()});
 if(ac==="com"){const c=prompt("Comentário da auditoria sobre esta tarefa:",t.comentario||"");if(c==null)return;return salva(id,{comentario:c.trim()})}
 if(ac==="anu"){const m=prompt("Motivo da anulação (fica registrado e não pode ser desfeito):");if(m==null)return;if(m.trim().length<3)return msg("Informe o motivo da anulação.");return salva(id,{anulada:true,anulada_motivo:m.trim()})}
}

/* ---------- links e tipos (administrador) ---------- */
function telaLinks(){
 const por=Object.fromEntries(LINKS.map(l=>[l.filial,l]));
 $("tdCorpo").innerHTML=`<section class="tdbox"><p class="dica">Cada filial tem um link próprio. O encarregado abre o link no celular e só consegue registrar tarefas daquela filial; ele não vê nada do que já foi enviado. Para cortar um link, use <b>Trocar link</b> (o antigo para de funcionar na hora) ou <b>Desativar</b>.</p>
<div class="tdtw"><table class="tdt"><thead><tr><th>Filial</th><th>Situação</th><th>Link</th><th></th></tr></thead><tbody>
${A.FILIAIS.map(f=>{const l=por[f];return`<tr data-lf="${E(f)}"><td><b>${E(f)}</b></td><td>${!l?"—":l.ativo?`<span class="tag ok">Ativo</span>`:`<span class="tag no">Desativado</span>`}${l?`<br><small>desde ${dia(l.criado_em)}</small>`:""}</td><td>${l&&l.ativo?`<input class="f tdlk" readonly value="${E(linkDe(l.token))}" aria-label="Link de ${E(f)}">`:""}</td><td class="tdbt">${l&&l.ativo?`<button type="button" data-lc="copiar">Copiar</button><button type="button" data-lc="trocar">Trocar link</button><button type="button" data-lc="off">Desativar</button>`:`<button type="button" data-lc="gerar" class="p">${l?"Gerar novo link":"Gerar link"}</button>`}</td></tr>`}).join("")}
</tbody></table></div></section>`;
 for(const b of document.querySelectorAll("#tdCorpo [data-lc]"))b.onclick=async()=>{
  const f=b.closest("[data-lf]").dataset.lf,ac=b.dataset.lc;
  if(ac==="copiar"){const v=b.closest("tr").querySelector(".tdlk").value;try{await navigator.clipboard.writeText(v);msg("Link de "+f+" copiado. Envie pelo WhatsApp ao encarregado.")}catch(e){b.closest("tr").querySelector(".tdlk").select();msg("Selecione e copie o link.")}return}
  if(ac==="trocar"&&!(await pergunta("Trocar o link de "+f+"? O link atual para de funcionar na hora.","Trocar link")))return;
  if(ac==="off"&&!(await pergunta("Desativar o link de "+f+"? O encarregado não conseguirá mais registrar tarefas.","Desativar")))return;
  const r=ac==="off"?await sb.rpc("dep_link_ativo",{p_filial:f,p_ativo:false}):await sb.rpc("dep_link_gerar",{p_filial:f});
  if(r.error)return msg(r.error.message);
  const l=await sb.rpc("dep_links_lista");LINKS=l.data||[];telaLinks();
  if(ac!=="off")msg("Link de "+f+" pronto. Clique em Copiar para enviar.");
 };
}
function telaTipos(){
 $("tdCorpo").innerHTML=`<section class="tdbox"><p class="dica">Tipos que aparecem para o encarregado. Desmarque <b>Ativo</b> para tirar da lista sem perder o histórico.</p>
<div class="tdtw"><table class="tdt"><thead><tr><th>Tipo de tarefa</th><th>Foto obrigatória</th><th>Ativo</th><th class="n">Ordem</th></tr></thead><tbody>
${TIPOS.map(t=>`<tr data-ti="${t.id}"><td>${E(t.nome)}</td><td><input type="checkbox" data-c="foto_obrig"${t.foto_obrig?" checked":""} aria-label="Foto obrigatória"></td><td><input type="checkbox" data-c="ativo"${t.ativo?" checked":""} aria-label="Ativo"></td><td class="n"><input type="number" class="f tdord" data-c="ordem" value="${t.ordem}" aria-label="Ordem"></td></tr>`).join("")}
</tbody></table></div>
<div class="tdnovo"><input class="f" id="tdNovo" maxlength="80" placeholder="Novo tipo de tarefa"><label class="tdck"><input type="checkbox" id="tdNovoF" checked> Foto obrigatória</label><button type="button" class="p" id="tdAdd">Adicionar</button></div></section>`;
 for(const i of document.querySelectorAll("#tdCorpo [data-ti] [data-c]"))i.onchange=async()=>{const id=+i.closest("[data-ti]").dataset.ti,c=i.dataset.c;const v=c==="ordem"?(+i.value||0):i.checked;const {error}=await sb.from("dep_tipos").update({[c]:v}).eq("id",id);if(error)return msg(error.message);const t=TIPOS.find(x=>x.id===id);if(t)t[c]=v;msg("Salvo.")};
 $("tdAdd").onclick=async()=>{const n=$("tdNovo").value.trim();if(n.length<2)return msg("Escreva o nome do tipo.");const {data,error}=await sb.from("dep_tipos").insert({nome:n,foto_obrig:$("tdNovoF").checked,ordem:50}).select().single();if(error)return msg(/duplicate|unique/i.test(error.message)?"Esse tipo já existe.":error.message);TIPOS.push(data);telaTipos()};
}

/* ---------- relatórios ---------- */
async function excel(){
 const L=filtra();if(!L.length)return msg("Nada para baixar com os filtros escolhidos.");
 const X=await lerXLSX().catch(()=>null);if(!X)return msg("Não foi possível carregar o gerador de Excel.");
 const linhas=[["Data","Hora","Filial","Encarregado","Tipo","Descrição","Situação","Observação","Fotos","Foto obrigatória","Conferida em","Comentário","Anulada","Motivo da anulação"],
  ...L.map(t=>[dia(t.criado_em),hora(t.criado_em),t.filial,t.informante,t.tipo,t.descricao,(SIT[t.situacao]||[t.situacao])[0],t.obs,t.fotos.length,t.foto_obrig?"Sim":"Não",t.conferido_em?dia(t.conferido_em)+" "+hora(t.conferido_em):"",t.comentario,t.anulada?"Sim":"",t.anulada_motivo])];
 const ws=X.utils.aoa_to_sheet(linhas);ws["!cols"]=[11,7,26,24,30,50,14,40,7,9,16,40,8,30].map(w=>({wch:w}));ws["!autofilter"]={ref:ws["!ref"]};
 const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,"Tarefas");
 X.writeFile(wb,`Tarefas do deposito ${F.de}${F.ate!==F.de?" a "+F.ate:""}.xlsx`,{compression:true});
}
async function pdf(){
 const L=filtra().filter(t=>!t.anulada);if(!L.length)return msg("Nada para imprimir com os filtros escolhidos.");
 if(L.length>300)return msg("São "+L.length+" tarefas. Filtre por filial ou por um período menor para gerar o PDF (até 300).");
 msg("Preparando o PDF com as fotos…");await urls(L.flatMap(t=>t.fotos));
 const logo=(document.querySelector("img[data-logo]")||{}).src||"";
 const grupos={};for(const t of L)(grupos[t.filial]=grupos[t.filial]||[]).push(t);
 const per=F.de===F.ate?dia(F.de+"T12:00"):`${dia(F.de+"T12:00")} a ${dia(F.ate+"T12:00")}`;
 const h=Object.entries(grupos).sort((a,b)=>a[0].localeCompare(b[0])).map(([f,ts])=>`<section class="pg"><header><div class="lg">${logo?`<img src="${E(logo)}" alt="Agroquima">`:"<b>AGROQUIMA</b>"}</div><div><h1>Tarefas do depósito – ${E(f)}</h1><p>${per} · ${ts.length} tarefa(s) · ${ts.reduce((a,t)=>a+t.fotos.length,0)} foto(s) · gerado em ${new Date().toLocaleString("pt-BR")}</p></div></header>
${ts.slice().reverse().map(t=>`<div class="it"><p class="tt"><b>${dia(t.criado_em)} ${hora(t.criado_em)} · ${E(t.tipo)}</b> · ${(SIT[t.situacao]||[t.situacao])[0]} · ${E(t.informante)}${t.conferido_em?" · conferida":""}</p><p>${E(t.descricao)}</p>${t.obs?`<p><b>Observação:</b> ${E(t.obs)}</p>`:""}${t.comentario?`<p><b>Comentário da auditoria:</b> ${E(t.comentario)}</p>`:""}${t.fotos.length?`<div class="fs">${t.fotos.map(p=>URLS[p]?`<img src="${E(URLS[p])}" alt="">`:"").join("")}</div>`:""}</div>`).join("")}</section>`).join("");
 let box=$("tdPrt");if(!box){box=document.createElement("div");box.id="tdPrt";document.body.appendChild(box)}
 box.innerHTML=h;document.body.classList.add("tdimp");
 const fim=()=>{document.body.classList.remove("tdimp");box.innerHTML="";window.removeEventListener("afterprint",fim)};window.addEventListener("afterprint",fim);
 await Promise.all([...box.querySelectorAll("img")].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,8000)})));
 msg("");const t0=document.title;document.title="Tarefas do deposito "+per;setTimeout(()=>{window.print();document.title=t0},200);
}

/* ---------- estilo ---------- */
const st=document.createElement("style");st.textContent=`
#td h2{margin:6px 0}#td .tdh{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
#td .tdbt{display:flex;gap:8px;flex-wrap:wrap}#td .tdbt .p,#td .tdbt button.p{background:var(--az);border-color:var(--az)}
#td .tdbox{background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:14px;margin:12px 0}
#td .tdfil{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;align-items:end}#td .tdfil label{margin:0;font-size:13px;color:var(--mut)}
#td .tdck{display:flex;gap:8px;align-items:center;cursor:pointer;color:var(--mut);font-size:14px}
#td .tdkp{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}#td .tdkp div{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:12px}
#td .tdkp b{display:block;font-size:24px}#td .tdkp span{color:var(--mut);font-size:13px}#td .tdkp .no{border-color:#e05a4f}#td .tdkp .wa{border-color:#e0a321}
#td .tdal{background:rgba(224,163,33,.12);border:1px solid rgba(224,163,33,.45);border-radius:12px;padding:10px 14px;text-align:justify}#td .tdal.no{background:rgba(224,90,79,.14);border-color:rgba(224,90,79,.5)}
#td .tdtw{overflow-x:auto;border:1px solid var(--ln);border-radius:10px;margin:10px 0}
#td .tdt{width:100%;border-collapse:collapse;font-size:14px}#td .tdt th,#td .tdt td{padding:8px 10px;border-bottom:1px solid var(--ln);text-align:left;vertical-align:middle}#td .tdt th{color:var(--mut);white-space:nowrap}
#td .tdt .n{text-align:right}#td tr[data-tf]{cursor:pointer}#td tr[data-tf]:hover{background:rgba(61,155,224,.12)}#td .tdlk{min-width:260px;font-size:13px}#td .tdord{width:80px}
#td .tdc{background:var(--card);border:1px solid var(--ln);border-left:5px solid var(--az);border-radius:14px;padding:12px 14px;margin:10px 0;display:grid;gap:6px}#td .tdc.anu{opacity:.6;border-left-color:#e05a4f}
#td .tdch{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#td .tdd,#td .tdo{margin:0;text-align:justify}#td .tdo.no{color:#ff9b93}
#td .tdfs{display:flex;gap:8px;flex-wrap:wrap}#td .tdfs img{width:120px;height:120px;object-fit:cover;border-radius:10px;border:1px solid var(--ln)}
#td .tag{display:inline-block;padding:2px 9px;border-radius:999px;font-weight:600;font-size:12px;background:rgba(255,255,255,.1)}#td .tag.ok{background:rgba(47,179,106,.2);color:#7fe0a7}#td .tag.wa{background:rgba(224,163,33,.2);color:#ffd27a}#td .tag.no{background:rgba(224,90,79,.22);color:#ff9b93}
#td .tdmais{width:100%;margin:10px 0}#td .tdnovo{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px}#td .tdnovo .f{flex:1;min-width:220px}
#td .dica{text-align:justify}
#tdPrt{display:none}
@media print{@page{size:A4;margin:12mm}
 body.tdimp>*:not(#tdPrt){display:none!important}body.tdimp{background:#fff!important}
 body.tdimp #tdPrt{display:block!important;font:10pt/1.4 Tahoma,"Segoe UI",sans-serif;color:#231F20}
 #tdPrt .pg{break-after:page}#tdPrt .pg:last-child{break-after:auto}
 #tdPrt header{display:flex;align-items:center;gap:16px;border-bottom:1px solid #A8A8A8;padding-bottom:8px;margin-bottom:10px}
 #tdPrt .lg{background:#006AB8;border-radius:8px;padding:8px 12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}#tdPrt .lg img{height:32px;display:block}#tdPrt .lg b{color:#fff}
 #tdPrt h1{font-size:15pt;margin:0;color:#006AB8}#tdPrt header p{margin:2px 0 0;font-size:9pt;color:#555}
 #tdPrt .it{border-bottom:1px solid #d6d6d6;padding:6px 0;break-inside:avoid}#tdPrt .it p{margin:2px 0;text-align:justify}#tdPrt .tt{color:#006AB8}
 #tdPrt .fs{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}#tdPrt .fs img{width:44mm;height:44mm;object-fit:cover;border:1px solid #ccc}
}`;document.head.appendChild(st);

/* ---------- rota ---------- */
const sec=document.createElement("section");sec.id="vTar";sec.className="w pg hide";
sec.innerHTML=`<a href="#inicio" class="vt">← Início</a><div id="tdBox"></div>`;
document.querySelector("#app").insertBefore(sec,document.querySelector("#vSenha"));
A.VIEWS.push("vTar");
let pronto=false;
A.TAREFAS={estado:()=>({TAR,LINKS,TIPOS,F,USO}),carrega,set:o=>Object.assign(F,o),aba:a=>{ABA=a;desenha()}};
const ant=window.APP_ROTA;
window.APP_ROTA=h=>{
 if(h==="tarefas"){
  if(!A.temMod("tarefas_deposito")){location.hash="#inicio";msg("Você não tem acesso a este painel.");return true}
  A.mostra("vTar");if(!pronto){$("tdBox").innerHTML=estrutura();pronto=true;desenha();}carrega();return true;
 }
 return ant?ant(h):false;
};
}
}
