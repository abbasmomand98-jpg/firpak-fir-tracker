// FIRPak DOM smoke test — run with: node dom-smoke.js
// Executes data.js + logic.js + app.js in a tiny fake DOM (vm sandbox)
// and asserts the page renders the canonical figures.
var fs = require("fs");
var vm = require("vm");
var assert = require("assert");

function FakeEl(tag) {
  this.tagName = (tag || "div").toUpperCase();
  this.children = [];
  this._html = "";
  this.textContent = "";
  this.value = "";
  this.checked = false;
  this.disabled = false;
  this.className = "";
  this.style = {};
  this.listeners = {};
  this.attributes = {};
  this.type = "";
}
FakeEl.prototype.addEventListener = function (ev, fn) {
  (this.listeners[ev] = this.listeners[ev] || []).push(fn);
};
FakeEl.prototype.appendChild = function (child) { this.children.push(child); return child; };
FakeEl.prototype.setAttribute = function (k, v) { this.attributes[k] = v; };
FakeEl.prototype.getAttribute = function (k) { return this.attributes[k]; };
Object.defineProperty(FakeEl.prototype, "innerHTML", {
  get: function () { return this._html; },
  set: function (v) { this._html = String(v); this.children = []; }
});

var byId = {};
function el(id) {
  if (!byId[id]) byId[id] = new FakeEl("div");
  return byId[id];
}
var documentStub = {
  getElementById: el,
  createElement: function (tag) { return new FakeEl(tag); }
};
var store = {};
var localStorageStub = {
  getItem: function (k) { return store[k] || null; },
  setItem: function (k, v) { store[k] = String(v); }
};
function fire(id, ev, arg) {
  (byId[id].listeners[ev] || []).forEach(function (fn) { fn(arg || {}); });
}
function fireEl(node, ev, arg) {
  (node.listeners[ev] || []).forEach(function (fn) { fn(arg || {}); });
}

var sandbox = { document: documentStub, localStorage: localStorageStub, console: console,
  Date: Date, Math: Math, setInterval: function () { return 0; }, clearInterval: function () {} };
sandbox.window = sandbox;
vm.createContext(sandbox);
// Pre-seed the fake DOM with the defaults index.html declares in markup
// (the fake DOM does not parse value/selected/checked attributes).
el("fir-search").value = "FIR-2026-4812";
el("thana-search").value = "";
el("thana-city").value = "all";
el("complaint-name").value = "";
el("complaint-city").value = "";
el("complaint-detail").value = "";
["data.js", "logic.js", "app.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(f, "utf8"), sandbox, { filename: f });
});

var n = 0;
function eq(a, b, msg) { assert.strictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }

// 1. Tracker tab is active on load; FIR-2026-4812 renders.
eq(el("section-tracker").style.display, "block", "tracker section shows on load");
ok(el("fir-result").innerHTML.indexOf("FIR-2026-4812") !== -1, "the result names FIR-2026-4812");
ok(el("fir-result").innerHTML.indexOf("GULBERG POLICE STATION") !== -1, "the result names Gulberg Police Station");
ok(el("fir-result").innerHTML.indexOf("Mobile snatching") !== -1, "the result names mobile snatching");
ok(el("fir-result").innerHTML.indexOf("INVESTIGATION") !== -1, "the result names INVESTIGATION");
ok(el("fir-result").innerHTML.indexOf("12 Dec 2026") !== -1, "the result names the challan due date");
ok(el("fir-result").innerHTML.indexOf("17 days") !== -1, "the result says 17 days since registration");
eq(el("fir-timeline").children.length, 5, "the timeline renders 5 stages");
ok(el("fir-timeline").children[0].innerHTML.indexOf("FIR registered") !== -1, "stage 1 is FIR registered");
ok(el("fir-timeline").children[0].innerHTML.indexOf("DONE") !== -1, "stage 1 is done");
ok(el("fir-timeline").children[2].innerHTML.indexOf("Investigation in progress") !== -1, "stage 3 is investigation in progress");
ok(el("fir-timeline").children[2].innerHTML.indexOf("NOW") !== -1, "stage 3 is the current stage");
ok(el("fir-timeline").children[3].innerHTML.indexOf("12 Dec 2026") !== -1, "stage 4 names the challan due date");
ok(el("fir-summary").textContent.indexOf("2 of 5 stages done") !== -1, "the summary says 2 of 5 stages done");
ok(el("fir-summary").textContent.indexOf("40%") !== -1, "the summary says 40%");
// Lowercase + bare-number lookup.
el("fir-search").value = "fir-2026-077";
fire("fir-btn", "click");
ok(el("fir-result").innerHTML.indexOf("FIR-2026-077") !== -1, "lowercase lookup finds FIR-2026-077");
ok(el("fir-result").innerHTML.indexOf("Motorcycle theft") !== -1, "077 is a motorcycle theft");
ok(el("fir-result").innerHTML.indexOf("24 days") !== -1, "077 is 24 days in");
ok(el("fir-summary").textContent.indexOf("Suspect identified") !== -1, "077 names the suspect identified");
el("fir-search").value = "2026-310";
fire("fir-btn", "click");
ok(el("fir-result").innerHTML.indexOf("FIR-2026-310") !== -1, "bare-number lookup finds FIR-2026-310");
ok(el("fir-result").innerHTML.indexOf("House burglary") !== -1, "310 is a house burglary");
ok(el("fir-result").innerHTML.indexOf("CHALLAN FILED") !== -1, "310 is CHALLAN FILED");
ok(el("fir-summary").textContent.indexOf("4 of 5 stages done") !== -1, "310 has 4 of 5 stages done");
// Not found.
el("fir-search").value = "FIR-2026-9999";
fire("fir-btn", "click");
ok(el("fir-result").innerHTML.indexOf("NO FIR FOUND") !== -1, "an unknown number is not found");
eq(el("fir-timeline").children.length, 0, "no timeline renders for an unknown number");
// Sample buttons restore the case.
fire("sample-fir-1", "click");
eq(el("fir-search").value, "FIR-2026-4812", "sample button 1 fills FIR-2026-4812");
ok(el("fir-result").innerHTML.indexOf("INVESTIGATION") !== -1, "sample button 1 restores the case");

// 2. Thana finder: 8 thanas, nearest first, city filter, search.
fire("tab-thanas", "click");
eq(el("section-thanas").style.display, "block", "thanas section shows on tab click");
eq(el("section-tracker").style.display, "none", "tracker section hides on tab click");
ok(el("nearest-thana").innerHTML.indexOf("GULBERG POLICE STATION") !== -1, "the nearest thana is Gulberg");
ok(el("nearest-thana").innerHTML.indexOf("1.2 km") !== -1, "Gulberg is 1.2 km away");
eq(el("thana-list").children.length, 8, "thana list renders 8 thanas");
ok(el("thana-list").children[0].innerHTML.indexOf("Gulberg Police Station") !== -1, "first thana is Gulberg");
ok(el("thana-list").children[0].innerHTML.indexOf("NEAREST") !== -1, "Gulberg is marked NEAREST");
ok(el("thana-list").children[7].innerHTML.indexOf("Saddar Police Station") !== -1, "last thana is Saddar Karachi");
ok(el("thana-list").children[7].innerHTML.indexOf("1,240 km") !== -1, "Saddar Karachi is 1,240 km away");
ok(el("thana-list").children[7].innerHTML.indexOf("(SAMPLE)") !== -1, "SHO names are marked SAMPLE");
ok(el("thana-summary").textContent.indexOf("8 of 8 sample thanas") !== -1, "the summary counts 8 of 8 thanas");
ok(el("thana-summary").textContent.indexOf("7 cities") !== -1, "the summary counts 7 cities");
// City filter: Lahore shows 2.
el("thana-city").value = "Lahore";
fire("thana-city", "change");
eq(el("thana-list").children.length, 2, "the Lahore filter shows 2 thanas");
ok(el("thana-list").children[1].innerHTML.indexOf("Model Town") !== -1, "the second Lahore thana is Model Town");
el("thana-city").value = "all";
fire("thana-city", "change");
eq(el("thana-list").children.length, 8, "the all-cities filter restores 8 thanas");
// Search.
el("thana-search").value = "cantt";
fire("thana-search", "input");
eq(el("thana-list").children.length, 2, "searching Cantt finds 2 thanas");
el("thana-search").value = "";
fire("thana-search", "input");
eq(el("thana-list").children.length, 8, "clearing the search restores 8 thanas");

// 3. File a complaint: validation, minting, trackability.
fire("tab-complaint", "click");
eq(el("section-complaint").style.display, "block", "complaint section shows on tab click");
eq(el("next-steps").children.length, 5, "what happens next renders 5 steps");
ok(el("next-steps").children[1].innerHTML.indexOf("24 hours") !== -1, "step 2 names 24 hours");
ok(el("next-steps").children[2].innerHTML.indexOf("free") !== -1, "step 3 says the FIR is free");
ok(el("complaint-list").innerHTML.indexOf("No complaints filed") !== -1, "no complaints are filed yet");
// Incomplete first.
fire("complaint-btn", "click");
ok(el("complaint-result").innerHTML.indexOf("FILL IN THE MISSING BITS FIRST") !== -1, "an incomplete complaint is refused");
// Complete: name + city, category already Mobile snatching.
el("complaint-name").value = "Ahmed Raza";
el("complaint-city").value = "Lahore";
el("complaint-detail").value = "Phone snatched near Liberty Market.";
fire("complaint-btn", "click");
ok(el("complaint-result").innerHTML.indexOf("COMPLAINT FILED") !== -1, "a complete complaint is filed");
ok(el("complaint-result").innerHTML.indexOf("FIR-2026-") !== -1, "a reference is minted");
ok(el("complaint-result").innerHTML.indexOf("free") !== -1, "the result says the FIR is free");
eq(el("complaint-list").children.length, 1, "one complaint is saved after filing");
ok(el("complaint-list").children[0].innerHTML.indexOf("Ahmed Raza") !== -1, "the complaint names Ahmed Raza");
ok(el("complaint-list").children[0].innerHTML.indexOf("Mobile snatching") !== -1, "the complaint names the category");
ok((store["firpak-complaints"] || "").indexOf("FIR-2026-") !== -1, "the complaint persists in localStorage");
// The minted reference is trackable in the Tracker tab.
var minted = JSON.parse(store["firpak-complaints"])[0].reference;
fire("tab-tracker", "click");
el("fir-search").value = minted;
fire("fir-btn", "click");
ok(el("fir-result").innerHTML.indexOf(minted) !== -1, "the minted reference is trackable");
ok(el("fir-result").innerHTML.indexOf("REGISTERED") !== -1, "the minted case starts at REGISTERED");
ok(el("fir-summary").textContent.indexOf("1 of 5 stages done") !== -1, "the minted case has 1 of 5 stages done");
// Category buttons switch the selected category.
fire("tab-complaint", "click");
fire("cat-fraud", "click");
eq(el("cat-fraud").className, "cat-btn chosen", "Fraud is the chosen category after the click");

// 4. Rights + spotter: 5 rights, 4 statements, 3 red flags, recovery, 15.
fire("tab-rights", "click");
eq(el("section-rights").style.display, "block", "rights section shows on tab click");
eq(el("rights-list").children.length, 5, "rights list renders 5 rights");
ok(el("rights-list").children[0].innerHTML.indexOf("FIR is free") !== -1, "right 1 is FIR is free");
ok(el("rights-list").children[0].innerHTML.indexOf("Rs 0") !== -1, "right 1 says Rs 0");
ok(el("rights-list").children[2].innerHTML.indexOf("SP / IGP") !== -1, "right 3 names the SP / IGP");
ok(el("rights-list").children[4].innerHTML.indexOf("chai pani") !== -1, "right 5 names chai pani");
eq(el("spotter-list").children.length, 4, "spotter renders 4 statements");
eq(el("red-flags-list").children.length, 3, "red-flags list renders 3 flags");
ok(el("red-flags-list").children[0].innerHTML.indexOf("Rs 5,000") !== -1, "red flag 1 names Rs 5,000");
ok(el("red-flags-list").children[2].innerHTML.indexOf("tout") !== -1, "red flag 3 names the tout");
ok(el("recovery-box").innerHTML.indexOf("3 OF 10 SAMPLE CASES RECOVERED") !== -1, "the recovery box says 3 of 10 recovered");
ok(el("recovery-box").innerHTML.indexOf("18 days") !== -1, "the recovery box names 18 days");
ok(el("emergency-box").innerHTML.indexOf("CALL 15") !== -1, "the emergency box says call 15");
// children of each question: [text, Illegal/Scam button, Safe button, reason]
function answerSpotter(i, choice) {
  var q = el("spotter-list").children[i];
  fireEl(q.children[choice === "flag" ? 1 : 2], "click");
}
answerSpotter(0, "flag"); answerSpotter(1, "flag"); answerSpotter(2, "flag");
answerSpotter(3, "safe");
fire("spotter-btn", "click");
ok(el("spotter-result").innerHTML.indexOf("4 OF 4 RIGHT") !== -1, "all four spotter answers right scores 4 of 4");
ok((store["firpak-spotter"] || "").indexOf("petrol") !== -1, "spotter answers persist in localStorage");

// 5. Reset restores the canonical defaults.
fire("reset-demo", "click");
eq(el("section-tracker").style.display, "block", "reset returns to the tracker tab");
ok(el("fir-result").innerHTML.indexOf("FIR-2026-4812") !== -1, "reset restores FIR-2026-4812");
ok(el("fir-result").innerHTML.indexOf("17 days") !== -1, "reset restores 17 days since registration");
eq(el("thana-list").children.length, 8, "reset restores 8 thanas");
eq(el("complaint-list").children.length, 0, "reset clears the saved complaints");
ok(el("complaint-list").innerHTML.indexOf("No complaints filed") !== -1, "reset restores the empty complaints note");
eq(el("fir-search").value, "FIR-2026-4812", "reset restores the FIR search value");
eq(el("complaint-name").value, "", "reset clears the complaint name");

console.log("\n" + n + " DOM assertions passed.");
