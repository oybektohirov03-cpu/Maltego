const nodeCards = document.querySelectorAll(".node-card");
const filterChips = document.querySelectorAll(".entity-chip");
const transformCards = document.querySelectorAll(".transform-card, .ribbon-btn[data-action]");
const dockTabs = document.querySelectorAll(".dock-tab");
const dockPanes = document.querySelectorAll(".dock-pane");
const entitySearch = document.getElementById("entitySearch");
const graphSearch = document.getElementById("graphSearch");
const nodeCount = document.getElementById("nodeCount");
const selectionLabel = document.getElementById("selectionLabel");
const focusModeBtn = document.getElementById("focusModeBtn");
const commandPalette = document.getElementById("commandPalette");
const commandBtn = document.getElementById("commandBtn");
const closeCommandBtn = document.getElementById("closeCommandBtn");
const commandInput = document.getElementById("commandInput");
const commandItems = document.querySelectorAll(".command-item");

const detailName = document.getElementById("detailName");
const detailType = document.getElementById("detailType");
const detailCopy = document.getElementById("detailCopy");
const detailConfidence = document.getElementById("detailConfidence");
const detailConnections = document.getElementById("detailConnections");
const detailFirstSeen = document.getElementById("detailFirstSeen");
const detailStatus = document.getElementById("detailStatus");
const propertyA = document.getElementById("propertyA");
const propertyB = document.getElementById("propertyB");
const propertyC = document.getElementById("propertyC");

let activeFilter = "all";
let searchQuery = "";

function updateInspector(node) {
  detailName.textContent = node.dataset.name;
  detailType.textContent = node.dataset.type;
  detailCopy.textContent = node.dataset.detail;
  detailConfidence.textContent = node.dataset.confidence;
  detailConnections.textContent = node.dataset.connections;
  detailFirstSeen.textContent = node.dataset.firstSeen;
  detailStatus.textContent = node.dataset.status;
  propertyA.textContent = node.dataset.propertyA;
  propertyB.textContent = node.dataset.propertyB;
  propertyC.textContent = node.dataset.propertyC;
  selectionLabel.textContent = node.dataset.name;
}

function selectNode(node) {
  nodeCards.forEach((card) => card.classList.remove("selected"));
  node.classList.add("selected");
  updateInspector(node);
}

function syncVisibleNodes() {
  let visibleCount = 0;

  nodeCards.forEach((node) => {
    const matchesFilter = activeFilter === "all" || node.classList.contains(activeFilter);
    const haystack = `${node.dataset.name} ${node.dataset.type} ${node.dataset.detail}`.toLowerCase();
    const matchesSearch = !searchQuery || haystack.includes(searchQuery);
    const shouldShow = matchesFilter && matchesSearch;

    node.classList.toggle("dimmed", !shouldShow);
    if (shouldShow) visibleCount += 1;
  });

  nodeCount.textContent = String(visibleCount).padStart(2, "0");
}

function setSearch(query) {
  searchQuery = query.trim().toLowerCase();
  entitySearch.value = query;
  graphSearch.value = query;
  syncVisibleNodes();
}

function toggleCommandPalette(forceOpen) {
  const willOpen = typeof forceOpen === "boolean"
    ? forceOpen
    : !commandPalette.classList.contains("open");

  commandPalette.classList.toggle("open", willOpen);
  commandPalette.setAttribute("aria-hidden", willOpen ? "false" : "true");

  if (willOpen) {
    commandInput.value = "";
    commandItems.forEach((item) => {
      item.hidden = false;
    });
    commandInput.focus();
  }
}

nodeCards.forEach((node) => {
  node.addEventListener("click", () => selectNode(node));
});

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    filterChips.forEach((item) => item.classList.remove("active"));
    chip.classList.add("active");
    activeFilter = chip.dataset.filter;
    syncVisibleNodes();
  });
});

transformCards.forEach((card) => {
  card.addEventListener("click", () => {
    const transformFeedback = {
      enrich: "Enrichment prepared for the current selection and adjacent entities.",
      neighbors: "Graph expansion staged around the selected node.",
      infrastructure: "Infrastructure pivot queued from current evidence set.",
      timeline: "Timeline trace opened for the selected investigation path.",
      collection: "WHOIS collection added to the active queue."
    };

    detailCopy.textContent = transformFeedback[card.dataset.action] || detailCopy.textContent;
  });
});

dockTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    dockTabs.forEach((item) => item.classList.remove("active"));
    dockPanes.forEach((pane) => pane.classList.remove("active"));
    tab.classList.add("active");
    document.querySelector(`[data-pane="${tab.dataset.tab}"]`).classList.add("active");
  });
});

entitySearch.addEventListener("input", (event) => {
  setSearch(event.target.value);
});

graphSearch.addEventListener("input", (event) => {
  setSearch(event.target.value);
});

focusModeBtn.addEventListener("click", () => {
  document.body.classList.toggle("focus-mode");
  focusModeBtn.textContent = document.body.classList.contains("focus-mode")
    ? "Exit Focus"
    : "Focus";
});

commandBtn.addEventListener("click", () => toggleCommandPalette(true));
closeCommandBtn.addEventListener("click", () => toggleCommandPalette(false));

commandPalette.addEventListener("click", (event) => {
  if (event.target === commandPalette) {
    toggleCommandPalette(false);
  }
});

commandInput.addEventListener("input", () => {
  const query = commandInput.value.trim().toLowerCase();
  commandItems.forEach((item) => {
    item.hidden = !item.dataset.command.toLowerCase().includes(query);
  });
});

commandItems.forEach((item) => {
  item.addEventListener("click", () => {
    detailCopy.textContent = item.dataset.command;
    toggleCommandPalette(false);
  });
});

document.addEventListener("keydown", (event) => {
  const openShortcut = event.key === "/" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k");

  if (openShortcut) {
    event.preventDefault();
    toggleCommandPalette(true);
  }

  if (event.key === "Escape") {
    toggleCommandPalette(false);
  }
});

syncVisibleNodes();
