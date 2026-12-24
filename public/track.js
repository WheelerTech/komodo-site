/* Komodo Recruiting link tracking.
   Outreach emails link to komodorecruiting.com/one-pager?r=CODE (or /?r=CODE).
   This records only: the code, the event, the time (added by the logger) and the browser's user agent.
   Events:
     open  - the page loaded with a code (mail security scanners that run pages can do this too)
     read  - the page stayed visible for 5+ seconds AND someone scrolled, moved the mouse, tapped or pressed a key
     pdf   - someone clicked a link to the one-pager PDF
   Scanners that don't run JavaScript send nothing at all. */
(function () {
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbzXhpe_OCb76FgU3uqVVoivFTF20BPgqlWcKWXtrbenDqZWjwa4sWNe77r-HcMRdJMZ3A/exec"; // Apps Script web app in the outreach tracker Sheet. Empty = tracking off.
  var KEY = "kr_code";
  var code = null;
  try {
    var url = new URL(location.href);
    var r = (url.searchParams.get("r") || "").toLowerCase();
    if (/^[a-z2-7]{6}$/.test(r)) {
      code = r;
      sessionStorage.setItem(KEY, r);
      url.searchParams.delete("r");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    } else {
      code = sessionStorage.getItem(KEY);
    }
  } catch (e) { return; }
  if (!code || !ENDPOINT) return;

  var bot = !!navigator.webdriver ||
    /bot|crawl|spider|slurp|headless|phantom|python|curl|wget|java\/|go-http|okhttp|preview|scan|safelinks|proofpoint|mimecast|barracuda|lighthouse/i
      .test(navigator.userAgent || "");

  function send(ev) {
    var body = JSON.stringify({ c: code, e: ev, ua: navigator.userAgent || "", b: bot ? 1 : 0 });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, body)) return;
      fetch(ENDPOINT, { method: "POST", mode: "no-cors", keepalive: true, body: body });
    } catch (e) {}
  }
  function once(ev) {
    var k = KEY + ":" + ev + ":" + location.pathname;
    try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1"); } catch (e) {}
    send(ev);
  }

  once("open");

  // "read": 5 seconds of visible time plus any human input.
  var shown = 0, last = document.visibilityState === "visible" ? Date.now() : 0, touched = false;
  function tick() {
    if (last) { shown += Date.now() - last; last = document.visibilityState === "visible" ? Date.now() : 0; }
    if (!bot && touched && shown >= 5000) { once("read"); return true; }
    return false;
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") { last = Date.now(); } else { tick(); last = 0; }
  });
  ["scroll", "pointermove", "pointerdown", "touchstart", "keydown", "wheel"].forEach(function (t) {
    addEventListener(t, function () { touched = true; }, { passive: true, once: true });
  });
  var timer = setInterval(function () { if (tick()) clearInterval(timer); }, 1000);

  // "pdf": any click on a link to the one-pager PDF.
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (a && /\.pdf(\?|#|$)/i.test(a.getAttribute("href"))) { if (!bot) once("pdf"); }
  });
})();
