const { StringDecoder } = require("string_decoder");
const { config } = require("./config");

function send(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": config.frontendOrigin,
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    ...extraHeaders,
  });
  res.end(body);
}

function ok(res, data, status = 200) {
  send(res, status, { success: true, data, requestId: res.requestId });
}

function fail(res, status, code, message, details = {}) {
  send(res, status, { success: false, error: { code, message, details }, requestId: res.requestId });
}

function readBody(req, limitBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(new Error("BODY_TOO_LARGE"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function readJson(req, limitBytes = 1024 * 1024) {
  const buffer = await readBody(req, limitBytes);
  if (!buffer.length) return {};
  const decoder = new StringDecoder("utf8");
  return JSON.parse(decoder.write(buffer));
}

function parseMultipart(buffer, contentType) {
  const boundaryMatch = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType || "");
  if (!boundaryMatch) throw new Error("INVALID_MULTIPART_BOUNDARY");
  const boundary = Buffer.from(`--${boundaryMatch[1] || boundaryMatch[2]}`);
  const parts = [];
  let start = buffer.indexOf(boundary) + boundary.length + 2;
  while (start > boundary.length) {
    const next = buffer.indexOf(boundary, start);
    if (next === -1) break;
    const raw = buffer.slice(start, next - 2);
    const split = raw.indexOf(Buffer.from("\r\n\r\n"));
    if (split > -1) {
      const headerText = raw.slice(0, split).toString("utf8");
      const body = raw.slice(split + 4);
      const name = /name="([^"]+)"/.exec(headerText)?.[1];
      const filename = /filename="([^"]*)"/.exec(headerText)?.[1];
      const mimeType = /Content-Type:\s*([^\r\n]+)/i.exec(headerText)?.[1] || "application/octet-stream";
      parts.push({ name, filename, mimeType, body });
    }
    start = next + boundary.length + 2;
  }
  return parts;
}

module.exports = { send, ok, fail, readBody, readJson, parseMultipart };
