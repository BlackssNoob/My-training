const KEY='meuAno.app.v1',$=s=>document.querySelector(s);
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const today=()=>new Date().toLocaleDateString('sv');
const money=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const AREAS=['Físico','Trabalho','Estudos','Finanças','Pessoal'];
// Metas do PlanYear antigo (mesmo endereço) são copiadas na primeira abertura; o original não muda.
const fromOld=o=>(o?.items||[]).map(i=>({id:id(),title:i.title,date:i.date||'',done:!!i.done,area:o.sections?.find(s=>s.id===i.sectionId)?.name||'Pessoal'}));
let S=read(KEY)||{goals:fromOld(read('meuAno.planejamento.v1')),money:[],train:[]},view='Início';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Não consegui salvar. Exporte seu backup.')}};
const opts=a=>a.map(x=>`<option>${x}</option>`).join('');
const list=(a,fn,empty)=>a.length?`<ul>${a.map(fn).join('')}</ul>`:`<p class="mut">${empty}</p>`;
const del=(k,x)=>`<button aria-label="Excluir" data-del="${k}:${x.id}">✕</button>`;
const goal=g=>`<li class="${g.done?'done':''}"><input type="checkbox" data-done="${g.id}" ${g.done?'checked':''} aria-label="Concluir"><span>${esc(g.title)}<small>${esc(g.area)} ${g.date.split('-').reverse().join('/')}</small></span>${del('goals',g)}</li>`;
const month=()=>S.money.filter(m=>m.date.startsWith(today().slice(0,7)));
const sum=(a,t)=>a.filter(m=>m.type===t).reduce((n,m)=>n+m.value,0);
const balance=()=>sum(S.money,'Entrada')-sum(S.money,'Saída')-sum(S.money,'Reserva');
function chart(ex){const v=S.train.filter(t=>t.ex===ex).sort((a,b)=>a.date.localeCompare(b.date)).map(t=>t.kg);if(v.length<2)return'';
const min=Math.min(...v),r=Math.max(...v)-min||1;return`<p class="mut">${esc(ex)}: de ${v[0]} kg para ${v.at(-1)} kg</p><svg viewBox="0 0 300 90" preserveAspectRatio="none"><polyline fill="none" stroke="var(--g)" stroke-width="3" points="${v.map((k,i)=>`${i*300/(v.length-1)},${80-(k-min)/r*70}`)}"/></svg>`}
const views={
'Início':()=>{const m=new Date().getMonth(),week=new Date(Date.now()-6*864e5).toLocaleDateString('sv');
return`<h1>Meu ${new Date().getFullYear()}</h1><div class="months">${[...Array(12)].map((_,i)=>`<i class="${i<=m?'on':''}"></i>`).join('')}</div>
<h2>Treinos nos últimos 7 dias</h2><div class="big">${new Set(S.train.filter(t=>t.date>=week).map(t=>t.date)).size} de 3</div>
<h2>Guardado na reserva</h2><div class="big">${money(sum(S.money,'Reserva'))}</div>
<h2>Próximas metas</h2>${list(S.goals.filter(g=>!g.done).slice(0,4),goal,'Cadastre a primeira meta na aba Metas.')}
<h2>Backup</h2><button id="exp">Exportar meus dados</button><form><label>Importar backup<input type="file" id="imp" accept=".json"></label></form>`},
'Metas':()=>`<h1>Metas</h1>${list(S.goals,goal,'Nenhuma meta ainda.')}<form data-k="goals"><input name="title" placeholder="Nova meta" required><select name="area">${opts(AREAS)}</select><input type="date" name="date" aria-label="Prazo"><button>Adicionar meta</button></form>`,
'Finanças':()=>`<h1>Finanças</h1><div class="big">${money(balance())}</div><p class="mut">Saldo livre. No mês: entrou ${money(sum(month(),'Entrada'))}, saiu ${money(sum(month(),'Saída'))}.</p>
<form data-k="money"><select name="type">${opts(['Entrada','Saída','Reserva'])}</select><input name="title" placeholder="Descrição" required><input name="value" type="number" step="0.01" min="0.01" placeholder="Valor em R$" required><input name="date" type="date" value="${today()}" required><button>Registrar</button></form>
<h2>Lançamentos</h2>${list([...S.money].reverse(),x=>`<li><span>${esc(x.title)}<small>${x.type}, ${x.date.split('-').reverse().join('/')}</small></span>${money(x.value)}${del('money',x)}</li>`,'Nada registrado.')}`,
'Treino':()=>{const names=['Leg press','Cadeira extensora','Cadeira flexora','Cadeira abdutora','Cadeira adutora','Panturrilha sentado','Bicicleta'];const all=[...new Set([...names,...S.train.map(t=>t.ex)])];
return`<h1>Treino</h1><p class="mut">Sem carga nos braços e ombros até o médico avaliar a clavícula. Dor ou estalo: pare.</p>
<form data-k="train"><input name="ex" list="ex" placeholder="Exercício" required><datalist id="ex">${opts(all)}</datalist><input name="kg" type="number" step="0.5" min="0" placeholder="Carga em kg" required><input name="reps" placeholder="Séries e repetições (ex.: 2x12)"><input name="date" type="date" value="${today()}" required><button>Registrar exercício</button></form>
<h2>Evolução</h2>${all.map(chart).join('')||'<p class="mut">Registre o mesmo exercício duas vezes para ver o gráfico.</p>'}
<h2>Histórico</h2>${list([...S.train].reverse().slice(0,20),t=>`<li><span>${esc(t.ex)}<small>${t.date.split('-').reverse().join('/')} ${esc(t.reps)}</small></span>${t.kg} kg${del('train',t)}</li>`,'Nenhum treino registrado.')}`}};
function render(){$('#app').innerHTML=views[view]();$('#nav').innerHTML=Object.keys(views).map(v=>`<button class="${v===view?'sel':''}" data-v="${v}">${v}</button>`).join('')}
document.addEventListener('click',e=>{const d=e.target.dataset;
if(d.v){view=d.v;render();scrollTo(0,0)}
if(d.del&&confirm('Excluir este item?')){const[k,i]=d.del.split(':');S[k]=S[k].filter(x=>x.id!==i);save();render()}
if(e.target.id==='exp'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`meu-ano-${today()}.json`;a.click()}});
document.addEventListener('change',async e=>{const t=e.target;
if(t.dataset.done){S.goals.find(g=>g.id===t.dataset.done).done=t.checked;save();render()}
if(t.id==='imp'){try{const o=JSON.parse(await t.files[0].text());if(o.goals&&o.money&&o.train)S=o;else if(o.items)S.goals.push(...fromOld(o));else throw 0;save();render();alert('Backup importado.')}catch(x){alert('Esse arquivo não é um backup válido.')}}});
document.addEventListener('submit',e=>{e.preventDefault();const k=e.target.dataset.k;if(!k)return;const o={...Object.fromEntries(new FormData(e.target)),id:id()};if(k==='money')o.value=+o.value;if(k==='train')o.kg=+o.kg;if(k==='goals')o.done=false;S[k].push(o);save();render()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
