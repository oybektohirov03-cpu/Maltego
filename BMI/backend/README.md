# Maltego Grafik Tahlil Backend

Bu backend `Maltego Grafik Tahlil Platformasi` uchun to'liq API skeleton emas, balki ishga tushadigan minimal production-style backenddir. Hech qanday tashqi dependency talab qilmaydi: Node.js built-in modullari bilan ishlaydi.

## Imkoniyatlar

- Register, login, logout, refresh token
- Scrypt password hashing
- HMAC JWT access va refresh token
- Project yaratish va ro'yxatini olish
- Multipart image/pdf upload
- Background mock analysis pipeline
- Server-Sent Events orqali real-time progress
- Entity extraction, relationship mapping va graph response
- Graph view filterlari
- JSON export
- Audit logs
- File-based JSON database

## Ishga tushirish

```bash
cd BMI/backend
node src/seed.js
node src/server.js
```

Server:

```text
http://localhost:4000
```

Frontend ham shu serverdan ochiladi:

```text
http://localhost:4000/auth.html
```

Frontend `BMI/script.js` orqali quyidagi backend endpointlarga real ulanadi:

- login/register/logout/refresh
- project olish yoki yaratish
- rasm/pdf upload
- analysis boshlash va statusini kuzatish
- graph olish va chizish
- JSON export

Demo login:

```text
email: admin@bmi.local
password: Admin#2026
```

## Environment

`.env.example` faylida kerakli sozlamalar bor. Backend `BMI/backend/.env` faylini avtomatik o'qiydi. Avval nusxa oling:

```bash
copy .env.example .env
```

Keyin secret va kerak bo'lsa API keylarni `.env` ichida almashtiring. Environment variablelarni terminaldan ham berish mumkin:

```bash
set PORT=4000
set JWT_ACCESS_SECRET=your-secret
set JWT_REFRESH_SECRET=your-refresh-secret
node src/server.js
```

PowerShell:

```powershell
$env:PORT="4000"
$env:JWT_ACCESS_SECRET="your-secret"
$env:JWT_REFRESH_SECRET="your-refresh-secret"
node src/server.js
```

## API Flow

1. Register yoki login qiling.
2. `accessToken` ni oling.
3. Project yarating yoki default projectdan foydalaning.
4. Fayl upload qiling.
5. Analysis job boshlang.
6. `/progress` SSE endpoint orqali status kuzating.
7. Analysis `completed` bo'lgach graph endpointdan node va edge larni oling.
8. Export yarating va download qiling.

## Asosiy Endpointlar

### Auth

```http
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/refresh
GET  /api/auth/me
```

### Projects

```http
GET  /api/projects
POST /api/projects
```

### Upload

```http
POST /api/projects/:projectId/files
GET  /api/projects/:projectId/files
```

### Analysis

```http
POST /api/projects/:projectId/analysis
GET  /api/analysis/:analysisId
GET  /api/analysis/:analysisId/status
GET  /api/analysis/:analysisId/progress
```

### Graph

```http
GET /api/analysis/:analysisId/graph
GET /api/analysis/:analysisId/graph/views/:viewType
GET /api/analysis/:analysisId/entities
GET /api/analysis/:analysisId/relationships
```

`viewType` qiymatlari:

```text
domain, dns, ip, email, server, phone, subdomain, location, vulnerability
```

### Export

```http
POST /api/analysis/:analysisId/export
GET  /api/exports/:exportId/status
GET  /api/exports/:exportId/download
```

### Audit

```http
GET /api/audit-logs
```

### Docs

```http
GET /api/docs/openapi.json
```

## Login Misol

```bash
curl -X POST http://localhost:4000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@bmi.local\",\"password\":\"Admin#2026\"}"
```

## Register Body

```json
{
  "firstName": "Ali",
  "lastName": "Valiyev",
  "email": "ali@example.com",
  "password": "Strong#2026"
}
```

## Upload Misol

```bash
curl -X POST http://localhost:4000/api/projects/PROJECT_ID/files ^
  -H "Authorization: Bearer ACCESS_TOKEN" ^
  -F "file=@sample.png"
```

## Graph Response

```json
{
  "success": true,
  "data": {
    "analysisId": "ana_uuid",
    "status": "completed",
    "summary": {
      "entityCount": 18,
      "relationshipCount": 17,
      "averageConfidence": 0.9
    },
    "nodes": [],
    "edges": []
  },
  "requestId": "req_uuid"
}
```

## Muhim Izoh

Bu versiyada OCR va object detection real modelga ulanmagan, lekin pipeline, API contract, database, progress va graph generation to'liq tayyor. Keyingi bosqichda `src/analysis-engine.js` ichidagi mock extraction qismini Tesseract, EasyOCR, PaddleOCR yoki cloud OCR providerga almashtirish mumkin.
