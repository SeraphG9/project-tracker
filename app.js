// project-tracker frontend (static, GitHub Pages). API on Mochahost.
// Circle is identified by numeric Discord guild ID in the URL:
//   ?circle=542689951549095957 (ふれんずいろ)
//   ?circle=956173527097172058 (甘夏)
//   ?circle=1560603078510780446 (サモナーズカルテット)
// The ID is an identifier only, not authentication.
//
// One page, one responsibility (2026-12-28 user instruction):
//   board    — kanban first, incl. the Assignment Pending column;
//              priority tasks sit in the side sidebar, own tasks only
//   timeline — Gantt only
//   work     — ticket list by project only
//   people   — next steps, load, members
//   decisions— team discussion, reminders
// Assignment Pending belongs on the board (2026-12-28 user
// instruction), not on its own page: work waiting on someone's
// answer is part of the board's picture, seen first.
// Clicking a ticket anywhere opens a sidebar with only the fields a
// person needs: title, status, period, assignees, description.
// No mechanical system statuses (agreement state etc.) are shown.
const API_BASE = window.PROJECT_TRACKER_API_BASE ??
  (['localhost','127.0.0.1'].includes(location.hostname) ? '' : 'https://sitenkessya.com/api/project-tracker');
const params = new URLSearchParams(location.search);
const $=s=>document.querySelector(s);
let DATA=null, LANG=params.get('lang')==='en'?'en':'ja', FILTER='all', AUTH=null, VIEW='all', MEMBER='';
const PAGES=['board','timeline','work','people','decisions','mine'];
// Legacy #waiting links land on the board, where Assignment
// Pending now lives as a column.
const pageFromHash=()=>{const p=(location.hash||'#board').slice(1);
  return p==='waiting'?'board':(PAGES.includes(p)?p:'board');};
let PAGE=pageFromHash();
const T={
 ja:{tickets:'期間作業',overdue:'遅れあり',waiting:'担当依頼中',decisions:'チームで相談',reminders:'リマインド',next:'次の作業',timeline:'タイムライン',work:'作業一覧',people:'メンバー',minePage:'個人',myBoard:'あなたのボード',personalTasks:'個人タスク',personalNote:'この端末だけに保存されます',addTask:'追加',taskPlaceholder:'自分のタスクを書く',unassigned:'担当未定',unknown:'期限不明',today:'今日',pick:'名前をクリックすると、その人の次の作業が出ます。',clear:'全員に戻す',noStart:'開始日なし',none:'なし',milestone:'マイルストーン',items:'件',
     topics:'次の作業',board:'ボード',load:'負荷',
     colOverdue:'遅れあり',colNow:'期間中',colLater:'これから',colNoDate:'期限不明',
     fAll:'すべて',fOverdue:'遅れあり',fUnassigned:'担当未定',fNoDate:'期限不明',fSoon:'7日以内',
     dueSoon:'期限間近',related:'関連候補',login:'Discordでログイン',logout:'ログアウト',loginHint:'Discordログインするとあなた専用のダッシュボードが表示されます',loginPending:'（ログイン設定準備中）',members:'メンバー',you:'あなた',mine:'本人',allView:'全体',myDash:'あなたのダッシュボード',myTickets:'あなたの担当チケット',myWaiting:'あなたに担当依頼中',newTicket:'チケットを作成',save:'保存してBnderへ反映',del:'削除',confirmDelete:'このチケットをBnderとダッシュボードの両方から削除します。よろしいですか？',loginToEdit:'編集にはDiscordログイン（このサーバーのメンバー）が必要です',title:'タイトル',start:'開始日',end:'終了日',assignees:'担当者（複数選択可）',description:'説明',status:'状態',stTodo:'未着手',stDoing:'進行中',stDone:'完了',bnderLinked:'Bnder #',bnderUnlinked:'Bnder未連携（保存すると作成されます）',close:'閉じる',create:'作成してBnderへ送る',failed:'失敗しました',signalSent:'送信しました'},
 en:{tickets:'Period work',overdue:'Overdue',waiting:'Assignment Pending',decisions:'Team Discussion',reminders:'Reminders',next:"What's Next",timeline:'Timeline',work:'All Tasks',people:'People',minePage:'Mine',myBoard:'Your board',personalTasks:'Personal tasks',personalNote:'Saved on this device only',addTask:'Add',taskPlaceholder:'Write your own task',unassigned:'Unassigned',unknown:'No Due Date',today:'Today',pick:"Click a name to see what's next for them.",clear:'Show everyone',noStart:'No start date',none:'None',milestone:'Milestones',items:'items',
     topics:"What's Next",board:'Board',load:'Load',
     colOverdue:'Overdue',colNow:'In period',colLater:'Upcoming',colNoDate:'No Due Date',
     fAll:'All',fOverdue:'Overdue',fUnassigned:'Unassigned',fNoDate:'No Due Date',fSoon:'Within 7 days',
     dueSoon:'Due soon',related:'Possibly related',login:'Log in with Discord',logout:'Log out',loginHint:'Log in with Discord to see your personal dashboard',loginPending:'(login setup pending)',members:'People',you:'You',mine:'Mine',allView:'Everyone',myDash:'Your dashboard',myTickets:'Your tickets',myWaiting:'Assignment pending with you',newTicket:'New ticket',save:'Save to Bnder',del:'Delete',confirmDelete:'Delete this ticket from both Bnder and the dashboard?',loginToEdit:'Editing requires Discord login (member of this server)',title:'Title',start:'Start date',end:'End date',assignees:'Assignees (multiple)',description:'Description',status:'Status',stTodo:'To do',stDoing:'In progress',stDone:'Done',bnderLinked:'Bnder #',bnderUnlinked:'Not in Bnder yet (saving creates it)',close:'Close',create:'Create in Bnder',failed:'Failed',signalSent:'Sent'}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>new Date().toLocaleDateString('sv-SE');
const daysBetween=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const personLink=name=>`<button class="linklike" title="${esc(name)}" onclick="event.stopPropagation();goMember(this.dataset.name)" data-name="${esc(name)}">${esc(name)}</button>`;
const people=t=>t.assignees.length
  ? t.assignees.map(a=>personLink(a.member)).join(' ')
  : `<button class="linklike muted" onclick="event.stopPropagation();setFilter('unassigned');goPage('board')">${T[LANG].unassigned}</button>`;
const dateLabel=t=>{
  if(!t.end_date) return `<span class="muted">${T[LANG].unknown}</span>`;
  const late=t.end_date<today()&&t.status!=='done';
  return `${esc(t.start_date||'')}〜<span class="${late?'overdue':''}">${esc(t.end_date)}</span>`;
};
const member=()=>MEMBER;
const statusLabel=s=>({todo:T[LANG].stTodo,open:T[LANG].stTodo,
  in_progress:T[LANG].stDoing,done:T[LANG].stDone}[s]||s||'');

function risks(t){
  const out=[]; let score=0;
  if(t.status==='done') return {score:0,tags:out};
  if(t.end_date&&t.end_date<today()){score+=100+Math.min(daysBetween(t.end_date,today()),60);out.push(['red',`${T[LANG].overdue} ${daysBetween(t.end_date,today())}${LANG==='ja'?'日':'d'}`]);}
  else if(t.end_date&&daysBetween(today(),t.end_date)<=7){score+=70-daysBetween(today(),t.end_date);out.push(['',`${T[LANG].dueSoon} ${esc(t.end_date)}`]);}
  if(!t.assignees.length){score+=30;out.push(['',T[LANG].unassigned]);}
  if(!t.end_date){score+=25;out.push(['',T[LANG].unknown]);}
  if(t.request_now){score+=15;}
  return {score,tags:out};
}
const periodState=t=>{
  if(t.status==='done') return 'done';
  if(!t.end_date) return 'nodate';
  if(t.end_date<today()) return 'overdue';
  if(t.start_date&&t.start_date>today()) return 'later';
  return 'now';
};
function passesFilter(t){
  switch(FILTER){
    case 'overdue': return periodState(t)==='overdue';
    case 'unassigned': return !t.assignees.length;
    case 'nodate': return !t.end_date;
    case 'soon': return t.end_date&&t.end_date>=today()&&daysBetween(today(),t.end_date)<=7;
    default: return true;
  }
}
const visibleTickets=()=>{const m=member();return DATA.tickets.filter(t=>(!m||t.assignees.some(a=>a.member===m))&&passesFilter(t))};
function setFilter(f){FILTER=f;render();}
function flash(el){if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');}
function goPage(p){PAGE=p;history.replaceState(null,'','#'+p);render();window.scrollTo(0,0);}
function goMember(name){MEMBER=name;PAGE='people';history.replaceState(null,'','#people');render();}
function clearMember(){MEMBER='';VIEW='all';render();}
function goProject(pid){PAGE='work';history.replaceState(null,'','#work');
  if(!visibleTickets().some(x=>x.project_id===pid)){FILTER='all';MEMBER='';}
  render();flash(document.getElementById('project-'+pid));}
function relatedTickets(text){
  const grams=str=>{const set=new Set();const clean=String(str||'').replace(/[\s、。・「」（）()\/\-〜~:：]/g,'');
    for(let i=0;i<clean.length-1;i++)set.add(clean.slice(i,i+2));return set;};
  const a=grams(text);
  return DATA.tickets.map(t=>{
    const b=grams(t.title+' '+(t.area||'')+' '+(t.deliverable||''));
    let hit=0; for(const g of a) if(b.has(g)) hit++;
    return {t,hit};
  }).filter(x=>x.hit>=4).sort((x,y)=>y.hit-x.hit).slice(0,2);
}
const relatedLinks=text=>{
  const rel=relatedTickets(text);
  if(!rel.length) return '';
  return `<div class="rel muted">${T[LANG].related}: `+
    rel.map(({t})=>`<button class="linklike" onclick="openDetail(${t.id})">${esc(t.title)}</button>`).join(' / ')+'</div>';
};

function ticketRow(t){
  const proj=DATA.projects.find(p=>p.id===t.project_id);
  return `<div class="row" id="ticket-${t.id}"><div><div class="t"><button class="linklike" onclick="openDetail(${t.id})">${esc(t.title)}</button></div>
    <div class="meta">${proj?`<button class="linklike" onclick="goProject('${esc(proj.id)}')">${esc(proj.name)}</button> ・ `:''}${esc(t.area||'')}${t.deliverable?' / '+esc(t.deliverable):''} ・ ${people(t)}</div></div>
    <div class="right">${dateLabel(t)}<br><span class="muted">${esc(statusLabel(t.status))}</span></div></div>`;
}
// Priority: compact strip only. The board is what you see first.
function topics(){
  // Priority sidebar: own tasks only when we know who is looking
  // (logged-in member, or a person picked in the people page).
  const me=(AUTH&&AUTH.member_name)||MEMBER||'';
  const pool=me?DATA.tickets.filter(t=>t.assignees.some(a=>a.member===me)):DATA.tickets;
  const ranked=pool.map(t=>({t,...risks(t)})).filter(x=>x.score>0)
    .sort((a,b)=>b.score-a.score).slice(0,3);
  if(!ranked.length) return `<aside class="priority"><h2>${T[LANG].topics}</h2><p class="muted">${T[LANG].none}</p></aside>`;
  return `<aside class="priority"><h2>${T[LANG].topics}${me?'（'+esc(me)+'）':''}</h2><ul>`+
    ranked.map(({t,tags})=>{
      const red=tags.some(([c])=>c==='red');
      return `<li class="${red?'red':''}"><button class="linklike" onclick="openDetail(${t.id})">${esc(t.title)}</button>
        <span class="meta">${people(t)} ・ ${dateLabel(t)}${tags.length?' ・ '+tags.map(([c,l])=>`<span class="tag ${c}">${esc(l)}</span>`).join(''):''}</span></li>`;
    }).join('')+'</ul></aside>';
}
function board(list,withWaiting){
  const cols=[['overdue',T[LANG].colOverdue],['now',T[LANG].colNow],['later',T[LANG].colLater],['nodate',T[LANG].colNoDate]];
  // Assignment Pending is the board's first column: work that is
  // waiting on someone's answer, before it is anyone's period work.
  // These are not tickets, so the cards do not open the sidebar;
  // a related ticket, when there is one, links from the card.
  const me=member();
  const waiting=withWaiting
    ? waitingList().filter(r=>!me||((r.note||'')+(r.title||'')).includes(me))
    : [];
  const waitingCol=waiting.length
    ? `<div class="col"><h4>${T[LANG].waiting} <span class="n">${waiting.length}</span></h4>`+
      waiting.map(r=>`<div class="kcard waiting"><div class="t">${esc(r.title)}</div>
        ${r.note?`<div class="meta">${esc(r.note)}</div>`:''}
        ${relatedLinks(r.title+' '+(r.note||''))}</div>`).join('')+'</div>'
    : '';
  return `<div class="board${waiting.length?' with-waiting':''}">`+waitingCol+cols.map(([key,label])=>{
    const cards=list.filter(t=>periodState(t)===key);
    return `<div class="col"><h4>${label} <span class="n">${cards.length}</span></h4>`+
      cards.map(t=>`<div class="kcard" onclick="openDetail(${t.id})" title="${esc(t.title)}"><div class="t">${esc(t.title)}</div>
        <div class="meta">${people(t)}</div>
        <div class="meta">${dateLabel(t)}</div></div>`).join('')+'</div>';
  }).join('')+'</div>';
}
function workload(){
  const counts=new Map();
  for(const t of DATA.tickets.filter(x=>x.status!=='done')){
    const names=t.assignees.length?t.assignees.map(a=>a.member):[T[LANG].unassigned];
    for(const n of names){
      const c=counts.get(n)||{n:0,late:0}; c.n++;
      if(periodState(t)==='overdue') c.late++;
      counts.set(n,c);
    }
  }
  const rows=[...counts.entries()].sort((a,b)=>b[1].n-a[1].n);
  if(!rows.length) return `<p class="muted">${T[LANG].none}</p>`;
  const max=Math.max(...rows.map(([,c])=>c.n));
  return rows.map(([name,c])=>`<div class="load-row"><div>${name===T[LANG].unassigned?`<button class="linklike muted" onclick="setFilter('unassigned');goPage('board')">${esc(name)}</button>`:personLink(name)}</div>
    <div class="load-track"><div class="load-bar" style="width:${c.n/max*100}%"></div>${c.late?`<div class="load-late" style="left:${(c.n-c.late)/max*100}%;width:${c.late/max*100}%"></div>`:''}</div>
    <div>${c.n}${T[LANG].items}${c.late?` <span class="overdue">/${c.late}</span>`:''}</div></div>`).join('');
}
function timeline(list){
  const dated=list.filter(t=>t.end_date&&t.status!=='done')
    .sort((a,b)=>a.end_date<b.end_date?-1:1);
  if(!dated.length&&!DATA.milestones.length) return `<p class="muted">${T[LANG].none}</p>`;
  const shift=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x.toLocaleDateString('sv-SE');};
  const min=shift(today(),-7), max=shift(today(),45);
  const pos=d=>Math.min(100,Math.max(0,(new Date(d)-new Date(min))/(new Date(max)-new Date(min))*100));
  const todayLine=`<div class="g-today" style="left:${pos(today())}%"></div>`;
  const ticks=[0,.25,.5,.75,1].map(f=>{
    const d=new Date(new Date(min).getTime()+f*(new Date(max)-new Date(min)));
    return `<span style="left:${f*100}%">${d.toLocaleDateString('sv-SE').slice(5)}</span>`;
  }).join('');
  const bar=t=>{
    const end=t.end_date, start=t.start_date;
    const late=end<today();
    const label=start?`${esc(start.slice(5))}〜${esc(end.slice(5))}`:`${T[LANG].noStart} 〜${esc(end.slice(5))}`;
    let style,cls='g-bar'+(late?' late':'');
    if(start){
      const l=pos(start),w=Math.max(pos(end)-l,0);
      style=`left:${l}%;width:max(${w}%,14px)`;
      if(end<min) style=`left:0;width:14px`;
      if(start>max) style=`left:calc(100% - 14px);width:14px`;
    }else{
      cls+=' open';
      style=`left:0;width:max(${pos(end)}%,14px)`;
      if(end<min) style=`left:0;width:14px`;
    }
    return `<div class="g-row"><div><button class="linklike" onclick="openDetail(${t.id})">${esc(t.title)}</button></div>
     <div class="g-track">${todayLine}<div class="${cls}" title="${esc(t.title)} ${label}" onclick="openDetail(${t.id})" style="${style}"></div></div>
     <div class="g-dates ${late?'overdue':''}">${label}</div></div>`;
  };
  return `<div class="gantt"><p class="sub">${esc(min)} 〜 ${esc(max)}（${T[LANG].today}＝赤線、◆＝${T[LANG].milestone}）</p>
   <div class="axis"><div></div><div class="ticks">${ticks}</div><div></div></div>`+
   dated.map(bar).join('')+
   DATA.milestones.filter(m=>m.date>=min&&m.date<=max).map(m=>`<div class="g-row"><div><button class="linklike" onclick="goProject('${esc(m.project_id)}')">◆ ${esc(m.name)}</button></div>
     <div class="g-track">${todayLine}<div class="g-ms clickable" title="${esc(m.name)} ${esc(m.date)}" onclick="goProject('${esc(m.project_id)}')" style="left:${pos(m.date)}%"></div></div>
     <div class="g-dates">${esc(m.date.slice(5))}</div></div>`).join('')+'</div>';
}

// ---- Sidebar: ticket detail / edit ----
// Only what a person needs: title, status, period, assignees,
// description, and where it belongs. Nothing mechanical.
const canEdit=()=>!!(AUTH&&AUTH.authenticated&&AUTH.is_member_of_circle);
const bnderTag=t=>t.bnder_task_id
  ? `<span class="muted">${T[LANG].bnderLinked}${esc(t.bnder_task_id)}</span>`
  : `<span class="muted">${T[LANG].bnderUnlinked}</span>`;
async function apiPost(path,payload){
  const circle=params.get('circle');
  const res=await fetch(API_BASE+path+'?circle='+encodeURIComponent(circle),
    {method:'POST',credentials:'include',
     headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.detail||data.error||res.status);
  return data;
}
async function reloadData(){
  const circle=params.get('circle');
  const res=await fetch(API_BASE+'/api/dashboard?circle='+encodeURIComponent(circle),
    {credentials:'include'});
  if(res.ok){DATA=await res.json();AUTH=DATA.auth||AUTH;}
  render();
}
function assigneeOptions(selectedIds){
  const roster=(DATA.member_roster||[]).filter(e=>e.discord_id);
  return roster.map(e=>`<option value="${esc(e.discord_id)}"${selectedIds.includes(String(e.discord_id))?' selected':''}>${esc(e.name)}</option>`).join('');
}
function ticketForm(t){
  const x=T[LANG], isNew=!t;
  t=t||{title:'',start_date:today(),end_date:'',status:'todo',description:'',assignees:[]};
  const sel=(t.assignees||[]).map(a=>String(a.discord_id||'')).filter(Boolean);
  return `<form id="ticketForm" class="tform">
    <label>${x.title}<input name="title" required maxlength="1250" value="${esc(t.title)}"></label>
    <label>${x.status}<select name="status">
      ${[['todo',x.stTodo],['in_progress',x.stDoing],['done',x.stDone]]
        .map(([v,l])=>`<option value="${v}"${(t.status===v||(v==='todo'&&t.status==='open'))?' selected':''}>${l}</option>`).join('')}
    </select></label>
    <div class="tform-grid">
      <label>${x.start}<input type="date" name="start_date" value="${esc(t.start_date||'')}"></label>
      <label>${x.end}<input type="date" name="end_date" value="${esc(t.end_date||'')}"></label>
    </div>
    <label>${x.assignees}<select name="assignees" multiple size="7">${assigneeOptions(sel)}</select></label>
    <label>${x.description}<textarea name="description" rows="4" maxlength="2000">${esc(t.description||'')}</textarea></label>
    ${canEdit()
      ? `<div class="tform-actions"><button type="submit" class="primary">${isNew?x.create:x.save}</button>
         ${isNew?'':`<button type="button" class="danger" onclick="deleteTicket(${t.id})">${x.del}</button>`}
         <button type="button" onclick="closeDetail()">${x.close}</button></div>`
      : `<p class="muted">${x.loginToEdit}</p>
         <div class="tform-actions"><button type="button" onclick="closeDetail()">${x.close}</button></div>`}
    <p id="formResult" class="muted"></p>
  </form>`;
}
function openDrawer(html){
  const d=$('#drawer');
  d.innerHTML=`<button class="drawer-close" onclick="closeDetail()" aria-label="${T[LANG].close}">×</button>`+html;
  d.classList.add('open'); $('#scrim').classList.add('open');
}
function openDetail(id){
  const t=DATA.tickets.find(x=>x.id===id);
  if(!t) return;
  const proj=DATA.projects.find(p=>p.id===t.project_id);
  const where=[proj?proj.name:'',t.area||'',t.deliverable||''].filter(Boolean).join(' / ');
  openDrawer(`<div class="detail-head"><h2>${esc(t.title)}</h2>
    <p class="meta">${where?esc(where)+' ・ ':''}${bnderTag(t)}</p></div>`
    +ticketForm(t));
  const f=$('#ticketForm');
  f.onsubmit=async ev=>{ev.preventDefault();await saveTicket(id,f);};
}
function openNew(){
  openDrawer(`<div class="detail-head"><h2>${T[LANG].newTicket}</h2></div>`+ticketForm(null));
  const f=$('#ticketForm');
  f.onsubmit=async ev=>{ev.preventDefault();await saveTicket(null,f);};
}
function closeDetail(){$('#drawer').classList.remove('open');$('#scrim').classList.remove('open');}
async function saveTicket(id,f){
  const fd=new FormData(f);
  const payload={title:fd.get('title'),status:fd.get('status'),
    start_date:fd.get('start_date')||null,end_date:fd.get('end_date')||null,
    description:fd.get('description')||'',
    assignee_ids:fd.getAll('assignees')};
  const out=$('#formResult');
  try{
    if(id==null) await apiPost('/api/tickets',payload);
    else await apiPost('/api/tickets/'+id+'/update',payload);
    closeDetail();await reloadData();
  }catch(e){if(out)out.textContent=T[LANG].failed+': '+e.message;}
}
async function deleteTicket(id){
  if(!confirm(T[LANG].confirmDelete)) return;
  try{
    await apiPost('/api/tickets/'+id+'/delete',{confirm:true});
    closeDetail();await reloadData();
  }catch(e){alert(T[LANG].failed+': '+e.message);}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDetail();});

// Discord login: API identifies the visitor from the session cookie.
function renderAuth(){
  const t=T[LANG], box=$('#authBox'), vt=$('#viewToggle');
  $('#viewMine').textContent=t.mine; $('#viewAll').textContent=t.allView;
  $('#viewMine').className=VIEW==='mine'?'on':''; $('#viewAll').className=VIEW==='all'?'on':'';
  if(!AUTH||!AUTH.login_enabled){box.innerHTML='';vt.style.display='none';return;}
  if(!AUTH.authenticated){
    vt.style.display='none';
    const circle=params.get('circle');
    const url=API_BASE+'/auth/login?circle='+encodeURIComponent(circle||'')
      +'&return_to='+encodeURIComponent(location.href);
    box.innerHTML=`<a href="${esc(url)}">${t.login}</a>`;
    return;
  }
  const u=AUTH.user||{};
  const name=AUTH.member_name||u.global_name||u.username||'';
  box.innerHTML=`${u.avatar_url?`<img src="${esc(u.avatar_url)}" alt="">`:''}<span>${esc(name)}</span>`
    +`<button class="logout" onclick="logout()">${t.logout}</button>`;
  vt.style.display='none';
}
async function logout(){
  try{await fetch(API_BASE+'/auth/logout',{method:'POST',credentials:'include'});}catch(e){}
  location.reload();
}
function setView(v){
  VIEW=v;
  MEMBER=(v==='mine'&&AUTH&&AUTH.member_name)?AUTH.member_name:'';
  render();
}
function loginBanner(){
  if(AUTH&&AUTH.authenticated) return '';
  const t=T[LANG], circle=params.get('circle');
  const btn=(AUTH&&AUTH.login_enabled)
    ? `<a class="loginbtn" href="${esc(API_BASE+'/auth/login?circle='+encodeURIComponent(circle||'')+'&return_to='+encodeURIComponent(location.href))}">${t.login}</a>`
    : `<span class="muted">${t.loginPending}</span>`;
  return `<section class="loginbar"><span>${t.loginHint}</span> ${btn}</section>`;
}
function membersCard(){
  const t=T[LANG], roster=DATA.member_roster||DATA.members.map(n=>({name:n}));
  if(!roster.length) return '';
  const me=AUTH&&AUTH.member_name;
  return `<section class="card" id="members"><h2>${t.members}</h2>`
    +'<p class="memberline">'
    +roster.map(e=>personLink(e.name)+(me&&e.name===me?` <span class="muted">(${t.you})</span>`:'')).join('<span class="sep">/</span>')
    +'</p></section>';
}
const waitingList=()=>DATA.reminders.filter(r=>['request_unanswered','opinion_not_obtained'].includes(r.state));
function personalCard(){
  if(VIEW!=='mine'||!AUTH||!AUTH.member_name) return '';
  const t=T[LANG], me=AUTH.member_name;
  const myTickets=DATA.tickets.filter(x=>x.assignees.some(a=>a.member===me))
    .sort((a,b)=>(a.end_date||'9999')<(b.end_date||'9999')?-1:1);
  const next=myTickets.slice(0,3);
  const waitingMe=waitingList().filter(r=>((r.note||'')+(r.title||'')).includes(me));
  return `<section class="card personal" id="personal"><h2>${t.myDash}（${esc(me)}）</h2>
    <h3>${t.next}</h3>${next.map(ticketRow).join('')||`<p class="muted">${t.none}</p>`}
    <div class="signal">
      <button onclick="signal('Going fine')">Going fine</button>
      <button onclick="signal('Might be late')">Might be late</button>
      <button onclick="signal('Stuck, need help')">Stuck, need help</button>
    </div><p id="signalResult" class="muted"></p>
    <h3>${t.myTickets}</h3>
    ${myTickets.map(ticketRow).join('')||`<p class="muted">${t.none}</p>`}
    <h3>${t.myWaiting}</h3>
    ${waitingMe.map(r=>`<div class="row"><div><div class="t">${esc(r.title)}</div><div class="meta">${esc(r.note||'')}</div>${relatedLinks(r.title+' '+(r.note||''))}</div></div>`).join('')||`<p class="muted">${t.none}</p>`}
  </section>`;
}
function filterChips(){
  const t=T[LANG];
  const filters=[['all',t.fAll],['overdue',t.fOverdue],['soon',t.fSoon],['unassigned',t.fUnassigned],['nodate',t.fNoDate]];
  return `<div class="chips">${filters.map(([f,label])=>`<button class="chip ${FILTER===f?'on':''}" onclick="setFilter('${f}')">${label}</button>`).join('')}</div>`;
}
function pageBoard(list){
  const t=T[LANG];
  return `${loginBanner()}
  ${filterChips()}
  <div class="board-layout">
    <section class="card" id="board"><h2>${t.board}</h2>${board(list,true)}</section>
    ${topics()}
  </div>`;
}
function pageTimeline(list){
  return `${filterChips()}<section class="card" id="timeline"><h2>${T[LANG].timeline}</h2>${timeline(list)}</section>`;
}
function pageWork(list){
  const t=T[LANG];
  return `${filterChips()}<section class="card" id="work"><h2>${t.work}</h2>
    ${DATA.projects.map(p=>{
      const ts=list.filter(x=>x.project_id===p.id);
      if(!ts.length) return '';
      return `<h3 id="project-${esc(p.id)}">${esc(p.name)} <span class="muted">${ts.length}${t.items}</span></h3>`+ts.map(ticketRow).join('');
    }).join('')||`<p class="muted">${t.none}</p>`}
    </section>`;
}
function pagePeople(){
  const t=T[LANG], m=member();
  const mine=m?DATA.tickets.filter(x=>x.assignees.some(a=>a.member===m))
    .sort((a,b)=>(a.end_date||'9999')<(b.end_date||'9999')?-1:1).slice(0,3):[];
  return `
    <section class="card next" id="next"><h2>${t.next}</h2>
      ${m?`<p class="sub">${esc(m)} <button class="linklike" onclick="clearMember()">× ${t.clear}</button></p>`+mine.map(ticketRow).join('')+
        `<div class="signal">
           <button onclick="signal('Going fine')">Going fine</button>
           <button onclick="signal('Might be late')">Might be late</button>
           <button onclick="signal('Stuck, need help')">Stuck, need help</button>
         </div><p id="signalResultNext" class="muted"></p>`
        :`<p class="muted">${t.pick}</p>`}
    </section>
    <section class="card" id="load"><h2>${t.load}</h2>${workload()}</section>
    ${membersCard()}`;
}
function pageDecisions(){
  const t=T[LANG];
  return `<section class="card" id="decisions"><h2>${t.decisions}</h2>
      ${DATA.decisions.map(d=>`<div class="row"><div><div class="t">${esc(d.title)}</div>${relatedLinks(d.title)}</div></div>`).join('')||`<p class="muted">${t.none}</p>`}
    </section>
    <section class="card"><h2>${t.reminders}</h2>
      <details><summary>一覧を開く</summary>
      ${DATA.reminders.map(r=>`<div class="row"><div><div class="t">${esc(r.title)}</div><div class="meta">${esc(r.note||'')}</div>${relatedLinks(r.title+' '+(r.note||''))}</div></div>`).join('')}
      </details>
    </section>`;
}

// Personal page: organise your own work. Your board (tickets assigned
// to you, editable in the sidebar, synced with Bnder) plus personal
// tasks kept on this device only. Separate from the circle pages.
const personalKey=()=>'pt-personal-'+(params.get('circle')||'')+'-'+((AUTH&&AUTH.member_name)||'anon');
const personalTasks=()=>{try{return JSON.parse(localStorage.getItem(personalKey())||'[]')}catch(e){return[]}};
function savePersonal(list){localStorage.setItem(personalKey(),JSON.stringify(list));render();}
function addPersonal(ev){ev.preventDefault();const v=ev.target.task.value.trim();if(!v)return;
  savePersonal([...personalTasks(),{id:Date.now(),title:v,done:false}]);}
function togglePersonal(id){savePersonal(personalTasks().map(x=>x.id===id?{...x,done:!x.done}:x));}
function deletePersonal(id){savePersonal(personalTasks().filter(x=>x.id!==id));}
function pageMine(){
  const t=T[LANG];
  if(!AUTH||!AUTH.authenticated) return loginBanner();
  if(!AUTH.member_name) return `<section class="card"><h2>${t.minePage}</h2><p class="muted">${t.loginHint}</p></section>`;
  const me=AUTH.member_name;
  const own=DATA.tickets.filter(x=>x.assignees.some(a=>a.member===me));
  const next=own.filter(x=>x.status!=='done')
    .sort((a,b)=>(a.end_date||'9999')<(b.end_date||'9999')?-1:1).slice(0,3);
  const waitingMe=waitingList().filter(r=>((r.note||'')+(r.title||'')).includes(me));
  const mine=personalTasks();
  return `<section class="card personal"><h2>${t.myDash}（${esc(me)}）</h2>
    <h3>${t.next}</h3>${next.map(ticketRow).join('')||`<p class="muted">${t.none}</p>`}
    <div class="signal">
      <button onclick="signal('Going fine')">Going fine</button>
      <button onclick="signal('Might be late')">Might be late</button>
      <button onclick="signal('Stuck, need help')">Stuck, need help</button>
    </div><p id="signalResult" class="muted"></p></section>
  <div class="board-layout">
    <section class="card" id="myboard"><h2>${t.myBoard}</h2>${board(own)}</section>
    <aside class="priority"><h2>${t.personalTasks}</h2>
      <p class="sub">${t.personalNote}</p>
      <form class="personal-add" onsubmit="addPersonal(event)">
        <input name="task" placeholder="${t.taskPlaceholder}" maxlength="200">
        <button type="submit">${t.addTask}</button></form>
      <ul>${mine.map(x=>`<li class="${x.done?'done-task':''}">
        <label><input type="checkbox" ${x.done?'checked':''} onchange="togglePersonal(${x.id})"> ${esc(x.title)}</label>
        <button class="linklike muted" onclick="deletePersonal(${x.id})">×</button></li>`).join('')||`<li class="muted">${t.none}</li>`}</ul>
    </aside>
  </div>
`;
}
function render(){
  const t=T[LANG], list=visibleTickets();
  $('#langLabel').textContent=LANG==='ja'?'English':'日本語';
  $('#circleName').textContent=LANG==='en'?(DATA.circle_name.name_en||DATA.circle_name.name):DATA.circle_name.name;
  renderAuth();
  const pages=[['board',t.board],['timeline',t.timeline],['work',t.work],['people',t.people],['decisions',t.decisions],['mine',t.minePage]];
  const body={board:pageBoard,timeline:pageTimeline,work:pageWork,people:pagePeople,decisions:pageDecisions,mine:pageMine}[PAGE](list);
  $('#app').innerHTML=`
  <nav class="pagenav">${pages.map(([id,label])=>`<button class="${PAGE===id?'on':''}" onclick="goPage('${id}')">${label}</button>`).join('')}
  ${canEdit()?`<button class="newticket" onclick="openNew()">＋ ${t.newTicket}</button>`:''}</nav>
  ${body}`;
}
async function signal(s){
  const circle=params.get('circle');
  await fetch(API_BASE+'/api/signal?circle='+encodeURIComponent(circle),{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({member:member()||(AUTH&&AUTH.member_name)||'',signal:s})});
  document.querySelectorAll('#signalResult,#signalResultNext').forEach(el=>el.textContent=T[LANG].signalSent+': '+s);
}
window.addEventListener('hashchange',()=>{
  const p=pageFromHash();
  if(p!==PAGE){PAGE=p;if(DATA)render();}
});
(async()=>{
  const circle=params.get('circle');
  if(!circle){$('#app').innerHTML='<div class="card"><h2>サークルを指定してください</h2><p class="muted">URLに ?circle=&lt;数字ID&gt; を付けて開いてください。</p></div>';return;}
  try{
    // Pull the latest Bnder state on page access (no sync button).
    await fetch(API_BASE+'/api/bnder/sync?circle='+encodeURIComponent(circle),{credentials:'include'}).catch(()=>null);
    const res=await fetch(API_BASE+'/api/dashboard?circle='+encodeURIComponent(circle),{credentials:'include'});
    if(!res.ok) throw new Error(res.status);
    DATA=await res.json();
  }catch(e){
    $('#app').innerHTML='<div class="card"><h2>読み込めませんでした</h2><p class="muted">サークルIDと通信を確認してください。</p></div>';return;
  }
  AUTH=DATA.auth||null;
  $('#viewMine').onclick=()=>setView('mine');
  $('#viewAll').onclick=()=>setView('all');
  // Board (whole circle) is what you see first; personal page is separate.
  $('#langBtn').onclick=()=>{LANG=LANG==='ja'?'en':'ja';
    const u=new URL(location.href);u.searchParams.set('lang',LANG);history.replaceState(null,'',u);render();};
  render();
})();
