// FIRPak — page wiring. All rules live in logic.js; this file only renders.
// "Today" is pinned to 2026-11-29 so the sample figures (FIR-2026-4812
// registered 12 Nov 2026, 17 days in, challan due 12 Dec 2026) stay
// stable no matter when you open it.
(function () {
  var L = window.FIRPakLogic;
  var TODAY = "2026-11-29";
  var TODAY_LABEL = "29 Nov 2026";
  var STORE_SPOTTER = "firpak-spotter";
  var STORE_COMPLAINTS = "firpak-complaints";

  function el(id) { return document.getElementById(id); }

  function loadJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; }
    catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  var spotterAnswers = loadJSON(STORE_SPOTTER, {});
  var complaints = loadJSON(STORE_COMPLAINTS, []);
  var selectedCategory = "Mobile snatching";

  // All FIRs the tracker can find: the three samples plus any
  // complaint minted on this device.
  function allFIRs() {
    var list = FIRS.slice();
    complaints.forEach(function (c) {
      list.push(L.complaintToFIR(c, TODAY, TODAY_LABEL));
    });
    return list;
  }

  // ---- Tabs ----
  var TABS = ["tracker", "thanas", "complaint", "rights"];
  function showTab(name) {
    TABS.forEach(function (t) {
      el("section-" + t).style.display = (t === name) ? "block" : "none";
      el("tab-" + t).className = "tab-btn" + (t === name ? " active" : "");
    });
  }
  TABS.forEach(function (t) {
    el("tab-" + t).addEventListener("click", function () { showTab(t); });
  });
  showTab("tracker");

  // ---- FIR tracker ----
  function renderFIR() {
    var q = el("fir-search").value || "";
    var fir = L.findFIR(allFIRs(), q);
    var res = el("fir-result");
    var tl = el("fir-timeline");
    if (!fir) {
      res.innerHTML = '<div class="alert notfound"><strong>NO FIR FOUND WITH THAT NUMBER</strong>' +
        "<p>Check the number and try again. Sample FIRs you can try: " +
        "FIR-2026-4812, FIR-2026-077, FIR-2026-310.</p></div>";
      tl.innerHTML = "";
      el("fir-summary").textContent = "No FIR selected yet — try a sample number above.";
      return;
    }
    var days = L.daysSinceRegistration(fir, TODAY);
    var prog = L.stageProgress(fir);
    res.innerHTML = '<div class="total"><strong>' + fir.id + " \u00b7 " +
      fir.ps.toUpperCase() + ", " + fir.city.toUpperCase() + "</strong>" +
      "<p>" + fir.category + " \u00b7 registered " + fir.registeredLabel +
      " \u00b7 " + days + " days ago \u00b7 stage: " + fir.stage +
      (fir.challanDue ? " \u00b7 challan due " + fir.challanDue : "") +
      ". " + fir.note + "</p></div>";
    tl.innerHTML = "";
    fir.timeline.forEach(function (s, i) {
      var div = document.createElement("div");
      div.className = "bundle" + (s.done ? "" : (i === prog.done ? " best" : ""));
      var badge = s.done
        ? '<span class="badge-ok">\u2713 DONE</span>'
        : (i === prog.done
          ? '<span class="badge-best">NOW</span>'
          : '<span class="badge-risk">NOT YET</span>');
      div.innerHTML = "<div><h3>" + (i + 1) + ". " + s.label + "</h3><p>" +
        s.note + "</p></div>" +
        '<div class="recv">' + s.date + "<span>stage " + (i + 1) + " of " +
        fir.timeline.length + "</span>" + badge + "</div>";
      tl.appendChild(div);
    });
    el("fir-summary").textContent = fir.id + " \u00b7 " + prog.text +
      " (" + prog.pct + "%) \u00b7 " + days + " days since registration \u00b7 next: " +
      fir.next + ".";
  }
  renderFIR();
  el("fir-btn").addEventListener("click", renderFIR);
  el("fir-search").addEventListener("input", renderFIR);
  ["FIR-2026-4812", "FIR-2026-077", "FIR-2026-310"].forEach(function (id, i) {
    el("sample-fir-" + (i + 1)).addEventListener("click", function () {
      el("fir-search").value = id;
      renderFIR();
    });
  });

  // ---- Thana finder ----
  function renderThanas() {
    var q = el("thana-search").value || "";
    var city = el("thana-city").value || "all";
    var rows = L.sortThanasNearestFirst(
      L.filterThanas(L.thanasInCity(THANAS, city), q));
    var near = L.nearestThana(THANAS);
    el("nearest-thana").innerHTML = '<div class="total"><strong>NEAREST TO YOU \u2014 ' +
      near.name.toUpperCase() + ", " + near.city.toUpperCase() + "</strong>" +
      "<p>" + near.city + " \u00b7 " + L.formatDistance(near.distanceKm) +
      " \u00b7 " + near.desk + " \u00b7 " + near.sho + ".</p></div>";
    var box = el("thana-list");
    box.innerHTML = "";
    rows.forEach(function (t) {
      var div = document.createElement("div");
      div.className = "bundle" + (t.id === near.id ? " best" : "");
      div.innerHTML = "<div><h3>" + t.name + "</h3><p>" + t.city +
        " \u00b7 " + t.desk + " \u00b7 " + t.sho + "</p></div>" +
        '<div class="recv">' + L.formatDistance(t.distanceKm) +
        "<span>from Gulberg, Lahore</span>" +
        (t.id === near.id ? '<span class="badge-best">NEAREST</span>' : "") + "</div>";
      box.appendChild(div);
    });
    el("thana-summary").textContent = "Showing " + rows.length + " of " +
      THANAS.length + " sample thanas \u00b7 7 cities \u00b7 every thana has a " +
      "24-hour desk \u00b7 all SHO names are samples, no real officer is named here.";
  }
  renderThanas();
  el("thana-search").addEventListener("input", renderThanas);
  el("thana-city").addEventListener("change", renderThanas);

  // ---- File a complaint ----
  var CAT_IDS = { "Mobile snatching": "cat-mobile", "Bike theft": "cat-bike",
    "House burglary": "cat-burglary", "Harassment": "cat-harassment",
    "Fraud": "cat-fraud", "Other": "cat-other" };
  function renderCategoryButtons() {
    CATEGORIES.forEach(function (c) {
      el(CAT_IDS[c]).className = "cat-btn" + (c === selectedCategory ? " chosen" : "");
    });
  }
  CATEGORIES.forEach(function (c) {
    el(CAT_IDS[c]).addEventListener("click", function () {
      selectedCategory = c;
      renderCategoryButtons();
    });
  });
  renderCategoryButtons();
  function renderNextSteps() {
    var box = el("next-steps");
    box.innerHTML = "";
    NEXT_STEPS.forEach(function (s, i) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + (i + 1) + ". " + s + "</h3></div>" +
        '<div class="recv"><span class="badge-ok">STEP ' + (i + 1) + "</span></div>";
      box.appendChild(div);
    });
  }
  renderNextSteps();
  function renderComplaints() {
    var box = el("complaint-list");
    box.innerHTML = "";
    if (!complaints.length) {
      box.innerHTML = "<p>No complaints filed on this device yet \u2014 file one above and it appears here, with a reference you can track.</p>";
      return;
    }
    complaints.forEach(function (c) {
      var div = document.createElement("div");
      div.className = "bundle best";
      div.innerHTML = "<div><h3>" + c.reference + " \u00b7 " + c.category + "</h3><p>" +
        c.name + " \u00b7 " + c.city + " \u00b7 filed " + TODAY_LABEL + "</p></div>" +
        '<div class="recv">REFERENCE<span class="badge-ok">\u2713 SAVED</span></div>';
      box.appendChild(div);
    });
  }
  renderComplaints();
  el("complaint-btn").addEventListener("click", function () {
    var form = { name: (el("complaint-name").value || "").trim(),
      category: selectedCategory,
      city: el("complaint-city").value || "",
      detail: (el("complaint-detail").value || "").trim() };
    var check = L.validateComplaint(form, CATEGORIES, CITIES);
    var box = el("complaint-result");
    if (!check.ok) {
      box.innerHTML = '<div class="alert warn"><strong>FILL IN THE MISSING BITS FIRST</strong>' +
        "<p>Missing: " + check.errors.join(", ") +
        ". Your name, the category and the city are all needed for a complaint.</p></div>";
      return;
    }
    var existing = allFIRs().map(function (f) { return f.id; });
    var ref = L.mintReference(existing, Math.floor(1000 + Math.random() * 9000));
    var complaint = { reference: ref, name: form.name,
      category: form.category, city: form.city, detail: form.detail,
      ps: "Your nearest thana" };
    complaints = L.saveComplaint(complaints, complaint);
    saveJSON(STORE_COMPLAINTS, complaints);
    box.innerHTML = '<div class="alert ok"><strong>\u2713 COMPLAINT FILED \u2014 YOUR REFERENCE IS ' +
      ref + "</strong><p>" + form.name + " \u00b7 " + form.category + " \u00b7 " +
      form.city + ". Note this number down, then visit the thana within 24 hours " +
      "with your CNIC. The FIR is free \u2014 refuse any fee \u2014 and demand your " +
      "free copy and the FIR number. Track this reference in the Tracker tab.</p></div>";
    renderComplaints();
  });

  // ---- Know your rights ----
  function renderRights() {
    var box = el("rights-list");
    box.innerHTML = "";
    RIGHTS.forEach(function (r, i) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + (i + 1) + ". " + r.label + "</h3><p>" +
        r.note + "</p></div>" +
        '<div class="recv"><span class="badge-ok">RIGHT ' + (i + 1) + "</span></div>";
      box.appendChild(div);
    });
  }
  renderRights();

  // ---- Bribe spotter quiz ----
  function renderSpotter() {
    var box = el("spotter-list");
    box.innerHTML = "";
    SPOTTER_FLAGS.forEach(function (f) {
      var div = document.createElement("div");
      div.className = "spotter-q";
      var p = document.createElement("p");
      p.textContent = f.text;
      div.appendChild(p);
      ["flag", "safe"].forEach(function (choice) {
        var btn = document.createElement("button");
        btn.className = "flag-btn" + (spotterAnswers[f.id] === choice ? " chosen" : "");
        btn.textContent = choice === "flag" ? "Illegal / Scam" : "Safe";
        btn.addEventListener("click", function () {
          spotterAnswers[f.id] = choice;
          saveJSON(STORE_SPOTTER, spotterAnswers);
          renderSpotter();
        });
        div.appendChild(btn);
      });
      var why = document.createElement("p");
      why.className = "hint";
      why.textContent = spotterAnswers[f.id]
        ? (spotterAnswers[f.id] === f.answer ? "\u2713 Right. " : "\u2717 Not quite. ") + f.why
        : "Tap Illegal / Scam or Safe to see why.";
      div.appendChild(why);
      box.appendChild(div);
    });
  }
  renderSpotter();
  el("spotter-btn").addEventListener("click", function () {
    var score = L.spotterScore(SPOTTER_FLAGS, spotterAnswers);
    el("spotter-result").innerHTML = '<div class="alert ' + (score.allRight ? "ok" : "warn") +
      '"><strong>' + score.text.toUpperCase() + "</strong><p>" +
      (score.allRight
        ? "All four right \u2014 you can spot a bribe. The flags are: Rs 5,000 \u201cfor petrol\u201d, Rs 2,000 for your copy, and the tout outside. All three are illegal or a scam. The safe habit is simple: a free FIR, a free copy, and a number you can track."
        : "You answered " + score.answered + " of " + score.total +
          ". Read the reason under each statement, then try again \u2014 one missed flag can cost Rs 5,000 at the thana door.") +
      "</p></div>";
  });

  // ---- All 3 red flags ----
  function renderRedFlags() {
    var box = el("red-flags-list");
    box.innerHTML = "";
    RED_FLAGS.forEach(function (flag, i) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + (i + 1) + ". " + flag + "</h3></div>" +
        '<div class="recv"><span class="badge-risk">RED FLAG</span></div>';
      box.appendChild(div);
    });
  }
  renderRedFlags();

  // ---- Recovery + emergency ----
  el("recovery-box").innerHTML = '<div class="total"><strong>RECOVERY \u2014 SAMPLE \u00b7 ' +
    L.recoveryText(RECOVERY).toUpperCase() + "</strong>" +
    "<p>" + RECOVERY.note + " Tracking is what keeps a case alive \u2014 " +
    "a case with a number and a timeline cannot quietly vanish.</p></div>";
  el("emergency-box").innerHTML = '<div class="alert risk"><strong>EMERGENCY? CALL ' +
    EMERGENCY + " \u2014 POLICE EMERGENCY</strong><p>In danger right now? Call " +
    EMERGENCY + " first, track the FIR after. " + EMERGENCY +
    " is the only phone number in this project.</p></div>";

  el("reset-demo").addEventListener("click", function () {
    spotterAnswers = {};
    complaints = [];
    selectedCategory = "Mobile snatching";
    saveJSON(STORE_SPOTTER, spotterAnswers);
    saveJSON(STORE_COMPLAINTS, complaints);
    el("fir-search").value = "FIR-2026-4812";
    el("thana-search").value = "";
    el("thana-city").value = "all";
    el("complaint-name").value = "";
    el("complaint-city").value = "";
    el("complaint-detail").value = "";
    el("complaint-result").innerHTML = "";
    el("spotter-result").innerHTML = "";
    showTab("tracker");
    renderCategoryButtons();
    renderFIR();
    renderThanas();
    renderNextSteps();
    renderComplaints();
    renderSpotter();
  });
})();
