/* =====================================================================
   b.seven card – visitor stats server (free Google Apps Script)
   Paste this whole file into: Google Sheet > Extensions > Apps Script.
   Set-up steps: stats/SETUP.md
   Stores: time, anonymous visitor ID, visit number, design, phone/computer,
   time zone, language, referring website, skill votes.
   It never sees or stores IP addresses, names or emails.
   ===================================================================== */

// ---- Settings ----
const ALERT_AT = [3, 10];       // email me when one visitor reaches these visit numbers ([] = no alerts)
const ALERT_SUBJECT = "b.seven card: visitor back for visit ";

// Run this once from the editor (select "setup" > Run). Makes the tabs and the Summary.
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  sheet_("Visits", ["Time", "Visitor", "Visit no.", "Design", "Device", "Time zone", "Language", "From"]);
  sheet_("Votes", ["Time", "Visitor", "Skill", "Vote"]);
  const s = sheet_("Summary", []);
  s.clear();
  s.getRange("A1:B6").setValues([
    ["Total visits", "=COUNTA(Visits!B2:B)"],
    ["Different visitors", "=COUNTUNIQUE(Visits!B2:B)"],
    ["Came back (2+ visits)", "=COUNTIF(Visits!C2:C,2)"],
    ["Keen (3+ visits)", "=COUNTIF(Visits!C2:C,3)"],
    ["Visits, last 7 days", "=COUNTIF(Visits!A2:A,\">=\"&(TODAY()-7))"],
    ["People who voted", "=COUNTUNIQUE(Votes!B2:B)"]
  ]);
  s.getRange("A8").setValue("Skill votes (average of each visitor's latest vote)");
  s.getRange("A9").setFormula("=IFERROR(QUERY(Votes!C:D,\"select C, avg(D), count(D) where C <> '' group by C order by avg(D) desc label avg(D) 'Average', count(D) 'Votes'\",1),\"No votes yet\")");
  s.getRange("A1:A8").setFontWeight("bold");
  s.setColumnWidth(1, 260);
  ss.setActiveSheet(s);
  return "Set-up done";
}

// The card page sends visits and votes here.
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false }); }
  const vid = String(d.vid || "");
  if (!/^[a-z0-9-]{8,40}$/i.test(vid)) return json_({ ok: false });
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    if (d.type === "visit") visit_(d, vid);
    else if (d.type === "vote") vote_(d, vid);
    else return json_({ ok: false });
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

// The card page reads skill averages here: .../exec?action=avg
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "";
  if (action === "avg") return json_({ ok: true, skills: averages_() });
  return json_({ ok: true, msg: "b.seven stats is running" });
}

// ---------------------------------------------------------------------
function visit_(d, vid) {
  const s = sheet_("Visits", ["Time", "Visitor", "Visit no.", "Design", "Device", "Time zone", "Language", "From"]);
  const n = rowsFor_(s, vid).length + 1;
  const row = [new Date(), vid, n, txt_(d.design, 2), txt_(d.device, 10), txt_(d.tz, 40), txt_(d.lang, 10), txt_(d.from, 80)];
  s.appendRow(row);
  if (ALERT_AT.indexOf(n) >= 0) alert_(vid, n, row, s);
}

function vote_(d, vid) {
  const s = sheet_("Votes", ["Time", "Visitor", "Skill", "Vote"]);
  const votes = Array.isArray(d.votes) ? d.votes.slice(0, 30) : [];
  const rows = rowsFor_(s, vid);
  const have = {};                                       // skill -> row number (this visitor's earlier vote)
  rows.forEach(r => { have[String(s.getRange(r, 3).getValue())] = r; });
  const now = new Date();
  votes.forEach(v => {
    const skill = txt_(v && v.skill, 60), level = Math.round(Number(v && v.level));
    if (!skill || !(level >= 1 && level <= 99)) return;
    if (have[skill]) s.getRange(have[skill], 1, 1, 4).setValues([[now, vid, skill, level]]);   // latest vote wins
    else { s.appendRow([now, vid, skill, level]); have[skill] = s.getLastRow(); }
  });
  CacheService.getScriptCache().remove("avg");
}

function averages_() {
  const cache = CacheService.getScriptCache(), hit = cache.get("avg");
  if (hit) return JSON.parse(hit);
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Votes"), out = {};
  if (s && s.getLastRow() > 1) {
    s.getRange(2, 3, s.getLastRow() - 1, 2).getValues().forEach(r => {
      const k = String(r[0]), v = Number(r[1]);
      if (!k || !(v >= 1)) return;
      out[k] = out[k] || { sum: 0, n: 0 };
      out[k].sum += v; out[k].n++;
    });
  }
  Object.keys(out).forEach(k => { out[k] = { avg: Math.round(out[k].sum / out[k].n * 10) / 10, n: out[k].n }; });
  cache.put("avg", JSON.stringify(out), 120);
  return out;
}

function alert_(vid, n, row, s) {
  const me = Session.getEffectiveUser().getEmail();
  if (!me) return;
  const first = s.getRange(rowsFor_(s, vid)[0], 1).getValue();
  const body = [
    "Someone has opened your card page " + n + " times.",
    "",
    "Visitor: " + vid.slice(0, 8) + " (anonymous ID, no name or email)",
    "First visit: " + first,
    "This visit: " + row[0],
    "Design: " + row[3] + " · Device: " + row[4] + " · Time zone: " + row[5] + (row[7] ? " · From: " + row[7] : ""),
    "",
    "They are interested. If someone mentions your card soon, it may be them.",
    "Sheet: " + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  ].join("\n");
  MailApp.sendEmail(me, ALERT_SUBJECT + n, body);
}

// ---- helpers ----
function sheet_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(name);
  if (!s) {
    s = ss.insertSheet(name);
    if (head.length) { s.appendRow(head); s.setFrozenRows(1); s.getRange(1, 1, 1, head.length).setFontWeight("bold"); }
  }
  return s;
}
function rowsFor_(s, vid) {      // row numbers where column B = this visitor
  if (s.getLastRow() < 2) return [];
  return s.getRange(2, 2, s.getLastRow() - 1, 1).createTextFinder(vid).matchEntireCell(true).findAll().map(r => r.getRow());
}
function txt_(v, max) { return String(v == null ? "" : v).replace(/[\r\n\t]/g, " ").replace(/^[=+\-@]/, "'$&").slice(0, max); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
