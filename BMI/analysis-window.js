const STORAGE_KEYS = {
  analyticsContext: "bmi_analytics_context",
};

const siteSeries = [
  { label: "Du", value: 4200 },
  { label: "Se", value: 5100 },
  { label: "Ch", value: 4800 },
  { label: "Pa", value: 6200 },
  { label: "Ju", value: 7100 },
  { label: "Sh", value: 6900 },
  { label: "Ya", value: 7600 },
];

const userSeries = [
  { label: "Du", value: 96 },
  { label: "Se", value: 108 },
  { label: "Ch", value: 121 },
  { label: "Pa", value: 138 },
  { label: "Ju", value: 152 },
  { label: "Sh", value: 149 },
  { label: "Ya", value: 167 },
];

const siteBars = [
  { label: "Asosiy sahifa", value: 82 },
  { label: "Qidiruv moduli", value: 67 },
  { label: "Monitoring", value: 74 },
  { label: "Hisobotlar", value: 58 },
];

const userBars = [
  { label: "Yangi userlar", value: 44 },
  { label: "Faol userlar", value: 76 },
  { label: "Analitik userlar", value: 61 },
  { label: "Adminlar", value: 27 },
];

function init() {
  const context = getContext();
  const graph = context.graph || { nodes: [], edges: [] };
  const counts = countByType(graph.nodes || []);
  const vulnerabilities = (graph.nodes || []).filter((node) => node.type === "Vulnerability");
  renderIntro(context);
  renderMetrics("siteMetrics", [
    { label: "Entitylar", value: String(graph.nodes?.length || 0) },
    { label: "Boglanishlar", value: String(graph.edges?.length || 0) },
    { label: "Zaifliklar", value: String(vulnerabilities.length) },
  ]);
  renderMetrics("userMetrics", [
    { label: "Domen", value: String(counts.Domain || 0) },
    { label: "Email", value: String((counts.EmailAddress || 0) + (counts.Email || 0)) },
    { label: "IP", value: String((counts.IPv4Address || 0) + (counts.IP || 0)) },
  ]);
  renderLineChart("siteTrafficChart", siteSeries, "#34d7ff", "#ffb547");
  renderLineChart("userTrafficChart", userSeries, "#59d890", "#5d8eff");
  renderBars("siteBars", siteBars, "site");
  renderBars("userBars", userBars, "user");
}

function getContext() {
  const rawContext = localStorage.getItem(STORAGE_KEYS.analyticsContext);
  if (!rawContext) return { user: null, graph: { nodes: [], edges: [] } };
  try {
    return JSON.parse(rawContext);
  } catch (error) {
    return { user: null, graph: { nodes: [], edges: [] } };
  }
}

function renderIntro(context) {
  const intro = document.getElementById("analyticsIntro");
  if (!intro) return;
  const name = context.user ? `${context.user.firstName} ${context.user.lastName}` : "foydalanuvchi";
  const analysisId = context.analysisId ? ` Analysis ID: ${context.analysisId}.` : "";
  intro.textContent = `${name} uchun backenddan olingan oxirgi grafik tahlil natijalari chiqarildi.${analysisId}`;
}

function countByType(nodes) {
  return nodes.reduce((acc, node) => {
    acc[node.type] = (acc[node.type] || 0) + 1;
    return acc;
  }, {});
}

function renderMetrics(targetId, metrics) {
  const target = document.getElementById(targetId);
  target.innerHTML = metrics
    .map((metric) => `<div class="analytics-metric"><span>${metric.label}</span><strong>${metric.value}</strong></div>`)
    .join("");
}

function renderLineChart(targetId, series, startColor, endColor) {
  const target = document.getElementById(targetId);
  const max = Math.max(...series.map((item) => item.value));
  const width = 680;
  const height = 220;
  const points = series
    .map((item, index) => {
      const x = 40 + (index * (width - 80)) / (series.length - 1);
      const y = height - 30 - ((item.value / max) * (height - 70));
      return `${x},${y}`;
    })
    .join(" ");

  const labels = series
    .map((item, index) => {
      const x = 40 + (index * (width - 80)) / (series.length - 1);
      return `<text x="${x}" y="${height - 8}" text-anchor="middle">${item.label}</text>`;
    })
    .join("");

  const dots = series
    .map((item, index) => {
      const x = 40 + (index * (width - 80)) / (series.length - 1);
      const y = height - 30 - ((item.value / max) * (height - 70));
      return `<circle cx="${x}" cy="${y}" r="5"></circle><text x="${x}" y="${y - 12}" text-anchor="middle">${item.value}</text>`;
    })
    .join("");

  target.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik tahlil chizmasi">
      <defs>
        <linearGradient id="${targetId}Gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${startColor}"></stop>
          <stop offset="100%" stop-color="${endColor}"></stop>
        </linearGradient>
      </defs>
      <line x1="30" y1="${height - 30}" x2="${width - 20}" y2="${height - 30}" class="chart-axis"></line>
      <polyline points="${points}" fill="none" stroke="url(#${targetId}Gradient)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></polyline>
      ${dots}
      ${labels}
    </svg>
  `;
}

function renderBars(targetId, dataset, tone) {
  const target = document.getElementById(targetId);
  target.innerHTML = dataset
    .map((item) => `
      <div class="bar-row">
        <div class="bar-meta">
          <strong>${item.label}</strong>
          <span>${item.value}%</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill ${tone}" style="width:${item.value}%"></div>
        </div>
      </div>
    `)
    .join("");
}

init();
