// project-tracker frontend (static, GitHub Pages). API on Mochahost.
// Circle is identified by numeric Discord guild ID in the URL:
//   ?circle=542689951549095957 (ふれんずいろ)
//   ?circle=956173527097172058 (甘夏)
//   ?circle=1560603078510780446 (サモナーズカルテット)
// The ID is an identifier only, not authentication.
//
// UI design (de-slopified 2026-12-28: production call sheet — paper
// ground, ink, one vermilion accent, hairline rules instead of cards,
// no pill badges or avatar circles; see index.html for the palette):
// - Asana Home/My Tasks, ClickUp All Tasks, GitHub Projects: one screen,
//   summary + timeline + work list + next steps + waiting + decisions.
// - Lychee Redmine: dashboard "今日のトピック" (auto-pick items needing
//   action now, red = already late, yellow = not ready yet, ranked by
//   severity), kanban board grouped by state, Gantt with today line,
//   milestones and delay colouring, assignee profile icons, quick filter
//   chips (Lycheeフィルター), resource/workload view per member.
// - No progress % or effort data exists in the API, so no EVM figures and
//   no progress-based イナズマ線 are shown. The darker part of a Gantt bar
//   is elapsed calendar time within the period, not work progress.
const API_BASE = window.PROJECT_TRACKER_API_BASE ??
  (['localhost','127.0.0.1'].includes(location.hostname) ? '' : 'https://sitenkessya.com/api/project-tracker');
const params = new URLSearchParams(location.search);
const $=s=>document.querySelector(s);
let DATA=null, LANG=params.get('lang')==='en'?'en':'ja', FILTER='all', AUTH=null, VIEW='all';
const T={
 ja:{tickets:'期間作業',overdue:'期限超過',waiting:'返事・意見待ち',decisions:'共同決定',reminders:'リマインド',next:'次の一歩',timeline:'見通し',work:'作業一覧',unassigned:'担当未定',unknown:'期限不明',today:'今日',pick:'担当者を選ぶと、その人の次の一歩がここに出ます。',none:'なし',milestone:'マイルストーン',all:'全員',member:'担当者',signalSent:'送信しました',
     topics:'今日のトピック',topicsSub:'期限超過を最優先に、遅れ・未定・未取得が重なる順。赤＝既に遅れている、黄＝まだ遅れていないが準備が整っていない。',
     board:'ボード',boardSub:'進捗率のデータが無いため、状態ではなく「今日に対して期間がどこにあるか」で分けています。',
     load:'担当者別の負荷',loadSub:'件数のみ（工数データが無いため時間換算はしません）。赤い部分は期限超過。',
     colOverdue:'期限超過',colNow:'期間中',colLater:'これから',colNoDate:'期限不明',
     fAll:'すべて',fOverdue:'期限超過',fUnassigned:'担当未定',fNoDate:'期限不明',fNoAgree:'合意未取得',fSoon:'7日以内',
     dueSoon:'期限間近',noAgree:'合意未取得',related:'関連候補',elapsed:'バーの濃い部分＝期間の経過分（進捗ではない）',items:'件',login:'Discordでログイン',logout:'ログアウト',loginHint:'Discordログインするとあなた専用のダッシュボードが表示されます',loginPending:'（ログイン設定準備中）',members:'メンバー',you:'あなた',mine:'本人',allView:'全体',myDash:'あなたのダッシュボード',myTickets:'あなたの担当チケット',myWaiting:'あなたへの返事・意見待ち',notMember:'このサーバーの参加者として確認できませんでした（全体表示）',unmapped:'メンバー名との対応付けが未設定です（全体表示）',sync:'Bnderと同期',syncing:'同期中…',synced:'Bnder同期済み',newTicket:'チケットを作成',edit:'開く・編集',save:'保存してBnderへ反映',del:'削除',confirmDelete:'このチケットをBnderとダッシュボードの両方から削除します。よろしいですか？',loginToEdit:'編集にはDiscordログイン（このサーバーのメンバー）が必要です',title:'タイトル',start:'開始日',end:'終了日',assignees:'担当者（複数選択可）',agreement:'合意状態（ダッシュボード側のみ）',description:'説明',status:'状態',stTodo:'未着手',stDoing:'進行中',stDone:'完了',bnderLinked:'Bnder #',bnderUnlinked:'Bnder未連携（保存すると作成されます）',close:'閉じる',create:'作成してBnderへ送る',saved:'保存しました',failed:'失敗しました'},
 en:{tickets:'Period work',overdue:'Past target date',waiting:'Waiting for replies',decisions:'Joint decisions',reminders:'Reminders',next:'My next steps',timeline:'Outlook',work:'Work by project',unassigned:'Unassigned',unknown:'No date yet',today:'Today',pick:'Pick a person above to see their next steps here.',none:'None',milestone:'Milestones',all:'Everyone',member:'Person',signalSent:'Sent',
     topics:"Today's topics",topicsSub:'Past-date items first, then items where lateness, unassigned and missing agreement overlap. Red = already late, yellow = not late yet but not ready.',
     board:'Board',boardSub:'No progress data exists, so cards are grouped by where the period sits relative to today, not by status.',
     load:'Load by person',loadSub:'Counts only (no effort data, so no hour conversion). Red part = past target date.',
     colOverdue:'Past date',colNow:'In period',colLater:'Upcoming',colNoDate:'No date yet',
     fAll:'All',fOverdue:'Past date',fUnassigned:'Unassigned',fNoDate:'No date',fNoAgree:'No agreement yet',fSoon:'Within 7 days',
     dueSoon:'Due soon',noAgree:'No agreement yet',related:'Possibly related',elapsed:'Dark part of bar = elapsed calendar time (not progress)',items:'items',login:'Log in with Discord',logout:'Log out',loginHint:'Log in with Discord to see your personal dashboard',loginPending:'(login setup pending)',members:'Members',you:'You',mine:'Mine',allView:'Everyone',myDash:'Your dashboard',myTickets:'Your tickets',myWaiting:'Waiting on you',notMember:'Could not confirm you are in this server (showing everyone)',unmapped:'Your member name is not mapped yet (showing everyone)',sync:'Sync with Bnder',syncing:'Syncing…',synced:'Synced with Bnder',newTicket:'New ticket',edit:'Open / edit',save:'Save to Bnder',del:'Delete',confirmDelete:'Delete this ticket from both Bnder and the dashboard?',loginToEdit:'Editing requires Discord login (member of this server)',title:'Title',start:'Start date',end:'End date',assignees:'Assignees (multiple)',agreement:'Agreement (dashboard only)',description:'Description',status:'Status',stTodo:'To do',stDoing:'In progress',stDone:'Done',bnderLinked:'Bnder #',bnderUnlinked:'Not in Bnder yet (saving creates it)',close:'Close',create:'Create in Bnder',saved:'Saved',failed:'Failed'}};
const AGREE={agreed:['合意済み','ok'],request_unanswered:['依頼未回答','wait'],opinion_not_obtained:['意見未取得','wait'],not_consulted:['未相談','']};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>new Date().toLocaleDateString('sv-SE');
const daysBetween=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const badge=a=>{const x=AGREE[a]||[a,''];return `<span class="badge ${x[1]}">${esc(x[0])}</span>`};
const initial=name=>{const m=String(name).match(/[A-Za-z]+/);return m?m[0].slice(0,2).toUpperCase():String(name).slice(0,1)};
const personLink=name=>`<button class="linklike" title="${esc(name)}" onclick="event.stopPropagation();goMember(this.dataset.name)" data-name="${esc(name)}">${esc(name)}</button>`;
const people=t=>t.assignees.length
  ? t.assignees.map(a=>personLink(a.member)).join(' ')
  : `<button class="linklike muted" onclick="event.stopPropagation();setFilter('unassigned');goSection('board')">${T[LANG].unassigned}</button>`;
const dateLabel=t=>{
  if(!t.end_date) return `<span class="muted">${T[LANG].unknown}</span>`;
  const late=t.end_date<today();
  return `${esc(t.start_date||'')}〜<span class="${late?'overdue':''}">${esc(t.end_date)}</span>`;
};
const member=()=>$('#memberFilter').value;

// Lychee dashboard 今日のトピック: rank by severity, red/yellow tags.
function risks(t){
  const out=[]; let score=0;
  if(t.status==='done') return {score:0,tags:out};
  if(t.end_date&&t.end_date<today()){score+=100+Math.min(daysBetween(t.end_date,today()),60);out.push(['red',`${T[LANG].overdue} ${daysBetween(t.end_date,today())}日`]);}
  else if(t.end_date&&daysBetween(today(),t.end_date)<=7){score+=70-daysBetween(today(),t.end_date);out.push(['',`${T[LANG].dueSoon} ${esc(t.end_date)}`]);}
  if(!t.assignees.length){score+=30;out.push(['',T[LANG].unassigned]);}
  if(!t.end_date){score+=25;out.push(['',T[LANG].unknown]);}
  if(t.agreement&&t.agreement!=='agreed'){score+=20;out.push(['',T[LANG].noAgree]);}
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
    case 'noagree': return t.agreement&&t.agreement!=='agreed';
    case 'soon': return t.end_date&&t.end_date>=today()&&daysBetween(today(),t.end_date)<=7;
    default: return true;
  }
}
const visibleTickets=()=>{const m=member();return DATA.tickets.filter(t=>(!m||t.assignees.some(a=>a.member===m))&&passesFilter(t))};
function setFilter(f){FILTER=f;render();}
function flash(el){if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');}
function goSection(id){flash(document.getElementById(id));}
function goTicket(id){
  // If current member/filter hides the ticket, clear them so it can be shown.
  const t=DATA.tickets.find(x=>x.id===id);
  if(t&&!visibleTickets().some(x=>x.id===id)){FILTER='all';$('#memberFilter').value='';render();}
  flash(document.getElementById('ticket-'+id));
}
function goMember(name){
  const mf=$('#memberFilter');
  if([...mf.options].some(o=>o.value===name)){mf.value=name;render();}
  goSection('next');
}
function goProject(pid){
  if(!visibleTickets().some(x=>x.project_id===pid)){FILTER='all';$('#memberFilter').value='';render();}
  flash(document.getElementById('project-'+pid));
}
// Reminders/decisions have no stored ticket link; show keyword-overlap
// candidates only, labelled as candidates, never as confirmed relations.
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
    rel.map(({t})=>`<button class="linklike" onclick="goTicket(${t.id})">${esc(t.title)}</button>`).join(' / ')+'</div>';
};

function ticketRow(t,anchor=true){
  const proj=DATA.projects.find(p=>p.id===t.project_id);
  return `<div class="row"${anchor?` id="ticket-${t.id}"`:``}><div><div class="t"><button class="linklike" onclick="goTicket(${t.id})">${esc(t.title)}</button></div>
    <div class="meta">${proj?`<button class="linklike" onclick="goProject('${esc(proj.id)}')">${esc(proj.name)}</button> ・ `:''}${esc(t.area||'')}${t.deliverable?' / '+esc(t.deliverable):''} ・ ${people(t)}</div></div>
    <div class="right">${dateLabel(t)}<br>${badge(t.agreement)}<br><span class="badge">${esc(statusLabel(t.status))}</span> ${bnderTag(t)}<br><button class="linklike" onclick="openDetail(${t.id})">${T[LANG].edit}</button></div></div>`;
}
function topics(){
  const ranked=DATA.tickets.map(t=>({t,...risks(t)})).filter(x=>x.score>0)
    .sort((a,b)=>b.score-a.score).slice(0,5);
  if(!ranked.length) return `<p class="muted">${T[LANG].none}</p>`;
  return ranked.map(({t,tags})=>{
    const red=tags.some(([c])=>c==='red');
    return `<div class="topic ${red?'red':''}" onclick="goTicket(${t.id})" title="${esc(t.title)}"><div class="t">${esc(t.title)}</div>
      <div class="meta">${people(t)} ・ ${dateLabel(t)}</div>
      <div>${tags.map(([c,label])=>`<span class="tag ${c}">${esc(label)}</span>`).join('')}${badge(t.agreement)}</div></div>`;
  }).join('');
}
function board(list){
  const cols=[['overdue',T[LANG].colOverdue],['now',T[LANG].colNow],['later',T[LANG].colLater],['nodate',T[LANG].colNoDate]];
  return `<div class="board">`+cols.map(([key,label])=>{
    const cards=list.filter(t=>periodState(t)===key);
    return `<div class="col"><h4>${label} <span class="n">${cards.length}</span></h4>`+
      cards.map(t=>`<div class="kcard" onclick="goTicket(${t.id})" title="${esc(t.title)}"><div class="t">${esc(t.title)}</div>
        <div class="meta">${people(t)}</div>
        <div class="meta">${dateLabel(t)} ${badge(t.agreement)}</div></div>`).join('')+'</div>';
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
  return rows.map(([name,c])=>`<div class="load-row"><div>${name===T[LANG].unassigned?`<button class="linklike muted" onclick="setFilter('unassigned');goSection('board')">${esc(name)}</button>`:personLink(name)}</div>
    <div class="load-track"><div class="load-bar" style="width:${c.n/max*100}%"></div>${c.late?`<div class="load-late" style="left:${(c.n-c.late)/max*100}%;width:${c.late/max*100}%"></div>`:''}</div>
    <div>${c.n}${T[LANG].items}${c.late?` <span class="overdue">/${c.late}</span>`:''}</div></div>`).join('');
}
function timeline(list){
  const dated=list.filter(t=>t.end_date&&t.status!=='done');
  const dates=[...dated.flatMap(t=>[t.start_date,t.end_date]),...DATA.milestones.map(m=>m.date),today()].filter(Boolean).sort();
  if(!dated.length&&!DATA.milestones.length) return `<p class="muted">${T[LANG].none}</p>`;
  const min=dates[0],max=dates[dates.length-1];
  const pos=d=>Math.min(100,Math.max(0,(new Date(d)-new Date(min))/(new Date(max)-new Date(min)||1)*100));
  const todayLine=`<div class="g-today" style="left:${pos(today())}%"></div>`;
  const ticks=[0,.25,.5,.75,1].map(f=>{
    const d=new Date(new Date(min).getTime()+f*(new Date(max)-new Date(min)));
    return `<span style="left:${f*100}%">${d.toLocaleDateString('sv-SE').slice(5)}</span>`;
  }).join('');
  return `<div class="gantt"><p class="sub">${esc(min)} 〜 ${esc(max)}（赤線=${T[LANG].today}、◆=${T[LANG].milestone}、${T[LANG].elapsed}）</p>
   <div class="axis"><div></div><div class="ticks">${ticks}</div></div>`+
   dated.map(t=>{
     const s=t.start_date||t.end_date;
     const elapsed=Math.min(Math.max(pos(today())-pos(s),0),pos(t.end_date)-pos(s));
     return `<div class="g-row"><div><button class="linklike" onclick="goTicket(${t.id})">${esc(t.title)}</button></div>
     <div class="g-track">${todayLine}<div class="g-bar ${t.end_date<today()?'late':''}" title="${esc(t.title)} ${esc(s)}〜${esc(t.end_date)}" onclick="goTicket(${t.id})" style="left:${pos(s)}%;width:${Math.max(pos(t.end_date)-pos(s),1)}%"><div class="g-elapsed" style="width:${elapsed?elapsed/Math.max(pos(t.end_date)-pos(s),1)*100:0}%"></div></div></div></div>`;
   }).join('')+
   DATA.milestones.map(m=>`<div class="g-row"><div><button class="linklike" onclick="goProject('${esc(m.project_id)}')">◆ ${esc(m.name)} ${esc(m.date)}</button></div>
     <div class="g-track">${todayLine}<div class="g-ms clickable" title="${esc(m.name)}" onclick="goProject('${esc(m.project_id)}')" style="left:${pos(m.date)}%"></div></div></div>`).join('')+'</div>';
}


// ---- Bnder two-way sync: ticket detail / edit / create / delete ----
// Viewing is open; editing requires Discord login as a member of this
// circle's server (enforced by the API, mirrored here for the UI).
const canEdit=()=>!!(AUTH&&AUTH.authenticated&&AUTH.is_member_of_circle);
const statusLabel=s=>({todo:T[LANG].stTodo,open:T[LANG].stTodo,
  in_progress:T[LANG].stDoing,done:T[LANG].stDone}[s]||s||'');
const bnderTag=t=>t.bnder_task_id
  ? `<span class="badge ok">${T[LANG].bnderLinked}${esc(t.bnder_task_id)}</span>`
  : `<span class="badge">${T[LANG].bnderUnlinked}</span>`;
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
  if(res.ok){DATA=await res.json();AUTH=DATA.auth||AUTH;
    const mf=$('#memberFilter');const cur=mf.value;
    mf.innerHTML=`<option value="">${T[LANG].all}</option>`+DATA.members.map(x=>`<option>${esc(x)}</option>`).join('');
    mf.value=[...mf.options].some(o=>o.value===cur)?cur:'';}
  render();
}
async function syncBnder(btn){
  if(btn){btn.disabled=true;btn.textContent=T[LANG].syncing;}
  try{
    const circle=params.get('circle');
    const res=await fetch(API_BASE+'/api/bnder/sync?circle='+encodeURIComponent(circle),
      {credentials:'include'});
    const data=await res.json().catch(()=>({}));
    if(data.status!=='ok') throw new Error(data.detail||data.status);
    await reloadData();
  }catch(e){alert(T[LANG].failed+': '+e.message);render();}
}
function assigneeOptions(selectedIds){
  const roster=(DATA.member_roster||[]).filter(e=>e.discord_id);
  return roster.map(e=>`<option value="${esc(e.discord_id)}"${selectedIds.includes(String(e.discord_id))?' selected':''}>${esc(e.name)}</option>`).join('');
}
function ticketForm(t){
  const x=T[LANG], isNew=!t;
  t=t||{title:'',start_date:today(),end_date:'',status:'todo',
        agreement:'opinion_not_obtained',description:'',assignees:[]};
  const sel=(t.assignees||[]).map(a=>String(a.discord_id||'')).filter(Boolean);
  return `<form id="ticketForm" class="tform">
    <label>${x.title}<input name="title" required maxlength="1250" value="${esc(t.title)}"></label>
    <div class="tform-grid">
      <label>${x.status}<select name="status">
        ${[['todo',x.stTodo],['in_progress',x.stDoing],['done',x.stDone]]
          .map(([v,l])=>`<option value="${v}"${(t.status===v||(v==='todo'&&t.status==='open'))?' selected':''}>${l}</option>`).join('')}
      </select></label>
      <label>${x.start}<input type="date" name="start_date" value="${esc(t.start_date||'')}"></label>
      <label>${x.end}<input type="date" name="end_date" value="${esc(t.end_date||'')}"></label>
      <label>${x.agreement}<select name="agreement">
        ${Object.entries(AGREE).map(([v,[l]])=>`<option value="${v}"${t.agreement===v?' selected':''}>${esc(l)}</option>`).join('')}
      </select></label>
    </div>
    <label>${x.assignees}<select name="assignees" multiple size="7">${assigneeOptions(sel)}</select></label>
    <label>${x.description}<textarea name="description" rows="3" maxlength="2000">${esc(t.description||'')}</textarea></label>
    ${canEdit()
      ? `<div class="tform-actions"><button type="submit" class="primary">${isNew?x.create:x.save}</button>
         ${isNew?'':`<button type="button" class="danger" onclick="deleteTicket(${t.id})">${x.del}</button>`}
         <button type="button" onclick="closeDetail()">${x.close}</button></div>`
      : `<p class="muted">${x.loginToEdit}</p>
         <div class="tform-actions"><button type="button" onclick="closeDetail()">${x.close}</button></div>`}
    <p id="formResult" class="muted"></p>
  </form>`;
}
function openDetail(id){
  const t=DATA.tickets.find(x=>x.id===id);
  if(!t) return;
  const d=$('#detail');
  d.innerHTML=`<div class="detail-head"><h2>${esc(t.title)}</h2>
    <p class="meta">${bnderTag(t)} <span class="badge">${esc(statusLabel(t.status))}</span> ${badge(t.agreement)}</p></div>`
    +ticketForm(t);
  d.showModal();
  const f=$('#ticketForm');
  f.onsubmit=async ev=>{ev.preventDefault();await saveTicket(id,f);};
}
function openNew(){
  const d=$('#detail');
  d.innerHTML=`<div class="detail-head"><h2>${T[LANG].newTicket}</h2></div>`+ticketForm(null);
  d.showModal();
  const f=$('#ticketForm');
  f.onsubmit=async ev=>{ev.preventDefault();await saveTicket(null,f);};
}
function closeDetail(){const d=$('#detail');if(d.open)d.close();}
async function saveTicket(id,f){
  const fd=new FormData(f);
  const payload={title:fd.get('title'),status:fd.get('status'),
    start_date:fd.get('start_date')||null,end_date:fd.get('end_date')||null,
    agreement:fd.get('agreement'),description:fd.get('description')||'',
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

// Discord login: API identifies the visitor from the session cookie.
// Logged-in circle members land on their personal dashboard first;
// the everyone view stays one click away.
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
  vt.style.display=AUTH.member_name?'':'none';
}
async function logout(){
  try{await fetch(API_BASE+'/auth/logout',{method:'POST',credentials:'include'});}catch(e){}
  location.reload();
}
function setView(v){
  VIEW=v;
  const mf=$('#memberFilter');
  mf.value=(v==='mine'&&AUTH&&AUTH.member_name)?AUTH.member_name:'';
  render();
}

function loginBanner(){
  if(AUTH&&AUTH.authenticated) return '';
  const t=T[LANG], circle=params.get('circle');
  const btn=(AUTH&&AUTH.login_enabled)
    ? `<a class="loginbtn" href="${esc(API_BASE+'/auth/login?circle='+encodeURIComponent(circle||'')+'&return_to='+encodeURIComponent(location.href))}">${t.login}</a>`
    : `<span class="muted">${t.loginPending}</span>`;
  return `<section class="card personal"><h2>${t.loginHint}</h2><p>${btn}</p></section>`;
}
function membersCard(){
  const t=T[LANG], roster=DATA.member_roster||DATA.members.map(n=>({name:n}));
  if(!roster.length) return '';
  const me=AUTH&&AUTH.member_name;
  return `<section class="card" id="members"><h2>${t.members}（${roster.length}）</h2>`
    +'<p class="memberline">'
    +roster.map(e=>personLink(e.name)+(me&&e.name===me?` <span class="badge ok">${t.you}</span>`:'')).join('<span class="sep">/</span>')
    +'</p></section>';
}
function personalCard(){
  if(VIEW!=='mine'||!AUTH||!AUTH.member_name) return '';
  const t=T[LANG], me=AUTH.member_name;
  const myTickets=DATA.tickets.filter(x=>x.assignees.some(a=>a.member===me))
    .sort((a,b)=>(a.end_date||'9999')<(b.end_date||'9999')?-1:1);
  const next=myTickets.slice(0,3);
  const waitingMe=DATA.reminders.filter(r=>
    ['request_unanswered','opinion_not_obtained'].includes(r.state)
    && ((r.note||'')+(r.title||'')).includes(me));
  return `<section class="card personal" id="personal"><h2>${t.myDash}（${esc(me)}）</h2>
    <h3>${t.next}</h3>${next.map(x=>ticketRow(x,false)).join('')||`<p class="muted">${t.none}</p>`}
    <div class="signal">
      <button onclick="signal('Going fine')">Going fine</button>
      <button onclick="signal('Might be late')">Might be late</button>
      <button onclick="signal('Stuck, need help')">Stuck, need help</button>
    </div><p id="signalResult" class="muted"></p>
    <h3>${t.myTickets}（${myTickets.length}）</h3>
    ${myTickets.map(x=>ticketRow(x,false)).join('')||`<p class="muted">${t.none}</p>`}
    <h3>${t.myWaiting}（${waitingMe.length}）</h3>
    ${waitingMe.map(r=>`<div class="row"><div><div class="t">${esc(r.title)}</div><div class="meta">${esc(r.note||'')}</div>${relatedLinks(r.title+' '+(r.note||''))}</div><div class="right">${badge(r.state)}</div></div>`).join('')||`<p class="muted">${t.none}</p>`}
  </section>`;
}
function render(){
  const t=T[LANG], list=visibleTickets();
  const overdue=DATA.tickets.filter(x=>periodState(x)==='overdue');
  const waiting=DATA.reminders.filter(r=>['request_unanswered','opinion_not_obtained'].includes(r.state));
  const m=member();
  const mine=m?DATA.tickets.filter(x=>x.assignees.some(a=>a.member===m))
    .sort((a,b)=>(a.end_date||'9999')<(b.end_date||'9999')?-1:1).slice(0,3):[];
  const filters=[['all',t.fAll],['overdue',t.fOverdue],['soon',t.fSoon],['unassigned',t.fUnassigned],['nodate',t.fNoDate],['noagree',t.fNoAgree]];
  $('#circleName').textContent=LANG==='en'?(DATA.circle_name.name_en||DATA.circle_name.name):DATA.circle_name.name;
  renderAuth();
  $('#app').innerHTML=`${loginBanner()}${personalCard()}
  <div class="syncbar"><button class="syncbtn" onclick="syncBnder(this)">${t.sync}</button>
  ${DATA.bnder_sync&&DATA.bnder_sync.status==='ok'?`<span class="muted">${t.synced}（Bnder ${DATA.bnder_sync.bnder_tasks}${t.items}）</span>`:''}
  ${canEdit()?`<button class="syncbtn" onclick="openNew()">${t.newTicket}</button>`:''}</div>
  <nav class="nav">${[['topics',t.topics],['timeline',t.timeline],['board',t.board],['work',t.work],['next',t.next],['load',t.load],['waiting',t.waiting],['decisions',t.decisions]].map(([id,label])=>`<button onclick="goSection('${id}')">${label}</button>`).join('')}</nav>
  <section class="stats">
    <button class="stat" onclick="setFilter('all');goSection('board')"><b>${DATA.tickets.length}</b><span>${t.tickets}</span></button>
    <button class="stat ${overdue.length?'alert':''}" onclick="setFilter('overdue');goSection('board')"><b>${overdue.length}</b><span>${t.overdue}</span></button>
    <button class="stat" onclick="goSection('waiting')"><b>${waiting.length}</b><span>${t.waiting}</span></button>
    <button class="stat" onclick="goSection('decisions')"><b>${DATA.decisions.length}</b><span>${t.decisions}</span></button>
  </section>
  <section class="card" id="topics"><h2>${t.topics}</h2><p class="sub">${t.topicsSub}</p>${topics()}</section>
  <div class="chips">${filters.map(([f,label])=>`<button class="chip ${FILTER===f?'on':''}" onclick="setFilter('${f}')">${label}</button>`).join('')}</div>
  <div class="grid">
   <div>
    <section class="card" id="timeline"><h2>${t.timeline}</h2>${timeline(list)}</section>
    <section class="card" id="board"><h2>${t.board}</h2><p class="sub">${t.boardSub}</p>${board(list)}</section>
    <section class="card" id="work"><h2>${t.work}</h2>
    ${DATA.projects.map(p=>{
      const ts=list.filter(x=>x.project_id===p.id);
      if(!ts.length) return '';
      return `<h3 id="project-${esc(p.id)}"><button class="linklike" onclick="goSection('timeline')">${esc(p.name)}</button> <span class="badge">${p.kind==='continuous'?'継続':'通常'}</span> <span class="muted">${ts.length}${t.items}</span></h3>`+ts.map(ticketRow).join('');
    }).join('')||`<p class="muted">${t.none}</p>`}
    </section>
   </div>
   <div>
    <section class="card next" id="next"><h2>${t.next}</h2>
      ${m?`<p class="sub">${esc(m)}</p>`+mine.map(x=>ticketRow(x,false)).join('')+
        `<div class="signal">
           <button onclick="signal('Going fine')">Going fine</button>
           <button onclick="signal('Might be late')">Might be late</button>
           <button onclick="signal('Stuck, need help')">Stuck, need help</button>
         </div><p id="signalResultNext" class="muted"></p>`
        :`<p class="muted">${t.pick}</p>`}
    </section>
    <section class="card" id="load"><h2>${t.load}</h2><p class="sub">${t.loadSub}</p>${workload()}</section>
    ${membersCard()}
    <section class="card" id="waiting"><h2>${t.waiting}（${waiting.length}）</h2>
      ${waiting.map(r=>`<div class="row"><div><div class="t">${esc(r.title)}</div><div class="meta">${esc(r.note||'')}</div>${relatedLinks(r.title+' '+(r.note||''))}</div><div class="right">${badge(r.state)}</div></div>`).join('')||`<p class="muted">${t.none}</p>`}
    </section>
    <section class="card" id="decisions"><h2>${t.decisions}（${DATA.decisions.length}）</h2>
      <p class="sub">共同決定は誰か個人の未完了タスクにしない。</p>
      ${DATA.decisions.map(d=>`<div class="row"><div><div class="t">${esc(d.title)}</div>${relatedLinks(d.title)}</div></div>`).join('')||`<p class="muted">${t.none}</p>`}
    </section>
    <section class="card"><h2>${t.reminders}（${DATA.reminders.length}）</h2>
      <details><summary>一覧を開く</summary>
      ${DATA.reminders.map(r=>`<div class="row"><div><div class="t">${esc(r.title)}</div><div class="meta">${esc(r.note||'')}</div>${relatedLinks(r.title+' '+(r.note||''))}</div><div class="right">${badge(r.state)}</div></div>`).join('')}
      </details>
    </section>
   </div>
  </div>`;
}
async function signal(s){
  const circle=params.get('circle');
  await fetch(API_BASE+'/api/signal?circle='+encodeURIComponent(circle),{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({member:member()||(AUTH&&AUTH.member_name)||'',signal:s})});
  document.querySelectorAll('#signalResult,#signalResultNext').forEach(el=>el.textContent=T[LANG].signalSent+': '+s);
}
(async()=>{
  $('#lang').value=LANG;
  const circle=params.get('circle');
  if(!circle){$('#app').innerHTML='<div class="card"><h2>サークルを指定してください</h2><p class="muted">URLに ?circle=&lt;数字ID&gt; を付けて開いてください。</p></div>';return;}
  try{
    const res=await fetch(API_BASE+'/api/dashboard?circle='+encodeURIComponent(circle),{credentials:'include'});
    if(!res.ok) throw new Error(res.status);
    DATA=await res.json();
  }catch(e){
    $('#app').innerHTML='<div class="card"><h2>読み込めませんでした</h2><p class="muted">サークルIDと通信を確認してください。</p></div>';return;
  }
  const mf=$('#memberFilter');
  mf.innerHTML=`<option value="">${T[LANG].all}</option>`+DATA.members.map(x=>`<option>${esc(x)}</option>`).join('');
  AUTH=DATA.auth||null;
  mf.onchange=()=>{VIEW=(AUTH&&AUTH.member_name&&mf.value===AUTH.member_name)?'mine':'all';render();};
  $('#viewMine').onclick=()=>setView('mine');
  $('#viewAll').onclick=()=>setView('all');
  if(AUTH&&AUTH.authenticated&&AUTH.member_name&&AUTH.is_member_of_circle){
    VIEW='mine'; mf.value=AUTH.member_name;
  }
  $('#lang').onchange=e=>{LANG=e.target.value;
    const u=new URL(location.href);u.searchParams.set('lang',LANG);history.replaceState(null,'',u);render();};
  render();
})();
