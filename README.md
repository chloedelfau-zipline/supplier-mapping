# Supplier Risk Map

A first-pass static dashboard for mapping suppliers, manufacturers, contract manufacturers, logistics partners, and other supply-chain partners.

Open `index.html` in a browser to use it locally. The prototype stores edits in the browser with local storage, so it is useful for exploration and demos but not yet a shared team system.

## What It Includes

- Interactive map with partner locations from latitude and longitude.
- Search and filters by partner type and risk band.
- Editable records for ownership, GSM partner, background, audit history, open actions, and risk dimensions.
- Composite risk score calculated from financial, geopolitical, quality, and delivery risk.
- CSV and JSON import/export for moving data in and out.

## Data Fields

CSV imports should include these headers:

```csv
name,type,lat,lng,region,country,owner,gsm,financialRisk,geopoliticalRisk,qualityRisk,deliveryRisk,signals,mitigation,lastAudit,nextAudit,auditHistory,openActions,background
```

Risk values should be numbers from `0` to `100`.

## Path To A Team Version

For a shared team dashboard, the next version should move data out of browser storage and into a central backend:

- Authentication through the company identity provider.
- Database tables for partners, contacts, audit events, score history, and qualitative signals.
- Role-based editing so owners can update their records while everyone can view the map.
- Scheduled ingestion for news, sanctions, ESG, weather, geopolitical, and financial-risk sources.
- Change history and approval workflow for risk scorecard updates.
