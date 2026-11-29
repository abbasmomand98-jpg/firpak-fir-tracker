// FIRPak — Police FIR Tracker & Complaint Helper (UX Concept).
// IMPORTANT: every FIR number, station, distance, date, right and
// recovery figure below is SAMPLE data invented for this UX concept
// demo. These are NOT real cases, real stations' live records or
// real officers. All SHO names are samples — no real officer's name
// is used anywhere. Filing an FIR is free by law (Section 154
// CrPC). The only phone number anywhere in this project is 15,
// the police emergency number.

// PERSONA: Ahmed Raza, 29, Lahore — phone snatched at gunpoint near
// Liberty Market on a foggy December evening. At Gulberg thana he
// was told to "come tomorrow", then asked Rs 5,000 "for petrol" to
// register the FIR. Three weeks later: no call, no copy, no FIR number.
// Illustrative proto-persona — a design hypothesis, not an interviewed
// participant.
var PERSONA = { name: "Ahmed Raza", age: 29, city: "Lahore",
  place: "near Liberty Market",
  story: "phone snatched at gunpoint on a foggy December evening",
  thana: "told to \"come tomorrow\", then asked Rs 5,000 \"for petrol\" to register the FIR",
  after: "Three weeks later: no call, no copy, no FIR number." };

// LAW — the one fact every screen in this demo repeats:
//   Filing an FIR is FREE by law: Section 154 CrPC — police must
//   register an FIR for a cognizable offence and must give the
//   complainant a free copy. No fee, ever.
var LAW = { section: "Section 154 CrPC", fee: 0,
  text: "Filing an FIR is free by law. No fee, ever." };

// EMERGENCY — the only phone number anywhere in this project.
var EMERGENCY = "15";

// STAGES — the five stages every FIR travels through.
var STAGES = [
  "FIR registered",
  "Investigation started",
  "Investigation in progress",
  "Challan filed",
  "In court / Recovered"
];

// FIRS — the three sample FIRs the tracker can look up.
//   FIR-2026-4812 — Gulberg Police Station, Lahore — mobile
//   snatching — registered 12 Nov 2026 — stage INVESTIGATION —
//   challan due 12 Dec 2026.
//   FIR-2026-077 — Model Town Police Station, Lahore — motorcycle
//   theft — stage UNDER INVESTIGATION, suspect identified.
//   FIR-2026-310 — Saddar Police Station, Karachi — house burglary
//   — stage CHALLAN FILED, in court.
// Any other number -> not found.
var FIRS = [
  { id: "FIR-2026-4812", ps: "Gulberg Police Station", city: "Lahore",
    category: "Mobile snatching", registered: "2026-11-12",
    registeredLabel: "12 Nov 2026", stage: "INVESTIGATION",
    stageIdx: 2, challanDue: "12 Dec 2026",
    next: "Challan due 12 Dec 2026",
    note: "Phone snatched at gunpoint near Liberty Market.",
    timeline: [
      { label: "FIR registered", date: "12 Nov 2026", done: true,
        note: "Registered free of charge — Section 154 CrPC." },
      { label: "Investigation started", date: "13 Nov 2026", done: true,
        note: "CCTV from Liberty Market requested." },
      { label: "Investigation in progress", date: "Now", done: false,
        note: "Evidence being collected; challan due 12 Dec 2026." },
      { label: "Challan filed", date: "Due 12 Dec 2026", done: false,
        note: "Case goes to court once the challan is filed." },
      { label: "In court / Recovered", date: "Not yet", done: false,
        note: "The case is not closed until this stage." }
    ] },
  { id: "FIR-2026-077", ps: "Model Town Police Station", city: "Lahore",
    category: "Motorcycle theft", registered: "2026-11-05",
    registeredLabel: "5 Nov 2026", stage: "UNDER INVESTIGATION",
    stageIdx: 2, challanDue: null,
    next: "Suspect identified — challan expected soon",
    note: "Motorcycle stolen outside a house in Model Town.",
    timeline: [
      { label: "FIR registered", date: "5 Nov 2026", done: true,
        note: "Registered free of charge — Section 154 CrPC." },
      { label: "Investigation started", date: "6 Nov 2026", done: true,
        note: "Theft reported; nearby CCTV checked." },
      { label: "Investigation in progress", date: "Now", done: false,
        note: "Suspect identified — challan expected soon." },
      { label: "Challan filed", date: "Not yet", done: false,
        note: "Case goes to court once the challan is filed." },
      { label: "In court / Recovered", date: "Not yet", done: false,
        note: "The case is not closed until this stage." }
    ] },
  { id: "FIR-2026-310", ps: "Saddar Police Station", city: "Karachi",
    category: "House burglary", registered: "2026-10-28",
    registeredLabel: "28 Oct 2026", stage: "CHALLAN FILED",
    stageIdx: 3, challanDue: null,
    next: "In court — case proceeding",
    note: "House burgled in Saddar while the family was away.",
    timeline: [
      { label: "FIR registered", date: "28 Oct 2026", done: true,
        note: "Registered free of charge — Section 154 CrPC." },
      { label: "Investigation started", date: "29 Oct 2026", done: true,
        note: "Scene examined; fingerprints taken." },
      { label: "Investigation in progress", date: "10 Nov 2026", done: true,
        note: "Evidence collected; suspects traced." },
      { label: "Challan filed", date: "20 Nov 2026", done: true,
        note: "Challan filed — case is now in court." },
      { label: "In court / Recovered", date: "Now", done: false,
        note: "In court — case proceeding." }
    ] }
];

// THANAS — 8 sample stations, 7 cities. Distances are sample
// distances from Gulberg, Lahore. Every thana has a 24-hour desk.
// All SHO names are SAMPLES — no real officer is named anywhere.
var THANAS = [
  { id: "GLB", name: "Gulberg Police Station", city: "Lahore",
    distanceKm: 1.2, desk: "24-hour desk", sho: "SHO R. Ahmed (SAMPLE)" },
  { id: "MTN", name: "Model Town Police Station", city: "Lahore",
    distanceKm: 4.5, desk: "24-hour desk", sho: "SHO S. Khan (SAMPLE)" },
  { id: "SDK", name: "Saddar Police Station", city: "Karachi",
    distanceKm: 1240, desk: "24-hour desk", sho: "SHO A. Malik (SAMPLE)" },
  { id: "MGL", name: "Margalla Police Station", city: "Islamabad",
    distanceKm: 380, desk: "24-hour desk", sho: "SHO F. Hussain (SAMPLE)" },
  { id: "SDP", name: "Saddar Police Station", city: "Peshawar",
    distanceKm: 420, desk: "24-hour desk", sho: "SHO N. Afridi (SAMPLE)" },
  { id: "CTR", name: "Cantt Police Station", city: "Rawalpindi",
    distanceKm: 290, desk: "24-hour desk", sho: "SHO U. Raja (SAMPLE)" },
  { id: "CLF", name: "Civil Lines Police Station", city: "Faisalabad",
    distanceKm: 180, desk: "24-hour desk", sho: "SHO T. Iqbal (SAMPLE)" },
  { id: "CTM", name: "Cantt Police Station", city: "Multan",
    distanceKm: 350, desk: "24-hour desk", sho: "SHO W. Shah (SAMPLE)" }
];

// CITIES — the seven cities the thanas cover.
var CITIES = ["Lahore", "Karachi", "Islamabad", "Peshawar",
  "Rawalpindi", "Faisalabad", "Multan"];

// CATEGORIES — the six complaint categories on the form.
var CATEGORIES = [
  "Mobile snatching", "Bike theft", "House burglary",
  "Harassment", "Fraud", "Other"
];

// RIGHTS — know your rights (5). Section 154 CrPC.
var RIGHTS = [
  { id: "free", label: "FIR is free",
    note: "Rs 0 — no fee, ever." },
  { id: "copy", label: "You get a free copy",
    note: "Demand it. It is yours by law." },
  { id: "must-register", label: "Police must register it",
    note: "Refusal can be reported to the SP / IGP." },
  { id: "track", label: "You can track it",
    note: "Always ask for the FIR number." },
  { id: "no-bribe", label: "No one may ask for \u201cchai pani\u201d",
    note: "That is a bribe. Say no." }
];

// SPOTTER — four statements in the quiz: three red flags and one
// safe habit. The demo asks the user to call each one illegal,
// a scam, or safe.
var SPOTTER_FLAGS = [
  { id: "petrol", text: "An officer asks you for Rs 5,000 \u201cfor petrol\u201d to register your FIR.",
    answer: "flag", why: "ILLEGAL — registration is free by law, Section 154 CrPC. No fee, ever." },
  { id: "copy-fee", text: "The officer asks Rs 2,000 to give you a copy of your FIR.",
    answer: "flag", why: "ILLEGAL — the copy is free. Demand it; it is yours by law." },
  { id: "tout", text: "A tout outside the thana offers to \u201cget it done faster\u201d for a fee.",
    answer: "flag", why: "SCAM — touts are not police. Walk past them and go to the desk." },
  { id: "proper", text: "The officer registers your FIR free, gives you a copy and your FIR number.",
    answer: "safe", why: "That is how it is supposed to work — free registration, a free copy, and a number you can track." }
];

// RED FLAGS — the three flags every complainant should know.
var RED_FLAGS = [
  "Rs 5,000 for petrol to register the FIR — ILLEGAL, registration is free",
  "Rs 2,000 to get your copy — ILLEGAL, the copy is free",
  "Pay the tout outside, he'll get it done faster — SCAM, touts are not police"
];

// SAFE HABIT — the one habit that keeps a complainant safe.
var SAFE_HABIT = "Ask for the FIR number, demand your free copy, and never pay anyone — registration is free, the copy is free, and touts are not police.";

// RECOVERY — sample recovery figures.
var RECOVERY = { recovered: 3, total: 10, days: 18,
  note: "One sample phone recovered in 18 days." };

// NEXT STEPS — what happens after a complaint is filed.
var NEXT_STEPS = [
  "Note your reference number down.",
  "Visit the thana within 24 hours with your CNIC.",
  "The FIR is free — refuse any fee.",
  "Demand your free copy and the FIR number.",
  "Track it here with your reference number."
];

var TODAY = "2026-11-29";
var TODAY_LABEL = "29 Nov 2026";

if (typeof module !== "undefined") {
  module.exports = { PERSONA: PERSONA, LAW: LAW, EMERGENCY: EMERGENCY,
    STAGES: STAGES, FIRS: FIRS, THANAS: THANAS, CITIES: CITIES,
    CATEGORIES: CATEGORIES, RIGHTS: RIGHTS,
    SPOTTER_FLAGS: SPOTTER_FLAGS, RED_FLAGS: RED_FLAGS,
    SAFE_HABIT: SAFE_HABIT, RECOVERY: RECOVERY,
    NEXT_STEPS: NEXT_STEPS, TODAY: TODAY, TODAY_LABEL: TODAY_LABEL };
}
