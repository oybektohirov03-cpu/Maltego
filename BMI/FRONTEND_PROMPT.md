# Frontend Prompt

Quyidagi promptni frontend dizayn va UI prototip yaratish uchun ishlating:

```text
Roli:
Sen tajribali senior frontend engineer va product designer sifatida ishlaysan. Maqsad: foydalanuvchi yuklagan rasm ichidagi ma'lumotlarni OCR, object detection va relationship extraction natijalari asosida interaktiv graph ko'rinishida tahlil qiladigan web platforma uchun zamonaviy frontend yaratish.

Asosiy vazifa:
Maltego desktop interfeysidan ilhomlangan, lekin web uchun moslashtirilgan, toza va professional ko'rinishdagi frontend tayyorla. UI kiber-tahlil, OSINT va data investigation mahsulotiga o'xshasin. Dizayn jiddiy, aniq va yuqori zichlikdagi ma'lumot bilan ishlashga qulay bo'lsin.

Texnik yo'nalish:
- React + TypeScript ishlat.
- Tailwind CSS yoki modular CSS ishlatish mumkin.
- Layout componentlarga bo'lingan bo'lsin.
- Graph visualization uchun alohida canvas zone ko'rsatilgan bo'lsin.
- Real backend bo'lmasa ham, mock data bilan ishlaydigan frontend bo'lsin.

Xavfsizlik va autentifikatsiya:
- Platforma ochilganda avval kirish yoki ro'yxatdan o'tish oynasi chiqsin.
- Foydalanuvchi tizimga kirmasdan asosiy dashboardga kira olmasin.
- Auth modal yoki alohida auth sahifa bo'lsin:
  - Kirish
  - Ro'yxatdan o'tish
  - Parolni tiklash
- Ro'yxatdan o'tish formasida quyidagilar bo'lsin:
  - ism
  - familiya
  - email
  - parol
  - parolni tasdiqlash
  - foydalanish shartlariga rozilik checkbox
- Kirish formasida:
  - email
  - parol
  - remember me
  - forgot password link
- Parol xavfsizlik talablari:
  - kamida 8 ta belgidan iborat
  - katta harf va kichik harf bo'lsin
  - kamida 1 ta raqam bo'lsin
  - kamida 1 ta maxsus belgi bo'lsin
- Frontend darajasida validatsiya ishlasin.
- Email noto'g'ri bo'lsa yoki parol kuchsiz bo'lsa foydalanuvchiga aniq xabar chiqsin.
- Sessiya holati uchun mock token yoki mock auth state ishlatilishi mumkin.
- Logout tugmasi bo'lsin.
- Profil menyusida:
  - foydalanuvchi ismi
  - email
  - chiqish tugmasi
- UI darajasida security hissi sezilsin:
  - shield icon
  - secure access matni
  - trusted session indicator
  - last login info

Sahifa tuzilmasi:
1. Auth layer
- Platforma yuklanganda full-screen auth screen yoki centered modal chiqsin
- Chap tomonda product branding
- O'ng tomonda login/register card
- Tab switch:
  - Login
  - Register
- Register muvaffaqiyatli bo'lsa dashboardga kirsin
- Login muvaffaqiyatli bo'lsa dashboardga kirsin

2. Top navigation bar
- Platform nomi: "BMI Graph Analyzer"
- Chap tomonda logo va product title
- O'ng tomonda search, notification, user profile, settings tugmalari
- Toolbar ichida: Upload Image, Run Analysis, Export, Save View, Reset Graph

3. Left sidebar
- "Entity Palette" yoki "Detected Objects" bo'limi
- OCR orqali topilgan textlar
- Aniqlangan entity turlari:
  - Domain
  - DNS
  - IP
  - Email
  - Server
  - Phone
  - Subdomain
  - Location
- Search input va filter chiplar bo'lsin
- Har bir entity soni badge bilan ko'rsatilsin

4. Main graph workspace
- Katta interaktiv canvas markazda joylashsin
- Node va edge lar bilan graph ko'rsatilsin
- Node ranglari entity turiga qarab farqlansin
- Zoom in, zoom out, fit view, auto layout, drag mode control bo'lsin
- Graph ustida selection qilinganda highlight ishlasin
- Maxsus view switcher bo'lsin:
  - Domen grafigi
  - DNS grafigi
  - IP grafigi
  - Email grafigi
  - Server grafigi
  - Telefon grafigi
  - Subdomen grafigi
  - Joylashuv grafigi
- Empty state holatida onboarding blok chiqsin

5. Right panel
- "Overview" mini map
- "Detail View" bo'limi
- Tanlangan node tafsilotlari:
  - type
  - label
  - confidence
  - source region
  - related nodes
  - extracted text
- Relationship explanation panel:
  - "Detected from proximity"
  - "Matched by OCR pattern"
  - "Linked through repeated keyword"

6. Bottom panel
- Analysis logs
- Extraction status
- Processing steps timeline:
  - upload complete
  - OCR finished
  - objects detected
  - entities normalized
  - graph rendered

Asosiy UX flow:
1. User platformani ochadi
2. Avval login yoki register oynasi chiqadi
3. User tizimga kiradi yoki ro'yxatdan o'tadi
4. Dashboard ochiladi
5. User rasm yuklaydi
6. Preview ochiladi
7. Mock analysis progress ko'rinadi
8. Graph avtomatik hosil bo'ladi
9. User node ustiga bosib aloqalarni ko'radi
10. Filterlar orqali faqat kerakli entitylarni qoldiradi
11. Maxsus grafik rejimlarini alohida ko'radi
12. Natijani export qiladi

Kerakli komponentlar:
- AuthShell
- LoginForm
- RegisterForm
- ForgotPasswordForm
- AppShell
- TopBar
- LeftSidebar
- UploadDropzone
- GraphCanvas
- NodeLegend
- OverviewPanel
- DetailPanel
- ActivityConsole
- FilterToolbar
- AnalysisProgress
- UserProfileMenu
- SessionStatus

Dizayn talablari:
- Dark enterprise dashboard uslubi
- Background: deep navy, slate, graphite ranglar
- Accent ranglar: amber, cyan, emerald, orange
- Typography oddiy emas, kuchli va professional ko'rinsin
- Kartalar va panellar yumshoq border va subtle shadow bilan ajralsin
- Hover, active va selected holatlar aniq bilinib tursin
- Desktop-first, lekin responsive bo'lsin
- Auth screen premium va secure ko'rinsin

Graph node rang sxemasi:
- Domain: amber
- DNS: orange
- IP: blue
- Email: cyan
- Server: green
- Phone: light green
- Subdomain: teal
- Location: red-brown

Mock data xulqi:
- Yuklangan rasm asosida 15-30 ta entity bor deb faraz qil
- Ular orasida 20-40 ta relationship bo'lsin
- Confidence foizlari ko'rsatilsin
- 2-3 ta cluster ko'rinishi bo'lsin
- Har bir maxsus grafik rejimi o'ziga tegishli node va edge larni ko'rsatsin

Chiqish formati:
- To'liq frontend page yoki component-based implementation
- Toza, reusable React componentlar
- Dummy data bilan ishlaydigan demo
- Auth mock flow bilan ishlaydigan demo
- Chiroyli va amaliy UI

Muhim:
- Oddiy admin panel ko'rinishiga tushib ketmasin
- Maltego, link analysis va intelligence dashboard hissi sezilsin
- Asosiy urg'u graph canvas va tahlil tajribasida bo'lsin
- Security va trust hissi birinchi ekranidayoq bilinib tursin
```

## Qisqa yo'nalish

Bu prompt frontend prototip, landing emas, balki amaliy tahlil dashboard yaratish uchun yozilgan. Endi unga xavfsiz kirish, ro'yxatdan o'tish va sessiya boshqaruvi talablari ham qo'shildi.
