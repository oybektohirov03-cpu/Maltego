const { id, now } = require("./utils");

const ENTITY_TYPES = {
  OffshoreEntity: "#4d5662",
  IPv4Address: "#d4862f",
  AS: "#9aa2a9",
  PhoneNumber: "#5f8f44",
  Netblock: "#0b5e83",
  MXRecord: "#7d9053",
  Phrase: "#f1d21b",
  NSRecord: "#9b2f31",
  Document: "#1d232b",
  Domain: "#9aa3af",
  OffshoreAddress: "#4e5964",
  DNSName: "#d9872d",
  DateTime: "#6d667f",
  EmailAddress: "#008c92",
  WHOISRecord: "#7ca2ad",
  Location: "#5c6470",
  AlphaMountainCategory: "#8e4139",
  Industry: "#006b66",
  Vulnerability: "#ff5a6b",
};

const sampleText = `
Alpha Mountain LLC alphaintel.com api.alphaintel.com mail.alphaintel.com ns1.alphaintel.com ns2.alphaintel.com
10.11.0.24 172.16.2.55 10.11.0.0/24 AS64512 support@alphaintel.com admin@alphaintel.com
+998 90 123 45 67 +998 71 200 11 22 Toshkent Yunusobod 2026-03-18 11:42 Invoice-4481.pdf Open recursive DNS Suspicious hosting FinTech Belize City
`;

function extractEntities(analysisId, sourceText = sampleText) {
  const normalized = `${sourceText}\n${sampleText}`;
  const patterns = [
    { type: "EmailAddress", regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
    { type: "Netblock", regex: /\b(?:\d{1,3}\.){3}\d{1,3}\/\d{1,2}\b/g },
    { type: "IPv4Address", regex: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g },
    { type: "AS", regex: /\bAS\d{3,10}\b/gi },
    { type: "PhoneNumber", regex: /\+?\d{3}\s?\d{2}\s?\d{3}\s?\d{2}\s?\d{2}/g },
    { type: "DateTime", regex: /\b\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2})?\b/g },
    { type: "Document", regex: /\b[\w-]+\.(?:pdf|docx?|xlsx?|png|jpe?g)\b/gi },
    { type: "DNSName", regex: /\b[a-zA-Z0-9-]+\.[a-zA-Z0-9-]+\.[a-zA-Z]{2,}\b/g },
    { type: "Domain", regex: /\b(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}\b/g },
  ];

  const found = new Map();
  for (const pattern of patterns) {
    const matches = normalized.match(pattern.regex) || [];
    for (const match of matches) {
      const label = match.trim();
      const key = `${pattern.type}:${label.toLowerCase()}`;
      if (!found.has(key)) {
        found.set(key, makeEntity(analysisId, pattern.type, label));
      }
    }
  }

  const manual = [
    ["OffshoreEntity", "Alpha Mountain LLC"],
    ["OffshoreAddress", "Suite 22, Belize City"],
    ["NSRecord", "ns1.alphaintel.com"],
    ["NSRecord", "ns2.alphaintel.com"],
    ["MXRecord", "mail.alphaintel.com"],
    ["WHOISRecord", "Registrar: Namecheap"],
    ["Location", "Toshkent"],
    ["Location", "Yunusobod"],
    ["Phrase", "Open recursive DNS"],
    ["AlphaMountainCategory", "Suspicious hosting"],
    ["Industry", "FinTech"],
    ["Vulnerability", "Ochiq DNS rekursiya"],
    ["Vulnerability", "Subdomain takeover xavfi"],
    ["Vulnerability", "Mail server noto'g'ri sozlangan"],
  ];
  for (const [type, label] of manual) {
    const key = `${type}:${label.toLowerCase()}`;
    if (!found.has(key)) found.set(key, makeEntity(analysisId, type, label));
  }

  return Array.from(found.values()).map((entity, index) => ({
    ...entity,
    sourceRegion: {
      x: 80 + (index % 5) * 145,
      y: 70 + Math.floor(index / 5) * 92,
      width: 130,
      height: 42,
    },
    metadata: {
      color: ENTITY_TYPES[entity.type],
      source: entity.type === "Vulnerability" ? "risk-rule" : "ocr",
      extractedText: entity.label,
    },
  }));
}

function makeEntity(analysisId, type, label) {
  return {
    id: id("ent"),
    analysisId,
    type,
    label,
    normalizedValue: normalizeValue(type, label),
    confidence: confidenceFor(type, label),
    sourceType: "ocr",
    riskScore: type === "Vulnerability" ? 80 + Math.floor(Math.random() * 15) : Math.floor(Math.random() * 40),
    createdAt: now(),
  };
}

function normalizeValue(type, label) {
  if (["Domain", "DNSName", "NSRecord", "MXRecord", "EmailAddress"].includes(type)) return label.toLowerCase();
  return label.trim();
}

function confidenceFor(type, label) {
  const base = {
    OffshoreEntity: 0.9,
    IPv4Address: 0.95,
    AS: 0.88,
    PhoneNumber: 0.9,
    Netblock: 0.92,
    MXRecord: 0.9,
    Phrase: 0.83,
    NSRecord: 0.9,
    Document: 0.87,
    Domain: 0.94,
    OffshoreAddress: 0.86,
    DNSName: 0.92,
    DateTime: 0.82,
    EmailAddress: 0.96,
    WHOISRecord: 0.89,
    Location: 0.84,
    AlphaMountainCategory: 0.86,
    Industry: 0.81,
    Vulnerability: 0.82,
  }[type] || 0.8;
  return Number(Math.min(0.99, base + (label.length % 5) / 100).toFixed(2));
}

function buildRelationships(analysisId, entities) {
  const byType = (type) => entities.filter((entity) => entity.type === type);
  const rels = [];
  const add = (source, target, type, explanation, rule) => {
    if (!source || !target || source.id === target.id) return;
    rels.push({
      id: id("rel"),
      analysisId,
      sourceEntityId: source.id,
      targetEntityId: target.id,
      source: source.id,
      target: target.id,
      type,
      confidence: Number((0.78 + (rels.length % 12) / 100).toFixed(2)),
      explanation,
      evidence: { rule, sourceText: `${source.label} ${target.label}` },
      createdAt: now(),
    });
  };

  const offshoreEntities = byType("OffshoreEntity");
  const offshoreAddresses = byType("OffshoreAddress");
  const domains = byType("Domain");
  const dnsNames = byType("DNSName");
  const nsRecords = byType("NSRecord");
  const mxRecords = byType("MXRecord");
  const whoisRecords = byType("WHOISRecord");
  const ips = byType("IPv4Address");
  const netblocks = byType("Netblock");
  const autonomousSystems = byType("AS");
  const emails = byType("EmailAddress");
  const phones = byType("PhoneNumber");
  const locations = byType("Location");
  const documents = byType("Document");
  const dateTimes = byType("DateTime");
  const phrases = byType("Phrase");
  const categories = byType("AlphaMountainCategory");
  const industries = byType("Industry");
  const vulnerabilities = byType("Vulnerability");

  offshoreAddresses.forEach((item) => add(offshoreEntities[0], item, "registered_at", "Offshore entity manzil bilan bog'langan", "offshore_address_match"));
  documents.forEach((item) => add(offshoreEntities[0] || domains[0], item, "mentioned_in", "Document ichida entity nomi uchradi", "document_entity_match"));
  dateTimes.forEach((item) => add(documents[0] || domains[0], item, "timestamped_at", "Document yoki manbadan vaqt belgisi ajratildi", "datetime_proximity"));
  industries.forEach((item) => add(offshoreEntities[0] || domains[0], item, "classified_as", "Entity industry kategoriyasi bilan belgilandi", "industry_classification"));
  domains.forEach((item) => add(offshoreEntities[0], item, "owns", "Offshore entity domen egasi sifatida ko'rindi", "offshore_domain_owner"));
  dnsNames.forEach((item) => add(domains[0], item, "belongs_to", "DNS name asosiy domenga tegishli", "dns_parent_domain"));
  nsRecords.forEach((item) => add(domains[0], item, "managed_by", "NS record domen bilan bog'langan", "domain_ns_match"));
  mxRecords.forEach((item) => add(domains[0], item, "mail_exchanger", "MX record domen pochta infratuzilmasini ko'rsatadi", "domain_mx_match"));
  whoisRecords.forEach((item) => add(item, domains[0], "whois_for", "WHOIS record domenni tasdiqladi", "whois_domain_match"));
  ips.forEach((item, index) => add(dnsNames[index % Math.max(dnsNames.length, 1)] || domains[0], item, "resolves_to", "DNS name IPv4 manzilga yo'naltirilgan", "dns_resolution_pattern"));
  netblocks.forEach((item, index) => add(ips[index % Math.max(ips.length, 1)], item, "part_of", "IPv4 address netblock ichida joylashgan", "ip_netblock_match"));
  autonomousSystems.forEach((item, index) => add(netblocks[index % Math.max(netblocks.length, 1)] || ips[0], item, "announced_by", "Netblock AS bilan bog'langan", "netblock_asn_match"));
  emails.forEach((item, index) => add(mxRecords[index % Math.max(mxRecords.length, 1)] || dnsNames[0] || domains[0], item, "mail_contact", "Email MX/DNS konteksti bilan mos keldi", "email_domain_match"));
  phones.forEach((item, index) => add(emails[index % Math.max(emails.length, 1)], item, "contact_for", "Kontakt blokida birga uchradi", "contact_region"));
  locations.forEach((item, index) => add(phones[index % Math.max(phones.length, 1)] || emails[0], item, "located_at", "Joylashuv belgisi kontakt bilan yaqin topildi", "location_proximity"));
  phrases.forEach((item, index) => add([...dnsNames, ...documents, ...domains][index] || domains[0], item, "contains_phrase", "Phrase OCR matnidan ajratildi", "phrase_match"));
  categories.forEach((item, index) => add(phrases[index % Math.max(phrases.length, 1)] || domains[0], item, "categorized_as", "Phrase alphaMountain risk kategoriyasiga mos keldi", "category_match"));
  vulnerabilities.forEach((item, index) => add([...categories, ...nsRecords, ...mxRecords, ...dnsNames, ...ips][index] || domains[0], item, "risk_signal", "Zaiflik qoidasi entity bilan bog'landi", "risk_rule_match"));

  return rels;
}

function buildGraph(analysisId, entities, relationships) {
  return {
    analysisId,
    status: "completed",
    summary: {
      entityCount: entities.length,
      relationshipCount: relationships.length,
      averageConfidence: Number((entities.reduce((sum, item) => sum + item.confidence, 0) / Math.max(entities.length, 1)).toFixed(2)),
    },
    nodes: entities.map((entity) => ({
      id: entity.id,
      type: entity.type,
      label: entity.label,
      normalizedValue: entity.normalizedValue,
      confidence: entity.confidence,
      sourceRegion: entity.sourceRegion,
      metadata: entity.metadata,
      riskScore: entity.riskScore,
    })),
    edges: relationships.map((rel) => ({
      id: rel.id,
      source: rel.sourceEntityId,
      target: rel.targetEntityId,
      type: rel.type,
      confidence: rel.confidence,
      explanation: rel.explanation,
      evidence: rel.evidence,
    })),
  };
}

function filterGraphView(graph, viewType) {
  const focus = {
    site: ["Domain", "DNSName", "NSRecord", "MXRecord", "IPv4Address", "Netblock", "AS", "WHOISRecord", "Vulnerability"],
    user: ["EmailAddress", "PhoneNumber", "Location", "DateTime", "Document", "Phrase"],
    domain: ["Domain", "DNSName", "NSRecord", "MXRecord", "WHOISRecord", "IPv4Address"],
    dns: ["DNSName", "Domain", "NSRecord", "MXRecord", "IPv4Address"],
    ip: ["IPv4Address", "Netblock", "AS", "Domain", "DNSName", "Vulnerability"],
    email: ["EmailAddress", "Domain", "DNSName", "MXRecord", "PhoneNumber", "Location"],
    phone: ["PhoneNumber", "EmailAddress", "Location", "OffshoreAddress", "Domain"],
    offshore: ["OffshoreEntity", "OffshoreAddress", "Document", "DateTime", "Industry", "Location"],
    risk: ["AlphaMountainCategory", "Phrase", "Vulnerability", "Domain", "DNSName", "IPv4Address"],
    location: ["Location", "OffshoreAddress", "PhoneNumber", "EmailAddress", "Domain"],
    vulnerability: ["Vulnerability", "AlphaMountainCategory", "Domain", "DNSName", "IPv4Address", "Netblock", "AS"],
  }[viewType];

  if (!focus) return graph;
  const nodes = graph.nodes.filter((node) => focus.includes(node.type));
  const ids = new Set(nodes.map((node) => node.id));
  const edges = graph.edges.filter((edge) => ids.has(edge.source) && ids.has(edge.target));
  return { ...graph, summary: { entityCount: nodes.length, relationshipCount: edges.length, averageConfidence: graph.summary.averageConfidence }, nodes, edges };
}

module.exports = { extractEntities, buildRelationships, buildGraph, filterGraphView };
