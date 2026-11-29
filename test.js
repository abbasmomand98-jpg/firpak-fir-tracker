// FIRPak smoke tests — run with: node test.js
// Every canonical figure used in the mockups, slides and copy is asserted here.
var assert = require("assert");
var fs = require("fs");
var data = require("./data.js");
var L = require("./logic.js");

var n = 0;

function eq(a, b, msg) { assert.strictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }
function deep(a, b, msg) { assert.deepStrictEqual(a, b, msg); n++; }

// 1. Data shape: 3 sample FIRs, 8 thanas, 7 cities, 6 categories,
//    5 rights, 4 spotter statements, 3 red flags, 5 next steps.
eq(data.FIRS.length, 3, "there are 3 sample FIRs");
eq(data.THANAS.length, 8, "there are 8 thanas");
eq(data.CITIES.length, 7, "there are 7 cities");
eq(data.CATEGORIES.length, 6, "there are 6 complaint categories");
eq(data.RIGHTS.length, 5, "there are 5 rights");
eq(data.SPOTTER_FLAGS.length, 4, "there are 4 spotter statements");
eq(data.RED_FLAGS.length, 3, "there are 3 red flags");
eq(data.NEXT_STEPS.length, 5, "there are 5 next steps");
eq(data.STAGES.length, 5, "there are 5 case stages");
eq(data.PERSONA.name, "Ahmed Raza", "the persona is Ahmed Raza");
eq(data.PERSONA.age, 29, "Ahmed is 29");
eq(data.PERSONA.city, "Lahore", "Ahmed is from Lahore");
eq(data.TODAY, "2026-11-29", "today is pinned to 2026-11-29");
eq(data.LAW.section, "Section 154 CrPC", "the law is Section 154 CrPC");
eq(data.LAW.fee, 0, "filing an FIR costs Rs 0");
eq(data.EMERGENCY, "15", "the emergency number is 15");
eq(data.RECOVERY.recovered, 3, "3 of the sample cases recovered");
eq(data.RECOVERY.total, 10, "10 sample cases in total");
eq(data.RECOVERY.days, 18, "one sample phone recovered in 18 days");

// 2. The three sample FIRs, word for word.
var f1 = L.findFIR(data.FIRS, "FIR-2026-4812");
eq(f1.ps, "Gulberg Police Station", "4812 is Gulberg Police Station");
eq(f1.city, "Lahore", "4812 is in Lahore");
eq(f1.category, "Mobile snatching", "4812 is a mobile snatching");
eq(f1.registered, "2026-11-12", "4812 was registered 12 Nov 2026");
eq(f1.registeredLabel, "12 Nov 2026", "4812 registered label is 12 Nov 2026");
eq(f1.stage, "INVESTIGATION", "4812 is at stage INVESTIGATION");
eq(f1.stageIdx, 2, "4812 is at stage index 2");
eq(f1.challanDue, "12 Dec 2026", "4812 challan is due 12 Dec 2026");
eq(f1.timeline.length, 5, "4812 has a 5-stage timeline");
eq(f1.timeline[0].done, true, "4812 stage 1 is done");
eq(f1.timeline[1].done, true, "4812 stage 2 is done");
eq(f1.timeline[2].done, false, "4812 stage 3 is not done");
ok(f1.timeline[1].note.indexOf("Liberty Market") !== -1, "4812 timeline names Liberty Market");
var f2 = L.findFIR(data.FIRS, "FIR-2026-077");
eq(f2.ps, "Model Town Police Station", "077 is Model Town Police Station");
eq(f2.category, "Motorcycle theft", "077 is a motorcycle theft");
eq(f2.registered, "2026-11-05", "077 was registered 5 Nov 2026");
eq(f2.stage, "UNDER INVESTIGATION", "077 is UNDER INVESTIGATION");
ok(f2.next.indexOf("Suspect identified") !== -1, "077 has a suspect identified");
var f3 = L.findFIR(data.FIRS, "FIR-2026-310");
eq(f3.ps, "Saddar Police Station", "310 is Saddar Police Station");
eq(f3.city, "Karachi", "310 is in Karachi");
eq(f3.category, "House burglary", "310 is a house burglary");
eq(f3.registered, "2026-10-28", "310 was registered 28 Oct 2026");
eq(f3.stage, "CHALLAN FILED", "310 is CHALLAN FILED");
eq(f3.stageIdx, 3, "310 is at stage index 3");
ok(f3.next.indexOf("court") !== -1, "310 is in court");
eq(f3.timeline[3].done, true, "310 stage 4 (challan filed) is done");
eq(f3.timeline[3].date, "20 Nov 2026", "310 challan was filed 20 Nov 2026");

// 3. FIR number normalisation and lookup.
eq(L.normalizeFIR("fir-2026-4812"), "FIR-2026-4812", "lowercase is normalised");
eq(L.normalizeFIR("  FIR-2026-4812  "), "FIR-2026-4812", "spaces are stripped");
eq(L.normalizeFIR("2026-4812"), "FIR-2026-4812", "a bare 2026-4812 gets the FIR- prefix");
eq(L.normalizeFIR("FIR 2026 4812"), "FIR-2026-4812", "spaces inside are stripped");
eq(L.findFIR(data.FIRS, "fir-2026-077").id, "FIR-2026-077", "lookup is case-insensitive");
eq(L.findFIR(data.FIRS, "2026-310").id, "FIR-2026-310", "lookup accepts the bare number");
eq(L.findFIR(data.FIRS, "FIR-2026-9999"), null, "an unknown FIR finds nothing");
eq(L.findFIR(data.FIRS, ""), null, "an empty lookup finds nothing");
eq(L.findFIR(data.FIRS, "FIR-2026-481"), null, "a short number finds nothing");

// 4. Days since registration — pinned to 29 Nov 2026.
eq(L.daysBetween("2026-11-12", "2026-11-29"), 17, "12 Nov to 29 Nov is 17 days");
eq(L.daysBetween("2026-11-05", "2026-11-29"), 24, "5 Nov to 29 Nov is 24 days");
eq(L.daysBetween("2026-10-28", "2026-11-29"), 32, "28 Oct to 29 Nov is 32 days");
eq(L.daysBetween("2026-11-29", "2026-11-29"), 0, "the same day is 0 days");
eq(L.daysBetween("bad", "2026-11-29"), null, "a bad date gives null");
eq(L.daysSinceRegistration(f1, data.TODAY), 17, "4812 is 17 days in");
eq(L.daysSinceRegistration(f2, data.TODAY), 24, "077 is 24 days in");
eq(L.daysSinceRegistration(f3, data.TODAY), 32, "310 is 32 days in");
eq(L.daysSinceRegistration(null, data.TODAY), null, "no FIR gives no days");

// 5. Stage progress — counted from the timeline's done flags.
var p1 = L.stageProgress(f1);
eq(p1.done, 2, "4812 has 2 of 5 stages done");
eq(p1.total, 5, "4812 has 5 stages");
eq(p1.pct, 40, "2 of 5 is 40%");
eq(p1.text, "2 of 5 stages done", "the progress text is '2 of 5 stages done'");
ok(!p1.allDone, "4812 is not all done");
var p3 = L.stageProgress(f3);
eq(p3.done, 4, "310 has 4 of 5 stages done");
eq(p3.pct, 80, "4 of 5 is 80%");
eq(L.stageProgress(null).done, 0, "no FIR has 0 stages done");
eq(L.currentStage(f1).label, "Investigation in progress", "4812 current stage is investigation in progress");
eq(L.currentStage(f3).label, "In court / Recovered", "310 current stage is in court / recovered");
eq(L.stageLabel("INVESTIGATION"), "Investigation", "the INVESTIGATION label is 'Investigation'");
eq(L.stageLabel("CHALLAN FILED"), "Challan filed", "the CHALLAN FILED label is 'Challan filed'");

// 6. Thanas — all eight, nearest first, city filter, search.
eq(data.THANAS.length, 8, "there are 8 thanas");
var sorted = L.sortThanasNearestFirst(data.THANAS);
eq(sorted[0].id, "GLB", "nearest is Gulberg at 1.2 km");
eq(sorted[0].distanceKm, 1.2, "Gulberg is 1.2 km away");
eq(sorted[1].id, "MTN", "second nearest is Model Town at 4.5 km");
eq(sorted[7].id, "SDK", "farthest is Saddar Karachi at 1,240 km");
eq(L.nearestThana(data.THANAS).id, "GLB", "the nearest thana is Gulberg");
eq(L.findThana(data.THANAS, "MGL").name, "Margalla Police Station", "MGL is Margalla");
eq(L.findThana(data.THANAS, "NOPE"), null, "an unknown thana finds nothing");
eq(L.thanasInCity(data.THANAS, "Lahore").length, 2, "2 thanas are in Lahore");
eq(L.thanasInCity(data.THANAS, "Karachi").length, 1, "1 thana is in Karachi");
eq(L.thanasInCity(data.THANAS, "all").length, 8, "all cities returns all 8 thanas");
eq(L.filterThanas(data.THANAS, "saddar").length, 2, "searching Saddar finds 2 thanas");
eq(L.filterThanas(data.THANAS, "cantt").length, 2, "searching Cantt finds 2 thanas");
eq(L.filterThanas(data.THANAS, "").length, 8, "an empty search returns all 8 thanas");
eq(L.filterThanas(data.THANAS, "zzz").length, 0, "a nonsense search finds nothing");
eq(L.formatDistance(1.2), "1.2 km", "1.2 km formats as 1.2 km");
eq(L.formatDistance(1240), "1,240 km", "1240 km formats as 1,240 km");
data.THANAS.forEach(function (t) {
  eq(t.desk, "24-hour desk", t.name + " has a 24-hour desk");
  ok(t.sho.indexOf("(SAMPLE)") !== -1, t.name + " SHO name is marked SAMPLE");
});
var cities = {};
data.THANAS.forEach(function (t) { cities[t.city] = true; });
eq(Object.keys(cities).length, 7, "the thanas cover 7 cities");

// 7. Complaint categories and cities.
deep(data.CATEGORIES, ["Mobile snatching", "Bike theft", "House burglary",
  "Harassment", "Fraud", "Other"], "the six categories are exact");
deep(data.CITIES, ["Lahore", "Karachi", "Islamabad", "Peshawar",
  "Rawalpindi", "Faisalabad", "Multan"], "the seven cities are exact");

// 8. Complaint validation — name, category, city; no phone number.
var good = { name: "Ahmed Raza", category: "Mobile snatching", city: "Lahore" };
ok(L.validateComplaint(good, data.CATEGORIES, data.CITIES).ok, "a complete complaint is valid");
eq(L.validateComplaint({ name: "", category: "Mobile snatching", city: "Lahore" }, data.CATEGORIES, data.CITIES).ok, false, "a complaint with no name is invalid");
eq(L.validateComplaint({ name: "Ahmed", category: "Robbery", city: "Lahore" }, data.CATEGORIES, data.CITIES).ok, false, "a complaint with an unknown category is invalid");
eq(L.validateComplaint({ name: "Ahmed", category: "Fraud", city: "Quetta" }, data.CATEGORIES, data.CITIES).ok, false, "a complaint with an unknown city is invalid");
eq(L.validateComplaint(null, data.CATEGORIES, data.CITIES).ok, false, "no complaint at all is invalid");
deep(L.validateComplaint({ name: "", category: "Robbery", city: "Quetta" }, data.CATEGORIES, data.CITIES).errors,
  ["name", "category", "city"], "all three missing fields are named");

// 9. Minting a reference — FIR-2026-XXXX, never colliding.
var ref = L.mintReference(["FIR-2026-4812", "FIR-2026-077"], 5941);
eq(ref, "FIR-2026-5941", "a free candidate is minted as-is");
var ref2 = L.mintReference(["FIR-2026-4812"], 4812);
eq(ref2, "FIR-2026-4813", "a taken candidate walks up to the next free number");
ok(/^FIR-2026-\d{4}$/.test(L.mintReference([], 1000)), "a minted reference matches FIR-2026-XXXX");
var minted = L.mintReference(["FIR-2026-4812", "FIR-2026-077", "FIR-2026-310"], 4812);
ok(["FIR-2026-4812", "FIR-2026-077", "FIR-2026-310"].indexOf(minted) === -1, "a minted reference never collides with a sample FIR");

// 10. A minted complaint becomes a trackable FIR at stage REGISTERED.
var comp = { reference: "FIR-2026-5941", name: "Ahmed Raza",
  category: "Mobile snatching", city: "Lahore", detail: "", ps: "Your nearest thana" };
var asFIR = L.complaintToFIR(comp, data.TODAY, data.TODAY_LABEL);
eq(asFIR.id, "FIR-2026-5941", "the minted FIR keeps the reference");
eq(asFIR.stage, "REGISTERED", "a minted FIR starts at REGISTERED");
eq(asFIR.registered, "2026-11-29", "a minted FIR is registered today");
eq(asFIR.timeline.length, 5, "a minted FIR has a 5-stage timeline");
eq(asFIR.timeline[0].done, true, "a minted FIR stage 1 is done");
eq(asFIR.timeline[1].done, false, "a minted FIR stage 2 is not done");
eq(L.stageProgress(asFIR).done, 1, "a minted FIR has 1 of 5 stages done");
var saved = L.saveComplaint([], comp);
eq(saved.length, 1, "one saved complaint");
for (var i = 0; i < 6; i++) saved = L.saveComplaint(saved, { reference: "FIR-2026-" + (6000 + i), name: "Person " + i, category: "Fraud", city: "Lahore", detail: "" });
eq(saved.length, 5, "at most 5 complaints are kept");
eq(saved[0].reference, "FIR-2026-6005", "the newest complaint is first");

// 11. Know your rights — the five rights, word for word.
eq(data.RIGHTS[0].label, "FIR is free", "right 1 is FIR is free");
ok(data.RIGHTS[0].note.indexOf("Rs 0") !== -1, "right 1 says Rs 0");
eq(data.RIGHTS[1].label, "You get a free copy", "right 2 is a free copy");
eq(data.RIGHTS[2].label, "Police must register it", "right 3 is must register");
ok(data.RIGHTS[2].note.indexOf("SP / IGP") !== -1, "right 3 names the SP / IGP");
eq(data.RIGHTS[3].label, "You can track it", "right 4 is you can track it");
ok(data.RIGHTS[3].note.indexOf("FIR number") !== -1, "right 4 names the FIR number");
ok(data.RIGHTS[4].label.indexOf("chai pani") !== -1, "right 5 names chai pani");
ok(data.RIGHTS[4].note.indexOf("bribe") !== -1, "right 5 says bribe");

// 12. Bribe spotter scoring — 3 flags, 1 safe habit.
var allRight = { "petrol": "flag", "copy-fee": "flag",
  "tout": "flag", "proper": "safe" };
var s1 = L.spotterScore(data.SPOTTER_FLAGS, allRight);
eq(s1.correct, 4, "all four answers right scores 4");
eq(s1.text, "4 of 4 right", "the score text is '4 of 4 right'");
ok(s1.allRight, "all right is true when all four are right");
var s2 = L.spotterScore(data.SPOTTER_FLAGS, { "petrol": "flag", "proper": "flag" });
eq(s2.correct, 1, "one right answer scores 1");
eq(s2.answered, 2, "two answers were given");
ok(!s2.allRight, "all right is false with answers missing");
var s3 = L.spotterScore(data.SPOTTER_FLAGS, {});
eq(s3.correct, 0, "no answers scores 0");
eq(s3.answered, 0, "no answers were given");
var flags = data.SPOTTER_FLAGS.filter(function (f) { return f.answer === "flag"; });
eq(flags.length, 3, "3 spotter statements are red flags");
var safe = data.SPOTTER_FLAGS.filter(function (f) { return f.answer === "safe"; });
eq(safe.length, 1, "1 spotter statement is a safe habit");

// 13. The three red flags and the safe habit, word for word.
ok(data.RED_FLAGS[0].indexOf("Rs 5,000") !== -1, "red flag 1 names Rs 5,000");
ok(data.RED_FLAGS[0].indexOf("ILLEGAL") !== -1, "red flag 1 is ILLEGAL");
ok(data.RED_FLAGS[1].indexOf("Rs 2,000") !== -1, "red flag 2 names Rs 2,000");
ok(data.RED_FLAGS[1].indexOf("ILLEGAL") !== -1, "red flag 2 is ILLEGAL");
ok(data.RED_FLAGS[2].indexOf("tout") !== -1, "red flag 3 names the tout");
ok(data.RED_FLAGS[2].indexOf("SCAM") !== -1, "red flag 3 is a SCAM");
ok(data.SAFE_HABIT.indexOf("FIR number") !== -1, "the safe habit names the FIR number");
ok(data.SAFE_HABIT.indexOf("touts are not police") !== -1, "the safe habit says touts are not police");

// 14. Recovery figures.
eq(L.recoveryText(data.RECOVERY), "3 of 10 sample cases recovered", "the recovery text is '3 of 10 sample cases recovered'");
ok(data.RECOVERY.note.indexOf("18 days") !== -1, "the recovery note names 18 days");

// 15. The demo's source files all exist.
["index.html", "style.css", "data.js", "logic.js", "app.js"].forEach(function (f) {
  ok(fs.existsSync(f), f + " exists");
});

console.log("\n" + n + " unit assertions passed.");
