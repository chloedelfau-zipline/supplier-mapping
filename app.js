const STORAGE_KEY = "supplier-risk-map-records-v1";

const seedRecords = [
  {
    id: "partner-1",
    name: "Aster Components",
    type: "Supplier",
    lat: 37.3382,
    lng: -121.8863,
    region: "North America",
    country: "United States",
    owner: "Priya Raman",
    gsm: "Maya Torres",
    background: "Strategic electronics supplier supporting late-stage product builds.",
    financialRisk: 38,
    geopoliticalRisk: 24,
    qualityRisk: 42,
    deliveryRisk: 35,
    signals: "Watch for demand spikes and capacity reservations before NPI gates.",
    mitigation: "Quarterly capacity review; backup allocation with second source.",
    lastAudit: "2026-03-18",
    nextAudit: "2026-10-15",
    auditHistory: "2026-03: Process audit closed with two minor findings.",
    openActions: "Confirm ESD training refresh with site quality lead."
  },
  {
    id: "partner-2",
    name: "Nihon Precision Works",
    type: "Manufacturer",
    lat: 35.6762,
    lng: 139.6503,
    region: "APAC",
    country: "Japan",
    owner: "Daniel Kim",
    gsm: "Lina Patel",
    background: "High-complexity machined components with tight tolerance profile.",
    financialRisk: 22,
    geopoliticalRisk: 31,
    qualityRisk: 18,
    deliveryRisk: 28,
    signals: "Stable delivery and strong quality trend over the past four quarters.",
    mitigation: "Maintain executive business review cadence.",
    lastAudit: "2026-02-04",
    nextAudit: "2027-02-04",
    auditHistory: "2026-02: Full audit passed with no major findings.",
    openActions: "None."
  },
  {
    id: "partner-3",
    name: "Harborline Contract Manufacturing",
    type: "Contract manufacturer",
    lat: 22.3193,
    lng: 114.1694,
    region: "APAC",
    country: "Hong Kong",
    owner: "Grace Wu",
    gsm: "Oscar Bell",
    background: "Final assembly partner for pilot and bridge production.",
    financialRisk: 57,
    geopoliticalRisk: 72,
    qualityRisk: 48,
    deliveryRisk: 63,
    signals: "Exposure to port delays and customs volatility.",
    mitigation: "Pre-build buffers for priority programs; evaluate alternate routing.",
    lastAudit: "2025-11-12",
    nextAudit: "2026-08-20",
    auditHistory: "2025-11: Corrective action plan opened for traceability controls.",
    openActions: "Review CAPA evidence and confirm shipment continuity plan."
  },
  {
    id: "partner-4",
    name: "Rhein Materials Group",
    type: "Supplier",
    lat: 50.9375,
    lng: 6.9603,
    region: "EMEA",
    country: "Germany",
    owner: "Amina Haddad",
    gsm: "Noah Reed",
    background: "Specialty materials supplier with strong sustainability documentation.",
    financialRisk: 41,
    geopoliticalRisk: 44,
    qualityRisk: 26,
    deliveryRisk: 38,
    signals: "Energy cost sensitivity remains the main watch item.",
    mitigation: "Track price adjustment triggers and long-term energy sourcing plan.",
    lastAudit: "2026-01-22",
    nextAudit: "2026-12-05",
    auditHistory: "2026-01: Environmental controls reviewed; documentation complete.",
    openActions: "Validate revised continuity plan."
  },
  {
    id: "partner-5",
    name: "Andes Logistics Hub",
    type: "Logistics partner",
    lat: -33.4489,
    lng: -70.6693,
    region: "LATAM",
    country: "Chile",
    owner: "Mateo Alvarez",
    gsm: "Iris Chen",
    background: "Regional consolidation and outbound logistics support.",
    financialRisk: 46,
    geopoliticalRisk: 55,
    qualityRisk: 30,
    deliveryRisk: 68,
    signals: "Labor action risk and winter routing interruptions can affect lanes.",
    mitigation: "Keep alternate carrier plan current during peak windows.",
    lastAudit: "2025-09-07",
    nextAudit: "2026-09-07",
    auditHistory: "2025-09: Warehouse controls passed; carrier escalation path updated.",
    openActions: "Refresh lead-time assumptions for Q4."
  }
];

let records = loadRecords();
let selectedId = records[0]?.id ?? null;
let map;
let markers = new Map();
let autosaveTimer;

const elements = {
  totalSites: document.querySelector("#totalSites"),
  criticalSites: document.querySelector("#criticalSites"),
  avgRisk: document.querySelector("#avgRisk"),
  searchInput: document.querySelector("#searchInput"),
  typeFilter: document.querySelector("#typeFilter"),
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
  downloadCsvButton: document.querySelector("#downloadCsvButton"),
  downloadJsonButton: document.querySelector("#downloadJsonButton"),
  importFileInput: document.querySelector("#importFileInput")
};

function loadRecords() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return structuredClone(seedRecords);

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length ? parsed : structuredClone(seedRecords);
  } catch {
    return structuredClone(seedRecords);
  }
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

function riskScore(record) {
  const values = [
    Number(record.financialRisk),
    Number(record.geopoliticalRisk),
    Number(record.qualityRisk),
    Number(record.deliveryRisk)
  ].filter(Number.isFinite);

  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function riskBand(score) {
  if (score >= 75) return "critical";
  if (score >= 55) return "high";
  if (score >= 30) return "medium";
  return "low";
}

function riskLabel(score) {
  const band = riskBand(score);
  return band.charAt(0).toUpperCase() + band.slice(1);
}

function filteredRecords() {
  const search = elements.searchInput.value.trim().toLowerCase();
  const type = elements.typeFilter.value;
  const risk = elements.riskFilter.value;

  return records.filter((record) => {
    const score = riskScore(record);
    const haystack = [
      record.name,
      record.type,
      record.region,
      record.country,
      record.owner,
      record.gsm,
      record.background,
      record.signals
    ]
      .join(" ")
      .toLowerCase();

    return (
      (!search || haystack.includes(search)) &&
      (type === "all" || record.type === type) &&
      (risk === "all" || riskBand(score) === risk)
    );
  });
}

function syncTypeFilter() {
  const existing = new Set([...elements.typeFilter.options].map((option) => option.value));
  const types = [...new Set(records.map((record) => record.type).filter(Boolean))].sort();

  types.forEach((type) => {
    if (!existing.has(type)) {
      const option = document.createElement("option");
      option.value = type;
      option.textContent = type;
      elements.typeFilter.append(option);
    }
  });
}

function renderSummary(visibleRecords) {
  const scores = records.map(riskScore);
  elements.totalSites.textContent = String(records.length);
  elements.criticalSites.textContent = String(scores.filter((score) => score >= 75).length);
  elements.avgRisk.textContent = scores.length
    ? String(Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length))
    : "0";

  if (!visibleRecords.some((record) => record.id === selectedId)) {
    selectedId = visibleRecords[0]?.id ?? records[0]?.id ?? null;
  }
}

function renderList(visibleRecords) {
  elements.supplierList.innerHTML = "";

  if (!visibleRecords.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No partners match the current filters.";
    elements.supplierList.append(empty);
    return;
  }

  visibleRecords.forEach((record) => {
    const score = riskScore(record);
    const band = riskBand(score);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `supplier-card ${record.id === selectedId ? "active" : ""}`;
    button.innerHTML = `
      <div>
        <strong>${escapeHtml(record.name || "Untitled partner")}</strong>
        <p>${escapeHtml(record.country || "Unknown country")} · ${escapeHtml(record.owner || "No owner")}</p>
        <div class="meta">
          <span class="pill">${escapeHtml(record.type || "Partner")}</span>
          <span class="pill">${escapeHtml(record.region || "No region")}</span>
        </div>
      </div>
      <span class="risk-badge risk-${band}" aria-label="${riskLabel(score)} risk">${score}</span>
    `;

    button.addEventListener("click", () => selectRecord(record.id));
    elements.supplierList.append(button);
  });
}

function renderMap(visibleRecords) {
  if (!map) {
    map = L.map("map", {
      worldCopyJump: true,
      zoomControl: true
    }).setView([25, 5], 2);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);
  }

  markers.forEach((marker) => marker.remove());
  markers = new Map();

  const points = [];

  visibleRecords.forEach((record) => {
    const lat = Number(record.lat);
    const lng = Number(record.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const score = riskScore(record);
    const band = riskBand(score);
    const marker = L.marker([lat, lng], {
      icon: L.divIcon({
        className: "",
        html: `<span class="partner-marker ${band}"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      })
    })
      .addTo(map)
      .bindPopup(
        `<div class="popup">
          <strong>${escapeHtml(record.name || "Untitled partner")}</strong>
          <p>${escapeHtml(record.type || "Partner")} · ${escapeHtml(record.country || "")}</p>
          <p>${riskLabel(score)} risk · score ${score}</p>
        </div>`
      );

    marker.on("click", () => selectRecord(record.id, false));
    markers.set(record.id, marker);
    points.push([lat, lng]);
  });

  if (points.length > 1) {
    map.fitBounds(points, { padding: [36, 36], maxZoom: 5 });
  } else if (points.length === 1) {
    map.setView(points[0], 5);
  }

  const selectedMarker = selectedId ? markers.get(selectedId) : null;
  if (selectedMarker) selectedMarker.openPopup();

  setTimeout(() => map.invalidateSize(), 0);
}

function renderDetails() {
  const record = records.find((item) => item.id === selectedId);
  elements.deleteButton.disabled = !record;

  if (!record) {
    elements.detailTitle.textContent = "Choose a partner";
    elements.recordStatus.textContent = "No record selected";
    elements.detailForm.reset();
    updateScorePreview(null);
    return;
  }

  elements.detailTitle.textContent = record.name || "Untitled partner";
  elements.recordStatus.textContent = `${record.type || "Partner"} · ${record.region || "No region"}`;

  [...elements.detailForm.elements].forEach((field) => {
    if (!field.name) return;
    field.value = record[field.name] ?? "";
  });

  updateScorePreview(record);
}

function render() {
  syncTypeFilter();
  const visibleRecords = filteredRecords();
  renderSummary(visibleRecords);
  renderList(visibleRecords);
  renderMap(visibleRecords);
  renderDetails();
}

function selectRecord(id, panToMarker = true) {
  selectedId = id;
  const marker = markers.get(id);
  render();
  if (panToMarker && marker) {
    map.panTo(marker.getLatLng());
  }
}

function updateScorePreview(record) {
  const source = record ?? formRecord();
  const score = riskScore(source);
  const band = riskBand(score);
  elements.riskScoreDisplay.textContent = String(score);
  elements.riskBandDisplay.textContent = riskLabel(score);
  elements.riskBandDisplay.className = `risk-${band}`;

  document.querySelectorAll("[data-output]").forEach((output) => {
    const field = output.dataset.output;
    output.textContent = String(source[field] ?? 0);
  });
}

function formRecord() {
  const formData = new FormData(elements.detailForm);
  return Object.fromEntries(formData.entries());
}

function upsertFromForm(options = {}) {
  const { quiet = false } = options;
  if (quiet && !elements.detailForm.checkValidity()) {
    elements.saveState.textContent = "Complete required fields to save";
    return;
  }
  if (!quiet && !elements.detailForm.reportValidity()) return;

  const formData = formRecord();
  const normalized = {
    ...formData,
    lat: Number(formData.lat),
    lng: Number(formData.lng),
    financialRisk: Number(formData.financialRisk),
    geopoliticalRisk: Number(formData.geopoliticalRisk),
    qualityRisk: Number(formData.qualityRisk),
    deliveryRisk: Number(formData.deliveryRisk)
  };

  const index = records.findIndex((record) => record.id === selectedId);
  if (index >= 0) {
    records[index] = { ...records[index], ...normalized };
  } else {
    selectedId = crypto.randomUUID();
    records.push({ id: selectedId, ...normalized });
  }

  saveRecords();
  if (!quiet) {
    render();
  } else {
    syncTypeFilter();
    renderSummary(records);
    const visibleRecords = filteredRecords();
    renderMap(visibleRecords);
    renderList(visibleRecords);
    elements.detailTitle.textContent = normalized.name || "Untitled partner";
    elements.recordStatus.textContent = `${normalized.type || "Partner"} · ${normalized.region || "No region"}`;
  }
}

function addPartner() {
  const id = crypto.randomUUID();
  records.push({
    id,
    name: "New partner",
    type: "Supplier",
    lat: 37.7749,
    lng: -122.4194,
    region: "North America",
    country: "United States",
    owner: "",
    gsm: "",
    background: "",
    financialRisk: 25,
    geopoliticalRisk: 25,
    qualityRisk: 25,
    deliveryRisk: 25,
    signals: "",
    mitigation: "",
    lastAudit: "",
    nextAudit: "",
    auditHistory: "",
    openActions: ""
  });
  selectedId = id;
  saveRecords();
  render();
}

function deleteSelected() {
  if (!selectedId) return;
  const record = records.find((item) => item.id === selectedId);
  if (!record) return;
  const confirmed = window.confirm(`Delete ${record.name || "this partner"}?`);
  if (!confirmed) return;

  records = records.filter((item) => item.id !== selectedId);
  selectedId = records[0]?.id ?? null;
  saveRecords();
  render();
}

function exportJson() {
  downloadFile("supplier-risk-map-data.json", JSON.stringify(records, null, 2), "application/json");
}

function exportCsv() {
  const columns = [
    "name",
    "type",
    "lat",
    "lng",
    "region",
    "country",
    "owner",
    "gsm",
    "financialRisk",
    "geopoliticalRisk",
    "qualityRisk",
    "deliveryRisk",
    "signals",
    "mitigation",
    "lastAudit",
    "nextAudit",
    "auditHistory",
    "openActions",
    "background"
  ];

  const csvRows = [
    columns.join(","),
    ...records.map((record) =>
      columns.map((column) => csvCell(record[column] ?? "")).join(",")
    )
  ];

  downloadFile("supplier-risk-map-data.csv", csvRows.join("\n"), "text/csv");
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
    const normalizedRecords = imported.map(normalizeImportedRecord).filter(Boolean);

    if (!normalizedRecords.length) {
      window.alert("No valid partner records were found in that file.");
      return;
    }

    records = normalizedRecords;
    selectedId = records[0]?.id ?? null;
    saveRecords();
    render();
  } catch {
    window.alert("That file could not be imported. Check the headers and try again.");
  } finally {
    event.target.value = "";
  }
}

function normalizeImportedRecord(record) {
  if (!record || !record.name) return null;
  return {
    id: record.id || crypto.randomUUID(),
    name: String(record.name),
    type: record.type || "Supplier",
    lat: Number(record.lat),
    lng: Number(record.lng),
    region: record.region || "",
    country: record.country || "",
    owner: record.owner || "",
    gsm: record.gsm || "",
    background: record.background || "",
    financialRisk: Number(record.financialRisk) || 0,
    geopoliticalRisk: Number(record.geopoliticalRisk) || 0,
    qualityRisk: Number(record.qualityRisk) || 0,
    deliveryRisk: Number(record.deliveryRisk) || 0,
    signals: record.signals || "",
    mitigation: record.mitigation || "",
    lastAudit: record.lastAudit || "",
    nextAudit: record.nextAudit || "",
    auditHistory: record.auditHistory || "",
    openActions: record.openActions || ""
  };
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

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-button").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.remove("active"));
    button.classList.add("active");
    document.querySelector(`[data-panel="${button.dataset.tab}"]`).classList.add("active");
  });
});

elements.searchInput.addEventListener("input", render);
elements.typeFilter.addEventListener("change", render);
elements.riskFilter.addEventListener("change", render);
elements.addPartnerButton.addEventListener("click", addPartner);
elements.deleteButton.addEventListener("click", deleteSelected);
elements.downloadCsvButton.addEventListener("click", exportCsv);
elements.downloadJsonButton.addEventListener("click", exportJson);
elements.importFileInput.addEventListener("change", importFile);

elements.detailForm.addEventListener("input", (event) => {
  if (event.target.matches('input[type="range"]')) {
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

render();
