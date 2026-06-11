const path = require("path");
const fs = require("fs");

const rootDir = path.resolve(__dirname, "..");
const frontendDir = path.resolve(rootDir, "..");

loadEnvFile(path.join(rootDir, ".env"));

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

const config = {
  port: Number(process.env.PORT || 4000),
  accessSecret: process.env.JWT_ACCESS_SECRET || "dev-access-secret-change-me",
  refreshSecret: process.env.JWT_REFRESH_SECRET || "dev-refresh-secret-change-me",
  frontendOrigin: process.env.FRONTEND_ORIGIN || "*",
  maxUploadSizeMb: Number(process.env.MAX_UPLOAD_SIZE_MB || 15),
  dataDir: path.resolve(rootDir, process.env.DATA_DIR || "data"),
  uploadDir: path.resolve(rootDir, process.env.UPLOAD_DIR || "uploads"),
  frontendDir,
  apiKeys: {
    openai: process.env.OPENAI_API_KEY || "",
    ocr: process.env.OCR_API_KEY || "",
  },
};

module.exports = { config, rootDir };
