# REALTEACH AI — DATABASE SCHEMA (LESSON INTELLIGENCE & SMART GLASSES)

> **Tavsif:** Ushbu Prisma sxemasi Smart Glasses orqali dars jarayonini tahlil qilish, o‘qituvchi nutq ohangi, mavzudan chetlashish (drift), auditoriya emotsiyasi va gologramma HUD assistentligi uchun zarur bo‘lgan barcha ma’lumotlar modellarini belgilaydi.

```prisma
datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [pgvector(map: "vector")]
}

generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

// -------------------------------------------------------------
// FOYDALANUVCHILAR VA XAVFSIZLIK
// -------------------------------------------------------------

enum UserRole {
  PROFESSOR
  STUDENT
  ADMIN
  DEAN
}

model User {
  id           String         @id @default(uuid())
  email        String         @unique
  passwordHash String
  fullName     String
  role         UserRole       @default(PROFESSOR)
  faculty      String?
  department   String?
  createdAt    DateTime       @default(now())
  updatedAt    DateTime       @updatedAt

  lessons      LessonSession[]
  devices      GlassDevice[]
}

model GlassDevice {
  id           String         @id @default(uuid())
  userId       String
  deviceModel  String         // e.g., "Rokid Max", "Android HUD Glasses"
  macAddress   String?        @unique
  serialNumber String?
  isActive     Boolean        @default(true)
  registeredAt DateTime       @default(now())

  user         User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  sessions     LessonSession[]
}

// -------------------------------------------------------------
// DARS SESSIYASI VA REJA
// -------------------------------------------------------------

enum SessionStatus {
  SCHEDULED
  ACTIVE_IN_PROGRESS
  PAUSED
  COMPLETED
  CANCELLED
}

model LessonSession {
  id             String          @id @default(uuid())
  professorId    String
  glassDeviceId  String?
  courseName     String          // e.g., "Ma'lumotlar Tuzilmalari va Algoritmlar"
  groupName      String          // e.g., "DI-21"
  topicTitle     String          // e.g., "B-Daraxtlar va Balanslash"
  scheduledStart DateTime?
  actualStart    DateTime        @default(now())
  actualEnd      DateTime?
  status         SessionStatus   @default(ACTIVE_IN_PROGRESS)

  // Dars rejasi (JSON formatida: bosqichlar, vaqt chegaralari, kalit so'zlar)
  lessonPlan     Json?

  professor      User            @relation(fields: [professorId], references: [id])
  glassDevice    GlassDevice?    @relation(fields: [glassDeviceId], references: [id])

  transcripts    LessonTranscript[]
  driftEvents    TopicDriftEvent[]
  toneMetrics    VocalToneMetric[]
  emotions       AudienceEmotionMetric[]
  gazeEvents     TeacherGazeEvent[]
  analysis       LessonAnalysis?
  alerts         RealtimeHUDAlert[]

  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt
}

// -------------------------------------------------------------
// DARS NUTQI VA SOHAGA DOIRLIK (DRIFT) TAHLILI
// -------------------------------------------------------------

model LessonTranscript {
  id          String        @id @default(uuid())
  sessionId   String
  timestampMs BigInt           // Dars boshlanganidan keyingi millisoniya
  speaker     String        @default("PROFESSOR") // "PROFESSOR" | "STUDENT"
  text        String        // Transkript qilingan matn (O'zbek tili)
  isQuestion  Boolean       @default(false)

  session     LessonSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId, timestampMs])
}

model TopicDriftEvent {
  id             String        @id @default(uuid())
  sessionId      String
  timestampMs    Int
  relevanceScore Float         // 0.0 dan 1.0 gacha (0.85+ = mavzuda, <0.60 = chetlashish)
  isOffTopic     Boolean       @default(false)
  currentSegment String        // O'sha paytda gapirilgan fikr mazmuni
  expectedTopic  String        // Kutilgan dars mavzusi
  driftReason    String?       // "Shaxsiy suhbat", "Boshqa fan", "Maishiy mavzu"

  session        LessonSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId, isOffTopic])
}

// -------------------------------------------------------------
// NUTQ OHANGI VA MULOQOT MADANIYATI
// -------------------------------------------------------------

enum VocalToneType {
  ENGAGING_ENERGETIC   // Jonli, qiziqarli
  NEUTRAL_INFORMATIVE  // O'rtacha, me'yoriy
  MONOTONOUS           // Zerikarli, bir xil
  HARSH_AGGRESSIVE     // Qattiqqo'l, asabiy, pedagogik etikaga zid
  RUSHED               // Haddan tashqari tez
}

enum InteractionStyle {
  SUPPORTIVE           // Rag'batlantiruvchi ("Barakalla, to'g'ri fikr...")
  COLLABORATIVE        // Ochiq savol-javob
  AUTHORITATIVE        // Qat'iy talabchan
  DISMISSIVE           // E'tiborsiz, kamsituvchi
}

model VocalToneMetric {
  id               String           @id @default(uuid())
  sessionId        String
  timestampMs      Int
  wordsPerMinute   Int              // Gapirish tezligi (so'z/daqiqa)
  toneType         VocalToneType
  interactionStyle InteractionStyle
  pitchVariation   Float            // Intonatsiya tebranishi
  ethicsCompliance Float            // 0.0 - 1.0 (Pedagogik etika bahosi)

  session          LessonSession    @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId, timestampMs])
}

// -------------------------------------------------------------
// KAMERA ORQALI AUDITORIYA EMOTSIYASI VA FAOLIYATI
// -------------------------------------------------------------

model AudienceEmotionMetric {
  id               String        @id @default(uuid())
  sessionId        String
  timestampMs      Int
  frameSampleUrl   String?       // Saqlangan kadr (ixtiyoriy, privacy sozlamasiga ko'ra)
  
  // Foizlar (0 - 100)
  focusedPercent   Float         // Diqqat bilan qarayotganlar
  boredPercent     Float         // Zerikkan yoki partaga suyanganlar
  confusedPercent  Float         // Tushunmovchilik ifodasi bo'lganlar
  positivePercent  Float         // Faol / jilmayganlar / qo'l ko'targanlar

  overallEngagement Float        // Umumiy auditoriya faollik ko'rsatkichi (0.0 - 100.0)

  session          LessonSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId, timestampMs])
}

// -------------------------------------------------------------
// O'QITUVCHI NIGOHI FOKUSI (TEACHER GAZE)
// -------------------------------------------------------------

enum GazeFocusArea {
  STUDENTS_CENTER
  STUDENTS_SIDES
  BLACKBOARD
  SLIDES_PROJECTOR
  DESK_NOTES
  OUTSIDE_WINDOW
}

model TeacherGazeEvent {
  id          String        @id @default(uuid())
  sessionId   String
  timestampMs BigInt
  focusArea   GazeFocusArea
  durationMs  Int           // Necha millisoniya qaradi

  session     LessonSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId, timestampMs])
}

// -------------------------------------------------------------
// REAL-TIME HUD OGOHLANTIRISHLARI (GLASS WHISPER ALERTS)
// -------------------------------------------------------------

enum AlertSeverity {
  INFO
  WARNING
  CRITICAL
}

model RealtimeHUDAlert {
  id          String        @id @default(uuid())
  sessionId   String
  timestampMs BigInt
  severity    AlertSeverity
  alertText   String        // Masalan: "Auditoriyada tushunmovchilik: Misol keltiring"
  reason      String        // "LOW_ENGAGEMENT", "TOPIC_DRIFT", "CONFUSION_SPIKE"
  isAcknowledged Boolean    @default(false)

  session     LessonSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
}

// -------------------------------------------------------------
// DARS YAKUNIDAGI CHUQUR PEDAGOGIK HISOBOT
// -------------------------------------------------------------

model LessonAnalysis {
  id                    String        @id @default(uuid())
  sessionId             String        @unique
  
  // Asosiy ko'rsatkichlar
  topicAdherenceScore   Float         // e.g. 88.5%
  pedagogicalToneScore  Float         // e.g. 9.0/10
  averageEngagement     Float         // e.g. 74.2%
  eyeContactScore       Float         // e.g. 62.0%

  // Matnli xulosalar (AI tomonidan generatsiya qilingan)
  summaryUzbek          String
  strengths             Json          // Yutuqlar ro'yxati
  improvementAreas      Json          // Kamchiliklar ro'yxati
  actionableAdvice      Json          // Keyingi dars uchun aniq 3 ta tavsiya

  createdAt             DateTime      @default(now())

  session               LessonSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
}

// -------------------------------------------------------------
// TALABA KOGNITIV PROFILI VA YUZ TANISH (STUDENT RECOGNITION)
// -------------------------------------------------------------

model StudentProfile {
  id                  String         @id @default(uuid())
  fullName            String
  studentIdCard       String?        @unique
  groupName           String         // e.g. "DI-21"
  gpa                 Float          @default(3.0)
  faceEmbedding       Unsupported("vector(512)")? // Yuz biometriyasi (FaceNet/InsightFace)
  weakTopics          Json?          // Talaba qiynalgan mavzular ro'yxati
  recommendedQuestions Json?         // Ushbu talaba uchun mos individual savollar
  createdAt           DateTime       @default(now())
}

// -------------------------------------------------------------
// FAZOVIY ISSIQLIK XARITASI (CLASSROOM SPATIAL HEATMAP)
// -------------------------------------------------------------

enum ClassroomSector {
  FRONT_LEFT
  FRONT_CENTER
  FRONT_RIGHT
  BACK_LEFT
  BACK_CENTER
  BACK_RIGHT
}

model ClassroomSpatialMetric {
  id              String           @id @default(uuid())
  sessionId       String
  timestampMs     BigInt
  sector          ClassroomSector
  engagementScore Float            // 0 - 100
  boredCount      Int              @default(0)
  focusedCount    Int              @default(0)

  session         LessonSession    @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId, timestampMs, sector])
}

// -------------------------------------------------------------
// O'QITUVCHI BIOFEEDBACK VA STRESS NAZORATI (BIOFEEDBACK GUARD)
// -------------------------------------------------------------

model TeacherBiofeedbackEvent {
  id               String        @id @default(uuid())
  sessionId        String
  timestampMs      BigInt
  vocalStrainLevel Float         // 0.0 - 1.0 (Akustik taranglik)
  volumeDb         Float         // Ovoz balandligi (dB)
  wpm              Int           // Gapirish tempi
  isAlertTriggered Boolean       @default(false)
  alertText        String?       // "Nafas oling, ohangni yumshating"

  session          LessonSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId, timestampMs])
}

// -------------------------------------------------------------
// OTM DASTURINI AVTOMATIK TAKOMILLASHTIRISH (CURRICULUM AI)
// -------------------------------------------------------------

model CurriculumRecommendation {
  id                  String        @id @default(uuid())
  facultyName         String
  courseName          String
  topicTitle          String
  studentFailureRate  Float         // e.g. 52.4% talabada tushunmovchilik
  detectedRootCause   String        // "Nazariya murakkab, amaliyot kam"
  suggestedAction     String        // "2 soat qo'shimcha amaliy seminar kiritilsin"
  isReviewedByDean    Boolean       @default(false)
  createdAt           DateTime      @default(now())
}
```

