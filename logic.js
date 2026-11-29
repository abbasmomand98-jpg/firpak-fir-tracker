// FIRPak — pure logic, no DOM here, so it can be unit-tested in Node.
(function (root) {
  // ---- FIR numbers ----
  // "fir-2026-4812" -> "FIR-2026-4812". "2026-4812" -> "FIR-2026-4812".
  // Spaces are stripped; anything else is returned cleaned, and will
  // simply not match a sample FIR.
  function normalizeFIR(input) {
    var s = String(input || "").trim().toUpperCase()
      .replace(/\s+/g, "-").replace(/-+/g, "-");
    if (/^\d{4}-\d+$/.test(s)) return "FIR-" + s;
    return s;
  }
  function findFIR(firs, id) {
    var q = normalizeFIR(id);
    var found = null;
    (firs || []).forEach(function (f) {
      if (normalizeFIR(f.id) === q) found = f;
    });
    return found;
  }
  // ---- Dates ----
  // "2026-11-12" to "2026-11-29" is 17 days. 5 Nov -> 24 days.
  // 28 Oct -> 32 days. Pure calendar days, UTC, no timezone drift.
  function daysBetween(fromISO, toISO) {
    var a = Date.parse(fromISO + "T00:00:00Z");
    var b = Date.parse(toISO + "T00:00:00Z");
    if (isNaN(a) || isNaN(b)) return null;
    return Math.round((b - a) / (24 * 60 * 60 * 1000));
  }
  function daysSinceRegistration(fir, todayISO) {
    if (!fir || !fir.registered) return null;
    return daysBetween(fir.registered, todayISO);
  }
  // ---- Case stages ----
  // Progress is counted from the timeline's done flags, so the page,
  // the progress line and the saved state can never disagree.
  function stageProgress(fir) {
    var timeline = (fir && fir.timeline) || [];
    var done = 0;
    timeline.forEach(function (s) { if (s.done) done++; });
    var pct = timeline.length ? Math.round(done / timeline.length * 100) : 0;
    return { done: done, total: timeline.length, pct: pct,
             text: done + " of " + timeline.length + " stages done",
             allDone: done === timeline.length && timeline.length > 0 };
  }
  function currentStage(fir) {
    if (!fir || !fir.timeline) return null;
    var cur = null;
    fir.timeline.forEach(function (s) { if (!s.done && !cur) cur = s; });
    return cur;
  }
  function stageLabel(stage) {
    var labels = { "INVESTIGATION": "Investigation",
      "UNDER INVESTIGATION": "Under investigation",
      "CHALLAN FILED": "Challan filed",
      "REGISTERED": "Registered",
      "IN COURT": "In court" };
    return labels[stage] || stage;
  }

  // ---- Thanas ----
  function findThana(thanas, id) {
    var q = String(id || "").trim().toUpperCase();
    var found = null;
    (thanas || []).forEach(function (t) {
      if (String(t.id).toUpperCase() === q) found = t;
    });
    return found;
  }
  // Nearest first: lowest distance at the top. Gulberg 1.2 km first,
  // Saddar Karachi 1,240 km last. The original list is unchanged.
  function sortThanasNearestFirst(thanas) {
    return (thanas || []).slice().sort(function (a, b) {
      return Number(a.distanceKm) - Number(b.distanceKm);
    });
  }
  function nearestThana(thanas) {
    var sorted = sortThanasNearestFirst(thanas);
    return sorted.length ? sorted[0] : null;
  }
  function thanasInCity(thanas, city) {
    var q = String(city || "").trim().toLowerCase();
    if (!q || q === "all") return (thanas || []).slice();
    return (thanas || []).filter(function (t) {
      return t.city.toLowerCase() === q;
    });
  }
  function filterThanas(thanas, query) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) return (thanas || []).slice();
    return (thanas || []).filter(function (t) {
      return (t.name + " " + t.city + " " + t.id).toLowerCase().indexOf(q) !== -1;
    });
  }
  function formatDistance(km) {
    var n = Number(km);
    if (isNaN(n)) return "";
    return (n >= 1000 ? n.toLocaleString("en-US") : String(n)) + " km";
  }

  // ---- Complaint form ----
  // A complaint needs a name, a category from the six, and a city
  // from the seven. The description is optional. No phone number
  // is asked for, anywhere.
  function validateComplaint(form, categories, cities) {
    var errors = [];
    if (!form || !String(form.name || "").trim()) errors.push("name");
    if (!form || (categories || []).indexOf(form.category) === -1) errors.push("category");
    if (!form || (cities || []).indexOf(form.city) === -1) errors.push("city");
    return { ok: errors.length === 0, errors: errors };
  }
  // Mint a reference: "FIR-2026-" + a 4-digit number that is not
  // already used by a sample FIR or a saved complaint. If the
  // candidate is taken, walk up until a free one is found.
  function mintReference(existingIds, candidate) {
    var used = {};
    (existingIds || []).forEach(function (id) { used[normalizeFIR(id)] = true; });
    var n = Number(candidate);
    if (isNaN(n) || n < 1000 || n > 9999) n = 1000;
    var guard = 0;
    while (used["FIR-2026-" + n] && guard < 9000) {
      n = n >= 9999 ? 1000 : n + 1;
      guard++;
    }
    return "FIR-2026-" + n;
  }
  // A minted complaint becomes a trackable FIR at stage REGISTERED.
  function complaintToFIR(complaint, todayISO, todayLabel) {
    return { id: complaint.reference, ps: complaint.ps || "Your nearest thana",
      city: complaint.city, category: complaint.category,
      registered: todayISO, registeredLabel: todayLabel,
      stage: "REGISTERED", stageIdx: 0, challanDue: null,
      next: "Visit the thana within 24 hours with your CNIC",
      note: "Filed on this device — " + (complaint.name || "") + ".",
      timeline: [
        { label: "FIR registered", date: todayLabel, done: true,
          note: "Reference minted — free of charge, Section 154 CrPC." },
        { label: "Investigation started", date: "Not yet", done: false,
          note: "Starts when the thana registers your FIR." },
        { label: "Investigation in progress", date: "Not yet", done: false,
          note: "Evidence being collected." },
        { label: "Challan filed", date: "Not yet", done: false,
          note: "Case goes to court once the challan is filed." },
        { label: "In court / Recovered", date: "Not yet", done: false,
          note: "The case is not closed until this stage." }
      ] };
  }
  // Saved complaints: keep the newest first, at most 5.
  function saveComplaint(saved, complaint) {
    var list = [complaint].concat(saved || []);
    return list.slice(0, 5);
  }

  // ---- Bribe spotter quiz ----
  // answers is an object keyed by flag id -> "flag" or "safe".
  //   All 4 right -> 4 of 4. Nothing answered -> 0 of 4.
  function spotterScore(flags, answers) {
    var correct = 0, answered = 0;
    flags.forEach(function (f) {
      var a = answers[f.id];
      if (a === "flag" || a === "safe") {
        answered++;
        if (a === f.answer) correct++;
      }
    });
    return { correct: correct, answered: answered, total: flags.length,
             text: correct + " of " + flags.length + " right",
             allRight: correct === flags.length && answered === flags.length };
  }

  // ---- Recovery ----
  function recoveryText(recovery) {
    return recovery.recovered + " of " + recovery.total +
      " sample cases recovered";
  }

  var api = { normalizeFIR: normalizeFIR,
              findFIR: findFIR,
              daysBetween: daysBetween,
              daysSinceRegistration: daysSinceRegistration,
              stageProgress: stageProgress,
              currentStage: currentStage,
              stageLabel: stageLabel,
              findThana: findThana,
              sortThanasNearestFirst: sortThanasNearestFirst,
              nearestThana: nearestThana,
              thanasInCity: thanasInCity,
              filterThanas: filterThanas,
              formatDistance: formatDistance,
              validateComplaint: validateComplaint,
              mintReference: mintReference,
              complaintToFIR: complaintToFIR,
              saveComplaint: saveComplaint,
              spotterScore: spotterScore,
              recoveryText: recoveryText };
  if (typeof module !== "undefined") { module.exports = api; }
  else { root.FIRPakLogic = api; }
})(typeof window !== "undefined" ? window : globalThis);
