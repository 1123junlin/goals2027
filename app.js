const $=s=>document.querySelector(s), esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k){try{return localStorage.getItem('bingo27.'+k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem('bingo27.'+k):localStorage.setItem('bingo27.'+k,v)}catch(e){}}};
let token=store.get('token'), S={owner:false,records:[],rewards:[]}, C, view='board', ready=false;
try{const c=JSON.parse(store.get('cache'));if(c&&(!c.owner||token)){S=c;ready=true}}catch(e){}
const byId=id=>id==='event'?EVENT:GOALS.find(g=>g.id===id), G=GOALS.map((g,i)=>[g,i]);
const uid=()=>Date.now().toString(36)+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(36).padStart(2,'0')).join('');
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const START='2026-12-15',END='2027-12-31';
const defDate=()=>{const t=today();return t<START?START:t>END?END:t};
const maxDate=defDate;
const monthName=d=>(d<'2027'?'2026 年 ':'')+(+d.slice(5,7))+' 月';
const fmt=d=>{const [,m,x]=String(d).split('-');return `${+m} 月 ${+x} 日`};

async function api(body){
  let r;
  try{r=await fetch(API_URL,body?{method:'POST',body:JSON.stringify({...body,token})}:{});r=await r.json()}
  catch(e){throw new Error('連線失敗，請確認網路後再試一次')}
  if(!r.ok){if(r.error==='LOGIN'){logout();throw new Error('登入已過期，請重新登入')}throw new Error(r.error)}
  return r;
}
function apply(s){S={owner:s.owner,records:s.records,rewards:s.rewards,bodyGoal:s.bodyGoal,moneyDone:s.moneyDone};ready=true;store.set('cache',JSON.stringify(S));render()}
async function load(){
  try{const s=await api(token?{action:'state'}:null);if(token&&!s.owner){token=null;store.set('token',null)}apply(s)}
  catch(e){notice(ready?'目前連不上雲端，先顯示上次的資料。':'讀取失敗：'+e.message)}
}
function logout(){token=null;store.set('token',null);store.set('cache',null);Object.keys(pcache).forEach(k=>delete pcache[k]);try{caches.delete('bingo27-photos')}catch(e){}S={...S,owner:false,bodyGoal:undefined,rewards:[],records:S.records.filter(r=>!KIND[r.goal]).map(r=>({id:r.id,goal:r.goal,date:byId(r.goal).per?r.date:'',done:r.done,skill:r.skill}))};render()}
function notice(t){const n=$('#notice');n.hidden=!t;n.textContent=t||''}
let tt;function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3000)}

/* ---------- 畫面 ---------- */
const smallUsed=()=>S.rewards.filter(r=>r.type==='small').length;
const vouchers=()=>Math.max(0,Math.floor(C.pts/RULE.voucher)-smallUsed());
const goalText=g=>g.body&&S.bodyGoal?S.bodyGoal:g.full;
/* 健身格把還沒滿 3 次的週也算進上色比例；收入格依金額上色 */
function ratio(g){
  if(g.money)return Math.min(1,money(C.by[g.id])/g.money);
  if(!g.per)return C.count[g.id]/g.n;
  return Math.min(1,Object.values(weeks(C.by[g.id])).reduce((a,x)=>a+Math.min(x.size,g.per)/g.per,0)/g.n);
}
const cap=g=>g.n>1?`${C.count[g.id]}/${g.n}`:C.count[g.id]?'完成':g.money&&S.owner&&money(C.by[g.id])?Math.floor(ratio(g)*100)+'%':'未完成';
function render(){
  C=calc(S.records,S.moneyDone);
  $('#who').textContent=S.owner?'登出':'登入';
  notice(ready?'':'讀取中…');
  $('#pts').textContent=C.pts.toLocaleString();
  const v=vouchers(),left=RULE.voucher-C.pts%RULE.voucher;
  $('#nextText').textContent=v&&S.owner?`有 ${v} 個小獎可以兌換`:`再 ${left} 分得到小獎`;
  $('#nextBar').style.width=(C.pts%RULE.voucher)/RULE.voucher*100+'%';
  $('#facts').innerHTML=`<li>完成 <b>${C.doneN}</b>/25 格</li><li>連線 <b>${C.lines.length}</b> 條</li>`;
  const lined=new Set(C.lines.flat());
  if(!$('#board').children.length)$('#board').innerHTML=G.map(([g,i])=>`<button type="button" class="cell" data-g="${g.id}" style="--tint:${g.bg}"><span class="lay grey">${g.svg}</span><span class="lay col">${g.svg}</span><span class="cap"></span></button>`).join('');
  G.forEach(([g,i])=>{
    const el=$('#board').children[i],c=C.count[g.id],p=C.done[i]?1:ratio(g);
    el.querySelector('.col').style.clipPath=`inset(${(1-p)*100}% 0 0 0)`;
    el.querySelector('.cap').innerHTML=esc(g.name)+`<small>${cap(g)}</small>`;
    el.classList.toggle('lined',lined.has(i));
    const st=el.querySelector('.stamp');
    if(C.done[i]&&!st)el.insertAdjacentHTML('beforeend','<span class="stamp" aria-hidden="true">達</span>');
    if(!C.done[i]&&st)st.remove();
    el.setAttribute('aria-label',`${g.full}，${c}/${g.n}`);
  });
  $('#hint').textContent=S.owner?'點任一格就能打卡':'這裡公開的是進度，打卡內容只有本人看得到';
  renderLog();renderEvent();renderSmall();renderReward();
}
function photoTag(r,g){
  if(!r.photo)return `<span class="ph" style="--tint:${g.bg}">${g.svg}</span>`;
  return `<button type="button" class="ph" data-photo="${esc(r.id)}" aria-label="放大照片"><img alt="${esc(r.title||g.name)}" data-r="${esc(r.id)}"></button>`;
}
function recHTML(r,inSheet){
  const g=byId(r.goal);if(!g)return'';
  return `<div class="rec">${photoTag(r,g)}<div class="tx"><b>${esc(r.title||g.name)}</b>
  <p class="sub">${fmt(r.date)}${inSheet?'':'，'+esc(g.name)}${r.value?(g.money?`，${(+r.value).toLocaleString()} 元`:`，${esc(r.value)} 公斤`):''}${g.body&&r.done?'，達標':''}</p>
  ${r.note?`<p class="note">${esc(r.note)}</p>`:''}${S.owner?`<button type="button" class="link" data-edit="${esc(r.id)}">修改</button><button type="button" class="link" data-del="${esc(r.id)}">刪除</button>`:''}</div></div>`;
}
const sorted=a=>[...a].sort((x,y)=>y.date.localeCompare(x.date)||y.id.localeCompare(x.id));
function renderLog(){
  const rs=sorted(S.records.filter(r=>r.goal!=='event'&&!KIND[r.goal]));let m='',h='';
  rs.forEach(r=>{const k=r.date.slice(0,7);if(k!==m){m=k;h+=`<p class="month">${monthName(r.date)}</p>`}h+=recHTML(r)});
  $('#log').innerHTML=h||`<p class="empty">還沒有打卡紀錄。${S.owner?'<br>回到賓果，點一格開始第一次打卡。':''}</p>`;
  photos($('#log'));
}
function renderEvent(){
  const rs=sorted(S.records.filter(r=>r.goal==='event'));let m='',h='';
  rs.forEach(r=>{const [,mm,dd]=r.date.split('-'),k=r.date.slice(0,7);if(k!==m){if(m)h+='</ol>';m=k;h+=`<p class="month">${monthName(r.date)}</p><ol class="line">`}
    h+=`<li><p class="day">${+mm}/${+dd}</p><h3>${esc(r.title)}</h3>
    ${r.photo?`<button type="button" class="pic" data-photo="${esc(r.id)}" aria-label="放大照片"><img alt="${esc(r.title)}" data-r="${esc(r.id)}" data-w="1000"></button>`:''}
    ${r.note?`<p class="note">${esc(r.note)}</p>`:''}${S.owner?`<button type="button" class="link" data-edit="${esc(r.id)}">修改</button><button type="button" class="link" data-del="${esc(r.id)}">刪除</button>`:''}</li>`});
  $('#event').innerHTML=`<h2>2027 重要大記事</h2>${S.owner?'<button type="button" class="btn" data-new="event" style="margin:0 0 6px">新增大記事</button>':''}${h?h+'</ol>':`<p class="empty">還沒有大記事。${S.owner?'<br>值得記住的事發生時，就來這裡寫一筆。':''}</p>`}`;
  photos($('#event'));
}
/* ---------- 幸運/感謝：只有本人看得到，不計分 ---------- */
let sEdit=null;
const dayOpen={}; // 手動展開或收合過的日期；其餘只展開今天
const sf=$('#s-form'),sKind=()=>sf.elements.kind.value;
let sData=null,sPos=null;
/* 表單裡的照片：src 是新照片，rec 是修改中的紀錄，都沒有就清空 */
function sPhoto(src,rec){
  const shot=sf.querySelector('.shot');shot.querySelectorAll('span,img,em').forEach(x=>x.remove());sData=src||null;sPos=null;$('#s-f').value='';
  if(!src&&!(rec&&rec.photo)){shot.classList.remove('has');sf.querySelector('.tune').hidden=true;shot.insertAdjacentHTML('afterbegin','<span>加照片<small>（可不放）</small></span>');return}
  shot.insertAdjacentHTML('afterbegin',src?`<img alt="照片預覽" src="${src}"><em>換一張</em>`:`<img alt="目前的照片" data-r="${esc(rec.id)}" data-w="800"><em>換一張</em>`);
  if(!src)photos(shot);sPos=tuner(sf,src?FIT:rec.pos,()=>{});
}
function sLabel(){const k=KIND[sKind()];$('#s-l').textContent=k.ask;$('#s-t').placeholder=k.ph}
function sReset(){const k=sKind();sEdit=null;sf.reset();sPhoto();sf.elements.kind.value=k;$('#s-d').value=defDate();$('#s-x').hidden=true;sf.querySelector('.btn').textContent='記下來';sf.querySelector('.err').hidden=true;sLabel()}
function renderSmall(){
  ['log','event','small'].forEach(k=>document.querySelector(`.tabs [data-v=${k}]`).hidden=!S.owner);
  if(!S.owner&&!['board','reward'].includes(view))show('board');
  if(!S.owner){$('#small').innerHTML='';$('#s-sum').textContent='';return}
  $('#s-d').min=START;$('#s-d').max=maxDate();if(!$('#s-d').value)$('#s-d').value=defDate();
  const rs=sorted(S.records.filter(r=>KIND[r.goal])),t=defDate(),n=k=>rs.filter(r=>r.date===t&&r.goal===k).length;let d='',h='';
  $('#s-sum').textContent=`今天記了 ${n('lucky')} 件☘️幸運、${n('thanks')} 件❤️感謝`;
  rs.forEach(r=>{if(r.date!==d){if(d)h+='</ul></details>';d=r.date;const c=k=>rs.filter(x=>x.date===d&&x.goal===k).length,a=c('lucky'),b=c('thanks');
    h+=`<details class="day-box" data-day="${esc(d)}" ${dayOpen[d]??(d===t)?'open':''}><summary><span>${d<'2027'?'2026 年 ':''}${fmt(d)}（${'日一二三四五六'[new Date(d+'T00:00:00Z').getUTCDay()]}）</span><span class="cnt">${a?`☘️${a}`:''} ${b?`❤️${b}`:''}</span></summary><ul class="small">`}
    h+=`<li class="${r.goal}"><span class="tag">${KIND[r.goal].name}</span><p class="note">${esc(r.title)}</p>${r.photo?`<button type="button" class="pic" data-photo="${esc(r.id)}" aria-label="放大照片"><img alt="${esc(r.title)}" data-r="${esc(r.id)}" data-w="1000"></button>`:''}<button type="button" class="link" data-sedit="${esc(r.id)}">修改</button><button type="button" class="link" data-sdel="${esc(r.id)}">刪除</button></li>`});
  $('#small').innerHTML=h?h+'</ul></details>':'<p class="empty">還沒有紀錄。<br>一杯剛好的咖啡、一句謝謝，都可以記。</p>';
  document.querySelectorAll('#small .day-box[open]').forEach(photos); // 收合的日期等展開才讀照片
}
$('#small').addEventListener('click',e=>{const s=e.target.closest('summary');if(s){const box=s.parentNode;dayOpen[box.dataset.day]=!box.open;if(!box.open)photos(box)}});
$('#s-f').onchange=async e=>{const file=e.target.files[0];if(!file||busy)return;const er=sf.querySelector('.err');er.hidden=true;try{sPhoto(await shrink(file))}catch(x){er.hidden=false;er.textContent=x.message}};
sf.addEventListener('change',e=>{if(e.target.name==='kind')sLabel()});
$('#s-x').onclick=sReset;
sf.onsubmit=async e=>{e.preventDefault();if(busy)return;
  const er=sf.querySelector('.err'),bad=x=>{er.hidden=false;er.textContent=x},t=$('#s-t').value.trim(),date=$('#s-d').value,b=sf.querySelector('.btn');
  if(!t){bad('請先寫下內容');return $('#s-t').focus()}
  if(!date||date<START||date>maxDate())return bad('日期請選 2026/12/15 到今天之間');
  if(!sf.dataset.id)sf.dataset.id=uid();
  busy=true;b.disabled=true;b.textContent='儲存中…';er.hidden=true;const ed=sEdit,pic=sData,rid=ed||sf.dataset.id;
  try{const s=await api({action:'save',record:{id:rid,goal:sKind(),date,title:t,done:true,private:true,photoData:pic?pic.split(',')[1]:undefined,pos:sPos?sPos():''}});if(pic)pcache[rid]=pic;busy=false;delete sf.dataset.id;dayOpen[date]=true;sReset();apply(s);toast(ed?'已修改':'記下來了')}
  catch(x){busy=false;b.textContent='再試一次';bad(x.message+(x.message.includes('連線')?'。你寫的內容還在。':''))}
  b.disabled=false;
};
sLabel();
function renderReward(){
  const v=vouchers(),used=S.rewards,trip=used.find(r=>r.type==='trip'),open=C.pts>=RULE.trip,plane=byId('abroad').svg;
  $('#reward').innerHTML=`<h2>獎勵</h2>
  <section class="panel trip ${open||trip?'':'lock'}"><div class="row">${plane}<div><h3>大獎：一趟出國</h3><p class="sub">${trip?`${fmt(trip.date)}已兌換`:open?'已經解鎖了，出發吧':`再 ${(RULE.trip-C.pts).toLocaleString()} 分解鎖`}</p></div></div>
  <div class="bar"><i style="width:${Math.min(100,C.pts/RULE.trip*100)}%"></i></div><p class="sub">${C.pts.toLocaleString()} / ${RULE.trip.toLocaleString()} 分</p>
  ${S.owner&&open&&!trip?'<button type="button" class="btn" data-trip>兌換出國</button>':''}</section>
  <section class="panel"><h3>小獎：三選一</h3><p class="sub">每累積 ${RULE.voucher} 分得到一次，積分不會扣掉。</p>
  ${S.owner?`<p style="margin-top:12px">現在可以兌換 <span class="big">${v}</span> 次</p>`:''}
  <div class="treats">${TREATS.map((t,i)=>`<button type="button" data-treat="${i}" ${S.owner&&v?'':'disabled'}>${t.svg}${t.name}</button>`).join('')}</div></section>
  ${S.owner?`<section class="panel"><h3>兌換紀錄</h3>${used.length?sorted(used).map(r=>`<div class="rec"><div class="tx"><b>${esc(r.name)}</b><p class="sub">${fmt(r.date)}</p></div>${S.owner?`<button type="button" class="link" data-unr="${esc(r.id)}">取消兌換</button>`:''}</div>`).join(''):'<p class="sub">還沒有兌換過。</p>'}</section>`:''}
  <section class="panel"><h3>怎麼得分</h3><table class="rules">
  <tr><td>累積型目標，每前進一次</td><td>+${RULE.each}</td></tr><tr><td>累積型目標全部達成</td><td>+${RULE.finish}</td></tr>
  <tr><td>單次型目標完成</td><td>+${RULE.single}</td></tr><tr><td>連成一條線（橫、直、斜）</td><td>+${RULE.line}</td></tr><tr><td>25 格全滿</td><td>+${RULE.full}</td></tr><tr><td>記一則大記事</td><td>+${RULE.event}</td></tr></table></section>`;
}

/* ---------- 照片 ---------- */
/* 照片都不公開，要帶登入資訊向後端拿。看得到才讀、一次最多 3 張，讀過的存在這台裝置 */
const pcache={},waiting=[];let running=0;
function queue(job){return new Promise((ok,no)=>{waiting.push([job,ok,no]);pump()})}
function pump(){while(running<3&&waiting.length){const [job,ok,no]=waiting.shift();running++;job().then(ok,no).finally(()=>{running--;pump()})}}
const disk=()=>window.caches?caches.open('bingo27-photos').catch(()=>null):Promise.resolve(null);
async function photoData(r){
  if(pcache[r.id])return pcache[r.id];
  const k='photo/'+r.photo,d=await disk(),hit=d&&await d.match(k).catch(()=>null);
  if(hit)return pcache[r.id]=await hit.text();
  const u='data:image/jpeg;base64,'+(await queue(()=>api({action:'photo',id:r.id}))).data;
  if(d)d.put(k,new Response(u)).catch(()=>{});
  return pcache[r.id]=u;
}
const fill=im=>{const r=S.records.find(x=>x.id===im.dataset.r);if(!r)return;photoData(r).then(u=>im.src=u).catch(()=>im.alt='照片讀取失敗')};
const seen=window.IntersectionObserver?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seen.unobserve(e.target);fill(e.target)}}),{rootMargin:'300px'}):null;
function photos(root){root.querySelectorAll('img[data-r]').forEach(im=>{
  const r=S.records.find(x=>x.id===im.dataset.r);if(!im.closest('.view'))place(im,parsePos(r.pos));
  if(pcache[r.id])im.src=pcache[r.id];else if(seen)seen.observe(im);else fill(im);
})}
/* 照片位置：x、y 是 0–100 的焦點，z 是放大倍數；原圖不裁切 */
const FIT='999,999,1'; // 特殊值：整張完整顯示，空白處補白底；新照片預設用這個
const parsePos=s=>{if(s===FIT)return{x:50,y:50,z:1,fit:true};const a=String(s||'').split(',').map(Number);return a.length===3&&a.every(isFinite)?{x:Math.min(100,a[0]),y:Math.min(100,a[1]),z:Math.min(3,Math.max(1,a[2]))}:{x:50,y:50,z:1}};
function place(im,p){im.style.objectFit=p.fit?'contain':'';im.style.background=p.fit?'#fff':'';if(p.fit){im.style.objectPosition=im.style.transformOrigin='50% 50%';im.style.transform='';return}im.style.objectPosition=im.style.transformOrigin=`${p.x}% ${p.y}%`;im.style.transform=p.z>1?`scale(${p.z})`:''}
function tuner(f,init,onmove){
  const shot=f.querySelector('.shot'),im=shot.querySelector('img'),zr=f.querySelector('#f-z'),p=parsePos(init),pts=new Map(),lim=(v,a,b)=>Math.min(b,Math.max(a,v));
  let gap=0;
  shot.classList.add('has');f.querySelector('.tune').hidden=false;im.draggable=false;im.tabIndex=0;zr.value=p.z;place(im,p);
  const fb=f.querySelector('.fit'),hint=f.querySelector('.tune .sub'),showFit=()=>{fb.setAttribute('aria-pressed',!!p.fit);zr.disabled=!!p.fit;shot.classList.toggle('whole',!!p.fit);hint.textContent=p.fit?'整張顯示並補白底，再按一次可裁切':'按住照片拖曳，調整上下左右'};
  showFit();fb.onclick=()=>{p.fit=!p.fit;place(im,p);showFit();onmove()};
  const slack=()=>{const F=shot.clientWidth,s=F/Math.min(im.naturalWidth,im.naturalHeight)*p.z;return [im.naturalWidth*s-F,im.naturalHeight*s-F]};
  const zoom=z=>{if(p.fit)return;p.z=lim(z,1,3);zr.value=p.z;place(im,p);onmove()};
  const move=(dx,dy)=>{if(!im.naturalWidth||p.fit)return;
    let [a,b]=slack();
    /* 這個方向沒有多餘畫面時，稍微放大才移得動 */
    if((Math.abs(dx)>Math.abs(dy)?a:b)<2&&p.z<1.25){zoom(1.25);[a,b]=slack()}
    if(a>1)p.x=lim(p.x-dx/a*100,0,100);if(b>1)p.y=lim(p.y-dy/b*100,0,100);place(im,p);onmove()};
  const dist=()=>{const [m,n]=[...pts.values()];return Math.hypot(m.x-n.x,m.y-n.y)};
  im.onpointerdown=e=>{e.preventDefault();im.focus({preventScroll:true});im.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2)gap=dist()};
  im.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;
    if(pts.size===1&&Math.hypot(dx,dy)<2)return;
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1)move(dx,dy);else if(pts.size===2){const d=dist();if(gap)zoom(p.z*d/gap);gap=d}};
  im.onpointerup=im.onpointercancel=e=>{pts.delete(e.pointerId);gap=0};
  im.onkeydown=e=>{const k={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(k){e.preventDefault();move(...k)}};
  zr.oninput=()=>zoom(+zr.value);
  return()=>p.fit?FIT:`${+p.x.toFixed(1)},${+p.y.toFixed(1)},${+p.z.toFixed(2)}`;
}
function shrink(file){return new Promise((ok,no)=>{
  const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.82))};
  im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('這張照片的格式無法讀取，請換一張或直接拍照'))};im.src=u;
})}

/* ---------- 對話框 ---------- */
const sheet=$('#sheet'),askD=$('#ask');
function openSheet(h,tint){sheet.innerHTML=`<div class="in" style="--tint:${tint||'#EDF4F6'}">${h}</div>`;if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
const head=(g,t,s)=>`<div class="top"><div class="ico">${g.svg}</div><div><h3>${esc(t)}</h3><p class="sub">${esc(s)}</p></div><button type="button" class="x" data-close aria-label="關閉">×</button></div>`;
let dirty=false;
function tryClose(){if(!dirty)return sheet.close();ask('還沒儲存，要放棄這次的內容嗎？','放棄',true).then(y=>{if(y){dirty=false;sheet.close()}})}
sheet.addEventListener('cancel',e=>{e.preventDefault();if(!busy)tryClose()});
sheet.addEventListener('click',e=>{if(e.target===sheet&&!busy)tryClose()});
let busy=false;
function ask(q,yes,red){return new Promise(ok=>{
  askD.className='ask';askD.innerHTML=`<p>${esc(q)}</p><button type="button" class="btn ${red?'red':''}" data-y>${esc(yes)}</button><button type="button" class="btn alt" data-n>取消</button>`;
  let a=false;askD.onclick=e=>{if(e.target.closest('[data-y]'))a=true;if(e.target.closest('button')||e.target===askD)askD.close()};askD.onclose=()=>ok(a);askD.showModal();
})}
function detail(id){
  const g=byId(id),c=C.count[id],i=GOALS.indexOf(g),rs=sorted(C.by[id]);let extra='';
  dirty=false;
  if(g.per){const w=weekOf(defDate()),n=(weeks(rs)[w]||new Set()).size;extra=g.per===1?`<p class="sub">${n?'本週已經打卡了。':'整週都沒喝，週末來打一次卡。'}兌換小獎的那一杯不算破戒。</p>`:`<p class="sub">本週已去 ${n} 次，滿 ${g.per} 次就完成這一週。同一天只算一次。</p>`}
  if(g.money&&S.owner)extra=`<div class="bar big-bar"><i style="width:${ratio(g)*100}%"></i></div><p class="sub">已累積 ${money(rs).toLocaleString()} / ${g.money.toLocaleString()} 元，金額只有你看得到。</p>`;
  if(g.skills){const got=new Set(rs.map(r=>r.skill));extra=`<ul class="skills">${g.skills.map(x=>`<li class="${got.has(x.k)?'on':''}"><b>${x.k}</b>${x.t}</li>`).join('')}</ul><p class="sub">攔網不列入要求。標準參考 Ace 排球館。</p>`}
  if(g.body&&S.owner)extra='<p class="sub">平常可以記錄體重變化，勾選「達標」後才算完成。</p>';
  const pts=g.n===1?`完成得 ${RULE.single} 分`:`每${g.unit} ${RULE.each} 分，全部達成再加 ${RULE.finish} 分`;
  openSheet(head(g,goalText(g),C.done[i]?'已經完成':pts)+(g.n>12?`<div class="bar big-bar"><i style="width:${ratio(g)*100}%"></i></div><p class="sub">${c} / ${g.n} ${g.unit}</p>`:g.n>1?`<div class="dots">${Array.from({length:g.n},(_,k)=>`<i class="${k<c?'on':''}"></i>`).join('')}</div><p class="sub">${c} / ${g.n} ${g.unit}</p>`:'')+extra+
   (S.owner?`<button type="button" class="btn" data-new="${id}">${g.body||g.money?'記錄一次':C.done[i]?'再記一筆':'打卡'}</button>`:'')+
   (S.owner?`<div style="margin-top:18px">${rs.map(r=>recHTML(r,true)).join('')||'<p class="empty">這一格還沒有紀錄。</p>'}</div>`:''),g.bg);
  photos(sheet);
}
function form(goal,rec){
  const g=byId(goal),r=rec||{id:uid(),date:defDate(),private:!!(g.body||g.priv)};let data=null;dirty=false;
  openSheet(head(g,rec?(goal==='event'?'修改大記事':'修改紀錄'):goal==='event'?'新增大記事':g.body?'記錄體態':g.money?'記錄收入':'打卡',goalText(g))+`<form novalidate>
   <div class="shot"><span>${r.photo?'':`拍照或選照片${g.photo?'':'<br><small>可不放</small>'}`}</span>${r.photo?`<img alt="目前的照片" data-r="${esc(r.id)}" data-w="800"><em>換一張</em>`:''}<input type="file" accept="image/*" aria-label="拍照或選照片"></div>
   <div class="tune" hidden><p class="sub">按住照片拖曳，調整上下左右</p><div class="tr"><label class="zoom">縮放<input type="range" id="f-z" min="1" max="3" step="0.01"></label><button type="button" class="fit" aria-pressed="false">完整顯示</button></div></div>
   <label for="f-t">${g.label}${g.body||g.opt?'（可不填）':''}</label>${g.skills?`<select id="f-t"><option value="">請選擇</option>${g.skills.map(x=>`<option ${r.skill===x.k?'selected':''}>${x.k}</option>`).join('')}</select>`:`<input id="f-t" maxlength="100" placeholder="${esc(g.ph)}" value="${esc(r.title)}" autocomplete="off">`}
   ${g.money?`<label for="f-v">金額（元）</label><input id="f-v" inputmode="numeric" maxlength="9" placeholder="例：500" value="${esc(r.value)}">`:''}
   ${g.body?`<label for="f-v">今天體重（公斤）</label><input id="f-v" inputmode="decimal" maxlength="5" placeholder="例：66.5" value="${esc(r.value)}">
   <label class="chk"><input type="checkbox" id="f-d" ${r.done?'checked':''}>達標了：體重到了，也有人說身材好</label>`:''}
   <label for="f-date">日期（可補登之前的日子）</label><input id="f-date" type="date" min="${START}" max="${maxDate()}" value="${esc(r.date)}">
   <label for="f-n">${goal==='event'?'說明（可不填）':'心得'}</label><textarea id="f-n" maxlength="1000" placeholder="一句話也可以">${esc(r.note)}</textarea>
   <p class="err" role="alert" hidden></p><button class="btn">${rec?'儲存修改':goal==='event'?'儲存大記事':'完成打卡'}</button></form>`,g.bg);
  photos(sheet);
  const f=sheet.querySelector('form'),shot=f.querySelector('.shot'),err=t=>{const e=f.querySelector('.err');e.hidden=!t;e.textContent=t||''};
  let pos=r.photo?tuner(f,r.pos,()=>dirty=true):null;
  f.oninput=()=>dirty=true;
  shot.querySelector('input').onchange=async e=>{const file=e.target.files[0];if(!file)return;err();
    try{data=await shrink(file);dirty=true;shot.querySelectorAll('span,img,em').forEach(x=>x.remove());shot.insertAdjacentHTML('afterbegin',`<img alt="打卡照片預覽" src="${data}"><em>換一張</em>`);pos=tuner(f,FIT,()=>dirty=true)}catch(x){err(x.message)}};
  f.onsubmit=async e=>{e.preventDefault();if(busy)return;
    const q=s=>f.querySelector(s),title=q('#f-t').value.trim(),date=q('#f-date').value,value=g.body?q('#f-v').value.trim().replace(',','.'):g.money?q('#f-v').value.replace(/[,，\s]/g,''):'';
    if(!title&&!g.body&&!g.opt)return err((g.skills?'請選擇':'請填')+g.label),q('#f-t').focus();
    if(g.photo&&!data&&!r.photo)return err('請先拍一張餐點照片');
    if(!date||date<START||date>maxDate())return err('日期請選 2026/12/15 到今天之間');
    if(g.money&&!(/^\d+$/.test(value)&&+value>0))return err('金額請填數字，例如 500'),q('#f-v').focus();
    if(g.body&&value&&!(+value>20&&+value<300))return err('體重請填數字，例如 66.5');
    if(g.body&&!value&&!q('#f-d').checked&&!data&&!r.photo)return err('請填體重或放一張照片');
    const b=q('.btn');busy=true;b.disabled=true;b.textContent='儲存中…';err();
    const before=C;
    try{
      const s=await api({action:'save',record:{id:r.id,goal,date,title,value,note:q('#f-n').value.trim(),done:g.body?q('#f-d').checked:true,private:!!r.private,photoData:data?data.split(',')[1]:undefined,pos:pos?pos():''}});
      if(data)pcache[r.id]=data;busy=false;dirty=false;sheet.close();apply(s);celebrate(before,goal);
    }catch(x){busy=false;b.disabled=false;b.textContent='再試一次';err(x.message+(x.message.includes('連線')?'。你填的內容都還在。':''))}
  };
}
function loginForm(key){
  const set=!!key;dirty=false;
  openSheet(`<div class="top"><div><h3>${set?'設定你的打卡密碼':'登入後才能打卡'}</h3><p class="sub">${set?'至少 6 個字。之後在其他手機或電腦打卡時會用到。':'只想看進度的話，不用登入。'}</p></div><button type="button" class="x" data-close aria-label="關閉">×</button></div>
  <form><label for="pw">密碼</label><input id="pw" type="password" autocomplete="${set?'new':'current'}-password">${set?'<label for="pw2">再輸入一次</label><input id="pw2" type="password" autocomplete="new-password">':''}<p class="err" role="alert" hidden></p><button class="btn">${set?'設定完成':'登入'}</button></form>`);
  const f=sheet.querySelector('form');
  f.onsubmit=async e=>{e.preventDefault();if(busy)return;const p=f.querySelector('#pw').value,er=f.querySelector('.err'),b=f.querySelector('.btn');
    const bad=t=>{er.hidden=false;er.textContent=t};
    if(set&&p.length<6)return bad('密碼至少 6 個字');if(set&&p!==f.querySelector('#pw2').value)return bad('兩次輸入的密碼不一樣');if(!p)return bad('請輸入密碼');
    busy=true;b.disabled=true;er.hidden=true;b.textContent='請稍候…';
    try{const r=await api({action:set?'setpw':'login',key,password:p});token=r.token;store.set('token',token);if(set)history.replaceState(null,'',location.pathname);busy=false;sheet.close();toast('登入成功');load()}
    catch(x){busy=false;b.disabled=false;b.textContent=set?'設定完成':'登入';bad(x.message)}};
}

/* ---------- 慶祝 ---------- */
function celebrate(a,goal){
  const g=byId(goal),i=GOALS.indexOf(g),el=$('#board').children[i],gain=C.pts-a.pts;
  if(goal==='event')show('event');else{show('board');el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
  const nl=C.lines.length-a.lines.length,nd=C.done[i]&&!a.done[i],nt=C.pts>=RULE.trip&&a.pts<RULE.trip,nv=Math.floor(C.pts/RULE.voucher)-Math.floor(a.pts/RULE.voucher);
  const sub=[`+${gain} 分`];if(nt)sub.push('大獎「一趟出國」解鎖了');if(nv>0)sub.push(`得到 ${nv} 個小獎`);
  if(C.full&&!a.full)party('25 格全滿',sub);else if(nl>0)party(`連成 ${nl} 條線`,sub);else if(nt)party('大獎解鎖',sub);else if(nd)party(`${g.name}，達成`,sub);else if(nv>0)party('得到小獎',[`+${gain} 分`,'到「獎勵」選一個吧']);
  else toast(gain>0?`${goal==='event'?'已記下':'打卡成功'}，+${gain} 分`:'已儲存');
}
function party(t,sub){$('#toast').hidden=true;
  const p=$('#party'),cv=p.querySelector('canvas'),x=cv.getContext('2d');p.querySelector('div').innerHTML=`<b>${esc(t)}</b>${sub.map(s=>`<p>${esc(s)}</p>`).join('')}`;p.hidden=false;
  let raf;const end=()=>{p.hidden=true;cancelAnimationFrame(raf);clearTimeout(tm)},tm=setTimeout(end,4200);p.onclick=end;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const W=cv.width=innerWidth,H=cv.height=innerHeight,cs=['#F47F5B','#F6BE4F','#66B3D9','#8CC79B','#E0708E','#fff'];
  const ps=Array.from({length:110},(_,k)=>({x:Math.random()*W,y:-Math.random()*H*.9,v:2+Math.random()*3,s:6+Math.random()*7,a:Math.random()*6,w:(Math.random()-.5)*.15,c:cs[k%6]}));
  (function f(){x.clearRect(0,0,W,H);ps.forEach(q=>{q.y+=q.v;q.x+=Math.sin(q.y/40);q.a+=q.w;x.save();x.translate(q.x,q.y);x.rotate(q.a);x.fillStyle=q.c;x.beginPath();x.ellipse(0,0,q.s,q.s*.55,0,0,7);x.fill();x.restore()});raf=requestAnimationFrame(f)})();
}

/* ---------- 操作 ---------- */
function show(v){view=v;['board','log','event','small','reward'].forEach(k=>$('#v-'+k).hidden=k!==v);document.querySelectorAll('.tabs button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));scrollTo(0,0)}
async function act(body,msg){if(busy)return;busy=true;toast('處理中…');try{apply(await api(body));toast(msg);return true}catch(e){toast(e.message)}finally{busy=false}}
document.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t||t.closest('#ask'))return;const d=t.dataset;
  if(d.v)return show(d.v);
  if(d.g)return detail(d.g);
  if('close'in d)return busy||tryClose();
  if(d.new)return form(d.new);
  if(d.edit){const r=S.records.find(x=>x.id===d.edit);return form(r.goal,r)}
  if(d.del){const r=S.records.find(x=>x.id===d.del);if(await ask('刪除這筆紀錄和照片？積分會一起扣回。','刪除',true)&&await act({action:'delete',id:r.id},'已刪除')&&sheet.open)detail(r.goal);return}
  if(d.sedit){const r=S.records.find(x=>x.id===d.sedit);sEdit=r.id;sf.elements.kind.value=r.goal;sLabel();$('#s-t').value=r.title;$('#s-d').value=r.date;sPhoto(null,r);$('#s-x').hidden=false;sf.querySelector('.btn').textContent='儲存修改';scrollTo(0,0);$('#s-t').focus();return}
  if(d.sdel){if(await ask('刪除這則紀錄？','刪除',true)&&await act({action:'delete',id:d.sdel},'已刪除')&&sEdit===d.sdel)sReset();return}
  if(d.photo){const r=S.records.find(x=>x.id===d.photo);askD.className='ask view';askD.innerHTML=`<img alt="${esc(r.title||'打卡照片')}" data-r="${esc(r.id)}" data-w="1600"><button type="button" class="btn alt">關閉</button>`;askD.onclose=null;askD.onclick=()=>askD.close();photos(askD);return askD.showModal()}
  if(d.treat){const n=TREATS[d.treat].name;if(await ask(`用 1 次小獎兌換「${n}」？`,'兌換'))await act({action:'redeem',reward:{id:uid(),type:'small',name:n,date:today()}},`好好享受${n}`);return}
  if('trip'in d){if(await ask('兌換大獎「一趟出國」？','兌換'))await act({action:'redeem',reward:{id:uid(),type:'trip',name:'一趟出國',date:today()}},'出發吧');return}
  if(d.unr){if(await ask('取消這次兌換？','取消兌換',true))await act({action:'unredeem',id:d.unr},'已取消');return}
  if(t.id==='who'){if(S.owner){if(await ask('要在這台裝置登出嗎？','登出')){logout();load()}}else loginForm()}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!sheet.open&&!busy)load()});
render();load();
const key=(location.hash.match(/^#setup=(.+)$/)||[])[1];if(key&&!token)loginForm(key);
