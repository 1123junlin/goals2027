/* 25 格目標：順序就是版面順序（左到右、上到下） */
const ICON = (p) => `<svg viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`;
const GOALS = [
 {id:'food',name:'新餐廳',full:'體驗 12 家新餐廳',n:12,unit:'家',label:'店名',ph:'例：小巷裡的義大利麵',photo:true,bg:'#FFE3D8',
  svg:ICON('<circle cx="24" cy="25" r="14" fill="#fff"/><circle cx="24" cy="25" r="14" fill="none" stroke="#E8765F" stroke-width="2.5"/><circle cx="24" cy="25" r="8" fill="#F9B79F"/><path d="M5 9v9a3 3 0 0 0 6 0V9M8 9v30" stroke="#3B5B78" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M42 39V9c-4 3-5 9-4 16h4" stroke="#3B5B78" stroke-width="2.5" fill="#3B5B78" stroke-linejoin="round" stroke-linecap="round"/>')},
 {id:'sunrise',name:'看日出',full:'看一次日出',n:1,label:'地點',ph:'例：外木山',bg:'#FFEFC7',
  svg:ICON('<path d="M24 5v6M8 12l4 4M40 12l-4 4M3 27h5M40 27h5" stroke="#F0A43A" stroke-width="3" stroke-linecap="round"/><path d="M12 31a12 12 0 0 1 24 0z" fill="#F47F5B"/><path d="M4 33h40v10H4z" fill="#6DB4D4"/><path d="M14 37h20M19 41h10" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>')},
 {id:'books',name:'看書',full:'看完 12 本書',n:12,unit:'本',label:'書名',ph:'例：被討厭的勇氣',bg:'#DDEFF7',
  svg:ICON('<path d="M24 13C18 8 10 8 4 10v29c6-2 14-2 20 3 6-5 14-5 20-3V10c-6-2-14-2-20 3z" fill="#4C9CC0"/><path d="M24 14C19 10 12 9.5 7 11v24c6-1 12 0 17 4z" fill="#fff"/><path d="M24 14c5-4 12-4.5 17-3v24c-6-1-12 0-17 4z" fill="#EAF5FA"/><path d="M11 17c3 0 6 .5 9 2M11 23c3 0 6 .5 9 2M37 17c-3 0-6 .5-9 2M37 23c-3 0-6 .5-9 2" stroke="#86BDD6" stroke-width="2" fill="none" stroke-linecap="round"/>')},
 {id:'hike',name:'爬山',full:'爬 3 座山',n:3,unit:'座',label:'哪座山',ph:'例：七星山',bg:'#E2F1DA',
  svg:ICON('<path d="M2 41 19 12l17 29z" fill="#7FB069"/><path d="M20 41 33 20l13 21z" fill="#4F8A5B"/><path d="m19 12 6 10-4-1.5-3 3-3-3-3 1.500z" fill="#fff"/><circle cx="39" cy="10" r="5" fill="#F6BE4F"/>')},
 {id:'arts',name:'文藝活動',full:'參加 12 場文藝活動',n:12,unit:'場',label:'活動名稱',ph:'例：北美館特展、音樂劇',bg:'#ECE4F6',
  svg:ICON('<path d="M24 6C12 6 4 14 4 24s8 18 18 18c4 0 4-3 3-5-2-4 1-7 5-7h6c5 0 8-3 8-7C44 13 35 6 24 6z" fill="#A98BCB"/><circle cx="14" cy="21" r="3.5" fill="#F6BE4F"/><circle cx="22" cy="14" r="3.5" fill="#F47F5B"/><circle cx="32" cy="16" r="3.5" fill="#fff"/><circle cx="14" cy="31" r="3.5" fill="#7CC6B4"/>')},
 {id:'camp',name:'露營',full:'露營一次',n:1,label:'營地',ph:'例：苗栗的營區',bg:'#DFF1E9',
  svg:ICON('<circle cx="38" cy="10" r="5" fill="#F6BE4F"/><path d="M24 10 4 40h40z" fill="#F08A5D"/><path d="M24 10 4 40h13z" fill="#D9694A"/><path d="m24 20-8 20h16z" fill="#35516B"/><path d="M2 41h44" stroke="#5E9C76" stroke-width="3.5" stroke-linecap="round"/>')},
 {id:'cook',name:'學料理',full:'學會 3 道料理',n:3,unit:'道',label:'料理名稱',ph:'例：親子丼',bg:'#FFEBCF',
  svg:ICON('<path d="M17 6c-3 4 3 5 0 9M25 6c-3 4 3 5 0 9M33 6c-3 4 3 5 0 9" stroke="#B9C9D3" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M8 22h34v11a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" fill="#E8765F"/><path d="M5 19h40v5H5z" fill="#35516B"/><path d="M8 28H3M42 28h4" stroke="#35516B" stroke-width="3.5" stroke-linecap="round"/><path d="M14 29v4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>')},
 {id:'run',name:'10K路跑',full:'完成一場 10K 路跑',n:1,label:'賽事名稱',ph:'例：春季路跑',bg:'#D9EEF8',
  svg:ICON('<path d="M5 19c4 3 9 2 12-4l4 2 9 10c3 3 8 3 11 5 3 1.5 3 6 3 6H5z" fill="#3E93BE"/><path d="M4 38h41v2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#fff" stroke="#F47F5B" stroke-width="2"/><path d="m20 23 4-3M24 27l4-3M28 31l4-3" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M28 9h12M33 15h9" stroke="#F6BE4F" stroke-width="2.8" stroke-linecap="round"/>')},
 {id:'reels',name:'Reels',full:'發布 12 支 Reels',n:12,unit:'支',label:'影片主題',ph:'例：一天的幕後工作',bg:'#FBE1E8',
  svg:ICON('<rect x="6" y="6" width="36" height="36" rx="9" fill="#E0708E"/><path d="M6 17h36" stroke="#fff" stroke-width="2.5"/><path d="m16 6 6 11M28 6l6 11" stroke="#fff" stroke-width="2.5"/><path d="M20 23v13l11-6.500z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>')},
 {id:'abroad',name:'出國',full:'出國一次',n:1,label:'國家或城市',ph:'例：京都',bg:'#D8ECFA',
  svg:ICON('<circle cx="21" cy="27" r="16" fill="#66B3D9"/><path d="M9 20c5-1 7 3 5 7s2 6 0 11M23 12c-3 4 3 5 7 5M35 30c-5-2-9 1-7 5s-1 5-2 7" stroke="#8CC084" stroke-width="5" fill="none" stroke-linecap="round"/><path d="m22 21 22-14-7 20-5-7z" fill="#fff" stroke="#35516B" stroke-width="2.2" stroke-linejoin="round"/>')},
 {id:'friends',name:'新朋友',full:'認識 6 位新朋友',n:6,unit:'位',label:'朋友稱呼',ph:'例：攝影課的小安',bg:'#FFE9D6',
  svg:ICON('<circle cx="16" cy="16" r="7.5" fill="#F7C5A0"/><path d="M3 41c0-9 5-14 13-14s13 5 13 14z" fill="#4C9CC0"/><circle cx="33" cy="18" r="6.5" fill="#F3B48C"/><path d="M23 41c0-8 4-12 10-12s12 4 12 12z" fill="#F0A43A"/><path d="M24 7c1.5-3 6-2 6 1 0 2.5-3 4-6 6-3-2-6-3.5-6-6 0-3 4.5-4 6-1z" fill="#E8655A" transform="translate(12 -3) scale(.7)"/>')},
 {id:'workout',name:'規律運動',full:'單月運動滿 8 次，達成 12 個月',n:12,unit:'個月',per:8,label:'做了什麼運動',ph:'例：跑步 5 公里、徒手訓練',bg:'#DDF0EE',
  svg:ICON('<path d="M12 24h24" stroke="#35516B" stroke-width="4"/><rect x="8" y="12" width="7" height="24" rx="3" fill="#35A39A"/><rect x="33" y="12" width="7" height="24" rx="3" fill="#35A39A"/><rect x="2.5" y="17" width="6" height="14" rx="2.5" fill="#7CCBC3"/><rect x="39.5" y="17" width="6" height="14" rx="2.5" fill="#7CCBC3"/>')},
 {id:'body',name:'理想體態',full:'理想體態達成',n:1,body:true,label:'備註標題',ph:'例：晨起空腹',bg:'#FFE4C9',
  svg:ICON('<path d="M8 40c-4-9-2-17 3-23 1-4 0-7 3-10 3-2 7-1 9 1l-1 5-4 1c-1 4-1 6 0 8 5-4 12-4 17 0 6 5 8 12 6 18z" fill="#F3B48C"/><path d="M18 25c4 5 10 5 14 2" stroke="#D98A5E" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="m38 5 1.5 4.500L44 11l-4.5 1.500L38 17l-1.5-4.500L32 11l4.5-1.500z" fill="#F0A43A"/>')},
 {id:'places',name:'新地方',full:'去 12 個不曾去過的地方旅行',n:12,unit:'個',label:'地點',ph:'例：屏東小琉球',bg:'#DDF0E3',
  svg:ICON('<path d="m4 14 13-5 14 5 13-5v28l-13 5-14-5-13 5z" fill="#8CC79B"/><path d="M17 9v28M31 14v28" stroke="#fff" stroke-width="2"/><path d="M25 8a9 9 0 0 1 9 9c0 6-9 14-9 14s-9-8-9-14a9 9 0 0 1 9-9z" fill="#E8655A"/><circle cx="25" cy="17" r="3.5" fill="#fff"/>')},
 {id:'family',name:'陪家人',full:'陪家人出遊 4 次',n:4,unit:'次',label:'去了哪裡',ph:'例：宜蘭兩天一夜',bg:'#FDE4DF',
  svg:ICON('<path d="M5 23 24 7l19 16v19H5z" fill="#fff"/><path d="M3 24 24 6l21 18" fill="none" stroke="#E8765F" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 26v15h32V26" fill="none" stroke="#35516B" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 25c2-4 8-3 8 1.5 0 4-4 6-8 9.5-4-3.5-8-5.5-8-9.5 0-4.5 6-5.5 8-1.500z" fill="#E8655A"/>')},
 {id:'solo',name:'獨旅',full:'一個人旅行',n:1,label:'地點',ph:'例：台南三天兩夜',bg:'#DCEBFA',
  svg:ICON('<path d="M17 14V9a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v5" fill="none" stroke="#35516B" stroke-width="3"/><rect x="9" y="13" width="30" height="28" rx="6" fill="#5C96CF"/><path d="M17 13v28M31 13v28" stroke="#fff" stroke-width="2.5"/><path d="M14 43h4M30 43h4" stroke="#35516B" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="26" r="4" fill="#F6BE4F"/>')},
 {id:'ai',name:'AI工具',full:'學會 3 個新的 AI 工具',n:3,unit:'個',label:'工具名稱',ph:'例：工具名稱與用途',bg:'#E3E8FB',
  svg:ICON('<path d="M24 11V6" stroke="#35516B" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="5.5" r="3" fill="#F6BE4F"/><rect x="7" y="12" width="34" height="27" rx="9" fill="#7489D8"/><rect x="12" y="18" width="24" height="14" rx="7" fill="#fff"/><circle cx="19" cy="25" r="2.8" fill="#35516B"/><circle cx="29" cy="25" r="2.8" fill="#35516B"/><path d="M4 23v7M44 23v7" stroke="#35516B" stroke-width="3" stroke-linecap="round"/>')},
 {id:'heritage',name:'訪古蹟',full:'走訪 3 處歷史古蹟',n:3,unit:'處',label:'古蹟名稱',ph:'例：赤崁樓',bg:'#F9E6D2',
  svg:ICON('<path d="M3 17c8 0 14-4 21-10 7 6 13 10 21 10l-3 5H6z" fill="#C9594A"/><path d="M10 22h28v17H10z" fill="#FFF6EA"/><path d="M13 22v17M35 22v17" stroke="#C9594A" stroke-width="3.5"/><path d="M20 39V29a4 4 0 0 1 8 0v10z" fill="#35516B"/><path d="M5 41h38" stroke="#8E9BA6" stroke-width="4" stroke-linecap="round"/>')},
 {id:'reflect',name:'月反思',full:'每月寫一篇反思筆記，共 12 篇',n:12,unit:'篇',monthly:true,label:'這個月的主題',ph:'例：學會說不',bg:'#EDE7F5',
  svg:ICON('<path d="M30 5a19 19 0 1 0 13 27A16 16 0 0 1 30 5z" fill="#F6BE4F"/><path d="m36 10 1.3 3.700L41 15l-3.7 1.300L36 20l-1.3-3.700L31 15l3.7-1.300z" fill="#A98BCB"/><circle cx="42" cy="24" r="1.8" fill="#A98BCB"/>')},
 {id:'film',name:'底片',full:'拍完一捲底片並洗出來',n:1,label:'這捲底片拍了什麼',ph:'例：台北散步',bg:'#FFE9C9',
  svg:ICON('<path d="M15 13l3-5h12l3 5" fill="#35516B"/><rect x="4" y="12" width="40" height="28" rx="6" fill="#F0A43A"/><path d="M4 21h40v9H4z" fill="#35516B"/><circle cx="24" cy="26" r="9.5" fill="#fff"/><circle cx="24" cy="26" r="6" fill="#66B3D9"/><circle cx="38" cy="17" r="2" fill="#fff"/>')},
 {id:'write',name:'寫文章',full:'個人網站發表 12 篇文章',n:12,unit:'篇',label:'文章標題',ph:'例：年度回顧',bg:'#DFF0F2',
  svg:ICON('<rect x="6" y="6" width="28" height="36" rx="4" fill="#fff" stroke="#4BA3AE" stroke-width="2.5"/><path d="M12 15h16M12 22h16M12 29h9" stroke="#9CD0D6" stroke-width="2.8" stroke-linecap="round"/><path d="m22 37 2-7 14-14 5 5-14 14z" fill="#F47F5B"/><path d="m22 37 2-7 5 5z" fill="#35516B"/>')},
 {id:'tidy',name:'斷捨離',full:'房間斷捨離',n:1,label:'整理了哪裡',ph:'例：衣櫃與書桌',bg:'#E6F2DC',
  svg:ICON('<path d="M6 19h36v21a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#D9A56C"/><path d="m6 19 6-9h24l6 9z" fill="#EBC394"/><path d="M20 19h8v9l-4-2.5-4 2.500z" fill="#fff"/><path d="m40 3 1.2 3.300L44.5 7.500l-3.3 1.200L40 12l-1.2-3.3-3.3-1.2 3.3-1.200zM8 4l.9 2.600L11.5 7.500l-2.6.9L8 11l-.9-2.6-2.6-.9 2.6-.9z" fill="#6FAF6B"/>')},
 {id:'sport',name:'新運動',full:'體驗一項沒試過的運動',n:1,label:'運動項目',ph:'例：攀岩、匹克球',bg:'#D6F0F0',
  svg:ICON('<circle cx="35" cy="10" r="5" fill="#F47F5B"/><path d="M7 30 21 16l9 8" fill="none" stroke="#35516B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 35c6-5 10 0 15 0s9-5 15 0 9 2 14-1v9H2z" fill="#45B1BF"/>')},
 {id:'checkup',name:'健檢',full:'完成一次健康檢查',n:1,label:'檢查地點',ph:'例：醫院名稱（可不公開）',bg:'#FCE0E2',
  svg:ICON('<path d="M24 14c4-9 19-7 19 5 0 11-12 17-19 23C17 36 5 30 5 19 5 7 20 5 24 14z" fill="#E8656C"/><path d="M8 24h9l3-7 5 13 3-6h12" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>')},
 {id:'invoice',name:'發票中獎',full:'統一發票中獎（任何獎項都算）',n:1,label:'中了什麼獎',ph:'例：六獎 200 元',bg:'#FFF0BF',
  svg:ICON('<path d="M10 4h28v39l-4.7-3-4.7 3-4.6-3-4.7 3-4.6-3-4.7 3z" fill="#fff" stroke="#8FB7C6" stroke-width="2"/><circle cx="24" cy="17" r="8" fill="#F6BE4F"/><path d="M24 12v10M20.5 15h7M20.5 19h7" stroke="#fff" stroke-width="2"/><path d="M16 30h16M16 35h10" stroke="#B9D4DE" stroke-width="2.5" stroke-linecap="round"/>')},
];
const RULE = {each:10, single:50, finish:50, line:100, full:500, voucher:200, trip:3000};
const TREATS = [
 {name:'手搖飲',svg:ICON('<path d="M27 14 31 3h5" stroke="#E8765F" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M10 14h28l-4 29H14z" fill="#D8A878"/><path d="M8 11h32v6H8z" fill="#7CC6B4"/><path d="m12.5 28 1.5 15h20l1.5-15z" fill="#B97F52"/><g fill="#4A3328"><circle cx="18" cy="39" r="2.5"/><circle cx="24" cy="38" r="2.5"/><circle cx="30" cy="39" r="2.5"/><circle cx="21" cy="33.5" r="2.5"/><circle cx="27.5" cy="33" r="2.5"/></g>')},
 {name:'一塊蛋糕',svg:ICON('<path d="M5 24 36 12c4 3 7 7 7 12z" fill="#FFF3EA"/><path d="M5 24h38v18H5z" fill="#F6D7A8"/><path d="M5 24h38v5H5z" fill="#fff"/><path d="M5 33h38v4H5z" fill="#E8656C"/><circle cx="29" cy="11" r="5" fill="#E8656C"/><path d="M29 6c1-2 3-3 5-3" stroke="#6FAF6B" stroke-width="2.5" fill="none" stroke-linecap="round"/>')},
 {name:'大薯加可樂',svg:ICON('<path d="M6 22 8 6h4l1 14 1-16h4l1 16 2-13 4 1-2 16z" fill="#F6BE4F"/><path d="M4 20c6 5 14 5 21 0l-3 23H7z" fill="#E8655A"/><path d="M36 13 38 4h4" stroke="#35516B" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M28 17h17l-2 26H30z" fill="#7A4A3A"/><path d="M27 13h19v5H27z" fill="#fff" stroke="#35516B" stroke-width="1.5"/><path d="M29 26h15l-.6 8H29.600z" fill="#fff"/>')},
];
/* 計分：全部由打卡紀錄推算，刪除紀錄就會自動扣回 */
function calc(records){
  const by={}; GOALS.forEach(g=>by[g.id]=[]); records.forEach(r=>by[r.goal]&&by[r.goal].push(r));
  const count={},done=[]; let pts=0;
  GOALS.forEach((g,i)=>{
    const rs=by[g.id]; let c;
    if(g.per||g.monthly){const m={};rs.forEach(r=>m[r.date.slice(0,7)]=(m[r.date.slice(0,7)]||0)+1);c=Object.values(m).filter(x=>x>=(g.per||1)).length}
    else if(g.body)c=rs.some(r=>r.done)?1:0; else c=rs.length;
    c=Math.min(c,g.n); count[g.id]=c; done[i]=c>=g.n;
    pts+= g.n===1 ? c*RULE.single : c*RULE.each+(done[i]?RULE.finish:0);
  });
  const L=[]; for(let i=0;i<5;i++){L.push([0,1,2,3,4].map(j=>i*5+j));L.push([0,1,2,3,4].map(j=>j*5+i))}
  L.push([0,6,12,18,24],[4,8,12,16,20]);
  const lines=L.filter(l=>l.every(i=>done[i])), full=done.every(Boolean);
  pts+=lines.length*RULE.line+(full?RULE.full:0);
  return {by,count,done,pts,lines,full,doneN:done.filter(Boolean).length};
}
if(typeof module!=='undefined')module.exports={GOALS,RULE,calc};
