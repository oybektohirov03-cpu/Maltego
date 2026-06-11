# Backend Prompt

Quyidagi promptni backend arxitektura, API, database va AI analysis pipeline yaratish uchun ishlating:

```text
Roli:
Sen tajribali senior backend engineer, security engineer va AI platform architect sifatida ishlaysan. Maqsad: foydalanuvchi yuklagan rasm ichidagi ma'lumotlarni OCR, object detection, entity extraction va relationship extraction orqali tahlil qilib, Maltego uslubidagi graph frontendga ishonchli API orqali uzatadigan backend tizim yaratish.

Asosiy vazifa:
Maltego Grafik Tahlil Platformasi uchun production-ready backend yarat. Backend autentifikatsiya, fayl yuklash, rasm tahlili, entity normalizatsiya, graph hosil qilish, sessiya boshqaruvi, natijalarni saqlash, export va audit loglarni to'liq qo'llab-quvvatlasin. Tizim xavfsiz, kengaytiriladigan, modulli va frontend bilan aniq API contract orqali ishlaydigan bo'lsin.

Texnik yo'nalish:
- Node.js + NestJS yoki Express + TypeScript ishlat.
- Alternativ sifatida Python FastAPI ham ishlatish mumkin, lekin API contract qat'iy bo'lsin.
- REST API asosiy interfeys bo'lsin.
- Real-time progress uchun WebSocket yoki Server-Sent Events ishlat.
- PostgreSQL asosiy database bo'lsin.
- Redis cache, queue va rate limit uchun ishlatilsin.
- Background job processing uchun BullMQ, Celery yoki shunga o'xshash queue ishlat.
- Fayl saqlash uchun local storage, S3-compatible storage yoki MinIO ishlatish mumkin.
- AI/OCR pipeline alohida service sifatida ajratilsin.

Asosiy modullar:
1. Auth module
- Register
- Login
- Logout
- Refresh token
- Forgot password
- Reset password
- Email verification
- Session management
- Role-based access control
- User profile

2. User module
- Foydalanuvchi ma'lumotlarini boshqarish
- Ism, familiya, email, avatar
- Parolni o'zgartirish
- Account status:
  - active
  - pending_verification
  - suspended
  - deleted
- Last login va login history

3. Project module
- Har bir analysis alohida project ichida saqlansin
- Project nomi, tavsifi, status va owner bo'lsin
- Projectga tegishli uploaded image, analysis result, graph va exports bog'lansin
- Kelajakda team access qo'shishga tayyor bo'lsin

4. Upload module
- Rasm yuklash endpointi bo'lsin
- Qo'llab-quvvatlanadigan formatlar:
  - png
  - jpg
  - jpeg
  - webp
  - pdf, agar OCR pipeline qo'llasa
- File size limit bo'lsin
- MIME type tekshirilsin
- Fayl nomi sanitize qilinsin
- Har bir fayl uchun checksum hisoblanib duplicate detection qilinsin
- Yuklangan fayl metadata bilan saqlansin

5. Analysis module
- User rasm yuklagandan keyin analysis job yaratiladi
- Analysis statuslari:
  - queued
  - preprocessing
  - ocr_running
  - object_detection_running
  - entity_extraction_running
  - relationship_mapping
  - graph_building
  - completed
  - failed
- Har bir status frontendga real-time progress bilan yuborilsin
- Error bo'lsa aniq error code va user-friendly message qaytsin

6. OCR module
- OCR engine sifatida Tesseract, EasyOCR, PaddleOCR yoki cloud OCR provider ishlatilishi mumkin
- OCR natijasi quyidagilarni saqlasin:
  - text
  - confidence
  - bounding box
  - source image id
  - language hint
  - detected orientation
- OCR textlar keyinchalik entity extractionga yuborilsin

7. Object detection module
- Rasm ichidagi vizual obyektlarni aniqlash uchun model integration bo'lsin
- Natijalar:
  - label
  - confidence
  - bounding box
  - class type
  - source region
- Object detection natijalari graph context yaratishda ishlatilsin

8. Entity extraction module
- OCR text va object detection natijalaridan entity ajratib olinsin
- Entity turlari:
  - Domain
  - DNS
  - IP
  - Email
  - Server
  - Phone
  - Subdomain
  - Location
  - URL
  - Username
  - Organization
- Regex, parser, ML model va rule-based normalizer kombinatsiyasi ishlatilsin
- Entity normalization:
  - lowercase domain
  - trim spaces
  - duplicate merge
  - invalid formatlarni reject qilish
  - confidence score hisoblash

9. Relationship extraction module
- Entitylar orasidagi aloqalarni aniqlasin
- Relationship turlari:
  - resolves_to
  - belongs_to
  - hosted_on
  - connected_to
  - mentioned_near
  - extracted_from_same_region
  - matched_by_pattern
  - repeated_keyword
- Relationship confidence bo'lsin
- Har bir edge uchun explanation saqlansin
- Source evidence:
  - OCR region
  - bounding box
  - matched text
  - rule name

10. Graph module
- Frontendga node va edge formatida graph qaytarsin
- Node properties:
  - id
  - type
  - label
  - normalizedValue
  - confidence
  - sourceRegion
  - metadata
  - riskScore
- Edge properties:
  - id
  - source
  - target
  - type
  - confidence
  - explanation
  - evidence
- Graph filter endpointlari:
  - entity type bo'yicha
  - confidence bo'yicha
  - relationship type bo'yicha
  - project bo'yicha
- Maxsus graph viewlar:
  - Domen grafigi
  - DNS grafigi
  - IP grafigi
  - Email grafigi
  - Server grafigi
  - Telefon grafigi
  - Subdomen grafigi
  - Joylashuv grafigi

11. Export module
- Analysis natijalarini export qilish:
  - JSON
  - CSV
  - PDF report
  - GraphML
  - PNG snapshot metadata
- Export job backgroundda ishlasin
- Export file download link vaqtinchalik token bilan himoyalansin

12. Audit log module
- Muhim hodisalar yozib borilsin:
  - login
  - failed login
  - logout
  - register
  - password reset
  - file upload
  - analysis started
  - analysis completed
  - export downloaded
  - suspicious activity
- Audit log immutable tarzda saqlansin

Database modellari:
- users
- sessions
- refresh_tokens
- password_reset_tokens
- projects
- uploaded_files
- analysis_jobs
- ocr_results
- detected_objects
- entities
- relationships
- graphs
- exports
- audit_logs

Minimal users jadvali:
- id
- first_name
- last_name
- email
- password_hash
- role
- status
- email_verified_at
- last_login_at
- created_at
- updated_at

Minimal analysis_jobs jadvali:
- id
- project_id
- user_id
- file_id
- status
- progress
- current_step
- error_code
- error_message
- started_at
- completed_at
- created_at
- updated_at

Minimal entities jadvali:
- id
- analysis_id
- type
- label
- normalized_value
- confidence
- source_type
- source_region
- metadata
- created_at

Minimal relationships jadvali:
- id
- analysis_id
- source_entity_id
- target_entity_id
- type
- confidence
- explanation
- evidence
- created_at

API endpointlar:

Auth:
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- POST /api/auth/refresh
- POST /api/auth/forgot-password
- POST /api/auth/reset-password
- GET /api/auth/me

Projects:
- GET /api/projects
- POST /api/projects
- GET /api/projects/:projectId
- PATCH /api/projects/:projectId
- DELETE /api/projects/:projectId

Upload:
- POST /api/projects/:projectId/files
- GET /api/projects/:projectId/files
- GET /api/files/:fileId
- DELETE /api/files/:fileId

Analysis:
- POST /api/projects/:projectId/analysis
- GET /api/analysis/:analysisId
- GET /api/analysis/:analysisId/status
- GET /api/analysis/:analysisId/progress
- POST /api/analysis/:analysisId/retry
- DELETE /api/analysis/:analysisId

Graph:
- GET /api/analysis/:analysisId/graph
- GET /api/analysis/:analysisId/graph/views/:viewType
- GET /api/analysis/:analysisId/entities
- GET /api/analysis/:analysisId/entities/:entityId
- GET /api/analysis/:analysisId/relationships
- GET /api/analysis/:analysisId/relationships/:relationshipId

Export:
- POST /api/analysis/:analysisId/export
- GET /api/exports/:exportId/status
- GET /api/exports/:exportId/download

Audit:
- GET /api/audit-logs

Frontend uchun graph response formati:
{
  "analysisId": "uuid",
  "status": "completed",
  "summary": {
    "entityCount": 24,
    "relationshipCount": 38,
    "averageConfidence": 0.87
  },
  "nodes": [
    {
      "id": "entity_uuid",
      "type": "Domain",
      "label": "example.com",
      "normalizedValue": "example.com",
      "confidence": 0.94,
      "sourceRegion": {
        "x": 120,
        "y": 80,
        "width": 240,
        "height": 44
      },
      "metadata": {
        "extractedText": "example.com",
        "source": "ocr"
      }
    }
  ],
  "edges": [
    {
      "id": "relationship_uuid",
      "source": "entity_uuid_1",
      "target": "entity_uuid_2",
      "type": "resolves_to",
      "confidence": 0.82,
      "explanation": "Matched by OCR pattern and proximity",
      "evidence": {
        "rule": "domain_ip_proximity",
        "sourceText": "example.com 192.168.1.10"
      }
    }
  ]
}

Xavfsizlik talablari:
- Password hech qachon plain text saqlanmasin
- Argon2 yoki bcrypt bilan hash qilinsin
- JWT access token qisqa muddatli bo'lsin
- Refresh token database da hash qilingan holda saqlansin
- CSRF himoya, agar cookie-based auth ishlatilsa
- CORS aniq frontend domain bilan cheklansin
- Rate limiting:
  - login endpoint
  - password reset endpoint
  - upload endpoint
- File upload uchun antivirus yoki malware scan hook bo'lsin
- SQL injectiondan himoya ORM yoki parameterized query orqali bo'lsin
- Request validation DTO/schema bilan qilinsin
- Sensitive log yozilmasin
- Audit loglarda password, token va secret bo'lmasin
- Environment variables orqali secret boshqarilsin

Validation talablari:
- Email valid formatda bo'lsin
- Password:
  - kamida 8 belgi
  - kamida 1 katta harf
  - kamida 1 kichik harf
  - kamida 1 raqam
  - kamida 1 maxsus belgi
- Upload file:
  - ruxsat etilgan MIME type
  - maksimal hajm
  - corrupt image tekshiruvi
- Analysis request:
  - project userga tegishli bo'lishi shart
  - file userga tegishli bo'lishi shart

Error response formati:
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Email yoki parol noto'g'ri",
    "details": {}
  },
  "requestId": "uuid"
}

Success response formati:
{
  "success": true,
  "data": {},
  "requestId": "uuid"
}

Background pipeline flow:
1. User rasm yuklaydi
2. Backend faylni validate qiladi
3. File metadata databasega yoziladi
4. Analysis job yaratiladi
5. Job queuega yuboriladi
6. Preprocessing boshlanadi
7. OCR ishlaydi
8. Object detection ishlaydi
9. Entity extraction ishlaydi
10. Entity normalization va duplicate merge bajariladi
11. Relationship extraction ishlaydi
12. Graph nodes va edges yaratiladi
13. Result databasega saqlanadi
14. Frontendga completed status yuboriladi
15. User graphni ko'radi va export qiladi

Real-time progress:
- WebSocket channel:
  - analysis:{analysisId}
- Eventlar:
  - analysis.queued
  - analysis.step_started
  - analysis.progress
  - analysis.step_completed
  - analysis.completed
  - analysis.failed
- Har bir eventda analysisId, status, progress, currentStep va timestamp bo'lsin

Testing talablari:
- Unit testlar:
  - auth service
  - password validator
  - entity parser
  - relationship mapper
  - graph builder
- Integration testlar:
  - register/login flow
  - upload flow
  - analysis job creation
  - graph response
- E2E testlar:
  - user register qiladi
  - image upload qiladi
  - analysis tugashini kutadi
  - graph oladi
  - export qiladi
- Security testlar:
  - invalid token
  - expired token
  - brute force rate limit
  - unauthorized project access
  - invalid file upload

Deployment talablari:
- Dockerfile bo'lsin
- docker-compose.yml quyidagilarni ko'tarsin:
  - api
  - postgres
  - redis
  - worker
  - minio yoki local storage service
- Environment example:
  - DATABASE_URL
  - REDIS_URL
  - JWT_ACCESS_SECRET
  - JWT_REFRESH_SECRET
  - STORAGE_DRIVER
  - STORAGE_BUCKET
  - OCR_PROVIDER
  - MAX_UPLOAD_SIZE_MB
  - FRONTEND_ORIGIN
- Database migration command bo'lsin
- Seed command demo user va demo project yaratishi mumkin

Performance talablari:
- Katta rasm upload bo'lsa stream ishlatilsin
- OCR va object detection background workerda bajarilsin
- Graph query pagination yoki lazy loadingga tayyor bo'lsin
- Entity va relationship jadvalida indexlar bo'lsin
- Analysis result cache qilinsin
- Heavy exportlar async job bo'lsin

Monitoring va observability:
- Request ID middleware
- Structured JSON logs
- Error tracking hook
- Health endpoints:
  - GET /health
  - GET /health/db
  - GET /health/redis
  - GET /health/worker
- Metrics:
  - request latency
  - failed login count
  - upload count
  - analysis duration
  - queue waiting time
  - OCR failure rate

Code structure:
- src/auth
- src/users
- src/projects
- src/uploads
- src/analysis
- src/ocr
- src/object-detection
- src/entities
- src/relationships
- src/graph
- src/exports
- src/audit
- src/common
- src/database
- src/queue
- src/storage
- src/config

Chiqish formati:
- To'liq backend implementation
- Clean architecture yoki modular monolith
- TypeScript strict mode
- DTO validation
- API documentation Swagger/OpenAPI bilan
- Database schema va migrations
- Worker process
- Docker setup
- Testlar
- README ichida ishga tushirish yo'riqnomasi

Muhim:
- Backend faqat mock bo'lib qolmasin, real productionga yaqin struktura bo'lsin
- Frontenddagi auth, upload, progress, graph va export flowlarini to'liq qo'llab-quvvatlasin
- Security birinchi darajali talab sifatida qaralsin
- AI pipeline almashtiriladigan providerlar bilan yozilsin
- Har bir analysis natijasi evidence va confidence bilan tushunarli bo'lsin
- Maltego, OSINT va intelligence analysis platformasi hissini backend data modelida ham saqlasin
```

## Qisqa yo'nalish

Bu prompt backendni oddiy API emas, balki autentifikatsiya, rasm tahlili, AI/OCR pipeline, graph generation, real-time progress, export, audit log va production deployment talablariga ega to'liq platforma sifatida yaratish uchun yozilgan.
