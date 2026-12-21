/* ============================================================================
   feedback.js: the "Something look off?" popup.

   Every "Suggest a correction", "report" and "Something look off? Tell us"
   link on the board opens this small box on the page instead of a new tab.
   It already names the dot or line the visitor was looking at, and they can
   switch to a general comment. Sending puts the answer straight into the
   suggestion form's responses sheet, so nothing changes for the editors.

   The form's field numbers are in config.js (suggestForm). Until the number
   for "What is wrong" is filled in there, the links open the form in a new
   tab, already filled in, as before.
   ========================================================================== */
(function () {
  "use strict";

  var dlg = null, current = { what: "", kind: "" };

  function cfg() { return (window.DSM_CONFIG && window.DSM_CONFIG.suggestForm) || {}; }
  function canPost() {
    var f = cfg(), x = f.fields || {};
    return !!(f.url && x.whatsWrong);
  }

  // The "what" text the board puts into the form link names the entry or line.
  function whatFromHref(href) {
    var f = cfg();
    if (!f.url || !href || href.indexOf(f.url.replace(/\/viewform.*$/, "")) !== 0) return null;
    try {
      var u = new URL(href);
      return u.searchParams.get(f.whichField) || "";
    } catch (err) { return null; }
  }
  // The form gets the row's ids so it can be matched; the visitor sees the names.
  function shown(what) {
    return what.replace(/\s*\(id: [^)]*\)$/, "").replace(/;\s*[^;()]*\|[^;()]*\)$/, ")");
  }
  function isGeneral(what) { return !what || /^General comment/.test(what); }

  function build() {
    dlg = document.createElement("dialog");
    dlg.className = "fb-dialog";
    dlg.setAttribute("aria-labelledby", "fb-title");
    dlg.innerHTML =
      '<form method="dialog" class="fb-form" novalidate>' +
      '<button type="button" class="fb-x" aria-label="Close">\u00D7</button>' +
      '<h2 id="fb-title">Something look off?</h2>' +
      '<p class="fb-lead">Tell us and we will check it against the sources. Every change is logged on ' +
      '<a href="changes.html" target="_blank" rel="noopener">Recent changes</a>.</p>' +
      '<fieldset class="fb-about"><legend>About</legend>' +
      '<label class="fb-opt" id="fb-opt-item"><input type="radio" name="fb-about" value="item" checked> <span id="fb-item"></span></label>' +
      '<label class="fb-opt"><input type="radio" name="fb-about" value="general"> A general comment about the board</label>' +
      "</fieldset>" +
      '<label class="fb-field"><span id="fb-q">What is wrong, and what should it say?</span>' +
      '<textarea id="fb-text" rows="5" required></textarea></label>' +
      '<label class="fb-field"><span>Source link <em>(optional, but it helps us fix it quickly)</em></span>' +
      '<input id="fb-src" type="url" inputmode="url" placeholder="https://"></label>' +
      '<label class="fb-field"><span>Your name or handle <em>(optional)</em></span>' +
      '<input id="fb-name" type="text" autocomplete="nickname"></label>' +
      '<p class="fb-note">We do not collect email addresses. Comments go to the editors, not to the public page.</p>' +
      '<p class="fb-err" id="fb-err" role="alert" hidden></p>' +
      '<div class="fb-btns"><button type="submit" class="fb-send">Send</button>' +
      '<button type="button" class="fb-cancel">Cancel</button></div>' +
      "</form>" +
      '<div class="fb-done" hidden><h2>Thank you</h2>' +
      '<p>Your note has been sent. We check every suggestion against its source before anything changes on the board.</p>' +
      '<div class="fb-btns"><button type="button" class="fb-close">Close</button></div></div>';
    document.body.appendChild(dlg);

    function close() { dlg.close(); }
    dlg.querySelector(".fb-x").addEventListener("click", close);
    dlg.querySelector(".fb-cancel").addEventListener("click", close);
    dlg.querySelector(".fb-close").addEventListener("click", close);
    dlg.addEventListener("click", function (ev) { if (ev.target === dlg) close(); });   // click outside
    dlg.querySelectorAll('input[name="fb-about"]').forEach(function (r) {
      r.addEventListener("change", setQuestion);
    });
    dlg.querySelector(".fb-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      send();
    });
  }

  function aboutGeneral() {
    var r = dlg.querySelector('input[name="fb-about"]:checked');
    return !r || r.value === "general";
  }
  function setQuestion() {
    $q().textContent = aboutGeneral() ? "Your comment" : "What is wrong, and what should it say?";
  }
  function $q() { return dlg.querySelector("#fb-q"); }

  function open(what) {
    if (!dlg) build();
    current.what = isGeneral(what) ? "" : what;
    var itemOpt = dlg.querySelector("#fb-opt-item");
    itemOpt.hidden = !current.what;
    dlg.querySelector("#fb-item").textContent = shown(current.what);
    dlg.querySelector('input[name="fb-about"][value="' + (current.what ? "item" : "general") + '"]').checked = true;
    setQuestion();
    dlg.querySelector(".fb-form").hidden = false;
    dlg.querySelector(".fb-done").hidden = true;
    var err = dlg.querySelector("#fb-err");
    err.hidden = true;
    dlg.querySelector(".fb-send").disabled = false;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    dlg.querySelector("#fb-text").focus();
  }

  function send() {
    var f = cfg(), x = f.fields || {};
    var text = dlg.querySelector("#fb-text").value.trim();
    var src = dlg.querySelector("#fb-src").value.trim();
    var name = dlg.querySelector("#fb-name").value.trim();
    var err = dlg.querySelector("#fb-err");
    if (!text) {
      err.textContent = "Please say what looks off.";
      err.hidden = false;
      dlg.querySelector("#fb-text").focus();
      return;
    }
    var general = aboutGeneral() || !current.what;
    var which = general ? "General comment (nothing selected)" : current.what;
    // Every note goes through the "Correct something on the map" route of the
    // form; a general comment says so in "Which dot or line is wrong?".
    var body = new URLSearchParams();
    body.append(f.choiceField, f.choiceValue);
    body.append(f.whichField, which);
    body.append(x.whatsWrong, text);
    if (src && x.sourceLink) body.append(x.sourceLink, src);
    if (name && x.name) body.append(x.name, name);
    if (x.pageHistory) body.append("pageHistory", x.pageHistory);
    var btn = dlg.querySelector(".fb-send");
    btn.disabled = true;
    // Google Forms does not let other sites read its answer, so a sent note
    // cannot be confirmed; a network failure still shows as an error.
    fetch(f.url.replace(/\/viewform.*$/, "/formResponse"), { method: "POST", mode: "no-cors", body: body })
      .then(function () {
        dlg.querySelector("#fb-text").value = "";
        dlg.querySelector("#fb-src").value = "";
        dlg.querySelector(".fb-form").hidden = true;
        dlg.querySelector(".fb-done").hidden = false;
        dlg.querySelector(".fb-close").focus();
      })
      .catch(function () {
        btn.disabled = false;
        err.textContent = "That did not send. Check your connection and try again.";
        err.hidden = false;
      });
  }

  // Any link to the suggestion form opens the popup instead.
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a[href]");
    if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || !canPost()) return;
    var what = whatFromHref(a.getAttribute("href"));
    if (what === null) return;
    ev.preventDefault();
    open(what);
  });

  window.DSMFeedback = { open: open };
})();
