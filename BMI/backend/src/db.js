const fs = require("fs");
const path = require("path");
const { config } = require("./config");

const dbPath = path.join(config.dataDir, "database.json");

const emptyDb = {
  users: [],
  sessions: [],
  projects: [],
  files: [],
  analysisJobs: [],
  entities: [],
  relationships: [],
  exports: [],
  auditLogs: [],
};

function ensureDb() {
  fs.mkdirSync(config.dataDir, { recursive: true });
  fs.mkdirSync(config.uploadDir, { recursive: true });
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(emptyDb, null, 2));
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

function writeDb(db) {
  ensureDb();
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
}

function mutateDb(mutator) {
  const db = readDb();
  const result = mutator(db);
  writeDb(db);
  return result;
}

module.exports = { readDb, writeDb, mutateDb, ensureDb };
