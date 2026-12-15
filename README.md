# Dawai — Generic Medicine Finder

**Same molecule. A fraction of the price.**

Dawai is a multilingual (**English · اردو · سنڌي · پښتو**) generic medicine finder and household medicine manager for Pakistan, built with **Next.js 15**, **TypeScript**, and **Tailwind CSS**.

Search any brand, active molecule, or everyday symptom to compare interchangeable brands sorted by price per unit, view bioequivalence ratings and street prices on an interactive pharmacy map, and manage family prescriptions, interactions, expiry alerts, antibiotic courses, and daily dose reminders.

---

## Screenshots

### Search & Therapeutic Classes
![Dawai Home](docs/screenshots/home.png)

### Molecule Price Comparison, Bioequivalence & Street Prices
![Molecule Comparison](docs/screenshots/molecule.png)

### Household Medicine Cabinet & Savings
![Medicine Cabinet](docs/screenshots/cabinet.png)

### Prescriptions & Course Calendar
![Prescriptions Calendar](docs/screenshots/prescriptions.png)

---

## Features

- **Generic Search & Barcode Scanner** — Search by brand, molecule, symptom (English, Roman Urdu, Urdu), or scan pack barcodes (`BarcodeDetector` + ZXing fallback).
- **Price & Bioequivalence Comparison** — Compare every interchangeable brand by price per tablet/unit, filter by strength/form/WHO-PQ & DRAP-BE status, compare up to 3 brands side-by-side, and print medicine cards.
- **Street Prices & Pharmacy Map** — Track observed pharmacy prices vs MRP with MAD outlier detection, OTP verification, moderation queue, and an interactive Leaflet + OpenStreetMap pharmacy locator.
- **Household Cabinet & Family Safety** — Monthly cost and generic savings tracker, 37 drug-interaction rules, family allergy/condition/pregnancy alerts, and stock & expiry tracking.
- **Prescriptions, OCR & Antibiotic Stewardship** — Digitise prescriptions manually or via photo OCR (`Tesseract.js`), view a monthly course calendar, track antibiotic courses (WHO AWaRe), and send schedules directly to reminders.
- **Reminders, Counterfeit Safety & PWA** — Daily dose checklist with 7-day adherence chart, Service Worker background notifications, 8-point counterfeit pack checklist, DRAP CSV import, and 4-language RTL support.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **APIs & Storage:** Next.js Route Handlers, LocalStorage persistence, Service Worker PWA
- **Integrations:** Leaflet (OpenStreetMap), Tesseract.js (OCR), ZXing (Barcode fallback)

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You can click **Load demo household** on **My medicines** to populate sample data across all screens.

### Production Build

```bash
npm run build
npm run start
```

---

## Disclaimer

Dataset prices, pack sizes, barcodes, and quality tiers are illustrative. Always verify against the official DRAP MRP list, the physical carton, and a licensed pharmacist or doctor. Dawai does not provide medical advice.
