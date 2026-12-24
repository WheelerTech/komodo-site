/**
 * @OnlyCurrentDoc
 * Komodo Recruiting click logger. Paste into Extensions > Apps Script of the
 * "Komodo outreach tracker" Google Sheet, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone). The site's track.js sends events here.
 * It writes one row per event to the "Clicks" tab: time, code, event, robot flag, user agent.
 * Nothing else is stored. @OnlyCurrentDoc limits it to this one spreadsheet.
 */
var BOT_RE = /bot|crawl|spider|slurp|headless|phantom|python|curl|wget|java\/|go-http|okhttp|preview|scan|safelinks|proofpoint|mimecast|barracuda|lighthouse/i;

function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var code = String(d.c || "").toLowerCase();
    var ev = String(d.e || "");
    var ua = String(d.ua || "").replace(/[\r\n\t]/g, " ").slice(0, 300);
    if (!/^[a-z2-7]{6}$/.test(code) || ["open", "read", "pdf"].indexOf(ev) < 0) return ok_();
    if (/^[=+\-@]/.test(ua)) ua = "'" + ua; // never let text become a formula
    var robot = (d.b === 1 || BOT_RE.test(ua)) ? "yes" : "";
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Clicks");
      if (!sh) return ok_();
      if (sh.getLastRow() > 50000) return ok_(); // safety cap
      sh.appendRow([new Date(), code, ev, robot, ua]);
    } finally {
      lock.releaseLock();
    }
  } catch (err) {}
  return ok_();
}

function doGet() { return ok_(); }

function ok_() { return ContentService.createTextOutput("ok"); }
