# FIRPak — Police FIR Tracker & Complaint Helper (UX Concept)

A working website by Muhammad Abbas Khan — a UX concept demo for the FIRPak case study. Pure HTML, CSS and JavaScript, no frameworks. Open `index.html` in a browser, or visit the live demo:

- **Live demo:** https://abbasmomand98-jpg.github.io/firpak-fir-tracker/
- **Code:** https://github.com/abbasmomand98-jpg/firpak-fir-tracker

## What it does

In Pakistan, the second ordeal after a crime starts at the thana. Your phone is snatched on a foggy December evening, your bike is stolen, your home is burgled — and then the FIR is written in legal Urdu you cannot read, no copy is given to you, no tracking number exists, the officer asks for "chai pani" to register it, and the case simply vanishes. Nobody calls back. Nobody tells you what stage it is at. Most victims never find out whether their case was even investigated. Filing an FIR is free by law — yet touts outside the thana charge Rs 5,000 to "get it done". Ahmed Raza, 29, Lahore, had his phone snatched at gunpoint near Liberty Market on a foggy December evening. At Gulberg thana he was told to "come tomorrow", then asked Rs 5,000 "for petrol" to register the FIR. Three weeks later: no call, no copy, no FIR number. FIRPak has four parts:

1. **FIR Tracker** — type an FIR number and see the whole case. FIR-2026-4812, Gulberg Police Station, Lahore — mobile snatching, registered 12 Nov 2026, stage INVESTIGATION, challan due 12 Dec 2026. The timeline shows all five stages — registered, investigation started, in progress, challan filed, in court — with dates and notes, so nobody has to wonder whether the case was even investigated. FIR-2026-077, Model Town, Lahore — motorcycle theft, under investigation, suspect identified. FIR-2026-310, Saddar, Karachi — house burglary, challan filed, in court. Any other number is not found, and the demo says so plainly.
2. **Thana Finder** — eight stations across seven cities, nearest first: Gulberg Police Station, Lahore — 1.2 km, 24-hour desk. Model Town 4.5 km, Saddar Karachi 1,240 km, Margalla Islamabad 380 km, Saddar Peshawar 420 km, Cantt Rawalpindi 290 km, Civil Lines Faisalabad 180 km and Cantt Multan 350 km — every one with a 24-hour desk, so you can go any time, day or night. All SHO names are samples — no real officer is named anywhere.
3. **File a Complaint** — pick a category (mobile snatching, bike theft, house burglary, harassment, fraud or other), add your name and city, and FIRPak mints a reference like FIR-2026-5941, saved on this device, with what happens next: visit the thana within 24 hours with your CNIC, refuse any fee, demand your free copy and the FIR number — and track the reference in the Tracker tab with the same number.
4. **Rights + Spotter** — five rights under Section 154 CrPC: the FIR is free (Rs 0, no fee ever), you get a free copy, the police must register it, you can track it, and no one may ask for "chai pani" — that is a bribe. The bribe spotter quiz teaches the three flags — Rs 5,000 "for petrol" is illegal, Rs 2,000 for your copy is illegal, and the tout outside is a scam — against the safe habit of a free FIR, a free copy and a number you can track. The recovery board is sample: 3 of 10 sample cases recovered, one sample phone recovered in 18 days. In danger right now? Call 15, the police emergency number — the only phone number in this project.

## How it works

Open `index.html`. The tracker is prefilled with FIR-2026-4812 and shows the case at a glance: Gulberg Police Station, Lahore, mobile snatching, registered 12 Nov 2026 — 17 days ago — stage INVESTIGATION, challan due 12 Dec 2026, with the five-stage timeline and the next step. Type another sample number, or one you minted in the complaint form, and the case changes. The thana finder lists all eight stations nearest first, with a search box and a city filter. The complaint form validates name, category and city, then mints a reference that is immediately trackable. The rights tab lists the five rights, runs the 4-statement spotter quiz with a reason under every answer, and shows the recovery figures and the 15 emergency line.

The fix is in the app: give every case a number and a timeline, so a victim never has to wonder whether the case was investigated; tell people which thana to go to before they leave home; mint a reference at the moment of complaint, so the paper trail starts before the thana visit; and teach the rights before the visit, so "chai pani" gets a "no" instead of Rs 5,000. And keep the emergency number where the victim can see it — call 15 first, track the FIR after.

The code is split the way a small real app would be: `data.js` holds the sample data, `logic.js` holds the pure rules (no DOM, unit-tested in Node), and `app.js` only wires the page. Spotter answers and filed complaints are saved in `localStorage`, so they survive a reload; "Reset demo data" restores the sample figures. Run the tests with `node test.js` (unit smoke test) and `node dom-smoke.js` (DOM smoke test in a fake DOM).

## What you can learn from this project

- **Separating data, logic and rendering.** `data.js` is just facts; `logic.js` is pure functions you can test without a browser; `app.js` only touches the page. Change a challan date in one place and the tracker, the timeline and the summary all agree.
- **Normalising user input before lookup.** A victim types "fir-2026-4812" or "2026-4812" — the normaliser uppercases, strips spaces and adds the missing "FIR-" prefix, so the lookup forgives the typing and only fails when the number really is not there. The tests prove each form.
- **A timeline is a promise, not a decoration.** Five stages with done flags and dates turn "under investigation" from a shrug into a position: 2 of 5 stages done, 17 days in, challan due 12 Dec 2026. Progress is counted from the done flags, so the page, the progress line and the saved state can never disagree.
- **Dates as pure day counts.** 12 Nov to 29 Nov is 17 days — computed in UTC from ISO dates, so no timezone drift. The tests pin the exact counts for all three sample FIRs.
- **A minted reference is a real record.** Filing a complaint does not just show a number — it builds a full FIR object at stage REGISTERED and adds it to the same list the tracker searches, so the reference you just got is trackable at once. The demo proves it end to end.
- **Validating a form without a phone number.** The complaint needs a name, a category from the six and a city from the seven — each checked against the real lists — and the error names exactly which one is missing. No phone number is asked for, anywhere.
- **A quiz that explains, not just scores.** Every spotter answer shows its reason right under the question, so a wrong answer teaches instead of just failing. The score is the summary; the reasons are the lesson.
- **localStorage as a tiny database.** Spotter answers and filed complaints persist across reloads with a few lines of `JSON.parse` / `JSON.stringify` — no server, no account, no backend.
- **A fake DOM for testing.** `dom-smoke.js` runs the real `app.js` in Node against a stub `document`, so the page logic is tested without opening a browser.
- **Sample data, labelled everywhere.** Every FIR number, station, distance, date and recovery figure is invented and says so on the page — and every SHO name is marked SAMPLE. A demo that looks real must never pretend to be real.

## Sample-data honesty note

All FIR numbers, stations, distances, dates, rights examples and recovery figures in this demo are invented for a UX concept. These are NOT real cases, real stations' live records or real officers — all SHO names are samples, and no real officer's name is used anywhere. Filing an FIR is free by law (Section 154 CrPC). The only phone number anywhere in this project is 15, the police emergency number. This is an unofficial UX concept by Muhammad Abbas Khan, not a police service, not a legal authority and not affiliated with any police station or officer named here.

## Fork it and make it yours

This pattern fits any "where is my case?" problem — a court case tracker, a passport or CNIC application tracker, a complaint tracker for any government office, or any form where the citizen files something and then hears nothing. Fork the repo, swap the FIR list in `data.js`, and adapt the stages to your own local problem. If you build something with it, I would love to see it — abbasmomand98@gmail.com.
