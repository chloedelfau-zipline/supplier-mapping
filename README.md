# Supplier Risk Map

A static supplier scorecard dashboard for mapping suppliers, manufacturers, contract manufacturers, logistics partners, and other supply-chain partners.

Open `index.html` in a browser to use it locally. The prototype stores edits in browser local storage, so it is useful for workflow design and demos. A shared team version should move this same schema into a database.

## What It Includes

- Interactive MapLibre map with supplier locations from latitude and longitude.
- Search and filters by supplier type, score band, and map-color mode.
- Editable supplier profile plus six scored sections: capability, performance, commercial, logistics, risk, and strategic fit.
- Normalized category scores plus an overall weighted supplier score.
- CSV and JSON import/export for moving the scorecard data in and out.

## Data Model

The app now uses a supplier profile plus six scored sections:

- Supplier Profile
- Capability
- Performance
- Commercial
- Logistics & Network
- Risk
- Strategic Fit

The dashboard calculates:

- `capabilityScore`
- `performanceScore`
- `commercialScore`
- `logisticsScore`
- `financialHealthScore`
- `geopoliticalHealthScore`
- `supplyHealthScore`
- `riskHealthScore`
- `strategicFitScore`
- `overallSupplierScore`

Overall supplier score uses:

```text
25% Performance
20% Capability
15% Commercial
15% Logistics
15% Risk Health
10% Strategic Fit
```

Displayed scores use one convention: higher is better. Risk inputs are worded as exposure fields, where higher input values mean more exposure, but calculated risk outputs are converted into health scores:

```text
riskHealthScore = 100 - riskExposureScore
```

## CSV Template

Use `supplier-data-template.csv` as the starter data sheet. The app can import CSV files with those headers, and exports both raw inputs and calculated score columns.

Risk exposure inputs such as `financialExposure`, `countryExposure`, and `supplyExposure` are bounded numeric indices from `0` to `100`, where `0` is low exposure and `100` is high exposure. All displayed category scores use `0` as weak/concern and `100` as strong.

Risk Health is currently a model-driven estimate from the fields in the sheet. Treat exposure-index fields as placeholders for sourced inputs from credit data, tariff databases, country-risk indices, disaster models, and supplier dependency analysis once the app is connected to live data.

## Path To A Team Version

For a shared team dashboard, the next version should move data out of browser storage and into a central backend:

- Authentication through the company identity provider.
- Database tables for suppliers, score inputs, calculated scores, contacts, audit evidence, and signal history.
- Role-based editing so owners can update their records while everyone can view the map.
- Scheduled ingestion for news, sanctions, ESG, weather, geopolitical, and financial-risk sources.
- Change history and approval workflow for risk scorecard updates.
