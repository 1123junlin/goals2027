/** 2027 年度目標賓果：後端
 *  資料存在你自己的 Google 試算表與雲端硬碟。第一次請執行 setup()。 */
var SETUP_KEY = '__KEY__';           // 只用於第一次設定密碼的專屬連結
var BODY_GOAL = '__BODY__';
var COLS = ['id','goal','date','title','note','value','done','photo','private','created','pos'];
var RCOLS = ['id','type','name','date','created'];
var GOALS = ['food','aimoney','books','hike','arts','camp','cook','marathon','video','abroad','friends','gym','body','places','reunion','walk','course','interview','cert','volley','write','tidy','match','sugar','invoice','event','lucky','thanks'];
var SMALL = ['lucky','thanks'];   // 幸運/感謝：只有本人看得到
var WEEKLY = ['gym','sugar'];
var SKILLS = ['防守','舉球','發球','攻擊'];
var MONEY_TARGET = 10000;

function props_() { return PropertiesService.getScriptProperties(); }

function setup() {
  var p = props_();
  if (!p.getProperty('SHEET')) {
    var ss = SpreadsheetApp.create('2027年度目標賓果');
    var a = ss.getSheets()[0]; a.setName('打卡紀錄');
    a.getRange(1, 1, a.getMaxRows(), COLS.length).setNumberFormat('@');
    a.getRange(1, 1, 1, COLS.length).setValues([COLS]); a.setFrozenRows(1);
    var b = ss.insertSheet('獎勵兌換');
    b.getRange(1, 1, b.getMaxRows(), RCOLS.length).setNumberFormat('@');
    b.getRange(1, 1, 1, RCOLS.length).setValues([RCOLS]); b.setFrozenRows(1);
    p.setProperty('SHEET', ss.getId());
  }
  if (!p.getProperty('FOLDER')) p.setProperty('FOLDER', DriveApp.createFolder('2027年度目標賓果_照片').getId());
  if (!p.getProperty('SECRET')) p.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  return 'OK';
}

function doGet() { return out_(safe_(function () { return state_(false); })); }

function doPost(e) {
  return out_(safe_(function () {
    var d = JSON.parse(e.postData.contents);
    switch (d.action) {
      case 'state': return state_(auth_(d.token));
      case 'setpw': return setPw_(d);
      case 'login': return login_(d);
    }
    if (!auth_(d.token)) throw new Error('LOGIN');
    if (d.action === 'photo') return photo_(d);
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      switch (d.action) {
        case 'save': save_(d.record); break;
        case 'delete': del_(d.id); break;
        case 'redeem': redeem_(d.reward); break;
        case 'unredeem': unredeem_(d.id); break;
        default: throw new Error('未知的動作');
      }
      SpreadsheetApp.flush();
    } finally { lock.releaseLock(); }
    return state_(true);
  }));
}

function safe_(f) { try { var r = f(); r.ok = true; return r; } catch (x) { return { ok: false, error: String(x.message || x) }; } }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- 密碼 ---------- */
function hex_(b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function sign_(t) { return hex_(Utilities.computeHmacSha256Signature(t, props_().getProperty('SECRET'), Utilities.Charset.UTF_8)); }
function token_() {
  var exp = String(Date.now() + 400 * 864e5);
  return exp + '.' + sign_(exp + '|' + props_().getProperty('PW'));
}
function auth_(t) {
  if (!t || !props_().getProperty('PW')) return false;
  var a = String(t).split('.');
  return a.length === 2 && Number(a[0]) > Date.now() && a[1] === sign_(a[0] + '|' + props_().getProperty('PW'));
}
function setPw_(d) {
  if (d.key !== SETUP_KEY) throw new Error('設定連結不正確');
  if (props_().getProperty('PW')) throw new Error('密碼已經設定過了，請直接登入');
  if (!d.password || String(d.password).length < 6) throw new Error('密碼至少 6 個字');
  props_().setProperty('PW', sign_('pw|' + d.password));
  return { token: token_() };
}
function login_(d) {
  var c = CacheService.getScriptCache(), n = Number(c.get('fail') || 0);
  if (n >= 10) throw new Error('嘗試太多次，請 10 分鐘後再試');
  if (!props_().getProperty('PW')) throw new Error('尚未設定密碼');
  if (sign_('pw|' + d.password) !== props_().getProperty('PW')) {
    c.put('fail', String(n + 1), 600); throw new Error('密碼不正確');
  }
  c.remove('fail');
  return { token: token_() };
}
/** 忘記密碼時：在編輯器執行這個函式，再重新開啟設定連結 */
function resetPassword() { props_().deleteProperty('PW'); }

/* ---------- 資料 ---------- */
function sheet_(n) { return SpreadsheetApp.openById(props_().getProperty('SHEET')).getSheetByName(n); }
function clean_(v, max) {
  var s = String(v == null ? '' : v).slice(0, max);
  return /^[=+\-@']/.test(s) ? "'" + s : s;
}
function rows_(name, cols) {
  var v = sheet_(name).getDataRange().getDisplayValues();
  return v.slice(1).map(function (r, i) {
    var o = { _row: i + 2 };
    cols.forEach(function (c, j) { o[c] = String(r[j] || '').replace(/^'(?=[=+\-@'])/, ''); });
    return o;
  }).filter(function (o) { return o.id; });
}
/** 訪客只拿得到計算進度要用的資料：沒有標題、照片、心得、金額；只有以週計算的目標才有日期 */
function state_(owner) {
  var recs0 = rows_('打卡紀錄', COLS), recs;
  if (owner) {
    recs = recs0.map(function (r) {
      var o = { id: r.id, goal: r.goal, date: r.date, done: r.done === '1', private: r.private === '1',
        title: r.title, photo: r.photo, pos: r.pos, note: r.note, value: r.value };
      if (r.goal === 'volley') o.skill = r.title;
      return o;
    });
  } else {
    recs = recs0.filter(function (r) { return SMALL.indexOf(r.goal) < 0; }).map(function (r, i) {
      var o = { id: String(i), goal: r.goal, date: WEEKLY.indexOf(r.goal) < 0 ? '' : r.date, done: r.done === '1' };
      if (r.goal === 'volley') o.skill = r.title;
      return o;
    });
  }
  var s = { owner: owner, records: recs, rewards: owner ? rows_('獎勵兌換', RCOLS).map(function (r) { return { id: r.id, type: r.type, name: r.name, date: r.date }; }) : [] };
  s.moneyDone = recs0.filter(function (r) { return r.goal === 'aimoney'; }).reduce(function (a, r) { return a + (Number(r.value) || 0); }, 0) >= MONEY_TARGET;
  if (owner) s.bodyGoal = BODY_GOAL;
  return s;
}
/** 收回所有照片的公開連結（含已刪除的）。執行一次即可，重複執行也沒關係 */
function lockPhotos() {
  var n = 0, bad = 0, seen = {};
  function lock(f) {
    if (seen[f.getId()]) return; seen[f.getId()] = 1;
    try { f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); n++; } catch (x) { bad++; }
  }
  var id = props_().getProperty('FOLDER'), q = "'" + id + "' in parents and trashed = ";
  ['false', 'true'].forEach(function (t) { var it = DriveApp.searchFiles(q + t); while (it.hasNext()) lock(it.next()); });
  rows_('打卡紀錄', COLS).forEach(function (r) { if (r.photo) lock(DriveApp.getFileById(r.photo)); });
  console.log('已收回 ' + n + ' 張，失敗 ' + bad + ' 張');
}
function find_(name, cols, id) { return rows_(name, cols).filter(function (r) { return r.id === id; })[0]; }
function write_(name, cols, o, row) {
  var sh = sheet_(name), r = row || sh.getLastRow() + 1;
  if (r > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
  sh.getRange(r, 1, 1, cols.length).setNumberFormat('@').setValues([cols.map(function (c) { return o[c]; })]);
}
function save_(d) {
  if (!/^[\w-]{8,40}$/.test(d.id || '')) throw new Error('紀錄編號錯誤');
  if (GOALS.indexOf(d.goal) < 0) throw new Error('找不到這個目標');
  if (!/^\d{4}-\d\d-\d\d$/.test(d.date || '') || d.date < '2026-12-15' || d.date > '2027-12-31') throw new Error('日期需在 2026/12/15 到 2027/12/31 之間');
  if (d.goal === 'volley' && SKILLS.indexOf(d.title) < 0) throw new Error('請選擇達標的能力');
  if (d.goal === 'aimoney' && !/^[1-9]\d{0,8}$/.test(d.value || '')) throw new Error('金額請填數字');
  var old = find_('打卡紀錄', COLS, d.id);
  var photo = old ? old.photo : '', priv = !!d.private || SMALL.indexOf(d.goal) >= 0;
  if (d.photoData) {
    var f = DriveApp.getFolderById(props_().getProperty('FOLDER')).createFile(
      Utilities.newBlob(Utilities.base64Decode(d.photoData), 'image/jpeg', d.date + '_' + d.goal + '_' + d.id.slice(0, 6) + '.jpg'));
    if (photo) trash_(photo);
    photo = f.getId();
  }
  if (photo) DriveApp.getFileById(photo).setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  write_('打卡紀錄', COLS, {
    id: d.id, goal: d.goal, date: d.date, title: clean_(d.title, SMALL.indexOf(d.goal) < 0 ? 100 : 300), note: clean_(d.note, 1000),
    value: clean_(d.value, 10), done: d.done ? '1' : '', photo: photo, private: priv ? '1' : '',
    created: old ? old.created : new Date().toISOString(),
    pos: !photo ? '' : d.pos === undefined ? (old && old.pos) || '' : /^\d{1,3}(\.\d)?,\d{1,3}(\.\d)?,[1-3](\.\d{1,2})?$/.test(d.pos) ? d.pos : ''
  }, old && old._row);
}
function trash_(id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (x) {} }
function del_(id) {
  var r = find_('打卡紀錄', COLS, id); if (!r) return;
  if (r.photo) trash_(r.photo);
  sheet_('打卡紀錄').deleteRow(r._row);
}
function redeem_(d) {
  if (!/^[\w-]{8,40}$/.test(d.id || '') || ['small', 'trip'].indexOf(d.type) < 0) throw new Error('兌換資料錯誤');
  var all = rows_('獎勵兌換', RCOLS);
  if (all.some(function (r) { return r.id === d.id || (d.type === 'trip' && r.type === 'trip'); })) return;
  write_('獎勵兌換', RCOLS, { id: d.id, type: d.type, name: clean_(d.name, 40), date: clean_(d.date, 10), created: new Date().toISOString() });
}
function unredeem_(id) { var r = find_('獎勵兌換', RCOLS, id); if (r) sheet_('獎勵兌換').deleteRow(r._row); }
function photo_(d) {
  var r = find_('打卡紀錄', COLS, d.id);
  if (!r || !r.photo) throw new Error('找不到照片');
  return { data: Utilities.base64Encode(DriveApp.getFileById(r.photo).getBlob().getBytes()) };
}
