const ENTITY_COLORS = {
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

const ENTITY_LABELS = {
  OffshoreEntity: "Offshore Entity",
  IPv4Address: "IPv4 Address",
  AS: "AS",
  PhoneNumber: "Phone Number",
  Netblock: "Netblock",
  MXRecord: "MX Record",
  Phrase: "Phrase",
  NSRecord: "NS Record",
  Document: "Document",
  Domain: "Domen",
  OffshoreAddress: "Offshore Address",
  DNSName: "DNS Name",
  DateTime: "DateTime",
  EmailAddress: "Email Address",
  WHOISRecord: "WHOIS Record",
  Location: "Joylashuv",
  AlphaMountainCategory: "alphaMountain Category",
  Industry: "Industry",
  Vulnerability: "Zaiflik",
};

const ENTITY_ALIASES = {
  DNS: "DNSName",
  IP: "IPv4Address",
  Email: "EmailAddress",
  Phone: "PhoneNumber",
  Subdomain: "DNSName",
  Server: "OffshoreEntity",
  "IPv4 Address": "IPv4Address",
  "Phone Number": "PhoneNumber",
  "MX Record": "MXRecord",
  "NS Record": "NSRecord",
  "Offshore Entity": "OffshoreEntity",
  "Offshore Address": "OffshoreAddress",
  "DNS Name": "DNSName",
  "Email Address": "EmailAddress",
  "WHOIS Record": "WHOISRecord",
  "alphaMountain Category": "AlphaMountainCategory",
};

const VIEW_MODES = [
  { id: "all", label: "Barchasi", title: "Barcha Tarmoqlar Grafigi", focusTypes: [] },
  { id: "site", label: "Sayt", title: "Sayt Grafik Tahlili", focusTypes: ["Domain", "DNSName", "NSRecord", "MXRecord", "IPv4Address", "Netblock", "AS", "WHOISRecord", "Vulnerability"] },
  { id: "user", label: "Foydalanuvchi", title: "Foydalanuvchi Grafik Tahlili", focusTypes: ["EmailAddress", "PhoneNumber", "Location", "DateTime", "Document", "Phrase"] },
  { id: "domain", label: "Domen", title: "Domen Tahlili Grafigi", focusTypes: ["Domain", "DNSName", "NSRecord", "MXRecord", "WHOISRecord", "IPv4Address"] },
  { id: "dns", label: "DNS", title: "DNS Tahlili Grafigi", focusTypes: ["DNSName", "Domain", "NSRecord", "MXRecord", "IPv4Address"] },
  { id: "ip", label: "IP", title: "IP Tahlili Grafigi", focusTypes: ["IPv4Address", "Netblock", "AS", "Domain", "DNSName", "Vulnerability"] },
  { id: "email", label: "Email", title: "Email Boglanishlari Grafigi", focusTypes: ["EmailAddress", "Domain", "DNSName", "MXRecord", "PhoneNumber", "Location"] },
  { id: "phone", label: "Telefon", title: "Telefon Kontakt Grafigi", focusTypes: ["PhoneNumber", "EmailAddress", "Location", "OffshoreAddress", "Domain"] },
  { id: "offshore", label: "Offshore", title: "Offshore Entity Aloqalari", focusTypes: ["OffshoreEntity", "OffshoreAddress", "Document", "DateTime", "Industry", "Location"] },
  { id: "risk", label: "Risk", title: "Risk va Kategoriya Grafigi", focusTypes: ["AlphaMountainCategory", "Phrase", "Vulnerability", "Domain", "DNSName", "IPv4Address"] },
  { id: "location", label: "Joylashuv", title: "Joylashuv Izlari Grafigi", focusTypes: ["Location", "OffshoreAddress", "PhoneNumber", "EmailAddress", "Domain"] },
  { id: "vulnerability", label: "Zaiflik", title: "Zaifliklar Grafigi", focusTypes: ["Vulnerability", "AlphaMountainCategory", "Domain", "DNSName", "IPv4Address", "Netblock", "AS"] },
];

const TIMELINE_STEPS = [
  "Rasm yuklandi",
  "OCR yakunlandi",
  "Tarmoq obyektlari ajratildi",
  "Boglanishlar guruhlandi",
  "Zaifliklar baholandi",
  "Graf chizildi",
];

const STORAGE_KEYS = {
  session: "bmi_api_session",
  lastLogin: "bmi_last_login",
  analyticsContext: "bmi_analytics_context",
  entryAllowed: "bmi_entry_allowed",
  analysisType: "bmi_analysis_type",
  activeProject: "bmi_active_project",
  activeAnalysis: "bmi_active_analysis",
  theme: "bmi_theme",
};

const AUTH_PAGE = "auth.html";
const ANALYSIS_TYPE_PAGE = "analysis-type.html";
const APP_PAGE = "index.html";
const API_BASE = localStorage.getItem("BMI_API_BASE") || (location.protocol.startsWith("http") && location.port === "4000" ? location.origin : "http://localhost:4000");
const ANALYSIS_FILE_KEYWORDS = [
  "maltego",
  "osint",
  "graph",
  "graf",
  "grafik",
  "tahlil",
  "analysis",
  "analiz",
  "scan",
  "screenshot",
  "skrin",
  "domain",
  "domen",
  "dns",
  "ip",
  "email",
  "whois",
  "mx",
  "ns",
  "asn",
  "as",
  "netblock",
  "offshore",
  "document",
  "phone",
  "location",
  "server",
  "network",
  "tarmoq",
  "vulnerability",
  "zaiflik",
  "report",
  "hisobot",
  "investigation",
  "project",
  "loyiha",
];

let graphData = { nodes: [], edges: [] };

const state = {
  selectedNodeId: null,
  activeTypes: new Set(Object.keys(ENTITY_COLORS)),
  uploadedFile: null,
  uploadedImage: null,
  progress: 0,
  searchTerm: "",
  zoom: 1,
  currentStep: -1,
  activeView: "all",
  authMode: "login",
  currentUser: null,
  currentProject: null,
  currentAnalysisId: null,
};

const refs = {
  loginTab: document.getElementById("loginTab"),
  registerTab: document.getElementById("registerTab"),
  forgotTab: document.getElementById("forgotTab"),
  loginForm: document.getElementById("loginForm"),
  registerForm: document.getElementById("registerForm"),
  forgotForm: document.getElementById("forgotForm"),
  authMessage: document.getElementById("authMessage"),
  sessionIndicator: document.getElementById("sessionIndicator"),
  lastLoginInfo: document.getElementById("lastLoginInfo"),
  loginEmail: document.getElementById("loginEmail"),
  loginPassword: document.getElementById("loginPassword"),
  rememberMe: document.getElementById("rememberMe"),
  registerFirstName: document.getElementById("registerFirstName"),
  registerLastName: document.getElementById("registerLastName"),
  registerEmail: document.getElementById("registerEmail"),
  registerPassword: document.getElementById("registerPassword"),
  registerConfirmPassword: document.getElementById("registerConfirmPassword"),
  termsAccepted: document.getElementById("termsAccepted"),
  forgotEmail: document.getElementById("forgotEmail"),
  passwordChecklist: document.getElementById("passwordChecklist"),
  profileToggle: document.getElementById("profileToggle"),
  profileDropdown: document.getElementById("profileDropdown"),
  profileName: document.getElementById("profileName"),
  profileEmail: document.getElementById("profileEmail"),
  logoutBtn: document.getElementById("logoutBtn"),
  themeToggle: document.getElementById("themeToggle"),
  themeDropdown: document.getElementById("themeDropdown"),
  imageUpload: document.getElementById("imageUpload"),
  runAnalysisBtn: document.getElementById("runAnalysisBtn"),
  analysisWindowBtn: document.getElementById("analysisWindowBtn"),
  exportBtn: document.getElementById("exportBtn"),
  saveViewBtn: document.getElementById("saveViewBtn"),
  resetBtn: document.getElementById("resetBtn"),
  entitySearch: document.getElementById("entitySearch"),
  globalSearch: document.getElementById("globalSearch"),
  filterChips: document.getElementById("filterChips"),
  entityList: document.getElementById("entityList"),
  entityCount: document.getElementById("entityCount"),
  ocrList: document.getElementById("ocrList"),
  timeline: document.getElementById("timeline"),
  progressBarFill: document.getElementById("progressBarFill"),
  progressPercent: document.getElementById("progressPercent"),
  previewPane: document.getElementById("previewPane"),
  previewMeta: document.getElementById("previewMeta"),
  graphSvg: document.getElementById("graphSvg"),
  emptyState: document.getElementById("emptyState"),
  detailPanel: document.getElementById("detailPanel"),
  relationshipPanel: document.getElementById("relationshipPanel"),
  vulnerabilitySummary: document.getElementById("vulnerabilitySummary"),
  riskMetrics: document.getElementById("riskMetrics"),
  attackPaths: document.getElementById("attackPaths"),
  logList: document.getElementById("logList"),
  statusPill: document.getElementById("statusPill"),
  legend: document.getElementById("legend"),
  overviewMap: document.getElementById("overviewMap"),
  analysisViews: document.getElementById("analysisViews"),
  workspaceTitle: document.getElementById("workspaceTitle"),
  graphStats: document.getElementById("graphStats"),
  analysisTypeHeading: document.getElementById("analysisTypeHeading"),
  chooseSiteBtn: document.getElementById("chooseSiteBtn"),
  chooseUserBtn: document.getElementById("chooseUserBtn"),
};

async function init() {
  applyTheme(getStoredTheme());
  bindEvents();

  if (isAuthPage()) {
    resetEntryFlow();
    switchAuthMode("register");
    updateLastLoginText();
    renderPasswordChecklist("");
    return;
  }

  if (isAnalysisTypePage()) {
    if (!hasEntrySession()) return redirect(AUTH_PAGE);
    renderAnalysisTypeHeading();
    return;
  }

  if (isAppPage()) {
    state.activeView = getPreferredViewMode();
    renderStaticWorkspace();
    if (!(await restoreSession())) return;
    await hydrateProjectAndLastAnalysis();
  }
}

function bindEvents() {
  if (refs.loginTab) refs.loginTab.addEventListener("click", () => switchAuthMode("login"));
  if (refs.registerTab) refs.registerTab.addEventListener("click", () => switchAuthMode("register"));
  if (refs.forgotTab) refs.forgotTab.addEventListener("click", () => switchAuthMode("forgot"));
  if (refs.loginForm) refs.loginForm.addEventListener("submit", handleLogin);
  if (refs.registerForm) refs.registerForm.addEventListener("submit", handleRegister);
  if (refs.forgotForm) refs.forgotForm.addEventListener("submit", handleForgotPassword);
  if (refs.chooseSiteBtn) refs.chooseSiteBtn.addEventListener("click", () => handleAnalysisTypeSelection("site"));
  if (refs.chooseUserBtn) refs.chooseUserBtn.addEventListener("click", () => handleAnalysisTypeSelection("user"));
  if (refs.registerPassword) refs.registerPassword.addEventListener("input", (event) => renderPasswordChecklist(event.target.value));
  if (refs.profileToggle) refs.profileToggle.addEventListener("click", () => refs.profileDropdown.classList.toggle("hidden"));
  if (refs.themeToggle) refs.themeToggle.addEventListener("click", toggleThemeDropdown);
  document.querySelectorAll("[data-theme-option]").forEach((button) => {
    button.addEventListener("click", () => setTheme(button.dataset.themeOption));
  });
  if (refs.logoutBtn) refs.logoutBtn.addEventListener("click", handleLogout);
  if (isAppPage()) document.addEventListener("click", handleOutsideProfileClick);
  if (refs.imageUpload) refs.imageUpload.addEventListener("change", handleImageUpload);
  if (refs.runAnalysisBtn) refs.runAnalysisBtn.addEventListener("click", runAnalysis);
  if (refs.analysisWindowBtn) refs.analysisWindowBtn.addEventListener("click", () => openAnalyticsWindow(state.currentUser));
  if (refs.exportBtn) refs.exportBtn.addEventListener("click", exportSnapshot);
  if (refs.saveViewBtn) refs.saveViewBtn.addEventListener("click", () => addLog("INFO", "Joriy grafik rejimi saqlandi."));
  if (refs.resetBtn) refs.resetBtn.addEventListener("click", resetGraph);
  if (refs.entitySearch) refs.entitySearch.addEventListener("input", handleSearch);
  if (refs.globalSearch) refs.globalSearch.addEventListener("input", handleSearch);
  document.querySelectorAll("[data-zoom]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.zoom;
      if (action === "in") state.zoom = Math.min(1.8, state.zoom + 0.1);
      if (action === "out") state.zoom = Math.max(0.65, state.zoom - 0.1);
      if (action === "reset") state.zoom = 1;
      if (refs.graphSvg) refs.graphSvg.style.transform = `scale(${state.zoom})`;
    });
  });
}

async function apiRequest(path, options = {}, allowRefresh = true) {
  const session = getStoredSession();
  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (session?.tokens?.accessToken) headers.set("Authorization", `Bearer ${session.tokens.accessToken}`);

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();

  if (response.status === 401 && allowRefresh && session?.tokens?.refreshToken) {
    const refreshed = await refreshSession(session);
    if (refreshed) return apiRequest(path, options, false);
  }

  if (!response.ok || payload.success === false) {
    const message = payload?.error?.message || response.statusText || "Server xatosi";
    throw new Error(message);
  }
  return payload.data;
}

async function refreshSession(session) {
  try {
    const data = await apiRequest("/api/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken: session.tokens.refreshToken }),
    }, false);
    storeSession(data.user, data.tokens, session.rememberMe);
    return true;
  } catch (error) {
    clearAuthStorage();
    return false;
  }
}

function storeSession(user, tokens, rememberMe) {
  const payload = JSON.stringify({ user, tokens, rememberMe: Boolean(rememberMe), offline: tokens?.offline === true });
  sessionStorage.setItem(STORAGE_KEYS.entryAllowed, "true");
  if (rememberMe) {
    localStorage.setItem(STORAGE_KEYS.session, payload);
    sessionStorage.removeItem(STORAGE_KEYS.session);
  } else {
    sessionStorage.setItem(STORAGE_KEYS.session, payload);
    localStorage.removeItem(STORAGE_KEYS.session);
  }
}

function getStoredSession() {
  const raw = sessionStorage.getItem(STORAGE_KEYS.session) || localStorage.getItem(STORAGE_KEYS.session);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function switchAuthMode(mode) {
  if (!refs.loginTab || !refs.registerTab || !refs.forgotTab) return;
  state.authMode = mode;
  refs.loginTab.classList.toggle("active", mode === "login");
  refs.registerTab.classList.toggle("active", mode === "register");
  refs.forgotTab.classList.toggle("active", mode === "forgot");
  refs.loginForm.classList.toggle("hidden", mode !== "login");
  refs.registerForm.classList.toggle("hidden", mode !== "register");
  refs.forgotForm.classList.toggle("hidden", mode !== "forgot");
  setAuthMessage("", "");
}

async function handleLogin(event) {
  event.preventDefault();
  const email = refs.loginEmail.value.trim().toLowerCase();
  const password = refs.loginPassword.value;
  if (!isValidEmail(email)) return setAuthMessage("Email formati notogri.", "error");
  try {
    setAuthMessage("Serverga ulanmoqda...", "success");
    const data = await apiRequest("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }, false);
    completeAuthentication(data.user, data.tokens, refs.rememberMe.checked);
    redirect(APP_PAGE);
  } catch (error) {
    if (isNetworkError(error)) {
      completeOfflineAuthentication({ email, password }, refs.rememberMe.checked);
      redirect(APP_PAGE);
      return;
    }
    setAuthMessage(error.message, "error");
  }
}

async function handleRegister(event) {
  event.preventDefault();
  const firstName = refs.registerFirstName.value.trim();
  const lastName = refs.registerLastName.value.trim();
  const email = refs.registerEmail.value.trim().toLowerCase();
  const password = refs.registerPassword.value;
  const confirmPassword = refs.registerConfirmPassword.value;
  if (!firstName || !lastName) return setAuthMessage("Ism va familiyani toliq kiriting.", "error");
  if (!isValidEmail(email)) return setAuthMessage("Email formati notogri.", "error");
  if (!validatePassword(password).valid) return setAuthMessage("Parol xavfsizlik talablariga javob bermaydi.", "error");
  if (password !== confirmPassword) return setAuthMessage("Parollar mos emas.", "error");
  if (!refs.termsAccepted.checked) return setAuthMessage("Shartlarga rozilik bering.", "error");

  try {
    setAuthMessage("Hisob yaratilmoqda...", "success");
    const data = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ firstName, lastName, email, password }),
    }, false);
    if (data.defaultProject) localStorage.setItem(STORAGE_KEYS.activeProject, data.defaultProject.id);
    sessionStorage.removeItem(STORAGE_KEYS.analysisType);
    localStorage.removeItem(STORAGE_KEYS.analysisType);
    completeAuthentication(data.user, data.tokens, false);
    redirect(ANALYSIS_TYPE_PAGE);
  } catch (error) {
    if (isNetworkError(error)) {
      completeOfflineAuthentication({ firstName, lastName, email, password }, false);
      sessionStorage.removeItem(STORAGE_KEYS.analysisType);
      localStorage.removeItem(STORAGE_KEYS.analysisType);
      redirect(ANALYSIS_TYPE_PAGE);
      return;
    }
    setAuthMessage(error.message, "error");
  }
}

async function handleForgotPassword(event) {
  event.preventDefault();
  const email = refs.forgotEmail.value.trim().toLowerCase();
  if (!isValidEmail(email)) return setAuthMessage("Togri email kiriting.", "error");
  try {
    const data = await apiRequest("/api/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }, false);
    setAuthMessage(data.message || `Tiklash havolasi ${email} manziliga yuborildi.`, "success");
  } catch (error) {
    setAuthMessage(error.message, "error");
  }
}

function handleAnalysisTypeSelection(type) {
  if (type !== "site" && type !== "user") return;
  sessionStorage.setItem(STORAGE_KEYS.analysisType, type);
  localStorage.setItem(STORAGE_KEYS.analysisType, type);
  redirect(APP_PAGE);
}

function completeAuthentication(user, tokens, rememberMe) {
  const now = new Date().toLocaleString();
  state.currentUser = user;
  localStorage.setItem(STORAGE_KEYS.lastLogin, now);
  storeSession(user, tokens, rememberMe);
  updateUserUi(user);
  updateLastLoginText();
}

function completeOfflineAuthentication(payload, rememberMe) {
  const email = payload.email || "admin@bmi.local";
  const user = {
    id: "offline-user",
    firstName: payload.firstName || email.split("@")[0] || "Demo",
    lastName: payload.lastName || "User",
    email,
    role: "offline",
    status: "active",
  };
  completeAuthentication(user, { accessToken: "offline-access", refreshToken: "offline-refresh", offline: true }, rememberMe);
}

async function restoreSession() {
  const session = getStoredSession();
  if (!session?.tokens?.accessToken) {
    redirect(AUTH_PAGE);
    return false;
  }
  if (session.offline || session.tokens.offline) {
    state.currentUser = session.user;
    updateUserUi(session.user);
    addLog("AUTH", `${session.user.email} demo rejimda tizimga ulandi.`);
    return true;
  }
  try {
    const data = await apiRequest("/api/auth/me");
    state.currentUser = data.user;
    updateUserUi(data.user);
    addLog("AUTH", `${data.user.email} foydalanuvchisi tizimga ulandi.`);
    return true;
  } catch (error) {
    redirect(AUTH_PAGE);
    return false;
  }
}

async function hydrateProjectAndLastAnalysis() {
  try {
    state.currentProject = await ensureProject();
    localStorage.setItem(STORAGE_KEYS.activeProject, state.currentProject.id);
    addLog("API", `Project ulandi: ${state.currentProject.name}`);
    const analysisId = localStorage.getItem(STORAGE_KEYS.activeAnalysis);
    if (analysisId) {
      state.currentAnalysisId = analysisId;
      const analysis = await apiRequest(`/api/analysis/${analysisId}`).catch(() => null);
      if (analysis?.analysis?.status === "completed") {
        updateProgress(100);
        state.currentStep = TIMELINE_STEPS.length;
        await loadGraph(analysisId);
      }
    }
  } catch (error) {
    addLog("ERROR", error.message);
    setStatus("idle", "Xato");
  }
}

async function ensureProject() {
  const session = getStoredSession();
  if (session?.offline || session?.tokens?.offline) {
    return { id: "offline-project", name: "Demo investigation" };
  }
  const data = await apiRequest("/api/projects");
  if (data.projects?.length) return data.projects[0];
  const created = await apiRequest("/api/projects", {
    method: "POST",
    body: JSON.stringify({ name: "Default investigation", description: "Frontend orqali avtomatik yaratildi" }),
  });
  return created.project;
}

async function handleLogout() {
  const session = getStoredSession();
  try {
    if (session?.tokens?.refreshToken) {
      await apiRequest("/api/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken: session.tokens.refreshToken }),
      });
    }
  } catch (error) {
    console.warn(error);
  }
  clearAuthStorage();
  redirect(AUTH_PAGE);
}

function clearAuthStorage() {
  sessionStorage.removeItem(STORAGE_KEYS.session);
  sessionStorage.removeItem(STORAGE_KEYS.entryAllowed);
  localStorage.removeItem(STORAGE_KEYS.session);
}

function updateUserUi(user) {
  if (refs.profileName) refs.profileName.textContent = `${user.firstName} ${user.lastName}`;
  if (refs.profileEmail) refs.profileEmail.textContent = user.email;
  if (refs.profileToggle) refs.profileToggle.textContent = `${(user.firstName?.[0] || "U").toUpperCase()}${(user.lastName?.[0] || "S").toUpperCase()}`;
  if (refs.sessionIndicator) {
    refs.sessionIndicator.className = "status-pill ready";
    refs.sessionIndicator.textContent = "Sessiya ochiq";
  }
}

function handleOutsideProfileClick(event) {
  if (refs.profileDropdown && refs.profileToggle && !refs.profileDropdown.contains(event.target) && !refs.profileToggle.contains(event.target)) {
    refs.profileDropdown.classList.add("hidden");
  }
  if (refs.themeDropdown && refs.themeToggle && !refs.themeDropdown.contains(event.target) && !refs.themeToggle.contains(event.target)) {
    closeThemeDropdown();
  }
}

function toggleThemeDropdown() {
  if (!refs.themeDropdown || !refs.themeToggle) return;
  const willOpen = refs.themeDropdown.classList.contains("hidden");
  refs.themeDropdown.classList.toggle("hidden", !willOpen);
  refs.themeToggle.setAttribute("aria-expanded", String(willOpen));
}

function closeThemeDropdown() {
  if (refs.themeDropdown) refs.themeDropdown.classList.add("hidden");
  if (refs.themeToggle) refs.themeToggle.setAttribute("aria-expanded", "false");
}

function getStoredTheme() {
  return localStorage.getItem(STORAGE_KEYS.theme) === "light" ? "light" : "dark";
}

function setTheme(theme) {
  const nextTheme = theme === "light" ? "light" : "dark";
  localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
  applyTheme(nextTheme);
  closeThemeDropdown();
}

function applyTheme(theme) {
  const nextTheme = theme === "light" ? "light" : "dark";
  document.body.dataset.theme = nextTheme;
  document.querySelectorAll("[data-theme-option]").forEach((button) => {
    button.classList.toggle("active", button.dataset.themeOption === nextTheme);
  });
}

function setAuthMessage(message, type) {
  if (!refs.authMessage) return;
  refs.authMessage.textContent = message;
  refs.authMessage.className = `auth-message ${type || ""}`;
}

function updateLastLoginText() {
  if (!refs.lastLoginInfo) return;
  const lastLogin = localStorage.getItem(STORAGE_KEYS.lastLogin);
  refs.lastLoginInfo.textContent = `Oxirgi kirish: ${lastLogin || "mavjud emas"}`;
}

function hasEntrySession() {
  return Boolean(sessionStorage.getItem(STORAGE_KEYS.entryAllowed) && getStoredSession());
}

function hasSelectedAnalysisType() {
  return Boolean(sessionStorage.getItem(STORAGE_KEYS.analysisType) || localStorage.getItem(STORAGE_KEYS.analysisType));
}

function getPreferredViewMode() {
  const type = sessionStorage.getItem(STORAGE_KEYS.analysisType) || localStorage.getItem(STORAGE_KEYS.analysisType);
  return type === "site" || type === "user" ? type : "all";
}

function renderAnalysisTypeHeading() {
  if (!refs.analysisTypeHeading) return;
  refs.analysisTypeHeading.textContent = "Tahlil turini tanlang";
}

function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const validation = validateAnalysisFile(file);
  if (!validation.valid) {
    state.uploadedFile = null;
    state.uploadedImage = null;
    if (refs.imageUpload) refs.imageUpload.value = "";
    if (refs.previewPane) {
      refs.previewPane.classList.add("empty");
      refs.previewPane.innerHTML = `<p>${validation.message}</p>`;
    }
    if (refs.previewMeta) refs.previewMeta.textContent = "Fayl rad etildi";
    addLog("BLOCK", validation.message);
    setStatus("idle", "Rad etildi");
    return;
  }
  state.uploadedFile = file;
  const reader = new FileReader();
  reader.onload = () => {
    state.uploadedImage = reader.result;
    refs.previewPane.classList.remove("empty");
    refs.previewPane.innerHTML = `<img src="${reader.result}" alt="Yuklangan rasm korinishi">`;
    refs.previewMeta.textContent = `${file.name} - ${(file.size / 1024).toFixed(1)} KB`;
    refs.emptyState.classList.remove("hidden");
    addLog("UPLOAD", `Rasm tanlandi: ${file.name}`);
    setStatus("running", "Tayyor");
  };
  reader.readAsDataURL(file);
}

function handleSearch(event) {
  state.searchTerm = event.target.value.trim().toLowerCase();
  renderEntityList();
  renderOcrList();
  renderGraph();
  renderOverview();
  renderVulnerabilitySummary();
  renderRiskMetrics();
  renderAttackPaths();
}

async function runAnalysis() {
  if (!state.currentUser) return redirect(AUTH_PAGE);
  if (!state.uploadedFile) {
    addLog("WARN", "Tahlilni boshlashdan oldin rasm yuklang.");
    setStatus("idle", "Kutilmoqda");
    return;
  }
  const validation = validateAnalysisFile(state.uploadedFile);
  if (!validation.valid) {
    addLog("BLOCK", validation.message);
    setStatus("idle", "Rad etildi");
    return;
  }

  try {
    if (!state.currentProject) state.currentProject = await ensureProject();
    resetGraphData();
    setStatus("running", "Yuklanmoqda");
    addLog("API", "Fayl backendga yuborilmoqda.");

    const formData = new FormData();
    formData.append("file", state.uploadedFile);
    const upload = await apiRequest(`/api/projects/${state.currentProject.id}/files`, { method: "POST", body: formData });
    addLog("API", `Fayl saqlandi: ${upload.file.originalName}`);

    const started = await apiRequest(`/api/projects/${state.currentProject.id}/analysis`, {
      method: "POST",
      body: JSON.stringify({ fileId: upload.file.id }),
    });
    state.currentAnalysisId = started.analysis.id;
    localStorage.setItem(STORAGE_KEYS.activeAnalysis, state.currentAnalysisId);
    addLog("RUN", "Backend tahlili boshlandi.");
    await pollAnalysis(state.currentAnalysisId);
  } catch (error) {
    if (isNetworkError(error) || getStoredSession()?.offline || getStoredSession()?.tokens?.offline) {
      runOfflineAnalysis();
      return;
    }
    addLog("ERROR", error.message);
    setStatus("idle", "Xato");
  }
}

function runOfflineAnalysis() {
  addLog("DEMO", "Backend ulanmagan. Demo grafik lokal rejimda chizilmoqda.");
  setStatus("running", "Demo");
  state.currentAnalysisId = `offline-${Date.now()}`;
  localStorage.setItem(STORAGE_KEYS.activeAnalysis, state.currentAnalysisId);
  let step = 0;
  const timer = setInterval(() => {
    step += 1;
    updateBackendProgress(Math.min(100, Math.round((step / TIMELINE_STEPS.length) * 100)), step >= TIMELINE_STEPS.length ? "completed" : "relationship_mapping");
    if (step >= TIMELINE_STEPS.length) {
      clearInterval(timer);
      graphData = buildOfflineGraph();
      refs.emptyState.classList.add("hidden");
      renderTimeline();
      renderEntityList();
      renderOcrList();
      renderGraph();
      renderOverview();
      renderVulnerabilitySummary();
      renderRiskMetrics();
      renderAttackPaths();
      renderDetailPanel();
      persistAnalyticsContext();
      setStatus("ready", "Tayyor");
      addLog("DONE", "Demo grafik tayyor.");
    }
  }, 450);
}

function buildOfflineGraph() {
  const name = state.uploadedFile?.name || "demo-image.png";
  const nodes = [
    { id: "d1", label: "Alpha Mountain LLC", type: "OffshoreEntity", confidence: 94, region: name, text: "Alpha Mountain LLC", x: 590, y: 82, cluster: "Offshore Entity" },
    { id: "d2", label: "Belize registry", type: "OffshoreAddress", confidence: 86, region: name, text: "Suite 22, Belize City", x: 400, y: 185, cluster: "Offshore Address" },
    { id: "d3", label: "alphaintel.com", type: "Domain", confidence: 97, region: name, text: "alphaintel.com", x: 590, y: 210, cluster: "Domen" },
    { id: "d4", label: "api.alphaintel.com", type: "DNSName", confidence: 93, region: name, text: "api.alphaintel.com", x: 430, y: 318, cluster: "DNS Name" },
    { id: "d5", label: "ns1.alphaintel.com", type: "NSRecord", confidence: 91, region: name, text: "ns1.alphaintel.com", x: 735, y: 310, cluster: "NS Record" },
    { id: "d6", label: "mail.alphaintel.com", type: "MXRecord", confidence: 90, region: name, text: "mail.alphaintel.com", x: 850, y: 405, cluster: "MX Record" },
    { id: "d7", label: "10.11.0.24", type: "IPv4Address", confidence: 95, region: name, text: "10.11.0.24", x: 570, y: 420, cluster: "IPv4 Address" },
    { id: "d8", label: "10.11.0.0/24", type: "Netblock", confidence: 92, region: name, text: "10.11.0.0/24", x: 470, y: 548, cluster: "Netblock" },
    { id: "d9", label: "AS64512", type: "AS", confidence: 88, region: name, text: "AS64512", x: 620, y: 610, cluster: "AS" },
    { id: "d10", label: "support@alphaintel.com", type: "EmailAddress", confidence: 96, region: name, text: "support@alphaintel.com", x: 965, y: 298, cluster: "Email Address" },
    { id: "d11", label: "+998 90 123 45 67", type: "PhoneNumber", confidence: 90, region: name, text: "+998 90 123 45 67", x: 305, y: 420, cluster: "Phone Number" },
    { id: "d12", label: "Toshkent", type: "Location", confidence: 84, region: name, text: "Toshkent", x: 210, y: 530, cluster: "Location" },
    { id: "d13", label: "2026-03-18 11:42", type: "DateTime", confidence: 82, region: name, text: "2026-03-18 11:42", x: 225, y: 300, cluster: "DateTime" },
    { id: "d14", label: "WHOIS active", type: "WHOISRecord", confidence: 89, region: name, text: "Registrar: Namecheap", x: 780, y: 170, cluster: "WHOIS Record" },
    { id: "d15", label: "Invoice-4481.pdf", type: "Document", confidence: 87, region: name, text: "Invoice-4481.pdf", x: 360, y: 125, cluster: "Document" },
    { id: "d16", label: "Open recursive DNS", type: "Phrase", confidence: 83, region: name, text: "Open recursive DNS", x: 790, y: 535, cluster: "Phrase" },
    { id: "d17", label: "Suspicious hosting", type: "AlphaMountainCategory", confidence: 86, region: name, text: "alphaMountain: Suspicious hosting", x: 990, y: 520, cluster: "alphaMountain Category" },
    { id: "d18", label: "FinTech", type: "Industry", confidence: 81, region: name, text: "Industry: FinTech", x: 565, y: 700, cluster: "Industry" },
    { id: "d19", label: "Ochiq DNS rekursiya", type: "Vulnerability", confidence: 89, region: name, text: "Open recursive DNS", x: 955, y: 650, cluster: "Zaifliklar", severity: "High", cvss: "8.1", riskScore: 81 },
  ];
  const edges = [
    { source: "d1", target: "d2", reason: "Offshore entity ro'yxatdagi manzil bilan bog'langan" },
    { source: "d1", target: "d3", reason: "Kompaniya domen egasi sifatida ko'rindi" },
    { source: "d1", target: "d15", reason: "Document ichida offshore entity nomi uchradi" },
    { source: "d1", target: "d18", reason: "Entity industry kategoriyasi bilan belgilandi" },
    { source: "d3", target: "d4", reason: "DNS name asosiy domenga tegishli" },
    { source: "d3", target: "d5", reason: "NS record domenni boshqaradi" },
    { source: "d3", target: "d6", reason: "MX record pochta infratuzilmasini ko'rsatadi" },
    { source: "d4", target: "d7", reason: "DNS name IPv4 manzilga yechildi" },
    { source: "d7", target: "d8", reason: "IPv4 address netblock ichida joylashgan" },
    { source: "d8", target: "d9", reason: "Netblock AS bilan bog'langan" },
    { source: "d6", target: "d10", reason: "Email address MX record bilan mos tushdi" },
    { source: "d10", target: "d11", reason: "Kontakt blokida email va telefon birga topildi" },
    { source: "d11", target: "d12", reason: "Telefon joylashuv belgisi bilan birga uchradi" },
    { source: "d15", target: "d13", reason: "Document ichidagi vaqt belgisi ajratildi" },
    { source: "d14", target: "d3", reason: "WHOIS record domenni tasdiqladi" },
    { source: "d16", target: "d17", reason: "Phrase alphaMountain risk kategoriyasiga mos keldi" },
    { source: "d17", target: "d19", reason: "Kategoriya zaiflik signali sifatida baholandi" },
    { source: "d7", target: "d19", reason: "IP/DNS konfiguratsiyasida risk signali topildi" },
  ];
  return { nodes, edges };
}

async function pollAnalysis(analysisId) {
  let done = false;
  while (!done) {
    await delay(550);
    const data = await apiRequest(`/api/analysis/${analysisId}/status`);
    const analysis = data.analysis;
    updateBackendProgress(analysis.progress || 0, analysis.currentStep || analysis.status);
    done = analysis.status === "completed";
  }
  await loadGraph(analysisId);
  setStatus("ready", "Tayyor");
  addLog("DONE", "Graf backenddan olindi va chizildi.");
}

async function loadGraph(analysisId) {
  const data = await apiRequest(`/api/analysis/${analysisId}/graph`);
  graphData = normalizeGraph(data);
  state.progress = 100;
  state.currentStep = TIMELINE_STEPS.length;
  refs.emptyState.classList.add("hidden");
  renderTimeline();
  renderEntityList();
  renderOcrList();
  renderGraph();
  renderOverview();
  renderVulnerabilitySummary();
  renderRiskMetrics();
  renderAttackPaths();
  renderDetailPanel();
  persistAnalyticsContext();
}

function normalizeGraph(graph) {
  const radius = 275;
  const centerX = 600;
  const centerY = 360;
  const nodes = (graph.nodes || []).map((node, index, list) => {
    const type = normalizeEntityType(node.type);
    const angle = (Math.PI * 2 * index) / Math.max(list.length, 1);
    const ring = radius - (index % 3) * 55;
    return {
      id: node.id,
      label: node.label,
      type,
      confidence: node.confidence <= 1 ? Math.round(node.confidence * 100) : Math.round(node.confidence),
      region: node.sourceRegion ? `${node.sourceRegion.x}, ${node.sourceRegion.y}` : "Backend",
      text: node.metadata?.extractedText || node.normalizedValue || node.label,
      x: Math.round(centerX + Math.cos(angle) * ring),
      y: Math.round(centerY + Math.sin(angle) * ring),
      cluster: ENTITY_LABELS[type] || type,
      severity: type === "Vulnerability" ? riskSeverity(node.riskScore) : null,
      cvss: type === "Vulnerability" ? ((node.riskScore || 70) / 10).toFixed(1) : null,
      riskScore: node.riskScore || 0,
    };
  });
  const edges = (graph.edges || []).map((edge) => ({
    source: edge.source,
    target: edge.target,
    reason: edge.explanation || edge.type || "Backend boglanishi",
  }));
  return { nodes, edges };
}

function normalizeEntityType(type) {
  return ENTITY_ALIASES[type] || type;
}

function riskSeverity(score = 0) {
  if (score >= 90) return "Critical";
  if (score >= 75) return "High";
  return "Medium";
}

function updateBackendProgress(value, step) {
  const steps = {
    queued: 0,
    preprocessing: 0,
    ocr_running: 1,
    object_detection_running: 2,
    entity_extraction_running: 2,
    relationship_mapping: 3,
    graph_building: 5,
    completed: TIMELINE_STEPS.length,
  };
  state.currentStep = steps[step] ?? Math.min(TIMELINE_STEPS.length, Math.floor((value / 100) * TIMELINE_STEPS.length));
  updateProgress(value);
  renderTimeline();
  setStatus("running", value >= 100 ? "Tayyor" : "Jarayonda");
}

function renderStaticWorkspace() {
  renderViewModes();
  renderFilterChips();
  renderLegend();
  renderTimeline();
  renderEntityList();
  renderOcrList();
  renderGraph();
  renderOverview();
  renderDetailPanel();
  renderVulnerabilitySummary();
  renderRiskMetrics();
  renderAttackPaths();
  updateWorkspaceTitle();
  seedLogs();
}

function renderViewModes() {
  if (!refs.analysisViews) return;
  refs.analysisViews.innerHTML = "";
  VIEW_MODES.forEach((view) => {
    const button = document.createElement("button");
    button.className = `chip ${state.activeView === view.id ? "active view-chip-active" : ""}`;
    button.textContent = view.label;
    button.addEventListener("click", () => {
      state.activeView = view.id;
      state.selectedNodeId = null;
      renderViewModes();
      renderEntityList();
      renderOcrList();
      renderGraph();
      renderOverview();
      renderDetailPanel();
      renderVulnerabilitySummary();
      renderRiskMetrics();
      renderAttackPaths();
      updateWorkspaceTitle();
      addLog("VIEW", `${view.label} grafik rejimi tanlandi.`);
    });
    refs.analysisViews.appendChild(button);
  });
}

function getActiveViewConfig() {
  return VIEW_MODES.find((view) => view.id === state.activeView) || VIEW_MODES[0];
}

function updateWorkspaceTitle() {
  if (refs.workspaceTitle) refs.workspaceTitle.textContent = getActiveViewConfig().title;
}

function renderFilterChips() {
  if (!refs.filterChips) return;
  refs.filterChips.innerHTML = "";
  Object.entries(ENTITY_COLORS).forEach(([type, color]) => {
    const chip = document.createElement("button");
    chip.className = `chip ${state.activeTypes.has(type) ? "active" : ""}`;
    chip.textContent = ENTITY_LABELS[type];
    chip.style.boxShadow = state.activeTypes.has(type) ? `inset 0 0 0 1px ${color}55` : "";
    chip.addEventListener("click", () => {
      if (state.activeTypes.has(type)) state.activeTypes.delete(type);
      else state.activeTypes.add(type);
      renderFilterChips();
      renderEntityList();
      renderOcrList();
      renderGraph();
      renderOverview();
      renderDetailPanel();
      renderVulnerabilitySummary();
      renderRiskMetrics();
      renderAttackPaths();
    });
    refs.filterChips.appendChild(chip);
  });
}

function isNodeAllowedByView(node) {
  const view = getActiveViewConfig();
  return !view.focusTypes.length || view.focusTypes.includes(node.type);
}

function getVisibleNodes() {
  return graphData.nodes.filter((node) => {
    const haystack = `${node.label} ${node.text} ${node.cluster} ${ENTITY_LABELS[node.type]}`.toLowerCase();
    return state.activeTypes.has(node.type) && isNodeAllowedByView(node) && (!state.searchTerm || haystack.includes(state.searchTerm));
  });
}

function getVisibleEdges(visibleIds) {
  return graphData.edges.filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target));
}

function renderEntityList() {
  if (!refs.entityList || !refs.entityCount) return;
  const visibleNodes = getVisibleNodes();
  refs.entityCount.textContent = String(visibleNodes.length);
  refs.entityList.innerHTML = "";
  visibleNodes.forEach((node) => {
    const el = document.createElement("article");
    el.className = `entity-card ${state.selectedNodeId === node.id ? "active" : ""}`;
    el.innerHTML = `<div class="entity-row"><div class="entity-title"><span class="entity-dot" style="background:${ENTITY_COLORS[node.type]}"></span><strong>${escapeHtml(node.label)}</strong></div><span class="badge">${ENTITY_LABELS[node.type]}</span></div><div class="entity-row"><span class="entity-meta">${escapeHtml(node.cluster)}</span><span class="entity-meta">${node.confidence}% ishonch</span></div>`;
    el.addEventListener("click", () => selectNode(node.id));
    refs.entityList.appendChild(el);
  });
}

function renderOcrList() {
  if (!refs.ocrList) return;
  refs.ocrList.innerHTML = "";
  getVisibleNodes().slice(0, 8).forEach((node) => {
    const el = document.createElement("article");
    el.className = "ocr-card";
    el.innerHTML = `<div class="entity-row"><strong>${escapeHtml(node.text)}</strong><span class="entity-meta">${escapeHtml(node.region)}</span></div><p class="muted">${getNodeSummary(node)}</p>`;
    refs.ocrList.appendChild(el);
  });
}

function renderTimeline() {
  if (!refs.timeline) return;
  refs.timeline.innerHTML = "";
  TIMELINE_STEPS.forEach((step, index) => {
    const el = document.createElement("div");
    el.className = `timeline-step ${index < state.currentStep ? "done" : index === state.currentStep ? "active" : ""}`;
    el.innerHTML = `<small>Bosqich ${index + 1}</small><strong>${step}</strong>`;
    refs.timeline.appendChild(el);
  });
}

function renderLegend() {
  if (!refs.legend) return;
  refs.legend.innerHTML = "";
  Object.entries(ENTITY_COLORS).forEach(([type, color]) => {
    const item = document.createElement("div");
    item.className = "legend-item";
    item.innerHTML = `<span class="legend-swatch" style="background:${color}"></span><span>${ENTITY_LABELS[type]}</span>`;
    refs.legend.appendChild(item);
  });
}

function renderGraph() {
  if (!refs.graphSvg) return;
  const visibleNodes = getVisibleNodes();
  const visibleIds = new Set(visibleNodes.map((node) => node.id));
  const visibleEdges = getVisibleEdges(visibleIds);
  refs.graphSvg.innerHTML = "";
  visibleEdges.forEach((edge) => {
    const source = graphData.nodes.find((node) => node.id === edge.source);
    const target = graphData.nodes.find((node) => node.id === edge.target);
    if (!source || !target) return;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", source.x);
    line.setAttribute("y1", source.y);
    line.setAttribute("x2", target.x);
    line.setAttribute("y2", target.y);
    line.classList.add("edge");
    if (state.selectedNodeId && (edge.source === state.selectedNodeId || edge.target === state.selectedNodeId)) line.classList.add("active");
    else if (state.selectedNodeId) line.classList.add("dimmed");
    refs.graphSvg.appendChild(line);
  });
  visibleNodes.forEach((node) => {
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.classList.add("node");
    if (state.selectedNodeId === node.id) group.classList.add("active");
    else if (state.selectedNodeId && !isConnectedToSelection(node.id, visibleEdges)) group.classList.add("dimmed");
    group.setAttribute("transform", `translate(${node.x}, ${node.y})`);
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("r", node.type === "Vulnerability" ? "20" : node.type === "Domain" ? "19" : node.type === "Server" ? "17" : "14");
    circle.setAttribute("fill", ENTITY_COLORS[node.type] || "#7c8aa5");
    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("y", 34);
    label.textContent = node.label.length > 16 ? `${node.label.slice(0, 16)}...` : node.label;
    group.appendChild(circle);
    group.appendChild(label);
    group.addEventListener("click", () => selectNode(node.id));
    refs.graphSvg.appendChild(group);
  });
  if (refs.graphStats) refs.graphStats.textContent = `Tugunlar: ${visibleNodes.length} | Aloqalar: ${visibleEdges.length}`;
  if (refs.emptyState) refs.emptyState.classList.toggle("hidden", visibleNodes.length > 0 && state.progress === 100);
}

function renderOverview() {
  if (!refs.overviewMap) return;
  const visibleIds = new Set(getVisibleNodes().map((node) => node.id));
  refs.overviewMap.innerHTML = "";
  graphData.nodes.filter((node) => visibleIds.has(node.id)).forEach((node) => {
    const point = document.createElement("span");
    point.className = "mini-node";
    point.style.background = ENTITY_COLORS[node.type];
    point.style.left = `${(node.x / 1200) * 100}%`;
    point.style.top = `${(node.y / 760) * 100}%`;
    refs.overviewMap.appendChild(point);
  });
}

function renderDetailPanel() {
  if (!refs.detailPanel) return;
  if (!state.selectedNodeId) {
    refs.detailPanel.className = "detail-panel empty";
    refs.detailPanel.innerHTML = "<p>Hech qanday tugun tanlanmagan.</p>";
    return;
  }
  const node = graphData.nodes.find((item) => item.id === state.selectedNodeId);
  if (!node) return;
  const visibleIds = new Set(getVisibleNodes().map((item) => item.id));
  const relatedEdges = graphData.edges.filter((edge) => (edge.source === node.id || edge.target === node.id) && visibleIds.has(edge.source) && visibleIds.has(edge.target));
  const related = relatedEdges.map((edge) => graphData.nodes.find((item) => item.id === (edge.source === node.id ? edge.target : edge.source))?.label).filter(Boolean);
  refs.detailPanel.className = "detail-panel";
  refs.detailPanel.innerHTML = `<article class="detail-card"><div class="entity-row"><strong>${escapeHtml(node.label)}</strong><span class="badge">${ENTITY_LABELS[node.type]}</span></div><div class="detail-kv"><span>ishonch</span><strong>${node.confidence}%</strong><span>manba hududi</span><strong>${escapeHtml(node.region)}</strong><span>klaster</span><strong>${escapeHtml(node.cluster)}</strong><span>matn</span><strong>${escapeHtml(node.text)}</strong>${node.type === "Vulnerability" ? `<span>severity</span><strong>${node.severity}</strong><span>cvss</span><strong>${node.cvss}</strong>` : ""}</div></article><article class="detail-card"><strong>Bogliq tugunlar</strong><p>${escapeHtml(related.join(", ") || "Ushbu rejimda boglanish topilmadi.")}</p></article>`;
  if (refs.relationshipPanel) {
    refs.relationshipPanel.innerHTML = relatedEdges.slice(0, 3).map((edge) => `<div class="explanation-card"><strong>${escapeHtml(edge.reason)}</strong><p>${escapeHtml(node.label)} tuguni ${escapeHtml(getPeerLabel(node.id, edge))} bilan boglangan.</p></div>`).join("") || `<div class="explanation-card"><strong>Faol boglanish yoq</strong><p>Hozirgi grafik rejimida ushbu tugun uchun aloqa topilmadi.</p></div>`;
  }
}

function renderVulnerabilitySummary() {
  if (!refs.vulnerabilitySummary) return;
  const vulnerabilityNodes = getVisibleNodes().filter((node) => node.type === "Vulnerability");
  refs.vulnerabilitySummary.innerHTML = "";
  if (!vulnerabilityNodes.length) {
    refs.vulnerabilitySummary.innerHTML = `<div class="explanation-card"><strong>Zaiflik topilmadi</strong><p>Joriy grafik rejimida aktiv zaiflik tugunlari ko'rinmayapti.</p></div>`;
    return;
  }
  vulnerabilityNodes.slice(0, 4).forEach((node) => {
    const card = document.createElement("div");
    card.className = `explanation-card vulnerability-card severity-${node.severity.toLowerCase()}`;
    card.innerHTML = `<strong>${escapeHtml(node.label)}</strong><p>${node.severity} xavf | CVSS ${node.cvss}</p><p>${escapeHtml(node.text)}</p>`;
    card.addEventListener("click", () => selectNode(node.id));
    refs.vulnerabilitySummary.appendChild(card);
  });
}

function getNodeSummary(node) {
  if (node.type === "Vulnerability") return `Zaiflik signali: ${node.severity} xavf, CVSS ${node.cvss}.`;
  return `${ENTITY_LABELS[node.type]} turi backend tahlilidan ajratib olindi.`;
}

function renderRiskMetrics() {
  if (!refs.riskMetrics) return;
  const vulnerabilities = getVisibleNodes().filter((node) => node.type === "Vulnerability");
  const counts = { Critical: 0, High: 0, Medium: 0 };
  let totalRisk = 0;
  vulnerabilities.forEach((node) => {
    if (counts[node.severity] !== undefined) counts[node.severity] += 1;
    totalRisk += Number(node.cvss || 0);
  });
  refs.riskMetrics.innerHTML = `
    <div class="risk-metric-card"><span>Jami risk</span><strong>${totalRisk.toFixed(1)}</strong></div>
    <div class="risk-metric-card"><span>Critical</span><strong>${counts.Critical}</strong></div>
    <div class="risk-metric-card"><span>High</span><strong>${counts.High}</strong></div>
    <div class="risk-metric-card"><span>Medium</span><strong>${counts.Medium}</strong></div>
  `;
}

function renderAttackPaths() {
  if (!refs.attackPaths) return;
  const vulnerabilities = getVisibleNodes().filter((node) => node.type === "Vulnerability").sort((a, b) => Number(b.cvss) - Number(a.cvss)).slice(0, 3);
  refs.attackPaths.innerHTML = "";
  if (!vulnerabilities.length) {
    refs.attackPaths.innerHTML = `<div class="explanation-card"><strong>Exploit yollari topilmadi</strong><p>Joriy grafik rejimida zaiflik yo'llari ko'rinmayapti.</p></div>`;
    return;
  }
  vulnerabilities.forEach((node) => {
    const paths = graphData.edges
      .filter((edge) => edge.source === node.id || edge.target === node.id)
      .map((edge) => graphData.nodes.find((item) => item.id === (edge.source === node.id ? edge.target : edge.source)))
      .filter(Boolean)
      .slice(0, 2)
      .map((item) => item.label)
      .join(" -> ");
    const card = document.createElement("div");
    card.className = `explanation-card vulnerability-card severity-${node.severity.toLowerCase()}`;
    card.innerHTML = `<strong>${escapeHtml(node.label)}</strong><p>${node.severity} xavf | CVSS ${node.cvss}</p><p>${escapeHtml(paths || "Aktiv yol topilmadi")}</p>`;
    card.addEventListener("click", () => selectNode(node.id));
    refs.attackPaths.appendChild(card);
  });
}

function selectNode(nodeId) {
  state.selectedNodeId = nodeId;
  renderEntityList();
  renderGraph();
  renderDetailPanel();
  const node = graphData.nodes.find((item) => item.id === nodeId);
  if (node) addLog("SELECT", `Tugun tanlandi: ${node.label}`);
}

function isConnectedToSelection(nodeId, visibleEdges) {
  return visibleEdges.some((edge) => (edge.source === state.selectedNodeId && edge.target === nodeId) || (edge.target === state.selectedNodeId && edge.source === nodeId) || nodeId === state.selectedNodeId);
}

function updateProgress(value) {
  state.progress = value;
  if (refs.progressBarFill) refs.progressBarFill.style.width = `${value}%`;
  if (refs.progressPercent) refs.progressPercent.textContent = `${value}%`;
}

async function exportSnapshot() {
  if (!state.currentAnalysisId) {
    addLog("WARN", "Eksport uchun avval tahlilni yakunlang.");
    return;
  }
  try {
    const data = await apiRequest(`/api/analysis/${state.currentAnalysisId}/export`, {
      method: "POST",
      body: JSON.stringify({ format: "json" }),
    });
    const download = await apiRequest(`/api/exports/${data.export.id}/download`);
    const blob = new Blob([JSON.stringify(download, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${state.currentAnalysisId}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    addLog("EXPORT", "Backend eksport fayli tayyorlandi.");
  } catch (error) {
    addLog("ERROR", error.message);
  }
}

function openAnalyticsWindow(user) {
  if (!user) {
    addLog("WARN", "Grafik hisobotni ochish uchun faol foydalanuvchi topilmadi.");
    return;
  }
  persistAnalyticsContext();
  const analyticsWindow = window.open("./analysis-window.html", "maltegoAnalyticsWindow", "width=1440,height=920,resizable=yes,scrollbars=yes");
  if (analyticsWindow) {
    analyticsWindow.focus();
    addLog("REPORT", "Alohida grafik hisobot oynasi ochildi.");
  }
}

function persistAnalyticsContext() {
  if (!state.currentUser) return;
  localStorage.setItem(STORAGE_KEYS.analyticsContext, JSON.stringify({
    openedAt: new Date().toISOString(),
    user: state.currentUser,
    analysisId: state.currentAnalysisId,
    graph: graphData,
  }));
}

function resetEntryFlow() {
  sessionStorage.removeItem(STORAGE_KEYS.entryAllowed);
  sessionStorage.removeItem(STORAGE_KEYS.analysisType);
  localStorage.removeItem(STORAGE_KEYS.analysisType);
  state.currentUser = null;
  if (refs.sessionIndicator) {
    refs.sessionIndicator.className = "status-pill idle";
    refs.sessionIndicator.textContent = "Sessiya yopiq";
  }
}

function resetGraphData() {
  graphData = { nodes: [], edges: [] };
  state.selectedNodeId = null;
  state.progress = 0;
  state.currentStep = -1;
  updateProgress(0);
  renderTimeline();
  renderEntityList();
  renderOcrList();
  renderGraph();
  renderOverview();
  renderVulnerabilitySummary();
  renderRiskMetrics();
  renderAttackPaths();
  renderDetailPanel();
}

function resetGraph() {
  state.zoom = 1;
  state.activeView = getPreferredViewMode();
  state.currentAnalysisId = null;
  localStorage.removeItem(STORAGE_KEYS.activeAnalysis);
  if (refs.graphSvg) refs.graphSvg.style.transform = "scale(1)";
  if (refs.emptyState) refs.emptyState.classList.remove("hidden");
  resetGraphData();
  renderViewModes();
  updateWorkspaceTitle();
  setStatus("idle", "Kutilmoqda");
  addLog("RESET", "Ish maydoni boshlangich holatga qaytarildi.");
}

function seedLogs() {
  addLog("SYS", "Maltego Grafik Tahlil Platformasi ishga tushirildi.");
  addLog("CFG", `API server: ${API_BASE}`);
  addLog("TIP", "Rasm yuklang va tahlilni boshlang.");
}

function addLog(type, message) {
  if (!refs.logList) return;
  const entry = document.createElement("article");
  entry.className = "log-entry";
  entry.innerHTML = `<span class="log-time">${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span><div><strong>[${type}]</strong> ${escapeHtml(message)}</div>`;
  refs.logList.prepend(entry);
}

function setStatus(mode, text) {
  if (!refs.statusPill) return;
  refs.statusPill.className = `status-pill ${mode}`;
  refs.statusPill.textContent = text;
}

function getPeerLabel(nodeId, edge) {
  const peerId = edge.source === nodeId ? edge.target : edge.source;
  return graphData.nodes.find((node) => node.id === peerId)?.label || "Nomalum";
}

function isAppPage() {
  return window.location.pathname.endsWith(`/${APP_PAGE}`) || window.location.pathname.endsWith(APP_PAGE);
}

function isAuthPage() {
  return window.location.pathname.endsWith(`/${AUTH_PAGE}`) || window.location.pathname.endsWith(AUTH_PAGE) || window.location.pathname === "/";
}

function isAnalysisTypePage() {
  return window.location.pathname.endsWith(`/${ANALYSIS_TYPE_PAGE}`) || window.location.pathname.endsWith(ANALYSIS_TYPE_PAGE);
}

function redirect(page) {
  window.location.href = `./${page}`;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isNetworkError(error) {
  return error instanceof TypeError || /failed to fetch|network|fetch/i.test(error.message || "");
}

function validateAnalysisFile(file) {
  if (!file) return { valid: false, message: "Fayl tanlanmagan." };
  const allowedType = /^image\/(png|jpeg|jpg|webp)$/.test(file.type) || file.type === "application/pdf";
  if (!allowedType) {
    return { valid: false, message: "Faqat png, jpg, jpeg, webp yoki pdf tahlil fayllari qabul qilinadi." };
  }
  const normalizedName = file.name.toLowerCase();
  const hasAnalysisKeyword = ANALYSIS_FILE_KEYWORDS.some((keyword) => normalizedName.includes(keyword));
  if (!hasAnalysisKeyword) {
    return {
      valid: false,
      message: "Begona rasm o'qilmadi. Fayl nomida tahlil belgisi bo'lishi kerak: masalan osint, graph, tahlil, domain, dns, ip, email yoki screenshot.",
    };
  }
  return { valid: true, message: "Fayl tahlil uchun mos." };
}

function validatePassword(password) {
  const minLength = password.length >= 8;
  const uppercase = /[A-Z]/.test(password);
  const lowercase = /[a-z]/.test(password);
  const number = /\d/.test(password);
  const special = /[^A-Za-z0-9]/.test(password);
  return { minLength, uppercase, lowercase, number, special, valid: minLength && uppercase && lowercase && number && special };
}

function renderPasswordChecklist(password) {
  if (!refs.passwordChecklist) return;
  const check = validatePassword(password);
  const items = [
    { ok: check.minLength, label: "Kamida 8 ta belgi" },
    { ok: check.uppercase, label: "Kamida 1 ta katta harf" },
    { ok: check.lowercase, label: "Kamida 1 ta kichik harf" },
    { ok: check.number, label: "Kamida 1 ta raqam" },
    { ok: check.special, label: "Kamida 1 ta maxsus belgi" },
  ];
  refs.passwordChecklist.innerHTML = items.map((item) => `<div class="password-item ${item.ok ? "valid" : ""}">${item.ok ? "OK" : "-"} ${item.label}</div>`).join("");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

init();
