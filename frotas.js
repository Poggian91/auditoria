/* Agroquima Auditoria – módulo Frotas */
{
const A=window.APP;
if(A){
const {sb,esc,fdt,msg,confirma,FILIAIS}=A;
const $=s=>document.querySelector(s);
A.MODULOS.push({id:"frotas",i:"🚚",t:"Frotas",d:"Situação dos caminhões: quais estão rodando, para qual região e cidade, previsão de saída e de chegada, e quais estão parados.",h:"#frotas"});

const SIT={rodando:["Rodando","ro"],parado:["Parado","pa"],manutencao:["Em manutenção","ma"]};
const sem=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const LINK=location.origin+location.pathname+"#frotas-informar";
const tLocal=iso=>{if(!iso)return"";const d=new Date(iso);const p=n=>String(n).padStart(2,"0");return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`};
const optsF=(v,ph)=>`<option value="">${ph}</option>`+FILIAIS.map(f=>`<option${f===v?" selected":""}>${esc(f)}</option>`).join("");

/* ---------- tela ---------- */
const st=document.createElement("style");
st.textContent=`
.kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin:6px 0 18px}
.kp button{display:block;text-align:left;background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:12px 14px;min-height:auto}
.kp button[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 1px #fff inset}
.kp b{display:block;font-size:30px;line-height:1.1}
.kp span{font-size:14px;color:var(--mut);font-weight:400}
.kp .ro b{color:#7cc4f5}.kp .pa b{color:#f2c25b}.kp .ma b{color:#f08a80}.kp .si b{color:#b9c3d1}.kp .at b{color:#ff8f86}
.sx{font-size:13px;font-weight:700;border-radius:20px;padding:3px 10px;color:#fff;background:#5b6b80;white-space:nowrap}
.sx.ro{background:#2b7fc0}.sx.pa{background:var(--wa);color:#1b1300}.sx.ma{background:var(--no)}.sx.at{background:#b3261e}
.cm{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:14px 16px;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,2fr) auto;gap:6px 16px;align-items:center}
.cm .pl{font-size:19px;font-weight:700;letter-spacing:.5px}
.cm .mt{color:var(--mut);font-size:14px}
.cm .de{font-size:15px;text-align:justify}
.cm .de small{display:block;color:var(--mut);font-size:13px}
.cm .ac{justify-content:flex-end}
@media(max-width:700px){.cm{grid-template-columns:1fr}.cm .ac{justify-content:flex-start}}
.rg{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}
.rg span{background:rgba(61,155,224,.15);border:1px solid rgba(61,155,224,.4);border-radius:20px;padding:4px 12px;font-size:14px}
.sit{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:10px;margin-bottom:14px}
.sit button{min-height:56px;font-size:17px}
.sit button[aria-pressed=true][data-s=rodando]{background:#2b7fc0;border-color:#2b7fc0}
.sit button[aria-pressed=true][data-s=parado]{background:var(--wa);border-color:var(--wa);color:#1b1300}
.sit button[aria-pressed=true][data-s=manutencao]{background:var(--no);border-color:var(--no)}
.ult{background:rgba(61,155,224,.1);border:1px solid var(--ln);border-radius:10px;padding:10px 12px;font-size:14px;text-align:justify;margin:10px 0 0}
.tbl{width:100%;border-collapse:collapse;font-size:14px}
.tbl th,.tbl td{border-bottom:1px solid var(--ln);padding:8px 6px;text-align:left}
`;
document.head.appendChild(st);
const sec=document.createElement("section");
sec.id="vFro";sec.className="w pg hide";
sec.innerHTML=`<a href="#inicio" class="vt">← Início</a>
<h2>Frotas</h2>
<p class="dica" style="max-width:760px">Situação atual de cada caminhão, conforme o último informe dos supervisores: quem está rodando, para onde, previsão de saída e de chegada, e quem está parado.</p>
<nav class="tabs" id="fTabs"><a href="#frotas" data-t="frotas">Painel</a><a href="#frotas-informar" data-t="frotas-informar">Informar situação</a><a href="#frotas-placas" data-t="frotas-placas" id="fTabPl">Placas</a><a href="frota.html" style="background:#3d9be0;color:#fff;border-color:#3d9be0">📊 Painel completo e cargas</a></nav>
<div id="fPainel"></div>
<div id="fInf" class="hide"></div>
<div id="fPl" class="hide"></div>`;
$("#app").insertBefore(sec,$("#vSenha"));
A.VIEWS.push("vFro");

/* ---------- dados ---------- */
let CAM=[],ULT={},ch=null,FIL="",tm;
async function carrega(){
 const [a,b]=await Promise.all([
  sb.from("caminhoes").select("*").order("placa"),
  sb.from("movimentos").select("*").order("informado_em",{ascending:false}).limit(3000)]);
 if(a.error){msg("Erro ao carregar os caminhões: "+a.error.message);return}
 CAM=a.data||[];ULT={};
 for(const m of b.data||[])if(!ULT[m.caminhao_id])ULT[m.caminhao_id]=m;
}
function situ(c){
 const m=ULT[c.id];if(!m)return{k:"si",t:"Sem informação",m:null,at:false};
 const at=m.situacao==="rodando"&&m.chegada_prev&&new Date(m.chegada_prev)<new Date();
 return{k:SIT[m.situacao][1],t:SIT[m.situacao][0],m,at};
}
function assina(){
 if(ch)return;
 ch=sb.channel("frotas").on("postgres_changes",{event:"*",schema:"public",table:"movimentos"},re).on("postgres_changes",{event:"*",schema:"public",table:"caminhoes"},re).subscribe();
}
function re(){clearTimeout(tm);tm=setTimeout(async()=>{await carrega();const h=location.hash.slice(1);if(h==="frotas")painel();else if(h==="frotas-placas")placas()},700)}

/* ---------- painel ---------- */
let busca="",base="";
function painel(){
 const ativos=CAM.filter(c=>c.ativo);
 const S=ativos.map(c=>({c,s:situ(c)}));
 const n=k=>S.filter(x=>k==="at"?x.s.at:x.s.k===k).length;
 const filtra=S.filter(x=>(!FIL||(FIL==="at"?x.s.at:x.s.k===FIL))&&(!base||x.c.filial===base)&&(!busca||sem(x.c.placa+" "+x.c.descricao+" "+(x.s.m?x.s.m.cidade+" "+x.s.m.regiao:"")).includes(sem(busca))));
 const reg={};for(const x of S)if(x.s.m&&x.s.m.situacao==="rodando"){const r=x.s.m.regiao||"Sem região";reg[r]=(reg[r]||0)+1}
 const K=[["ro","Rodando"],["pa","Parados"],["ma","Em manutenção"],["si","Sem informação"],["at","Chegada atrasada"]];
 $("#fPainel").innerHTML=`
 <div class="lk" style="margin:0 0 16px"><p>Link para os supervisores informarem a situação dos caminhões (eles entram com o próprio usuário):</p><code id="fLink">${esc(LINK)}</code><button type="button" class="p" id="fCop">Copiar link</button></div>
 <div class="kp">${K.map(([k,t])=>`<button type="button" class="${k}" data-k="${k}" aria-pressed="${FIL===k}"><b>${n(k)}</b><span>${t}</span></button>`).join("")}</div>
 ${Object.keys(reg).length?`<div class="rg">${Object.entries(reg).sort((a,b)=>b[1]-a[1]).map(([r,q])=>`<span>${esc(r)}: <b>${q}</b> rodando</span>`).join("")}</div>`:""}
 <div class="bar"><input class="f" id="fBusca" type="search" placeholder="Buscar placa, cidade ou região" value="${esc(busca)}" aria-label="Buscar"><select class="f" id="fBase" style="flex:1 1 200px">${optsF(base,"Todas as filiais de origem")}</select><button type="button" id="fCsv">Baixar planilha</button></div>
 <div class="li">${!ativos.length?`<div class="vz">Nenhum caminhão cadastrado ainda.${A.podeEditar()?" Cadastre as placas na aba “Placas”.":""}</div>`:filtra.length?filtra.map(card).join(""):`<div class="vz">Nenhum caminhão neste filtro.</div>`}</div>`;
}
function card({c,s}){
 const m=s.m;
 let de="";
 if(!m)de=`<span class="mt">Nenhum informe recebido ainda.</span>`;
 else if(m.situacao==="rodando")de=`Indo para <b>${esc(m.cidade||"—")}</b>${m.regiao?` (${esc(m.regiao)})`:""}<small>Saída prevista: ${esc(fdt(m.saida_prev)||"—")} · Chegada prevista: ${esc(fdt(m.chegada_prev)||"—")}${m.motorista?` · Motorista: ${esc(m.motorista)}`:""}</small>`;
 else de=`Está em <b>${esc(m.cidade||"—")}</b>${m.regiao?` (${esc(m.regiao)})`:""}${m.saida_prev?`<small>Próxima saída prevista: ${esc(fdt(m.saida_prev))}</small>`:""}`;
 if(m&&m.obs)de+=`<small>Obs.: ${esc(m.obs)}</small>`;
 if(m)de+=`<small>Informado por ${esc(A.nomeDe(m.informado_por)||"—")} em ${esc(fdt(m.informado_em))}</small>`;
 return`<div class="cm"><div><div class="pl">${esc(c.placa)}</div><div class="mt">${esc(c.descricao||"")}${c.filial?`<br>Base: ${esc(c.filial)}`:""}</div></div><div class="de">${de}</div><div class="ac" style="flex-direction:column;align-items:flex-end;gap:6px"><span class="sx ${s.k}">${s.t}</span>${s.at?`<span class="sx at">Chegada atrasada</span>`:""}<a href="#frotas-informar" data-pl="${esc(c.id)}" style="font-size:14px">Atualizar</a></div></div>`;
}
function csv(){
 const L=[["Placa","Descrição","Filial base","Situação","Região","Cidade","Saída prevista","Chegada prevista","Motorista","Observação","Informado por","Informado em"]];
 for(const c of CAM.filter(c=>c.ativo)){const s=situ(c),m=s.m||{};L.push([c.placa,c.descricao,c.filial,s.t+(s.at?" (chegada atrasada)":""),m.regiao||"",m.cidade||"",fdt(m.saida_prev),fdt(m.chegada_prev),m.motorista||"",m.obs||"",A.nomeDe(m.informado_por)||"",fdt(m.informado_em)])}
 const txt="﻿"+L.map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(";")).join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/csv;charset=utf-8"}));
 const d=new Date();a.download=`frotas-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}.csv`;
 document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
sec.addEventListener("click",async e=>{
 const b=e.target.closest("button,a[data-pl]");if(!b)return;
 if(b.dataset.k!==undefined&&b.closest(".kp")){FIL=FIL===b.dataset.k?"":b.dataset.k;painel()}
 else if(b.id==="fCop"){try{await navigator.clipboard.writeText(LINK);b.textContent="Link copiado ✓"}catch{b.textContent="Selecione e copie o link acima"}}
 else if(b.id==="fCsv")csv();
 else if(b.dataset.pl){SEL=b.dataset.pl}
});
sec.addEventListener("input",e=>{if(e.target.id==="fBusca"){busca=e.target.value;const p=e.target.selectionStart;painel();const i=$("#fBusca");i.focus();i.setSelectionRange(p,p)}});
sec.addEventListener("change",e=>{if(e.target.id==="fBase"){base=e.target.value;painel()}});

/* ---------- informar ---------- */
let SEL="",SITU="";
function informar(){
 const ativos=CAM.filter(c=>c.ativo);
 if(!ativos.length){$("#fInf").innerHTML=`<div class="vz">Nenhum caminhão cadastrado ainda. Fale com o administrador.</div>`;return}
 $("#fInf").innerHTML=`<form class="box" id="fForm" style="max-width:760px">
 <div style="margin-bottom:14px"><label for="fPlaca">Caminhão (placa)</label><select class="f" id="fPlaca" required><option value="">Selecione a placa</option>${ativos.map(c=>`<option value="${esc(c.id)}"${c.id===SEL?" selected":""}>${esc(c.placa)}${c.descricao?" – "+esc(c.descricao):""}${c.filial?" ("+esc(c.filial)+")":""}</option>`).join("")}</select><div id="fUlt"></div></div>
 <label>Situação do caminhão</label>
 <div class="sit">${Object.entries(SIT).map(([k,v])=>`<button type="button" data-s="${k}" aria-pressed="${SITU===k}">${v[0]}</button>`).join("")}</div>
 <div id="fCampos"></div>
 </form>`;
 ultimo();campos();
}
function ultimo(){
 const c=CAM.find(x=>x.id===$("#fPlaca").value);const el=$("#fUlt");if(!c){el.innerHTML="";return}
 const s=situ(c);el.innerHTML=s.m?`<p class="ult">Último informe: <b>${esc(s.t)}</b>${s.m.cidade?` – ${esc(s.m.cidade)}`:""}${s.m.regiao?` (${esc(s.m.regiao)})`:""}, por ${esc(A.nomeDe(s.m.informado_por)||"—")} em ${esc(fdt(s.m.informado_em))}.</p>`:`<p class="ult">Este caminhão ainda não tem informe.</p>`;
}
function campos(){
 const el=$("#fCampos");if(!SITU){el.innerHTML=`<p class="dica">Escolha a situação acima para continuar.</p>`;return}
 const r=SITU==="rodando";
 el.innerHTML=`<div class="fr">
 <div><label for="fReg">${r?"Região / filial de destino":"Região / filial onde está"}</label><select class="f" id="fReg" required>${optsF("",r?"Selecione o destino":"Selecione onde está")}</select></div>
 <div><label for="fCid">${r?"Cidade de destino":"Cidade onde está"}</label><input class="f" id="fCid" required placeholder="Ex.: Imperatriz/MA"></div>
 <div><label for="fSai">${r?"Previsão de saída":"Previsão de saída (se houver)"}</label><input class="f" id="fSai" type="datetime-local" ${r?"required":""}></div>
 ${r?`<div><label for="fChe">Previsão de chegada</label><input class="f" id="fChe" type="datetime-local" required></div>`:""}
 <div><label for="fMot">Motorista</label><input class="f" id="fMot" placeholder="Nome do motorista"></div>
 </div>
 <div style="margin-top:12px"><label for="fObs">${SITU==="manutencao"?"Motivo da manutenção / observações":"Observações"}</label><textarea class="f" id="fObs" placeholder="${SITU==="parado"?"Ex.: aguardando carga, sem motorista…":"Opcional"}"></textarea></div>
 <div class="ac" style="margin-top:14px"><button class="p" type="submit" id="fEnv">Enviar informe</button></div>`;
}
sec.addEventListener("change",e=>{if(e.target.id==="fPlaca"){SEL=e.target.value;ultimo()}});
sec.addEventListener("click",e=>{const b=e.target.closest(".sit button");if(!b)return;SITU=b.dataset.s;for(const x of sec.querySelectorAll(".sit button"))x.setAttribute("aria-pressed",String(x===b));campos()});
sec.addEventListener("submit",async e=>{
 if(e.target.id!=="fForm")return;e.preventDefault();
 const cam=$("#fPlaca").value;if(!cam)return confirma("Selecione a placa do caminhão.",null);
 if(!SITU)return confirma("Escolha a situação do caminhão.",null);
 const sai=$("#fSai").value,che=$("#fChe")?$("#fChe").value:"";
 if(SITU==="rodando"&&sai&&che&&new Date(che)<new Date(sai))return confirma("A previsão de chegada não pode ser antes da previsão de saída.",null);
 const b=$("#fEnv");b.disabled=true;b.textContent="Enviando…";
 const {error}=await sb.from("movimentos").insert({caminhao_id:cam,situacao:SITU,regiao:$("#fReg").value,cidade:$("#fCid").value.trim(),saida_prev:sai?new Date(sai).toISOString():null,chegada_prev:che?new Date(che).toISOString():null,motorista:$("#fMot").value.trim(),obs:$("#fObs").value.trim()});
 b.disabled=false;b.textContent="Enviar informe";
 if(error)return confirma("Não foi possível enviar: "+(/row-level|permission/i.test(error.message)?"você não tem permissão para informar a frota.":error.message),null);
 const pl=(CAM.find(c=>c.id===cam)||{}).placa;
 await carrega();SITU="";SEL="";informar();msg(`Informe do caminhão ${pl} enviado. Obrigado!`,true);scrollTo(0,0);
});

/* ---------- placas ---------- */
function placas(){
 if(!A.podeEditar()){$("#fPl").innerHTML=`<div class="vz">Somente administradores e auditores cadastram placas.</div>`;return}
 $("#fPl").innerHTML=`<div class="box" style="margin-bottom:18px">
 <label for="fCola">Cadastrar várias placas de uma vez</label>
 <p class="dica" style="margin:0 0 8px">Uma placa por linha, no formato <b>PLACA; descrição; filial</b>. A descrição e a filial são opcionais. Pode colar direto do Excel (colunas separadas por tabulação também funcionam). Se a placa já existir, os dados dela são atualizados.</p>
 <textarea class="f" id="fCola" placeholder="ABC1D23; Caminhão truck; F3 – Araguaína/TO&#10;XYZ9K87; Carreta"></textarea>
 <div class="ac" style="margin-top:10px"><button class="p" type="button" id="fImp">Cadastrar placas</button></div></div>
 <h3>Caminhões cadastrados (${CAM.length})</h3>
 ${CAM.length?`<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Placa</th><th>Descrição</th><th>Filial base</th><th>Situação no cadastro</th><th></th></tr></thead><tbody>${CAM.map(c=>`<tr><td><b>${esc(c.placa)}</b></td><td>${esc(c.descricao)}</td><td>${esc(c.filial)}</td><td>${c.ativo?"Ativo":"Inativo"}</td><td><button type="button" data-tg="${esc(c.id)}" style="min-height:36px;font-size:14px">${c.ativo?"Inativar":"Reativar"}</button></td></tr>`).join("")}</tbody></table></div>`:`<div class="vz">Nenhuma placa cadastrada.</div>`}`;
}
const normPlaca=p=>String(p||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const achaFilial=t=>{const s=sem(t).trim();if(!s)return"";return FILIAIS.find(f=>sem(f)===s)||FILIAIS.find(f=>sem(f).includes(s))||t.trim()};
sec.addEventListener("click",async e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.id==="fImp"){
  const linhas=$("#fCola").value.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  const rows=[],ruins=[];
  for(const l of linhas){const p=l.split(/\t|;/).map(x=>x.trim());const placa=normPlaca(p[0]);if(placa.length<7){ruins.push(l);continue}rows.push({placa,descricao:p[1]||"",filial:achaFilial(p[2]||""),ativo:true})}
  const uniq=Object.values(Object.fromEntries(rows.map(r=>[r.placa,r])));
  if(!uniq.length)return confirma("Nenhuma placa válida encontrada. Use uma placa por linha.",null);
  b.disabled=true;b.textContent="Cadastrando…";
  const {error}=await sb.from("caminhoes").upsert(uniq,{onConflict:"placa"});
  b.disabled=false;b.textContent="Cadastrar placas";
  if(error)return confirma("Não foi possível cadastrar: "+error.message,null);
  await carrega();placas();msg(`${uniq.length} placa(s) cadastrada(s).${ruins.length?` ${ruins.length} linha(s) ignorada(s) por placa inválida.`:""}`,true);
 }else if(b.dataset.tg){
  const c=CAM.find(x=>x.id===b.dataset.tg);if(!c)return;
  const {error}=await sb.from("caminhoes").update({ativo:!c.ativo}).eq("id",c.id);
  if(error)return confirma("Não foi possível alterar: "+error.message,null);
  await carrega();placas();
 }
});

/* ---------- rotas ---------- */
window.APP_ROTA=h=>{
 if(!h.startsWith("frotas"))return false;
 if(!A.temMod("frotas")){location.hash="#inicio";msg("Você não tem acesso a este painel.");return true}
 A.mostra("vFro");
 const t=["frotas","frotas-informar","frotas-placas"].includes(h)?h:"frotas";
 for(const a of sec.querySelectorAll("#fTabs a"))a.setAttribute("aria-selected",String(a.dataset.t===t));
 $("#fTabPl").classList.toggle("hide",!A.podeEditar());
 $("#fPainel").classList.toggle("hide",t!=="frotas");$("#fInf").classList.toggle("hide",t!=="frotas-informar");$("#fPl").classList.toggle("hide",t!=="frotas-placas");
 const alvo={frotas:"#fPainel","frotas-informar":"#fInf","frotas-placas":"#fPl"}[t];
 $(alvo).innerHTML=`<div class="vz">Carregando…</div>`;
 carrega().then(()=>{if(t==="frotas")painel();else if(t==="frotas-informar")informar();else placas();assina()});
 return true;
};
}
}
