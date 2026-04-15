# Warehouse PDA Scanner WebApp

A clean rewrite of the warehouse barcode scanning system as a mobile-first React + Express + TypeScript application for Android industrial PDA devices.

## Stack

- Frontend: React, Vite, TypeScript
- Backend: Node.js, Express, TypeScript
- Database: SQLite via Node `node:sqlite`
- Export: Excel via `exceljs`

## Features

- Compact Order Management page with manual order creation and fuzzy search
- Compact Scan page with pallet switching and fast repeat-scan workflow
- Real backend business rules for valid, duplicate, invalid, and deleted scan states
- Barcode classification isolated in [shared/barcodeRules.ts](/D:/codex/scanner-webapp/shared/barcodeRules.ts)
- Deduplicated order and pallet statistics computed on the backend
- Temporary invalid scan behavior: only the latest invalid remains visible
- Excel export split into carrier sheets
- Demo seed data for quick testing
- PDA-friendly audio alerts for success and warning scans

## Run

```bash
npm install
npm run seed
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend API: [http://localhost:3001/api/health](http://localhost:3001/api/health)

## Build

```bash
npm run lint
npm run build
npm start
```

`npm start` serves the built API on port `3001` and also serves the built frontend from `dist/`.

## Seed Data

```bash
npm run seed
```

This resets the demo database and creates three example orders with valid, duplicate, and invalid scan examples.

## Key Folders

- [client/src](/D:/codex/scanner-webapp/client/src): PDA-focused React UI
- [server/src](/D:/codex/scanner-webapp/server/src): Express API, services, seed scripts
- [shared](/D:/codex/scanner-webapp/shared): shared barcode rules and domain types

## Main API Routes

- `POST /api/orders`
- `GET /api/orders?q=9943`
- `DELETE /api/orders/:id`
- `POST /api/orders/:id/scan`
- `GET /api/orders/:id/pallets/:palletNo/records`
- `DELETE /api/scan-records/:id`
- `GET /api/orders/:id/export`

## Notes

- The current barcode rule includes FedEx `96 + 32 digits` and is designed to be extended for UPS and USPS in the same format.
- The backend currently uses Node's built-in `node:sqlite`. It is real SQLite, but Node still labels the module as experimental at runtime.
- The data model and service boundaries are set up so a future order API integration can be added without rewriting the scan workflow.
