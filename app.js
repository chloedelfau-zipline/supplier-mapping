const STORAGE_KEY = "supplier-risk-map-records-v2";
const LEGACY_STORAGE_KEY = "supplier-risk-map-records-v1";

const YES_NO_UNKNOWN = ["Yes", "No", "Unknown"];
const SCORE_MODES = {
  overall: { label: "Overall score", kind: "positive" },
  capability: { label: "Capability", kind: "positive" },
  performance: { label: "Performance", kind: "positive" },
  commercial: { label: "Commercial", kind: "positive" },
  logistics: { label: "Logistics", kind: "positive" },
  risk: { label: "Risk health", kind: "positive" },
  strategic: { label: "Strategic fit", kind: "positive" }
};

const PROFILE_FIELDS = [
  { name: "name", type: "text", required: true },
  { name: "type", type: "text" },
  { name: "country", type: "text" },
  { name: "region", type: "text" },
  { name: "lat", type: "number" },
  { name: "lng", type: "number" },
  { name: "yearsAsPartner", type: "number" },
  { name: "primaryContact", type: "text" },
  { name: "contractStatus", type: "text" },
  { name: "productCategories", type: "textarea" },
  { name: "manufacturingProcesses", type: "textarea" }
];

const SECTION_SCHEMAS = [
  {
    id: "capability",
    title: "Capability",
    question: "Can they make this?",
    fields: [
      { name: "capabilities", label: "Capabilities", type: "textarea", rows: 3 },
      { name: "capacityUtilization", label: "Capacity utilization", type: "number", suffix: "%", min: 0, max: 100 },
      { name: "annualCapacity", label: "Annual capacity", type: "number", min: 0 },
      { name: "engineeringSupport", label: "Engineering support", type: "range" },
      { name: "npiSupport", label: "NPI support", type: "range" },
      { name: "dfmSupport", label: "DFM support", type: "range" },
      { name: "tooling", label: "Tooling", type: "select", options: ["Customer owned", "Supplier owned", "Shared", "Not required", "Unknown"] },
      { name: "processCapability", label: "Process capability (Cp/Cpk)", type: "number", min: 0, step: 0.01 },
      { name: "testingCapability", label: "Testing capability", type: "range" },
      { name: "materialTraceability", label: "Material traceability", type: "range" },
      { name: "certifications", label: "Certifications", type: "textarea", rows: 3 },
      { name: "automationLevel", label: "Automation level", type: "range" }
    ]
  },
  {
    id: "performance",
    title: "Performance",
    question: "How good are they?",
    fields: [
      { name: "onTimeDelivery", label: "On-time delivery", type: "number", suffix: "%", min: 0, max: 100 },
      { name: "ppm", label: "PPM", type: "number", min: 0 },
      { name: "firstPassYield", label: "First pass yield", type: "number", suffix: "%", min: 0, max: 100 },
      { name: "scrapRate", label: "Scrap rate", type: "number", suffix: "%", min: 0, max: 100 },
      { name: "auditScore", label: "Audit score", type: "number", min: 0, max: 100 },
      { name: "majorFindings", label: "Major findings", type: "number", min: 0 },
      { name: "correctiveActionClosureTime", label: "Corrective action closure time", type: "number", suffix: "days", min: 0 },
      { name: "supplierScore", label: "Supplier score", type: "range" },
      { name: "technicalScore", label: "Technical score", type: "range" },
      { name: "qualityScore", label: "Quality score", type: "range" },
      { name: "deliveryScore", label: "Delivery score", type: "range" },
      { name: "innovationScore", label: "Innovation score", type: "range" }
    ]
  },
  {
    id: "commercial",
    title: "Commercial",
    fields: [
      { name: "annualSpend", label: "Annual spend", type: "number", min: 0 },
      { name: "priceCompetitiveness", label: "Price competitiveness", type: "range" },
      { name: "paymentTerms", label: "Payment terms", type: "select", options: ["Net 30", "Net 45", "Net 60", "Net 90", "Prepaid", "Other"] },
      { name: "contractExpiration", label: "Contract expiration", type: "date" },
      { name: "currency", label: "Currency", type: "select", options: ["USD", "EUR", "JPY", "CNY", "MXN", "INR", "Other"] },
      { name: "toolingOwnership", label: "Tooling ownership", type: "select", options: ["Customer owned", "Supplier owned", "Shared", "Unknown"] },
      { name: "costReductionHistory", label: "Cost reduction history", type: "textarea", rows: 3 },
      { name: "openPOs", label: "Open POs", type: "number", min: 0 }
    ]
  },
  {
    id: "logistics",
    title: "Logistics & Network",
    question: "How easy is it to get product?",
    fields: [
      { name: "averageLeadTime", label: "Average lead time", type: "number", suffix: "days", min: 0 },
      { name: "manufacturingLeadTime", label: "Manufacturing lead time", type: "number", suffix: "days", min: 0 },
      { name: "transitTime", label: "Transit time", type: "number", suffix: "days", min: 0 },
      { name: "shippingModes", label: "Shipping modes", type: "text" },
      { name: "freightCost", label: "Freight cost", type: "number", min: 0 },
      { name: "nearestPort", label: "Nearest port", type: "text" },
      { name: "distanceToPort", label: "Distance to port", type: "number", suffix: "km", min: 0 },
      { name: "nearestAirport", label: "Nearest airport", type: "text" },
      { name: "distanceToAirport", label: "Distance to airport", type: "number", suffix: "km", min: 0 },
      { name: "warehouses", label: "Warehouses", type: "number", min: 0 },
      { name: "customsComplexity", label: "Customs complexity", type: "range" }
    ]
  },
  {
    id: "risk",
    title: "Risk",
    question: "Exposure inputs feed Risk Health, where higher is better.",
    fields: [
      { name: "revenue", label: "Revenue", type: "number", min: 0 },
      { name: "profitability", label: "Profitability", type: "number", suffix: "%", step: 0.1 },
      { name: "employeeCount", label: "Employee count", type: "number", min: 0 },
      { name: "publicPrivate", label: "Public / private", type: "select", options: ["Private", "Public", "Unknown"] },
      { name: "financialExposure", label: "Financial exposure index", type: "number", min: 0, max: 100 },
      { name: "countryExposure", label: "Country exposure index", type: "number", min: 0, max: 100 },
      { name: "tariffExposure", label: "Tariff exposure index", type: "number", min: 0, max: 100 },
      { name: "politicalStability", label: "Political stability index", type: "number", min: 0, max: 100 },
      { name: "naturalDisasterExposure", label: "Natural disaster exposure index", type: "number", min: 0, max: 100 },
      { name: "currencyStability", label: "Currency stability index", type: "number", min: 0, max: 100 },
      { name: "soleSource", label: "Sole source", type: "select", options: ["No", "Potential", "Yes", "Unknown"] },
      { name: "dependencyOnChina", label: "China dependency %", type: "number", min: 0, max: 100 },
      { name: "dependencyOnSingleFactory", label: "Single-factory dependency %", type: "number", min: 0, max: 100 },
      { name: "numberOfCompetitors", label: "Number of competitors", type: "number", min: 0 },
      { name: "rawMaterialVolatility", label: "Raw material volatility index", type: "number", min: 0, max: 100 },
      { name: "supplyExposure", label: "Supply exposure index", type: "number", min: 0, max: 100 }
    ]
  },
  {
    id: "strategic",
    title: "Strategic Fit",
    fields: [
      { name: "preferredSupplier", label: "Preferred supplier", type: "select", options: ["Yes", "Candidate", "No", "Unknown"] },
      { name: "averageResponseTime", label: "Average response time", type: "number", suffix: "hours", min: 0 },
      { name: "communicationQuality", label: "Communication quality", type: "range" },
      { name: "willingnessToInvest", label: "Willingness to invest", type: "range" },
      { name: "capacityExpansionPlanned", label: "Capacity expansion planned", type: "select", options: YES_NO_UNKNOWN },
      { name: "geographicExpansion", label: "Geographic expansion", type: "select", options: YES_NO_UNKNOWN },
      { name: "newCertifications", label: "New certifications", type: "textarea", rows: 3 },
      { name: "sustainabilityScore", label: "Sustainability score (ESG)", type: "range" },
      { name: "conflictMinerals", label: "Conflict minerals", type: "select", options: ["Compliant", "Unknown", "At risk"] },
      { name: "carbonFootprint", label: "Carbon footprint", type: "number", min: 0 }
    ]
  },
];

const RAW_COLUMNS = [
  "id",
  ...PROFILE_FIELDS.map((field) => field.name),
  ...SECTION_SCHEMAS.flatMap((section) => section.fields.map((field) => field.name))
];

const FIELD_ALIASES = {
  financialExposure: ["financialRiskScore"],
  countryExposure: ["countryRisk"],
  naturalDisasterExposure: ["naturalDisasterRisk"],
  supplyExposure: ["supplyRiskScore"]
};

const CALCULATED_COLUMNS = [
  "capabilityScore",
  "performanceScore",
  "commercialScore",
  "logisticsScore",
  "financialHealthScore",
  "geopoliticalHealthScore",
  "supplyHealthScore",
  "riskHealthScore",
  "strategicFitScore",
  "overallSupplierScore"
];

const NUMERIC_FIELDS = new Set(
  [...PROFILE_FIELDS, ...SECTION_SCHEMAS.flatMap((section) => section.fields)]
    .filter((field) => ["number", "range"].includes(field.type))
    .map((field) => field.name)
);

const seedRecords = [
  {
    id: "partner-1",
    name: "Aster Components",
    type: "Supplier",
    country: "United States",
    region: "North America",
    lat: 37.3382,
    lng: -121.8863,
    yearsAsPartner: 6,
    primaryContact: "Priya Raman / GSM: Maya Torres",
    contractStatus: "Active",
    productCategories: "Electronics modules, harnesses, board-level components",
    manufacturingProcesses: "SMT, box build, cable assembly",
    capabilities: "NPI builds, low-to-mid volume electronics assembly, test fixture support",
    capacityUtilization: 72,
    annualCapacity: 180000,
    engineeringSupport: 78,
    npiSupport: 82,
    dfmSupport: 74,
    tooling: "Shared",
    processCapability: 1.42,
    testingCapability: 76,
    materialTraceability: 86,
    certifications: "ISO 9001, ISO 14001",
    automationLevel: 62,
    onTimeDelivery: 91,
    ppm: 420,
    firstPassYield: 94,
    scrapRate: 1.8,
    auditScore: 88,
    majorFindings: 0,
    correctiveActionClosureTime: 18,
    supplierScore: 82,
    technicalScore: 78,
    qualityScore: 83,
    deliveryScore: 81,
    innovationScore: 66,
    annualSpend: 4200000,
    priceCompetitiveness: 72,
    paymentTerms: "Net 60",
    contractExpiration: "2027-04-30",
    currency: "USD",
    toolingOwnership: "Shared",
    costReductionHistory: "3.5% negotiated reduction in 2025; capacity reservation retained.",
    openPOs: 18,
    averageLeadTime: 24,
    manufacturingLeadTime: 16,
    transitTime: 5,
    shippingModes: "Air, ground",
    freightCost: 8200,
    nearestPort: "Port of Oakland",
    distanceToPort: 70,
    nearestAirport: "SJC",
    distanceToAirport: 8,
    warehouses: 1,
    customsComplexity: 20,
    revenue: 120000000,
    profitability: 9.5,
    employeeCount: 720,
    publicPrivate: "Private",
    financialExposure: 32,
    countryExposure: 18,
    tariffExposure: 22,
    politicalStability: 86,
    naturalDisasterExposure: 38,
    currencyStability: 90,
    soleSource: "Potential",
    dependencyOnChina: 30,
    dependencyOnSingleFactory: 42,
    numberOfCompetitors: 3,
    rawMaterialVolatility: 36,
    supplyExposure: 40,
    preferredSupplier: "Candidate",
    averageResponseTime: 20,
    communicationQuality: 78,
    willingnessToInvest: 72,
    capacityExpansionPlanned: "Yes",
    geographicExpansion: "No",
    newCertifications: "IATF 16949 under evaluation",
    sustainabilityScore: 64,
    conflictMinerals: "Compliant",
    carbonFootprint: 2200
  },
  {
    id: "partner-2",
    name: "Nihon Precision Works",
    type: "Manufacturer",
    country: "Japan",
    region: "APAC",
    lat: 35.6762,
    lng: 139.6503,
    yearsAsPartner: 9,
    primaryContact: "Daniel Kim / GSM: Lina Patel",
    contractStatus: "Active",
    productCategories: "Precision mechanical parts, custom assemblies",
    manufacturingProcesses: "CNC machining, grinding, metrology",
    capabilities: "High-complexity machined components with strong process controls",
    capacityUtilization: 68,
    annualCapacity: 90000,
    engineeringSupport: 86,
    npiSupport: 80,
    dfmSupport: 88,
    tooling: "Supplier owned",
    processCapability: 1.68,
    testingCapability: 90,
    materialTraceability: 94,
    certifications: "ISO 9001, ISO 13485",
    automationLevel: 74,
    onTimeDelivery: 96,
    ppm: 90,
    firstPassYield: 98,
    scrapRate: 0.6,
    auditScore: 96,
    majorFindings: 0,
    correctiveActionClosureTime: 10,
    supplierScore: 92,
    technicalScore: 94,
    qualityScore: 95,
    deliveryScore: 91,
    innovationScore: 78,
    annualSpend: 6100000,
    priceCompetitiveness: 68,
    paymentTerms: "Net 45",
    contractExpiration: "2028-01-31",
    currency: "JPY",
    toolingOwnership: "Supplier owned",
    costReductionHistory: "Stable pricing; annual productivity review.",
    openPOs: 11,
    averageLeadTime: 31,
    manufacturingLeadTime: 24,
    transitTime: 4,
    shippingModes: "Ocean, air",
    freightCost: 9400,
    nearestPort: "Port of Tokyo",
    distanceToPort: 18,
    nearestAirport: "HND",
    distanceToAirport: 22,
    warehouses: 2,
    customsComplexity: 24,
    revenue: 260000000,
    profitability: 12.2,
    employeeCount: 1150,
    publicPrivate: "Private",
    financialExposure: 20,
    countryExposure: 16,
    tariffExposure: 20,
    politicalStability: 88,
    naturalDisasterExposure: 44,
    currencyStability: 82,
    soleSource: "No",
    dependencyOnChina: 18,
    dependencyOnSingleFactory: 26,
    numberOfCompetitors: 5,
    rawMaterialVolatility: 28,
    supplyExposure: 24,
    preferredSupplier: "Yes",
    averageResponseTime: 12,
    communicationQuality: 88,
    willingnessToInvest: 84,
    capacityExpansionPlanned: "Yes",
    geographicExpansion: "Unknown",
    newCertifications: "AS9100 feasibility review",
    sustainabilityScore: 76,
    conflictMinerals: "Compliant",
    carbonFootprint: 1800
  },
  {
    id: "partner-3",
    name: "Harborline Contract Manufacturing",
    type: "Contract manufacturer",
    country: "Hong Kong",
    region: "APAC",
    lat: 22.3193,
    lng: 114.1694,
    yearsAsPartner: 3,
    primaryContact: "Grace Wu / GSM: Oscar Bell",
    contractStatus: "Expiring soon",
    productCategories: "Final assembly, pilot build support",
    manufacturingProcesses: "Box build, final assembly, packaging",
    capabilities: "Responsive pilot production partner with regional port exposure",
    capacityUtilization: 88,
    annualCapacity: 240000,
    engineeringSupport: 68,
    npiSupport: 74,
    dfmSupport: 64,
    tooling: "Shared",
    processCapability: 1.21,
    testingCapability: 70,
    materialTraceability: 66,
    certifications: "ISO 9001",
    automationLevel: 48,
    onTimeDelivery: 82,
    ppm: 1100,
    firstPassYield: 90,
    scrapRate: 3.4,
    auditScore: 76,
    majorFindings: 2,
    correctiveActionClosureTime: 45,
    supplierScore: 70,
    technicalScore: 68,
    qualityScore: 72,
    deliveryScore: 66,
    innovationScore: 58,
    annualSpend: 7300000,
    priceCompetitiveness: 82,
    paymentTerms: "Net 60",
    contractExpiration: "2026-09-30",
    currency: "USD",
    toolingOwnership: "Shared",
    costReductionHistory: "4% cost down proposed with volume commitment.",
    openPOs: 27,
    averageLeadTime: 36,
    manufacturingLeadTime: 23,
    transitTime: 8,
    shippingModes: "Ocean, air",
    freightCost: 16400,
    nearestPort: "Port of Hong Kong",
    distanceToPort: 12,
    nearestAirport: "HKG",
    distanceToAirport: 34,
    warehouses: 1,
    customsComplexity: 54,
    revenue: 95000000,
    profitability: 6.4,
    employeeCount: 510,
    publicPrivate: "Private",
    financialExposure: 46,
    countryExposure: 58,
    tariffExposure: 64,
    politicalStability: 58,
    naturalDisasterExposure: 52,
    currencyStability: 72,
    soleSource: "Potential",
    dependencyOnChina: 82,
    dependencyOnSingleFactory: 74,
    numberOfCompetitors: 2,
    rawMaterialVolatility: 56,
    supplyExposure: 66,
    preferredSupplier: "Candidate",
    averageResponseTime: 30,
    communicationQuality: 68,
    willingnessToInvest: 70,
    capacityExpansionPlanned: "Unknown",
    geographicExpansion: "No",
    newCertifications: "None planned",
    sustainabilityScore: 52,
    conflictMinerals: "Unknown",
    carbonFootprint: 4100
  }
];

let records = loadRecords();
let selectedId = records[0]?.id ?? null;
let map;
let markers = new Map();
let autosaveTimer;
let hasFittedMap = false;

const elements = {
  totalSites: document.querySelector("#totalSites"),
  criticalSites: document.querySelector("#criticalSites"),
  avgRisk: document.querySelector("#avgRisk"),
  searchInput: document.querySelector("#searchInput"),
  typeFilter: document.querySelector("#typeFilter"),
  scoreModeFilter: document.querySelector("#scoreModeFilter"),
  riskFilter: document.querySelector("#riskFilter"),
  supplierList: document.querySelector("#supplierList"),
  addPartnerButton: document.querySelector("#addPartnerButton"),
  detailForm: document.querySelector("#detailForm"),
  detailTitle: document.querySelector("#detailTitle"),
  recordStatus: document.querySelector("#recordStatus"),
  deleteButton: document.querySelector("#deleteButton"),
  saveState: document.querySelector("#saveState"),
  riskScoreDisplay: document.querySelector("#riskScoreDisplay"),
  riskBandDisplay: document.querySelector("#riskBandDisplay"),
  scoreGrid: document.querySelector("#scoreGrid"),
  downloadCsvButton: document.querySelector("#downloadCsvButton"),
  downloadJsonButton: document.querySelector("#downloadJsonButton"),
  importFileInput: document.querySelector("#importFileInput"),
  fitMapButton: document.querySelector("#fitMapButton")
};

renderGeneratedSections();

function loadRecords() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return readStoredRecords(stored);

  const legacyStored = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (legacyStored) {
    try {
      const parsed = JSON.parse(legacyStored);
      if (Array.isArray(parsed) && parsed.length) {
        return parsed.map(migrateLegacyRecord).map(normalizeRecord).filter(Boolean);
      }
    } catch {
      return structuredClone(seedRecords);
    }
  }

  return structuredClone(seedRecords).map(normalizeRecord);
}

function readStoredRecords(stored) {
  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length
      ? parsed.map(normalizeRecord).filter(Boolean)
      : structuredClone(seedRecords).map(normalizeRecord);
  } catch {
    return structuredClone(seedRecords).map(normalizeRecord);
  }
}

function migrateLegacyRecord(record) {
  const quality = Number(record.qualityRisk);
  const delivery = Number(record.deliveryRisk);
  const financialRisk = Number(record.financialRisk);
  const geopoliticalRisk = Number(record.geopoliticalRisk);

  return {
    id: record.id || crypto.randomUUID(),
    name: record.name || "Untitled partner",
    type: record.type || "Supplier",
    country: record.country || "",
    region: record.region || "",
    lat: Number(record.lat),
    lng: Number(record.lng),
    yearsAsPartner: "",
    primaryContact: [record.owner, record.gsm ? `GSM: ${record.gsm}` : ""].filter(Boolean).join(" / "),
    contractStatus: "Active",
    productCategories: "",
    manufacturingProcesses: "",
    capabilities: record.background || "",
    capacityUtilization: 50,
    annualCapacity: "",
    engineeringSupport: 50,
    npiSupport: 50,
    dfmSupport: 50,
    tooling: "Unknown",
    processCapability: "",
    testingCapability: 50,
    materialTraceability: 50,
    certifications: "",
    automationLevel: 50,
    onTimeDelivery: 80,
    ppm: "",
    firstPassYield: 85,
    scrapRate: "",
    auditScore: "",
    majorFindings: "",
    correctiveActionClosureTime: "",
    supplierScore: 100 - average([financialRisk, geopoliticalRisk, quality, delivery]),
    technicalScore: 50,
    qualityScore: Number.isFinite(quality) ? 100 - quality : 50,
    deliveryScore: Number.isFinite(delivery) ? 100 - delivery : 50,
    innovationScore: 50,
    annualSpend: "",
    priceCompetitiveness: 50,
    paymentTerms: "Net 60",
    contractExpiration: "",
    currency: "USD",
    toolingOwnership: "Unknown",
    costReductionHistory: "",
    openPOs: "",
    averageLeadTime: "",
    manufacturingLeadTime: "",
    transitTime: "",
    shippingModes: "",
    freightCost: "",
    nearestPort: "",
    distanceToPort: "",
    nearestAirport: "",
    distanceToAirport: "",
    warehouses: "",
    customsComplexity: 50,
    revenue: "",
    profitability: "",
    employeeCount: "",
    publicPrivate: "Unknown",
    financialExposure: Number.isFinite(financialRisk) ? financialRisk : 50,
    countryExposure: Number.isFinite(geopoliticalRisk) ? geopoliticalRisk : 50,
    tariffExposure: 50,
    politicalStability: 50,
    naturalDisasterExposure: 50,
    currencyStability: 50,
    soleSource: "Unknown",
    dependencyOnChina: 50,
    dependencyOnSingleFactory: 50,
    numberOfCompetitors: "",
    rawMaterialVolatility: 50,
    supplyExposure: Number.isFinite(delivery) ? delivery : 50,
    preferredSupplier: "Unknown",
    averageResponseTime: "",
    communicationQuality: 50,
    willingnessToInvest: 50,
    capacityExpansionPlanned: "Unknown",
    geographicExpansion: "Unknown",
    newCertifications: "",
    sustainabilityScore: 50,
    conflictMinerals: "Unknown",
    carbonFootprint: ""
  };
}

function normalizeRecord(record) {
  if (!record || !record.name) return null;

  const normalized = { id: record.id || crypto.randomUUID() };

  RAW_COLUMNS.forEach((column) => {
    if (column === "id") return;
    const value = readRecordValue(record, column);
    normalized[column] = NUMERIC_FIELDS.has(column) ? toOptionalNumber(value) : value ?? "";
  });

  if (!Number.isFinite(normalized.lat)) normalized.lat = 0;
  if (!Number.isFinite(normalized.lng)) normalized.lng = 0;

  return normalized;
}

function readRecordValue(record, column) {
  if (record[column] !== undefined) return record[column];

  const aliases = FIELD_ALIASES[column] || [];
  for (const alias of aliases) {
    if (record[alias] !== undefined) return record[alias];
  }

  return "";
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  elements.saveState.textContent = `Saved ${new Date().toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  })}`;
}

function scheduleAutosave() {
  window.clearTimeout(autosaveTimer);
  elements.saveState.textContent = "Saving...";
  autosaveTimer = window.setTimeout(() => upsertFromForm({ quiet: true }), 500);
}

function calculatedScores(record) {
  const financialRiskCalculated = averageOr([
    record.financialExposure,
    100 - scoreHigher(record.revenue, 50000000, 300000000),
    100 - scoreHigher(record.employeeCount, 250, 1500),
    100 - scoreHigher(record.profitability, 0, 18)
  ], 50);

  const geopoliticalRiskScore = averageOr([
    record.countryExposure,
    record.tariffExposure,
    100 - scoreHigher(record.politicalStability, 0, 100),
    record.naturalDisasterExposure,
    100 - scoreHigher(record.currencyStability, 0, 100)
  ], 50);

  const supplyRiskCalculated = averageOr([
    record.supplyExposure,
    soleSourceRisk(record.soleSource),
    record.dependencyOnChina,
    record.dependencyOnSingleFactory,
    100 - scoreHigher(record.numberOfCompetitors, 0, 5),
    record.rawMaterialVolatility
  ], 50);

  const riskExposureScore = averageOr([
    financialRiskCalculated,
    geopoliticalRiskScore,
    supplyRiskCalculated
  ], 50);
  const financialHealthScore = 100 - financialRiskCalculated;
  const geopoliticalHealthScore = 100 - geopoliticalRiskScore;
  const supplyHealthScore = 100 - supplyRiskCalculated;
  const riskHealthScore = 100 - riskExposureScore;

  const capabilityScore = average([
    scoreCapacityUtilization(record.capacityUtilization),
    record.engineeringSupport,
    record.npiSupport,
    record.dfmSupport,
    toolingScore(record.tooling),
    processCapabilityScore(record.processCapability),
    record.testingCapability,
    record.materialTraceability,
    textPresenceScore(record.certifications),
    record.automationLevel
  ]);

  const performanceScore = average([
    scoreHigher(record.onTimeDelivery, 70, 100),
    scoreLower(record.ppm, 0, 2000),
    scoreHigher(record.firstPassYield, 70, 100),
    scoreLower(record.scrapRate, 0, 8),
    scoreHigher(record.auditScore, 60, 100),
    scoreLower(record.majorFindings, 0, 5),
    scoreLower(record.correctiveActionClosureTime, 0, 90),
    record.supplierScore,
    record.technicalScore,
    record.qualityScore,
    record.deliveryScore,
    record.innovationScore
  ]);

  const commercialScore = average([
    record.priceCompetitiveness,
    paymentTermScore(record.paymentTerms),
    toolingOwnershipScore(record.toolingOwnership),
    costReductionScore(record.costReductionHistory)
  ]);

  const logisticsScore = average([
    scoreLower(record.averageLeadTime, 7, 75),
    scoreLower(record.manufacturingLeadTime, 5, 60),
    scoreLower(record.transitTime, 1, 30),
    shippingModeScore(record.shippingModes),
    scoreLower(record.freightCost, 1000, 25000),
    scoreLower(record.distanceToPort, 0, 400),
    scoreLower(record.distanceToAirport, 0, 250),
    scoreHigher(record.warehouses, 0, 3),
    100 - scoreHigher(record.customsComplexity, 0, 100)
  ]);

  const strategicFitScore = average([
    preferredSupplierScore(record.preferredSupplier),
    scoreLower(record.averageResponseTime, 4, 72),
    record.communicationQuality,
    record.willingnessToInvest,
    yesNoScore(record.capacityExpansionPlanned),
    yesNoScore(record.geographicExpansion),
    textPresenceScore(record.newCertifications),
    record.sustainabilityScore,
    conflictMineralsScore(record.conflictMinerals),
    scoreLower(record.carbonFootprint, 500, 8000)
  ]);

  const overallSupplierScore = Math.round(
    performanceScore * 0.25 +
      capabilityScore * 0.2 +
      commercialScore * 0.15 +
      logisticsScore * 0.15 +
      riskHealthScore * 0.15 +
      strategicFitScore * 0.1
  );

  return {
    capabilityScore: Math.round(capabilityScore),
    performanceScore: Math.round(performanceScore),
    commercialScore: Math.round(commercialScore),
    logisticsScore: Math.round(logisticsScore),
    financialHealthScore: Math.round(financialHealthScore),
    geopoliticalHealthScore: Math.round(geopoliticalHealthScore),
    supplyHealthScore: Math.round(supplyHealthScore),
    riskHealthScore: Math.round(riskHealthScore),
    strategicFitScore: Math.round(strategicFitScore),
    overallSupplierScore
  };
}

function getDisplayScore(record, mode = elements.scoreModeFilter.value) {
  const scores = calculatedScores(record);
  const scoreByMode = {
    overall: scores.overallSupplierScore,
    capability: scores.capabilityScore,
    performance: scores.performanceScore,
    commercial: scores.commercialScore,
    logistics: scores.logisticsScore,
    risk: scores.riskHealthScore,
    strategic: scores.strategicFitScore
  };
  return scoreByMode[mode] ?? scores.overallSupplierScore;
}

function scoreBand(score, mode = elements.scoreModeFilter.value) {
  if (score >= 75) return "strong";
  if (score >= 50) return "watch";
  return "concern";
}

function bandLabel(band) {
  return {
    strong: "Strong",
    watch: "Watch",
    concern: "Concern"
  }[band];
}

function filteredRecords() {
  const search = elements.searchInput.value.trim().toLowerCase();
  const type = elements.typeFilter.value;
  const band = elements.riskFilter.value;
  const mode = elements.scoreModeFilter.value;

  return records.filter((record) => {
    const displayScore = getDisplayScore(record, mode);
    const haystack = RAW_COLUMNS.map((column) => record[column]).join(" ").toLowerCase();

    return (
      (!search || haystack.includes(search)) &&
      (type === "all" || record.type === type) &&
      (band === "all" || scoreBand(displayScore, mode) === band)
    );
  });
}

function syncTypeFilter() {
  const selected = elements.typeFilter.value;
  const types = [...new Set(records.map((record) => record.type).filter(Boolean))].sort();

  elements.typeFilter.innerHTML = '<option value="all">All</option>';
  types.forEach((type) => {
    const option = document.createElement("option");
    option.value = type;
    option.textContent = type;
    elements.typeFilter.append(option);
  });

  elements.typeFilter.value = types.includes(selected) ? selected : "all";
}

function renderSummary(visibleRecords) {
  const overallScores = records.map((record) => calculatedScores(record).overallSupplierScore);
  const riskConcernCount = records.filter(
    (record) => calculatedScores(record).riskHealthScore < 50
  ).length;

  elements.totalSites.textContent = String(records.length);
  elements.criticalSites.textContent = String(riskConcernCount);
  elements.avgRisk.textContent = overallScores.length
    ? String(Math.round(average(overallScores)))
    : "0";

  if (!visibleRecords.some((record) => record.id === selectedId)) {
    selectedId = visibleRecords[0]?.id ?? records[0]?.id ?? null;
  }
}

function renderList(visibleRecords) {
  const mode = elements.scoreModeFilter.value;
  elements.supplierList.innerHTML = "";

  if (!visibleRecords.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No suppliers match the current filters.";
    elements.supplierList.append(empty);
    return;
  }

  visibleRecords.forEach((record) => {
    const score = getDisplayScore(record, mode);
    const band = scoreBand(score, mode);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `supplier-card ${record.id === selectedId ? "active" : ""}`;
    button.innerHTML = `
      <div>
        <strong>${escapeHtml(record.name || "Untitled supplier")}</strong>
        <p>${escapeHtml(record.country || "Unknown country")} · ${escapeHtml(record.primaryContact || "No contact")}</p>
        <div class="meta">
          <span class="pill">${escapeHtml(record.type || "Supplier")}</span>
          <span class="pill">${escapeHtml(record.region || "No region")}</span>
          <span class="pill">${escapeHtml(SCORE_MODES[mode].label)}</span>
        </div>
      </div>
      <span class="risk-badge score-${band}" aria-label="${bandLabel(band)}">${score}</span>
    `;

    button.addEventListener("click", () => selectRecord(record.id));
    elements.supplierList.append(button);
  });
}

function renderMap(visibleRecords, options = {}) {
  const { fitMap = false } = options;

  if (!window.maplibregl) {
    document.querySelector("#map").innerHTML =
      '<div class="empty-state">Map engine did not load. Check your internet connection and refresh.</div>';
    return;
  }

  if (!map) {
    map = new maplibregl.Map({
      container: "map",
      style: "https://tiles.openfreemap.org/styles/bright",
      center: [5, 25],
      zoom: 1.3,
      minZoom: 1,
      maxZoom: 14,
      renderWorldCopies: false,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false
    });

    map.addControl(
      new maplibregl.NavigationControl({
        showCompass: false,
        showZoom: true
      }),
      "top-left"
    );

    map.on("load", () => map.resize());
  }

  markers.forEach((marker) => marker.remove());
  markers = new Map();

  const points = [];
  const mode = elements.scoreModeFilter.value;

  visibleRecords.forEach((record) => {
    const lat = Number(record.lat);
    const lng = Number(record.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const score = getDisplayScore(record, mode);
    const band = scoreBand(score, mode);
    const markerElement = document.createElement("button");
    markerElement.type = "button";
    markerElement.className = `partner-marker ${band} ${record.id === selectedId ? "selected" : ""}`;
    markerElement.setAttribute("aria-label", `${record.name || "Supplier"}: ${score} ${SCORE_MODES[mode].label}`);

    const marker = new maplibregl.Marker({
      element: markerElement,
      anchor: "center"
    })
      .setLngLat([lng, lat])
      .setPopup(
        new maplibregl.Popup({ closeButton: true, closeOnClick: false, offset: 18 }).setHTML(
          `<div class="popup">
            <strong>${escapeHtml(record.name || "Untitled supplier")}</strong>
            <p>${escapeHtml(record.type || "Supplier")} · ${escapeHtml(record.country || "")}</p>
            <p>${escapeHtml(SCORE_MODES[mode].label)} · ${score} (${bandLabel(band)})</p>
          </div>`
        )
      )
      .addTo(map);

    markerElement.addEventListener("click", (event) => {
      event.stopPropagation();
      selectRecord(record.id, { panToMarker: false, openPopup: true });
    });
    markers.set(record.id, marker);
    points.push([lng, lat]);
  });

  if (fitMap || !hasFittedMap) {
    fitMapToPoints(points);
  }

  window.requestAnimationFrame(() => {
    map.resize();
  });
}

function fitMapToPoints(points) {
  if (!map || !points.length) return;

  const applyFit = () => {
    map.resize();

    if (points.length === 1) {
      map.flyTo({
        center: points[0],
        zoom: 5,
        duration: 450,
        essential: true
      });
      hasFittedMap = true;
      return;
    }

    const bounds = points.reduce(
      (box, point) => box.extend(point),
      new maplibregl.LngLatBounds(points[0], points[0])
    );

    map.fitBounds(bounds, {
      padding: 70,
      maxZoom: 4.8,
      duration: 450,
      essential: true
    });
    hasFittedMap = true;
  };

  if (map.loaded()) {
    applyFit();
  } else {
    map.once("load", applyFit);
  }
}

function renderDetails() {
  const record = records.find((item) => item.id === selectedId);
  elements.deleteButton.disabled = !record;

  if (!record) {
    elements.detailTitle.textContent = "Choose a supplier";
    elements.recordStatus.textContent = "No record selected";
    elements.detailForm.reset();
    updateScorePreview(null);
    return;
  }

  elements.detailTitle.textContent = record.name || "Untitled supplier";
  elements.recordStatus.textContent = `${record.type || "Supplier"} · ${record.region || "No region"}`;

  [...elements.detailForm.elements].forEach((field) => {
    if (!field.name) return;
    field.value = record[field.name] ?? "";
  });

  updateScorePreview(record);
}

function render(options = {}) {
  const { fitMap = false, updateDetails = true } = options;
  syncTypeFilter();
  const visibleRecords = filteredRecords();
  renderSummary(visibleRecords);
  renderList(visibleRecords);
  renderMap(visibleRecords, { fitMap });
  if (updateDetails) renderDetails();
}

function selectRecord(id, options = {}) {
  const { panToMarker = true, openPopup = true } = options;
  selectedId = id;
  render({ fitMap: false });

  const marker = markers.get(id);
  if (!marker) return;

  if (panToMarker) {
    map.flyTo({
      center: marker.getLngLat(),
      zoom: Math.max(map.getZoom(), 4),
      duration: 500,
      essential: true
    });
  }

  if (openPopup) {
    marker.togglePopup();
  }
}

function updateScorePreview(record) {
  const source = record ?? formRecord();
  const scores = calculatedScores(source);
  const band = scoreBand(scores.overallSupplierScore, "overall");

  elements.riskScoreDisplay.textContent = String(scores.overallSupplierScore);
  elements.riskBandDisplay.textContent = bandLabel(band);
  elements.riskBandDisplay.className = `score-${band}`;

  elements.scoreGrid.innerHTML = [
    ["Capability", scores.capabilityScore],
    ["Performance", scores.performanceScore],
    ["Commercial", scores.commercialScore],
    ["Logistics", scores.logisticsScore],
    ["Risk health", scores.riskHealthScore],
    ["Strategic fit", scores.strategicFitScore]
  ]
    .map(([label, value, mode = "overall"]) => {
      const itemBand = scoreBand(value, mode);
      return `
        <article>
          <span class="score-dot score-${itemBand}"></span>
          <strong>${value}</strong>
          <p>${label}</p>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll("[data-output]").forEach((output) => {
    const field = output.dataset.output;
    output.textContent = String(source[field] ?? 0);
  });
}

function formRecord() {
  const formData = new FormData(elements.detailForm);
  const record = Object.fromEntries(formData.entries());

  NUMERIC_FIELDS.forEach((field) => {
    if (field in record) record[field] = toOptionalNumber(record[field]);
  });

  return record;
}

function upsertFromForm(options = {}) {
  const { quiet = false } = options;
  if (quiet && !elements.detailForm.checkValidity()) {
    elements.saveState.textContent = "Complete required fields to save";
    return;
  }
  if (!quiet && !elements.detailForm.reportValidity()) return;

  const formData = formRecord();
  const index = records.findIndex((record) => record.id === selectedId);

  if (index >= 0) {
    records[index] = normalizeRecord({ ...records[index], ...formData });
  } else {
    selectedId = crypto.randomUUID();
    records.push(normalizeRecord({ id: selectedId, ...formData }));
  }

  saveRecords();
  if (!quiet) {
    render({ fitMap: false });
  } else {
    render({ fitMap: false, updateDetails: false });
    elements.detailTitle.textContent = formData.name || "Untitled supplier";
    elements.recordStatus.textContent = `${formData.type || "Supplier"} · ${formData.region || "No region"}`;
  }
}

function addPartner() {
  const id = crypto.randomUUID();
  records.push(
    normalizeRecord({
      id,
      name: "New supplier",
      type: "Supplier",
      country: "United States",
      region: "North America",
      lat: 37.7749,
      lng: -122.4194,
      yearsAsPartner: 0,
      primaryContact: "",
      contractStatus: "Prospect",
      productCategories: "",
      manufacturingProcesses: "",
      capacityUtilization: 50,
      engineeringSupport: 50,
      npiSupport: 50,
      dfmSupport: 50,
      tooling: "Unknown",
      testingCapability: 50,
      materialTraceability: 50,
      automationLevel: 50,
      onTimeDelivery: 80,
      firstPassYield: 80,
      auditScore: 75,
      supplierScore: 50,
      technicalScore: 50,
      qualityScore: 50,
      deliveryScore: 50,
      innovationScore: 50,
      priceCompetitiveness: 50,
      paymentTerms: "Net 60",
      currency: "USD",
      toolingOwnership: "Unknown",
      customsComplexity: 50,
      publicPrivate: "Unknown",
      financialExposure: 50,
      countryExposure: 50,
      tariffExposure: 50,
      politicalStability: 50,
      naturalDisasterExposure: 50,
      currencyStability: 50,
      soleSource: "Unknown",
      dependencyOnChina: 50,
      dependencyOnSingleFactory: 50,
      rawMaterialVolatility: 50,
      supplyExposure: 50,
      preferredSupplier: "Unknown",
      communicationQuality: 50,
      willingnessToInvest: 50,
      capacityExpansionPlanned: "Unknown",
      geographicExpansion: "Unknown",
      sustainabilityScore: 50,
      conflictMinerals: "Unknown"
    })
  );
  selectedId = id;
  saveRecords();
  render({ fitMap: true });
  selectRecord(id);
}

function deleteSelected() {
  if (!selectedId) return;
  const record = records.find((item) => item.id === selectedId);
  if (!record) return;
  const confirmed = window.confirm(`Delete ${record.name || "this supplier"}?`);
  if (!confirmed) return;

  records = records.filter((item) => item.id !== selectedId);
  selectedId = records[0]?.id ?? null;
  saveRecords();
  render({ fitMap: true });
}

function exportJson() {
  const exportRecords = records.map((record) => ({
    ...record,
    ...calculatedScores(record)
  }));
  downloadFile("supplier-scorecard-data.json", JSON.stringify(exportRecords, null, 2), "application/json");
}

function exportCsv() {
  const columns = [...RAW_COLUMNS, ...CALCULATED_COLUMNS];
  const csvRows = [
    columns.join(","),
    ...records.map((record) => {
      const scores = calculatedScores(record);
      return columns.map((column) => csvCell({ ...record, ...scores }[column] ?? "")).join(",");
    })
  ];

  downloadFile("supplier-scorecard-data.csv", csvRows.join("\n"), "text/csv");
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  const text = String(value).replaceAll('"', '""');
  return /[",\n]/.test(text) ? `"${text}"` : text;
}

async function importFile(event) {
  const [file] = event.target.files;
  if (!file) return;

  try {
    const text = await file.text();
    const imported = file.name.toLowerCase().endsWith(".json") ? JSON.parse(text) : parseCsv(text);
    const normalizedRecords = imported.map(normalizeRecord).filter(Boolean);

    if (!normalizedRecords.length) {
      window.alert("No valid supplier records were found in that file.");
      return;
    }

    records = normalizedRecords;
    selectedId = records[0]?.id ?? null;
    saveRecords();
    hasFittedMap = false;
    render({ fitMap: true });
  } catch {
    window.alert("That file could not be imported. Check the headers and try again.");
  } finally {
    event.target.value = "";
  }
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }

  const [headers = [], ...body] = rows.filter((csvRow) => csvRow.some((value) => value.trim()));
  return body.map((csvRow) =>
    Object.fromEntries(headers.map((header, index) => [header.trim(), csvRow[index]?.trim() ?? ""]))
  );
}

function renderGeneratedSections() {
  SECTION_SCHEMAS.forEach((section) => {
    const panel = document.querySelector(`[data-panel="${section.id}"]`);
    if (!panel) return;

    panel.innerHTML = `
      <div class="field-grid">
        ${section.fields.map(fieldMarkup).join("")}
      </div>
    `;
  });
}

function fieldMarkup(field) {
  if (field.type === "textarea") {
    return `
      <label class="wide-field">
        ${escapeHtml(field.label)}
        <textarea name="${field.name}" rows="${field.rows || 3}"></textarea>
      </label>
    `;
  }

  if (field.type === "select") {
    return `
      <label>
        ${escapeHtml(field.label)}
        <select name="${field.name}">
          ${field.options.map((option) => `<option>${escapeHtml(option)}</option>`).join("")}
        </select>
      </label>
    `;
  }

  if (field.type === "range") {
    return `
      <label class="range-field ${field.risk ? "risk-input" : ""}">
        <span class="range-label">
          <span>${escapeHtml(field.label)}</span>
          <output data-output="${field.name}">0</output>
        </span>
        <input name="${field.name}" type="range" min="0" max="100" />
      </label>
    `;
  }

  return `
    <label>
      ${escapeHtml(field.label)}
      <input
        name="${field.name}"
        type="${field.type || "text"}"
        ${field.min !== undefined ? `min="${field.min}"` : ""}
        ${field.max !== undefined ? `max="${field.max}"` : ""}
        ${field.step !== undefined ? `step="${field.step}"` : ""}
      />
    </label>
  `;
}

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-button").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.remove("active"));
    button.classList.add("active");
    document.querySelector(`[data-panel="${button.dataset.tab}"]`).classList.add("active");
  });
});

elements.searchInput.addEventListener("input", () => render({ fitMap: true }));
elements.typeFilter.addEventListener("change", () => render({ fitMap: true }));
elements.scoreModeFilter.addEventListener("change", () => render({ fitMap: false }));
elements.riskFilter.addEventListener("change", () => render({ fitMap: true }));
elements.addPartnerButton.addEventListener("click", addPartner);
elements.deleteButton.addEventListener("click", deleteSelected);
elements.downloadCsvButton.addEventListener("click", exportCsv);
elements.downloadJsonButton.addEventListener("click", exportJson);
elements.importFileInput.addEventListener("change", importFile);
elements.fitMapButton.addEventListener("click", () => render({ fitMap: true, updateDetails: false }));

elements.detailForm.addEventListener("input", (event) => {
  if (event.target.name) {
    updateScorePreview();
  }
  if (selectedId && event.target.name) {
    scheduleAutosave();
  }
});

elements.detailForm.addEventListener("submit", (event) => {
  event.preventDefault();
  upsertFromForm();
});

render({ fitMap: true });

function average(values) {
  const clean = values.filter((value) => Number.isFinite(Number(value))).map(Number);
  if (!clean.length) return 0;
  return clean.reduce((sum, value) => sum + value, 0) / clean.length;
}

function averageOr(values, fallback) {
  const clean = values.filter((value) => Number.isFinite(Number(value))).map(Number);
  if (!clean.length) return fallback;
  return clean.reduce((sum, value) => sum + value, 0) / clean.length;
}

function clamp(value, min = 0, max = 100) {
  if (!Number.isFinite(Number(value))) return 0;
  return Math.min(max, Math.max(min, Number(value)));
}

function toOptionalNumber(value) {
  if (value === "" || value === null || value === undefined) return "";
  const number = Number(value);
  return Number.isFinite(number) ? number : "";
}

function scoreHigher(value, low, high) {
  if (!Number.isFinite(Number(value))) return NaN;
  return clamp(((Number(value) - low) / (high - low)) * 100);
}

function scoreLower(value, best, worst) {
  if (!Number.isFinite(Number(value))) return NaN;
  return clamp(100 - ((Number(value) - best) / (worst - best)) * 100);
}

function scoreCapacityUtilization(value) {
  if (!Number.isFinite(Number(value))) return NaN;
  const utilization = Number(value);
  if (utilization >= 65 && utilization <= 85) return 100;
  if (utilization < 65) return clamp(100 - (65 - utilization) * 1.6);
  return clamp(100 - (utilization - 85) * 2.4);
}

function processCapabilityScore(value) {
  if (!Number.isFinite(Number(value))) return NaN;
  if (Number(value) >= 1.67) return 100;
  if (Number(value) >= 1.33) return 80;
  if (Number(value) >= 1) return 55;
  return 25;
}

function toolingScore(value) {
  return {
    "Customer owned": 90,
    Shared: 78,
    "Supplier owned": 68,
    "Not required": 82,
    Unknown: 45
  }[value] ?? 45;
}

function toolingOwnershipScore(value) {
  return {
    "Customer owned": 90,
    Shared: 76,
    "Supplier owned": 58,
    Unknown: 45
  }[value] ?? 45;
}

function paymentTermScore(value) {
  return {
    "Net 90": 100,
    "Net 60": 82,
    "Net 45": 70,
    "Net 30": 58,
    Other: 48,
    Prepaid: 25
  }[value] ?? 50;
}

function costReductionScore(value) {
  const text = String(value || "");
  const percent = text.match(/(\d+(\.\d+)?)\s*%/);
  if (percent) return clamp(Number(percent[1]) * 15);
  return text.trim() ? 62 : NaN;
}

function shippingModeScore(value) {
  const modes = String(value || "")
    .split(/[,/]/)
    .map((mode) => mode.trim())
    .filter(Boolean);
  if (!modes.length) return NaN;
  return clamp(45 + modes.length * 18);
}

function textPresenceScore(value) {
  return String(value || "").trim() ? 75 : NaN;
}

function soleSourceRisk(value) {
  return {
    No: 15,
    Potential: 58,
    Yes: 95,
    Unknown: 55
  }[value] ?? 55;
}

function preferredSupplierScore(value) {
  return {
    Yes: 100,
    Candidate: 72,
    No: 35,
    Unknown: 50
  }[value] ?? 50;
}

function yesNoScore(value) {
  return {
    Yes: 88,
    No: 42,
    Unknown: 55
  }[value] ?? 55;
}

function conflictMineralsScore(value) {
  return {
    Compliant: 100,
    Unknown: 48,
    "At risk": 15
  }[value] ?? 48;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
