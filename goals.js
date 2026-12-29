/* 25 格目標：順序就是版面順序（左到右、上到下） */
const ICON = (p) => `<svg viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`;
/* B 級條件：參考 Ace 排球館公布的程度建議（各球館標準略有不同） */
const SKILLS = [
 {k:'防守',t:'積極防守，重扣能接起約 7 成'},
 {k:'舉球',t:'輪到舉球時，機會球能舉到多數攻擊手好處理的位置'},
 {k:'發球',t:'發球成功率約 8 成'},
 {k:'攻擊',t:'大部分的球都打得過網，失誤少，偶爾有威力'},
];
/* 週一為一週的開始，回傳該週週一的日期 */
const weekOf = d => {const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()-(x.getUTCDay()+6)%7);return x.toISOString().slice(0,10)};
const weeks = rs => {const m={};rs.forEach(r=>(m[weekOf(r.date)]=m[weekOf(r.date)]||new Set()).add(r.date));return m};
const money = rs => rs.reduce((a,r)=>a+(+r.value||0),0);
const GOALS = [
 {id:'food',name:'新餐廳',full:'體驗 12 家新餐廳',n:12,unit:'家',label:'店名',ph:'例：小巷裡的義大利麵',photo:true,bg:'#FFE3D8',
  svg:ICON('<circle cx="24" cy="25" r="14" fill="#fff"/><circle cx="24" cy="25" r="14" fill="none" stroke="#E8765F" stroke-width="2.5"/><circle cx="24" cy="25" r="8" fill="#F9B79F"/><path d="M5 9v9a3 3 0 0 0 6 0V9M8 9v30" stroke="#3B5B78" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M42 39V9c-4 3-5 9-4 16h4" stroke="#3B5B78" stroke-width="2.5" fill="#3B5B78" stroke-linejoin="round" stroke-linecap="round"/>')},
 {id:'aimoney',name:'AI收入',full:'用 AI 賺到 1 萬元收入',n:1,money:10000,priv:true,label:'收入來源',ph:'例：AI 工具諮詢一場',bg:'#FFEFC7',
  svg:ICON('<path d="M17 9V5" stroke="#35516B" stroke-width="3" stroke-linecap="round"/><rect x="3" y="9" width="29" height="24" rx="8" fill="#7489D8"/><rect x="8" y="14" width="19" height="11" rx="5.5" fill="#fff"/><circle cx="13.5" cy="19.5" r="2.4" fill="#35516B"/><circle cx="21.5" cy="19.5" r="2.4" fill="#35516B"/><circle cx="33" cy="32" r="12.5" fill="#F6BE4F" stroke="#fff" stroke-width="2"/><path d="M33 25v14M28.5 29h9M28.5 34.500h9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>')},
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
 {id:'marathon',name:'馬拉松',full:'完成一次馬拉松',n:1,label:'賽事名稱',ph:'例：秋季馬拉松',bg:'#D9EEF8',
  svg:ICON('<path d="M13 3h9l5 17h-8zM35 3h-9l-5 17h8z" fill="#3E93BE"/><circle cx="24" cy="31" r="13.5" fill="#F6BE4F"/><circle cx="24" cy="31" r="9.5" fill="#FFE3A0"/><path d="m24 24 2.2 4.6 5 .7-3.6 3.5.9 5L24 35.400l-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#E8765F"/>')},
 {id:'video',name:'長片',full:'完成 6 支 15 分鐘長片',n:6,unit:'支',label:'影片主題',ph:'例：一天的幕後工作',bg:'#FBE1E8',
  svg:ICON('<rect x="3" y="9" width="42" height="28" rx="7" fill="#E0708E"/><path d="M20 16.500v13l11-6.500z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M6 43h36" stroke="#F3BFCC" stroke-width="3.5" stroke-linecap="round"/><path d="M6 43h16" stroke="#35516B" stroke-width="3.5" stroke-linecap="round"/><circle cx="23" cy="43" r="3.5" fill="#35516B"/>')},
 {id:'abroad',name:'出國',full:'出國一次',n:1,label:'國家或城市',ph:'例：京都',bg:'#D8ECFA',
  svg:ICON('<circle cx="21" cy="27" r="16" fill="#66B3D9"/><path d="M9 20c5-1 7 3 5 7s2 6 0 11M23 12c-3 4 3 5 7 5M35 30c-5-2-9 1-7 5s-1 5-2 7" stroke="#8CC084" stroke-width="5" fill="none" stroke-linecap="round"/><path d="m22 21 22-14-7 20-5-7z" fill="#fff" stroke="#35516B" stroke-width="2.2" stroke-linejoin="round"/>')},
 {id:'friends',name:'新朋友',full:'認識 12 位新朋友',n:12,unit:'位',label:'朋友稱呼',ph:'例：攝影課的小安',bg:'#FFE9D6',
  svg:ICON('<circle cx="16" cy="16" r="7.5" fill="#F7C5A0"/><path d="M3 41c0-9 5-14 13-14s13 5 13 14z" fill="#4C9CC0"/><circle cx="33" cy="18" r="6.5" fill="#F3B48C"/><path d="M23 41c0-8 4-12 10-12s12 4 12 12z" fill="#F0A43A"/><path d="M24 7c1.5-3 6-2 6 1 0 2.5-3 4-6 6-3-2-6-3.5-6-6 0-3 4.5-4 6-1z" fill="#E8655A" transform="translate(12 -3) scale(.7)"/>')},
 {id:'gym',name:'健身房',full:'每週上健身房 3 次，做到 48 週',n:48,unit:'週',per:3,label:'練了什麼',ph:'例：胸推、核心',bg:'#DDF0EE',
  svg:ICON('<path d="M12 24h24" stroke="#35516B" stroke-width="4"/><rect x="8" y="12" width="7" height="24" rx="3" fill="#35A39A"/><rect x="33" y="12" width="7" height="24" rx="3" fill="#35A39A"/><rect x="2.5" y="17" width="6" height="14" rx="2.5" fill="#7CCBC3"/><rect x="39.5" y="17" width="6" height="14" rx="2.5" fill="#7CCBC3"/>')},
 {id:'body',name:'理想體態',full:'理想體態達成',n:1,body:true,label:'備註標題',ph:'例：晨起空腹',bg:'#FFE4C9',
  svg:ICON('<path d="M8 40c-4-9-2-17 3-23 1-4 0-7 3-10 3-2 7-1 9 1l-1 5-4 1c-1 4-1 6 0 8 5-4 12-4 17 0 6 5 8 12 6 18z" fill="#F3B48C"/><path d="M18 25c4 5 10 5 14 2" stroke="#D98A5E" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="m38 5 1.5 4.500L44 11l-4.5 1.500L38 17l-1.5-4.500L32 11l4.5-1.500z" fill="#F0A43A"/>')},
 {id:'places',name:'新地方',full:'去 12 個不曾去過的地方旅行',n:12,unit:'個',label:'地點',ph:'例：屏東小琉球',bg:'#DDF0E3',
  svg:ICON('<path d="m4 14 13-5 14 5 13-5v28l-13 5-14-5-13 5z" fill="#8CC79B"/><path d="M17 9v28M31 14v28" stroke="#fff" stroke-width="2"/><path d="M25 8a9 9 0 0 1 9 9c0 6-9 14-9 14s-9-8-9-14a9 9 0 0 1 9-9z" fill="#E8655A"/><circle cx="25" cy="17" r="3.5" fill="#fff"/>')},
 {id:'reunion',name:'老朋友',full:'和老朋友聚會 6 次',n:6,unit:'次',label:'和誰聚、去哪裡',ph:'例：和大學室友吃火鍋',bg:'#FDE4DF',
  svg:ICON('<path d="M6 14h15v19a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5z" fill="#F0A43A"/><path d="M27 14h15v19a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5z" fill="#E8765F"/><path d="M5 14c0-6 5-7 8-5 3-2 9-1 9 5zM26 14c0-6 5-7 8-5 3-2 9-1 9 5z" fill="#fff"/><path d="M6 20H3v10h3M42 20h3v10h-3" fill="none" stroke="#35516B" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 2v5M17 3l2 3M31 3l-2 3" stroke="#F6BE4F" stroke-width="2.5" stroke-linecap="round"/>')},
 {id:'walk',name:'皮皮探險',full:'和皮皮一起探索 12 條新路線',n:12,unit:'條',label:'路線名稱',ph:'例：河濱公園到老街',bg:'#E6F2DC',
  svg:ICON('<path d="M11 13C5 12 3 19 5 27c1 4 6 4 7 0zM37 13c6-1 8 6 6 14-1 4-6 4-7 0z" fill="#A9683F"/><path d="M24 7c-9 0-14 6-14 15 0 11 6 19 14 19s14-8 14-19c0-9-5-15-14-15z" fill="#E3AE74"/><ellipse cx="24" cy="31" rx="8.5" ry="7.5" fill="#fff"/><ellipse cx="24" cy="27.5" rx="3.6" ry="2.6" fill="#35516B"/><path d="M24 30v3M20 34c1.5 2 6.5 2 8 0" stroke="#35516B" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="17.5" cy="20" r="2.3" fill="#35516B"/><circle cx="30.5" cy="20" r="2.3" fill="#35516B"/><path d="M14 40h20" stroke="#E8655A" stroke-width="4.5" stroke-linecap="round"/><circle cx="24" cy="43" r="3" fill="#F6BE4F"/>')},
 {id:'course',name:'開AI課',full:'開一場自己的 AI 課程',n:1,label:'課程名稱',ph:'例：上班族的 AI 入門課',bg:'#E3E8FB',
  svg:ICON('<rect x="4" y="5" width="40" height="27" rx="4" fill="#4F8A6B"/><path d="M4 32h40" stroke="#D9A56C" stroke-width="4" stroke-linecap="round"/><path d="m13 25 4.5-13L22 25M14.5 21h6M28 12v13" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="m16 34-4 10M32 34l4 10" stroke="#35516B" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="13" r="3" fill="#F6BE4F"/>')},
 {id:'interview',name:'訪談',full:'完成 6 集人物訪談',n:6,unit:'集',label:'受訪者或主題',ph:'例：獨立書店老闆',bg:'#F9E6D2',
  svg:ICON('<rect x="16" y="3" width="16" height="26" rx="8" fill="#E8765F"/><path d="M16 12h7M16 18h7" stroke="#fff" stroke-width="2.4"/><path d="M9 21c0 9 6 15 15 15s15-6 15-15M24 36v8M15 44h18" fill="none" stroke="#35516B" stroke-width="3.5" stroke-linecap="round"/>')},
 {id:'cert',name:'考證照',full:'考取 1 張專業證照',n:1,label:'證照名稱',ph:'例：證照名稱與級別',bg:'#EDE7F5',
  svg:ICON('<rect x="4" y="7" width="40" height="29" rx="4" fill="#fff" stroke="#A98BCB" stroke-width="2.8"/><path d="M12 16h17M12 23h11" stroke="#C9B6DF" stroke-width="3" stroke-linecap="round"/><path d="m30 32-2 12 6-3 6 3-2-12z" fill="#E8655A"/><circle cx="34" cy="27" r="7.5" fill="#F6BE4F"/><circle cx="34" cy="27" r="3.5" fill="#fff"/>')},
 {id:'volley',name:'排球B級',full:'排球達到 B 級水準',n:4,unit:'項',skills:SKILLS,label:'達標的能力',ph:'',bg:'#FFE9C9',
  svg:ICON('<circle cx="24" cy="24" r="19" fill="#F6BE4F"/><path d="M24 24c-1-8 2-14 8-17.300A19 19 0 0 1 43 24c-5 4-12 4-19 0z" fill="#4C9CC0"/><path d="M24 24c-6 5-12 5-18.5 3A19 19 0 0 0 20 42.600c5-4 6-11 4-18.600z" fill="#fff"/><path d="M24 24c-1-8 2-14 8-17.300M24 24c7 4 14 4 19 0M24 24c2 7.6 1 14.6-4 18.600M24 24c-6 5-12 5-18.5 3M24 24c-6-3-9-9-9-17M24 24c1 7 6 12 12 14.5" fill="none" stroke="#35516B" stroke-width="2"/><circle cx="24" cy="24" r="19" fill="none" stroke="#35516B" stroke-width="2.2"/>')},
 {id:'write',name:'寫文章',full:'個人網站發表 12 篇文章',n:12,unit:'篇',label:'文章標題',ph:'例：年度回顧',bg:'#DFF0F2',
  svg:ICON('<rect x="6" y="6" width="28" height="36" rx="4" fill="#fff" stroke="#4BA3AE" stroke-width="2.5"/><path d="M12 15h16M12 22h16M12 29h9" stroke="#9CD0D6" stroke-width="2.8" stroke-linecap="round"/><path d="m22 37 2-7 14-14 5 5-14 14z" fill="#F47F5B"/><path d="m22 37 2-7 5 5z" fill="#35516B"/>')},
 {id:'tidy',name:'斷捨離',full:'房間斷捨離',n:1,label:'整理了哪裡',ph:'例：衣櫃與書桌',bg:'#E6F2DC',
  svg:ICON('<path d="M6 19h36v21a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#D9A56C"/><path d="m6 19 6-9h24l6 9z" fill="#EBC394"/><path d="M20 19h8v9l-4-2.5-4 2.500z" fill="#fff"/><path d="m40 3 1.2 3.300L44.5 7.500l-3.3 1.200L40 12l-1.2-3.3-3.3-1.2 3.3-1.200zM8 4l.9 2.600L11.5 7.500l-2.6.9L8 11l-.9-2.6-2.6-.9 2.6-.9z" fill="#6FAF6B"/>')},
 {id:'match',name:'排球賽',full:'參加一場排球比賽',n:1,label:'比賽名稱',ph:'例：社區盃排球賽',bg:'#D6F0F0',
  svg:ICON('<path d="M13 6h22v13a11 11 0 0 1-22 0z" fill="#F6BE4F"/><path d="M13 10H5c0 8 3 12 9 13M35 10h8c0 8-3 12-9 13" fill="none" stroke="#F0A43A" stroke-width="3.5" stroke-linejoin="round"/><path d="M24 29v8" stroke="#F0A43A" stroke-width="5"/><path d="M14 37h20v7H14z" fill="#35516B"/><path d="M20 11v9" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')},
 {id:'sugar',name:'不喝糖飲',full:'整週不喝含糖飲料，做到 48 週',n:48,unit:'週',per:1,opt:true,label:'這週改喝什麼',ph:'例：無糖綠茶、氣泡水',bg:'#DDF2F4',
  svg:ICON('<path d="M29 13 33 3h5" stroke="#35516B" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M10 14h28l-4 29H14z" fill="#8FD0DC"/><path d="M8 10h32v6H8z" fill="#3E93BE"/><path d="M17 23h7v7h-7zM25 30h7v7h-7z" fill="#fff" stroke="#6DB9C8" stroke-width="1.5"/><path d="M7 41 41 8" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M7 41 41 8" stroke="#E8655A" stroke-width="4" stroke-linecap="round"/>')},
 {id:'invoice',name:'發票中獎',full:'統一發票中獎（任何獎項都算）',n:1,label:'中了什麼獎',ph:'例：六獎 200 元',bg:'#FFF0BF',
  svg:ICON('<path d="M10 4h28v39l-4.7-3-4.7 3-4.6-3-4.7 3-4.6-3-4.7 3z" fill="#fff" stroke="#8FB7C6" stroke-width="2"/><circle cx="24" cy="17" r="8" fill="#F6BE4F"/><path d="M24 12v10M20.5 15h7M20.5 19h7" stroke="#fff" stroke-width="2"/><path d="M16 30h16M16 35h10" stroke="#B9D4DE" stroke-width="2.5" stroke-linecap="round"/>')},
];
/* 大記事：不在 25 格內，獨立一頁 */
const EVENT = {id:'event',name:'大記事',full:'記下今年值得記住的事',n:1,label:'標題',ph:'例：第一次完成全馬',bg:'#FFF0C9',svg:ICON('<path d="M12 4v41" stroke="#35516B" stroke-width="4" stroke-linecap="round"/><path d="M12 7h27l-6 9 6 9H12z" fill="#E8765F"/><path d="m22 10.5 1.7 3.5 3.9.5-2.8 2.7.7 3.8-3.5-1.8-3.5 1.8.7-3.8-2.8-2.7 3.9-.5z" fill="#fff"/>')};
/* 幸運/感謝 */
const KIND = {lucky:{name:'☘️ 幸運',ask:'今天有什麼幸運的事？',ph:'例：剛到車站，車就來了'},thanks:{name:'❤️ 感謝',ask:'今天想感謝誰，或感謝什麼？',ph:'例：謝謝同事幫我留了便當'}};
const RULE = {event:10,each:10, single:50, finish:50, line:100, full:500, voucher:200, trip:3000};
const TREATS = [
 {name:'手搖飲',svg:ICON('<path d="M27 14 31 3h5" stroke="#E8765F" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M10 14h28l-4 29H14z" fill="#D8A878"/><path d="M8 11h32v6H8z" fill="#7CC6B4"/><path d="m12.5 28 1.5 15h20l1.5-15z" fill="#B97F52"/><g fill="#4A3328"><circle cx="18" cy="39" r="2.5"/><circle cx="24" cy="38" r="2.5"/><circle cx="30" cy="39" r="2.5"/><circle cx="21" cy="33.5" r="2.5"/><circle cx="27.5" cy="33" r="2.5"/></g>')},
 {name:'一塊蛋糕',svg:ICON('<path d="M5 24 36 12c4 3 7 7 7 12z" fill="#FFF3EA"/><path d="M5 24h38v18H5z" fill="#F6D7A8"/><path d="M5 24h38v5H5z" fill="#fff"/><path d="M5 33h38v4H5z" fill="#E8656C"/><circle cx="29" cy="11" r="5" fill="#E8656C"/><path d="M29 6c1-2 3-3 5-3" stroke="#6FAF6B" stroke-width="2.5" fill="none" stroke-linecap="round"/>')},
 {name:'大薯加可樂',svg:ICON('<path d="M6 22 8 6h4l1 14 1-16h4l1 16 2-13 4 1-2 16z" fill="#F6BE4F"/><path d="M4 20c6 5 14 5 21 0l-3 23H7z" fill="#E8655A"/><path d="M36 13 38 4h4" stroke="#35516B" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M28 17h17l-2 26H30z" fill="#7A4A3A"/><path d="M27 13h19v5H27z" fill="#fff" stroke="#35516B" stroke-width="1.5"/><path d="M29 26h15l-.6 8H29.600z" fill="#fff"/>')},
];
/* 計分：全部由打卡紀錄推算，刪除紀錄就會自動扣回 */
function calc(records,moneyDone){
  const by={}; GOALS.forEach(g=>by[g.id]=[]); records.forEach(r=>by[r.goal]&&by[r.goal].push(r));
  const count={},done=[]; let pts=0;
  GOALS.forEach((g,i)=>{
    const rs=by[g.id]; let c;
    if(g.per)c=Object.values(weeks(rs)).filter(x=>x.size>=g.per).length;
    else if(g.skills)c=new Set(rs.map(r=>r.skill).filter(Boolean)).size;
    else if(g.money)c=moneyDone||money(rs)>=g.money?1:0;
    else if(g.body)c=rs.some(r=>r.done)?1:0; else c=rs.length;
    c=Math.min(c,g.n); count[g.id]=c; done[i]=c>=g.n;
    pts+= g.n===1 ? c*RULE.single : c*RULE.each+(done[i]?RULE.finish:0);
  });
  const L=[]; for(let i=0;i<5;i++){L.push([0,1,2,3,4].map(j=>i*5+j));L.push([0,1,2,3,4].map(j=>j*5+i))}
  L.push([0,6,12,18,24],[4,8,12,16,20]);
  pts+=records.filter(r=>r.goal==='event').length*RULE.event;
  const lines=L.filter(l=>l.every(i=>done[i])), full=done.every(Boolean);
  pts+=lines.length*RULE.line+(full?RULE.full:0);
  return {by,count,done,pts,lines,full,doneN:done.filter(Boolean).length};
}
if(typeof module!=='undefined')module.exports={EVENT,GOALS,RULE,calc};
