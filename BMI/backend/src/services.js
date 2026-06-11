const fs = require("fs");
const path = require("path");
const { config } = require("./config");
const { mutateDb, readDb } = require("./db");
const { id, now, hashPassword, verifyPassword, signToken, verifyToken, sha256, sanitizeFileName } = require("./utils");
const { extractEntities, buildRelationships, buildGraph, filterGraphView } = require("./analysis-engine");

const progressStreams = new Map();

function publicUser(user) {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    status: user.status,
    emailVerifiedAt: user.emailVerifiedAt,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

function audit(db, userId, action, details = {}) {
  db.auditLogs.push({ id: id("audit"), userId, action, details, createdAt: now() });
}

function issueTokens(user) {
  return {
    accessToken: signToken({ sub: user.id, email: user.email, role: user.role }, config.accessSecret, 60 * 30),
    refreshToken: signToken({ sub: user.id, type: "refresh" }, config.refreshSecret, 60 * 60 * 24 * 7),
  };
}

function register(payload) {
  return mutateDb((db) => {
    const email = String(payload.email || "").trim().toLowerCase();
    if (db.users.some((item) => item.email === email)) throw apiError(409, "EMAIL_EXISTS", "Bu email allaqachon ro'yxatdan o'tgan");
    const user = {
      id: id("usr"),
      firstName: String(payload.firstName || "").trim(),
      lastName: String(payload.lastName || "").trim(),
      email,
      passwordHash: hashPassword(payload.password),
      role: "analyst",
      status: "active",
      emailVerifiedAt: now(),
      lastLoginAt: now(),
      createdAt: now(),
      updatedAt: now(),
    };
    db.users.push(user);
    const project = createProjectRecord(user.id, "Default investigation", "Avtomatik yaratilgan boshlang'ich project");
    db.projects.push(project);
    const tokens = issueTokens(user);
    db.sessions.push({ id: id("ses"), userId: user.id, refreshTokenHash: sha256(Buffer.from(tokens.refreshToken)), createdAt: now() });
    audit(db, user.id, "register", { email });
    return { user: publicUser(user), tokens, defaultProject: project };
  });
}

function login(payload) {
  return mutateDb((db) => {
    const email = String(payload.email || "").trim().toLowerCase();
    const user = db.users.find((item) => item.email === email);
    if (!user || !verifyPassword(payload.password, user.passwordHash)) {
      audit(db, user?.id || null, "failed_login", { email });
      throw apiError(401, "INVALID_CREDENTIALS", "Email yoki parol noto'g'ri");
    }
    user.lastLoginAt = now();
    const tokens = issueTokens(user);
    db.sessions.push({ id: id("ses"), userId: user.id, refreshTokenHash: sha256(Buffer.from(tokens.refreshToken)), createdAt: now() });
    audit(db, user.id, "login", { email });
    return { user: publicUser(user), tokens };
  });
}

function refresh(refreshToken) {
  const payload = verifyToken(refreshToken, config.refreshSecret);
  if (!payload) throw apiError(401, "INVALID_REFRESH_TOKEN", "Refresh token yaroqsiz");
  return mutateDb((db) => {
    const tokenHash = sha256(Buffer.from(refreshToken));
    const session = db.sessions.find((item) => item.refreshTokenHash === tokenHash && item.userId === payload.sub);
    const user = db.users.find((item) => item.id === payload.sub);
    if (!session || !user) throw apiError(401, "INVALID_REFRESH_TOKEN", "Refresh token topilmadi");
    const tokens = issueTokens(user);
    session.refreshTokenHash = sha256(Buffer.from(tokens.refreshToken));
    session.updatedAt = now();
    return { user: publicUser(user), tokens };
  });
}

function logout(userId, refreshToken) {
  return mutateDb((db) => {
    const tokenHash = refreshToken ? sha256(Buffer.from(refreshToken)) : null;
    db.sessions = db.sessions.filter((item) => item.userId !== userId || (tokenHash && item.refreshTokenHash !== tokenHash));
    audit(db, userId, "logout");
    return { loggedOut: true };
  });
}

function createProjectRecord(userId, name, description) {
  return { id: id("prj"), userId, name, description: description || "", status: "active", createdAt: now(), updatedAt: now() };
}

function listProjects(userId) {
  return readDb().projects.filter((item) => item.userId === userId);
}

function createProject(userId, payload) {
  return mutateDb((db) => {
    const project = createProjectRecord(userId, payload.name || "New investigation", payload.description || "");
    db.projects.push(project);
    audit(db, userId, "project_created", { projectId: project.id });
    return project;
  });
}

function requireOwnedProject(db, userId, projectId) {
  const project = db.projects.find((item) => item.id === projectId && item.userId === userId);
  if (!project) throw apiError(404, "PROJECT_NOT_FOUND", "Project topilmadi");
  return project;
}

function saveUpload(userId, projectId, file) {
  return mutateDb((db) => {
    requireOwnedProject(db, userId, projectId);
    const safeName = sanitizeFileName(file.filename);
    const fileId = id("file");
    const storedName = `${fileId}_${safeName}`;
    const storedPath = path.join(config.uploadDir, storedName);
    fs.writeFileSync(storedPath, file.body);
    const record = {
      id: fileId,
      projectId,
      userId,
      originalName: safeName,
      storedName,
      mimeType: file.mimeType,
      size: file.body.length,
      checksum: sha256(file.body),
      path: storedPath,
      createdAt: now(),
    };
    db.files.push(record);
    audit(db, userId, "file_uploaded", { projectId, fileId, name: safeName, size: record.size });
    return record;
  });
}

function listFiles(userId, projectId) {
  const db = readDb();
  requireOwnedProject(db, userId, projectId);
  return db.files.filter((item) => item.projectId === projectId && item.userId === userId);
}

function startAnalysis(userId, projectId, fileId) {
  const job = mutateDb((db) => {
    requireOwnedProject(db, userId, projectId);
    const file = db.files.find((item) => item.id === fileId && item.projectId === projectId && item.userId === userId);
    if (!file) throw apiError(404, "FILE_NOT_FOUND", "Fayl topilmadi");
    const record = {
      id: id("ana"),
      projectId,
      userId,
      fileId,
      status: "queued",
      progress: 0,
      currentStep: "queued",
      errorCode: null,
      errorMessage: null,
      startedAt: null,
      completedAt: null,
      createdAt: now(),
      updatedAt: now(),
    };
    db.analysisJobs.push(record);
    audit(db, userId, "analysis_started", { analysisId: record.id, fileId });
    return record;
  });

  runAnalysisPipeline(job.id);
  return job;
}

function runAnalysisPipeline(analysisId) {
  const steps = [
    ["preprocessing", 12],
    ["ocr_running", 28],
    ["object_detection_running", 44],
    ["entity_extraction_running", 62],
    ["relationship_mapping", 78],
    ["graph_building", 92],
    ["completed", 100],
  ];
  steps.forEach(([step, progress], index) => {
    setTimeout(() => {
      mutateDb((db) => {
        const job = db.analysisJobs.find((item) => item.id === analysisId);
        if (!job || job.status === "failed") return;
        job.status = step;
        job.progress = progress;
        job.currentStep = step;
        job.startedAt = job.startedAt || now();
        job.updatedAt = now();
        if (step === "completed") {
          const file = db.files.find((item) => item.id === job.fileId);
          const sourceText = file ? `${file.originalName} ${file.mimeType}` : "";
          const entities = extractEntities(job.id, sourceText);
          const relationships = buildRelationships(job.id, entities);
          db.entities.push(...entities);
          db.relationships.push(...relationships);
          job.completedAt = now();
          audit(db, job.userId, "analysis_completed", { analysisId: job.id, entities: entities.length, relationships: relationships.length });
        }
      });
      publishProgress(analysisId, { analysisId, status: step, progress, currentStep: step, timestamp: now() });
    }, 450 * (index + 1));
  });
}

function getAnalysis(userId, analysisId) {
  const db = readDb();
  const job = db.analysisJobs.find((item) => item.id === analysisId && item.userId === userId);
  if (!job) throw apiError(404, "ANALYSIS_NOT_FOUND", "Analysis topilmadi");
  return job;
}

function getGraph(userId, analysisId, viewType) {
  const db = readDb();
  const job = db.analysisJobs.find((item) => item.id === analysisId && item.userId === userId);
  if (!job) throw apiError(404, "ANALYSIS_NOT_FOUND", "Analysis topilmadi");
  if (job.status !== "completed") throw apiError(409, "ANALYSIS_NOT_READY", "Analysis hali yakunlanmagan");
  const entities = db.entities.filter((item) => item.analysisId === analysisId);
  const relationships = db.relationships.filter((item) => item.analysisId === analysisId);
  const graph = buildGraph(analysisId, entities, relationships);
  return viewType ? filterGraphView(graph, viewType) : graph;
}

function createExport(userId, analysisId, format = "json") {
  return mutateDb((db) => {
    const job = db.analysisJobs.find((item) => item.id === analysisId && item.userId === userId);
    if (!job) throw apiError(404, "ANALYSIS_NOT_FOUND", "Analysis topilmadi");
    const record = { id: id("exp"), userId, analysisId, format, status: "completed", downloadToken: id("dl"), createdAt: now() };
    db.exports.push(record);
    audit(db, userId, "export_created", { analysisId, exportId: record.id, format });
    return record;
  });
}

function getExport(userId, exportId) {
  const record = readDb().exports.find((item) => item.id === exportId && item.userId === userId);
  if (!record) throw apiError(404, "EXPORT_NOT_FOUND", "Export topilmadi");
  return record;
}

function getAuditLogs(userId) {
  return readDb().auditLogs.filter((item) => item.userId === userId).slice(-100).reverse();
}

function subscribeProgress(analysisId, res) {
  if (!progressStreams.has(analysisId)) progressStreams.set(analysisId, new Set());
  progressStreams.get(analysisId).add(res);
  res.on("close", () => progressStreams.get(analysisId)?.delete(res));
}

function publishProgress(analysisId, payload) {
  const clients = progressStreams.get(analysisId);
  if (!clients) return;
  for (const res of clients) {
    res.write(`event: analysis.progress\n`);
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  }
}

function apiError(status, code, message, details = {}) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  error.details = details;
  return error;
}

module.exports = {
  publicUser,
  register,
  login,
  refresh,
  logout,
  listProjects,
  createProject,
  saveUpload,
  listFiles,
  startAnalysis,
  getAnalysis,
  getGraph,
  createExport,
  getExport,
  getAuditLogs,
  subscribeProgress,
  apiError,
};
