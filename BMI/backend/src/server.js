const http = require("http");
const url = require("url");
const fs = require("fs");
const path = require("path");
const { config } = require("./config");
const { ensureDb } = require("./db");
const { id, validateEmail, validatePassword, verifyToken } = require("./utils");
const { send, ok, fail, readBody, readJson, parseMultipart } = require("./http");
const services = require("./services");

ensureDb();

const analysisFileKeywords = [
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

const server = http.createServer(async (req, res) => {
  res.requestId = id("req");

  if (req.method === "OPTIONS") {
    send(res, 204, {});
    return;
  }

  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname || "/";
  const method = req.method || "GET";

  try {
    if (method === "GET" && pathname === "/health") return ok(res, { status: "ok", service: "maltego-graph-backend" });
    if (method === "GET" && pathname === "/api/config") {
      return ok(res, {
        apiBaseUrl: `http://localhost:${config.port}`,
        apiKeys: {
          openaiConfigured: Boolean(config.apiKeys.openai),
          ocrConfigured: Boolean(config.apiKeys.ocr),
        },
      });
    }
    if (method === "GET" && pathname === "/health/db") return ok(res, { status: "ok" });
    if (method === "GET" && pathname === "/health/worker") return ok(res, { status: "ok", mode: "in-process-worker" });
    if (method === "GET" && pathname === "/api/docs/openapi.json") {
      const openapi = JSON.parse(fs.readFileSync(path.resolve(__dirname, "..", "openapi.json"), "utf8"));
      return ok(res, openapi);
    }

    if (method === "POST" && pathname === "/api/auth/register") return handleRegister(req, res);
    if (method === "POST" && pathname === "/api/auth/login") return handleLogin(req, res);
    if (method === "POST" && pathname === "/api/auth/refresh") return handleRefresh(req, res);
    if (method === "POST" && pathname === "/api/auth/forgot-password") return ok(res, { message: "Agar email mavjud bo'lsa, tiklash havolasi yuborildi" });
    if (method === "POST" && pathname === "/api/auth/reset-password") return ok(res, { message: "Parol tiklash flowi uchun token endpoint tayyor" });

    if (method === "GET" && !pathname.startsWith("/api/")) return serveFrontend(pathname, res);

    const user = requireAuth(req);
    if (method === "GET" && pathname === "/api/auth/me") return ok(res, { user });
    if (method === "POST" && pathname === "/api/auth/logout") return handleLogout(req, res, user);

    if (method === "GET" && pathname === "/api/projects") return ok(res, { projects: services.listProjects(user.id) });
    if (method === "POST" && pathname === "/api/projects") return handleCreateProject(req, res, user);

    const projectFilesMatch = pathname.match(/^\/api\/projects\/([^/]+)\/files$/);
    if (projectFilesMatch && method === "GET") return ok(res, { files: services.listFiles(user.id, projectFilesMatch[1]) });
    if (projectFilesMatch && method === "POST") return handleUpload(req, res, user, projectFilesMatch[1]);

    const projectAnalysisMatch = pathname.match(/^\/api\/projects\/([^/]+)\/analysis$/);
    if (projectAnalysisMatch && method === "POST") return handleStartAnalysis(req, res, user, projectAnalysisMatch[1]);

    const analysisMatch = pathname.match(/^\/api\/analysis\/([^/]+)$/);
    if (analysisMatch && method === "GET") return ok(res, { analysis: services.getAnalysis(user.id, analysisMatch[1]) });
    if (analysisMatch && method === "DELETE") return fail(res, 501, "NOT_IMPLEMENTED", "Analysis delete endpoint keyingi bosqich uchun ajratilgan");

    const statusMatch = pathname.match(/^\/api\/analysis\/([^/]+)\/status$/);
    if (statusMatch && method === "GET") return ok(res, { analysis: services.getAnalysis(user.id, statusMatch[1]) });

    const progressMatch = pathname.match(/^\/api\/analysis\/([^/]+)\/progress$/);
    if (progressMatch && method === "GET") return handleProgressStream(req, res, user, progressMatch[1]);

    const graphMatch = pathname.match(/^\/api\/analysis\/([^/]+)\/graph$/);
    if (graphMatch && method === "GET") return ok(res, services.getGraph(user.id, graphMatch[1]));

    const graphViewMatch = pathname.match(/^\/api\/analysis\/([^/]+)\/graph\/views\/([^/]+)$/);
    if (graphViewMatch && method === "GET") return ok(res, services.getGraph(user.id, graphViewMatch[1], graphViewMatch[2]));

    const entitiesMatch = pathname.match(/^\/api\/analysis\/([^/]+)\/entities$/);
    if (entitiesMatch && method === "GET") {
      const graph = services.getGraph(user.id, entitiesMatch[1]);
      return ok(res, { entities: graph.nodes });
    }

    const relationshipsMatch = pathname.match(/^\/api\/analysis\/([^/]+)\/relationships$/);
    if (relationshipsMatch && method === "GET") {
      const graph = services.getGraph(user.id, relationshipsMatch[1]);
      return ok(res, { relationships: graph.edges });
    }

    const exportMatch = pathname.match(/^\/api\/analysis\/([^/]+)\/export$/);
    if (exportMatch && method === "POST") return handleCreateExport(req, res, user, exportMatch[1]);

    const exportStatusMatch = pathname.match(/^\/api\/exports\/([^/]+)\/status$/);
    if (exportStatusMatch && method === "GET") return ok(res, { export: services.getExport(user.id, exportStatusMatch[1]) });

    const exportDownloadMatch = pathname.match(/^\/api\/exports\/([^/]+)\/download$/);
    if (exportDownloadMatch && method === "GET") return handleExportDownload(res, user, exportDownloadMatch[1]);

    if (method === "GET" && pathname === "/api/audit-logs") return ok(res, { auditLogs: services.getAuditLogs(user.id) });

    if (method === "GET") return serveFrontend(pathname, res);

    fail(res, 404, "NOT_FOUND", "Endpoint topilmadi");
  } catch (error) {
    if (error.message === "BODY_TOO_LARGE") return fail(res, 413, "BODY_TOO_LARGE", "Request hajmi juda katta");
    if (error instanceof SyntaxError) return fail(res, 400, "INVALID_JSON", "JSON format noto'g'ri");
    fail(res, error.status || 500, error.code || "INTERNAL_ERROR", error.message || "Server xatosi", error.details || {});
  }
});

function serveFrontend(pathname, res) {
  const safePath = pathname === "/" ? "/auth.html" : pathname;
  const filePath = path.normalize(path.join(config.frontendDir, safePath));
  if (!filePath.startsWith(config.frontendDir)) return fail(res, 403, "FORBIDDEN", "Faylga ruxsat yo'q");
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) return fail(res, 404, "NOT_FOUND", "Fayl topilmadi");
  const ext = path.extname(filePath).toLowerCase();
  const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
  };
  res.writeHead(200, { "Content-Type": contentTypes[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

async function handleRegister(req, res) {
  const body = await readJson(req);
  const email = String(body.email || "").trim().toLowerCase();
  const passwordCheck = validatePassword(body.password);
  if (!body.firstName || !body.lastName) return fail(res, 400, "INVALID_NAME", "Ism va familiya majburiy");
  if (!validateEmail(email)) return fail(res, 400, "INVALID_EMAIL", "Email formati noto'g'ri");
  if (!passwordCheck.valid) return fail(res, 400, "WEAK_PASSWORD", "Parol xavfsizlik talablariga javob bermaydi", passwordCheck);
  const result = services.register({ ...body, email });
  ok(res, result, 201);
}

async function handleLogin(req, res) {
  const body = await readJson(req);
  if (!validateEmail(body.email)) return fail(res, 400, "INVALID_EMAIL", "Email formati noto'g'ri");
  ok(res, services.login(body));
}

async function handleRefresh(req, res) {
  const body = await readJson(req);
  ok(res, services.refresh(body.refreshToken));
}

async function handleLogout(req, res, user) {
  const body = await readJson(req).catch(() => ({}));
  ok(res, services.logout(user.id, body.refreshToken));
}

async function handleCreateProject(req, res, user) {
  const body = await readJson(req);
  if (!body.name) return fail(res, 400, "PROJECT_NAME_REQUIRED", "Project nomi majburiy");
  ok(res, { project: services.createProject(user.id, body) }, 201);
}

async function handleUpload(req, res, user, projectId) {
  const maxBytes = config.maxUploadSizeMb * 1024 * 1024;
  const contentType = req.headers["content-type"] || "";
  if (!contentType.includes("multipart/form-data")) return fail(res, 415, "UNSUPPORTED_MEDIA_TYPE", "multipart/form-data ishlating");
  const buffer = await readBody(req, maxBytes);
  const parts = parseMultipart(buffer, contentType);
  const file = parts.find((part) => part.filename);
  if (!file) return fail(res, 400, "FILE_REQUIRED", "Fayl yuborilmadi");
  if (!/^image\/(png|jpeg|jpg|webp)$|^application\/pdf$/.test(file.mimeType)) {
    return fail(res, 415, "INVALID_FILE_TYPE", "Faqat png, jpg, jpeg, webp yoki pdf qabul qilinadi");
  }
  if (!isAllowedAnalysisFile(file.filename)) {
    return fail(res, 422, "UNRELATED_FILE_BLOCKED", "Begona rasm o'qilmadi. Fayl nomida tahlil belgisi bo'lishi kerak: osint, graph, tahlil, domain, dns, ip, email yoki screenshot");
  }
  ok(res, { file: services.saveUpload(user.id, projectId, file) }, 201);
}

function isAllowedAnalysisFile(filename = "") {
  const normalized = String(filename).toLowerCase();
  return analysisFileKeywords.some((keyword) => normalized.includes(keyword));
}

async function handleStartAnalysis(req, res, user, projectId) {
  const body = await readJson(req);
  if (!body.fileId) return fail(res, 400, "FILE_ID_REQUIRED", "fileId majburiy");
  ok(res, { analysis: services.startAnalysis(user.id, projectId, body.fileId) }, 202);
}

function handleProgressStream(req, res, user, analysisId) {
  services.getAnalysis(user.id, analysisId);
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": config.frontendOrigin,
  });
  res.write(`event: connected\n`);
  res.write(`data: ${JSON.stringify({ analysisId, status: "connected" })}\n\n`);
  services.subscribeProgress(analysisId, res);
}

async function handleCreateExport(req, res, user, analysisId) {
  const body = await readJson(req).catch(() => ({}));
  ok(res, { export: services.createExport(user.id, analysisId, body.format || "json") }, 201);
}

function handleExportDownload(res, user, exportId) {
  const record = services.getExport(user.id, exportId);
  const graph = services.getGraph(user.id, record.analysisId);
  send(res, 200, { export: record, graph }, {
    "Content-Disposition": `attachment; filename="${record.analysisId}.${record.format}"`,
  });
}

function requireAuth(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const payload = verifyToken(token, config.accessSecret);
  if (!payload) throw services.apiError(401, "UNAUTHORIZED", "Access token kerak yoki token yaroqsiz");
  return { id: payload.sub, email: payload.email, role: payload.role };
}

server.listen(config.port, () => {
  console.log(`Maltego Graph Backend API http://localhost:${config.port}`);
});
