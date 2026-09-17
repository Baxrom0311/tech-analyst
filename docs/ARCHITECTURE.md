# REALTEACH AI — TO‘LIQ TIZIM ARXITEKTURASI (SYSTEM ARCHITECTURE SPECIFICATION)

> **Versiya:** 2.0.0 (Grill-Me Architectural Consensus)  
> **Asosiy apparat (Hardware):** INMO Air 3 (Mustaqil Android 14 tizimi)  
> **Maqsad:** OTM darslarini real-time tahlil qilish, o‘qituvchiga aqlli ko‘zoynak orqali gologramma HUD ko‘makchi berish, auditoriya kayfiyatini vizual o‘lchash va kelajakda shaxsiy AI modellarini o‘qitish uchun to‘liq dataset fabrikasini yaratish.

---

## 1. YAKUNIY ARXITEKTURA KONSENSUSI (ARCHITECTURAL DECISIONS)

O‘tkazilgan tahlil va kelishuvlar asosida quyidagi 7 ta fundamental yechim qabul qilindi:

1. **Apparat platformasi (Target Hardware):** **INMO Air 3 (Android 14, API 34)**. Ko‘zoynak mustaqil Android hisoblash blokiga ega, unga to‘g‘ridan-to‘g‘ri Kotlin/Jetpack Compose ilovasi o‘rnatiladi.
2. **Oqim va Tarmoq modeli (Streaming Pipeline):** **Markazlashtirilgan Backend Ingestion Gateway**. Ko‘zoynak 16kHz PCM audio va kadrlarni to‘g‘ridan-to‘g‘ri NestJS WebSocket serveriga uzatadi; server Gemini Live bilan orkestrasiyani boshqaradi va barcha xom ma’lumotlarni o‘z modellarimizni o‘qitish uchun saqlab boradi.
3. **Kamera samplingi (Vision Sampling):** **Moslashuvchan (Adaptive) kadrlar**: Oddiy paytda har 10–15 soniyada, interaktiv savol-javob yoki faollik o‘zgarganda har 5 soniyada 1 kadr (WebP) olinadi.
4. **Darsga tayyorgarlik va Sillabus (Lesson Ingestion):** **Avtomatik RAG**. O‘qituvchi dars taqdimotini (PPTX/PDF) yoki mavzu rejasini yuklaydi, tizim avtomatik reja, vaqt taqsimoti, kalit so‘zlar va slayd eslatmalarini ko‘zoynakka joylaydi.
5. **Darsdagi o‘zaro aloqa rejimlari (Classroom Modes):** **Ikki rejimli tizim (Dual Mode)**:
   - *Maxfiy rejim (Stealth Copilot):* Displeyda vizual HUD + o‘qituvchi qulog‘iga yo‘naltirilgan shivirlash (whisper) — talabalar eshitmaydi.
   - *Ochiq dars rejimi (Open Classroom):* O‘qituvchi sinf oldida AI bilan ochiq muloqot qiladi va AI ovozi auditoriya karnayidan yangraydi.
6. **Dataset Fabrikasi (Data Pipeline):** Xom audio (OPUS/WAV) va kadrlar (WebP) MinIO/S3 ga, vaqt bo‘yicha indekslangan transkriptlar, emotsiyalar va drift teglari PostgreSQL ga saqlanadi va HuggingFace/JSONL formatida eksport qilinadi.
7. **Kod bazasi (Codebase):** **Yagona Monorepo** (`backend/`, `android/`, `web/`, `docs/`).

---

## 2. UMUMIY TIZIM DIAGRAMMASI (END-TO-END FLOW)

```mermaid
flowchart TD
    subgraph Glasses["INMO Air 3 (Android 14 Standalone)"]
        MIC["AudioRecord (16kHz PCM)"]
        CAM["CameraX (Adaptive WebP 5-15s)"]
        HUD["Optical Waveguide Display (Compose HUD)"]
        SPK["Directional Speaker (Near-ear)"]
        TOUCH["Touchpad / Ring Controller"]
    end

    subgraph Backend["RealTeach Backend Platform (NestJS)"]
        WS_GATEWAY["Lesson Ingestion WebSocket Gateway"]
        ORCHESTRATOR["Agent Orchestrator & Controller"]
        RAG_ENGINE["Lesson Prep & Document RAG (PDF/PPTX)"]
        DRIFT_ENGINE["Syllabus Drift & Topic Adherence"]
        TONE_ENGINE["Vocal Tone & Ethics Analyzer"]
        DATA_FACTORY["Dataset Pipeline & Exporter"]
    end

    subgraph AICloud["Google Gemini Cloud"]
        GL_API["Gemini Live API (WebSocket Audio)"]
        GV_API["Gemini Vision API (Multimodal Emotion)"]
    end

    subgraph Storage["Persisted Data Layer"]
        S3[("MinIO / S3 (Raw Audio & Frames)")]
        PG[("PostgreSQL + pgvector (Time-series & Embeddings)")]
        REDIS[("Redis (Pub/Sub & Session State)")]
    end

    subgraph Web["Professor Web Portal (Next.js)"]
        PREP_UI["Presentation Upload & Syllabus Planner"]
        REP_UI["Deep Lesson Analytics & Dataset Management"]
    end

    %% Flow connections
    MIC -->|Binary PCM Chunks (40ms)| WS_GATEWAY
    CAM -->|Compressed WebP Frames| WS_GATEWAY
    TOUCH -->|Mode switch & Next Slide| WS_GATEWAY

    WS_GATEWAY <--> ORCHESTRATOR
    ORCHESTRATOR <-->|Stream Audio/Video| GL_API
    ORCHESTRATOR <-->|Frame Batches| GV_API

    ORCHESTRATOR -->|Real-time HUD Updates| WS_GATEWAY
    WS_GATEWAY -->|HUD JSON Overlay| HUD
    WS_GATEWAY -->|Whisper Audio (24kHz)| SPK

    %% Ingestion & Analytics
    WS_GATEWAY -->|Raw Media Streams| DATA_FACTORY
    DATA_FACTORY --> S3
    DATA_FACTORY --> PG

    ORCHESTRATOR --> DRIFT_ENGINE
    ORCHESTRATOR --> TONE_ENGINE
    DRIFT_ENGINE --> PG
    TONE_ENGINE --> PG

    %% Web interactions
    PREP_UI -->|Upload PPTX/PDF| RAG_ENGINE
    RAG_ENGINE --> PG
    PG --> REP_UI
```

---

## 3. MODULLAR VA PROTOKOLLAR

### 3.1. INMO Air 3 Client Arxitekturasi (Android 14 Native)
- **Paket tuzilishi:** `uz.realteach.glasses`
  - `core/audio`: `AudioRecordManager` (PCM 16-bit, 16000Hz, Mono, 640 baytlik buferlar = 20ms); `AudioTrackPlayer` (Gemini dan kelgan 24kHz audioni ijro etish, interruption vaqtida `flush()`);
  - `core/camera`: `AdaptiveCameraSampler` (CameraX ImageAnalysis, WebP siqish, harakat va kontekstga qarab 5–15 soniyada kadr olish);
  - `ui/hud`: Jetpack Compose Transparent Activity (High-contrast, minimalistik, qora/shaffof fonda yashil/oq HUD);
  - `network`: `WebSocketClient` (TLS orqali backendga ulanish, ikkita kanal: binar audio/kadrlar va JSON boshqaruv xabarlari).

### 3.2. INMO Air 3 ↔ Backend WebSocket Protokoli

#### Clientdan Serverga (Uplink):
1. **Audio xabari (Binary):** `[0x01 (Type)] + [8 bayt Timestamp] + [PCM ma'lumotlar]`
2. **Kamera kadri (Binary):** `[0x02 (Type)] + [8 bayt Timestamp] + [WebP baytlar]`
3. **Boshqaruv xabari (JSON):**
```json
{
  "event": "CONTROL_EVENT",
  "sessionId": "uuid-v4",
  "action": "TOGGLE_CLASSROOM_MODE", // "STEALTH" | "OPEN_CLASSROOM"
  "slideIndex": 4
}
```

#### Serverdan Clientga (Downlink):
1. **HUD yangilanishi (JSON):**
```json
{
  "event": "HUD_UPDATE",
  "currentStep": "2/4 B-Daraxtlar",
  "elapsedMinutes": 22,
  "plannedMinutes": 45,
  "keywords": ["Balanslash", "Qidiruv O(log N)", "Disk bloklari"],
  "slideNotes": "Ikkilik daraxt bilan farqini doskada chizib ko'rsating",
  "audienceStatus": {
    "focusedPercent": 78,
    "boredPercent": 12,
    "confusedPercent": 10
  },
  "alert": "⚠️ Talabalarda tushunmovchilik: Misol keltiring"
}
```
2. **AI Ovoz javobi (Binary):** `[0x03 (Type)] + [24kHz PCM / OPUS audio baytlar]`

---

## 4. DARS MAZMUNI VA AUDITORIYA ANALITIKASI (INTELLIGENCE ENGINES)

### 4.1. Syllabus Drift Detection Engine (Sohaga doirlik)
- O‘qituvchi aytgan har 60 soniyalik nutq transkripti `text-embedding-004` orqali vektorlanadi;
- Sillabus va taqdimot slaydlari vektorlari bilan kosinus o‘xshashligi (cosine similarity) hisoblanadi;
- Muvofiqlik indeksi:
  - `0.85 - 1.00`: Fan mavzusi ichida (Yashil);
  - `0.65 - 0.84`: Yordamchi pedagogik misol (Sariq);
  - `< 0.65`: Mavzudan chetlashish (Qizil) — agar bu holat 3 daqiqadan oshsa, HUD ga muloyim signal yuboriladi.

### 4.2. Vocal Dynamics & Pedagogical Ethics Engine (Nutq ohangi)
- **Nutq tempi (WPM):** Daqiqasiga aytilgan so‘zlar soni (ideal: 120–140 WPM);
- **Pitch & Energy:** Spektral tahlil orqali intonatsiya tebranishi (monotonlik yoki ortiqcha hayajon);
- **Muloqot etikasi:** O‘qituvchi talabalar bilan gaplashganda rag‘batlantiruvchi so‘zlar yoki aksincha qo‘pol/asabiy ohang ishlatilganligi klassifikatsiya qilinadi.

### 4.3. Adaptive Audience Vision Engine (Talabalar kayfiyati)
- Kadrlar Gemini Vision ga uzatilib, yuz ifodalari to‘rt toifaga ajratiladi:
  - `focused` (diqqat bilan tinglayotganlar);
  - `bored` (zerikkanlar, telefonga qaraganlar, partaga suyanganlar);
  - `confused` (tushunmovchilik, chimirilgan qoshlar);
  - `positive` (jilmayish, qo‘l ko‘tarish, faol ishtirok).
- **Korrelyatsiya:** O‘qituvchining harakati (masalan, interaktiv savol berishi yoki doskaga misol yozishi) bilan auditoriya diqqatining ko‘tarilishi vaqt o‘qi bo‘ylab bog‘lanadi.

---

## 5. DATASET FABRIKASI VA SHAXSIY MODEL O‘QITISH (DATA PIPELINE)

Har bir dars sessiyasi tugashi bilan backend quyidagi o‘quv paketlarini shakllantiradi:

1. **O‘zbek tili nutqini aniqlash (STT Fine-Tuning - Whisper):**
   - Xom 16kHz audio kesmalari (10–30 soniyali) + tozalangan transkriptlar;
2. **Pedagogik Ohang va Hissiyot (Audio Emotion/Tone Model):**
   - Audio spectrograms + o‘qituvchi ohangi yorliqlari (`ENGAGING`, `MONOTONOUS`, `HARSH`);
3. **Auditoriya Kognitiv Holati (Vision Classroom Attention - LLaVA / YOLO-Face):**
   - WebP kadrlar + yuzlar koordinatasi va ularning diqqat/zerikish yorliqlari;
4. **Eksport formati:** HuggingFace `datasets` bilan 100% mos keluvchi `manifest.jsonl` va media papkalari.

---

## 6. MONOREPO STRUKTURASI

```text
realteach/
├── backend/                  # NestJS API & WebSocket Ingestion Platform
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/         # JWT, Foydalanuvchilar, RBAC
│   │   │   ├── glasses/      # WebSocket Gateway (INMO Air 3 aloqasi)
│   │   │   ├── ai/           # Gemini Live & Vision integratsiyasi
│   │   │   ├── lesson/       # Dars sessiyasi, reja va transkript
│   │   │   ├── intelligence/ # Drift, Vocal Tone, Audience Emotion tahlili
│   │   │   ├── rag/          # PPTX/PDF parsing va vektor qidiruv
│   │   │   └── dataset/      # S3/MinIO media arxivlash va JSONL eksport
│   │   └── prisma/           # PostgreSQL + pgvector sxemasi
│   ├── package.json
│   └── tsconfig.json
│
├── android/                  # INMO Air 3 Standalone Android 14 App
│   ├── app/src/main/
│   │   ├── java/uz/realteach/glasses/
│   │   │   ├── core/         # AudioRecord, AudioTrack, CameraX
│   │   │   ├── ui/           # Jetpack Compose Gologramma HUD
│   │   │   └── network/      # WebSocket Uplink/Downlink Client
│   │   └── AndroidManifest.xml
│   └── build.gradle.kts
│
├── web/                      # Professor Web Analytics & Upload Dashboard
│   ├── src/
│   │   ├── app/              # Next.js App Router (Dashboard, Lesson, Dataset)
│   │   ├── components/       # shadcn/ui komponentlari, Recharts grafiklari
│   │   └── lib/              # API Client & Zustand stores
│   └── package.json
│
├── docs/                     # Arxitektura va texnik spetsifikatsiyalar
│   ├── ARCHITECTURE.md
│   ├── SMART_GLASSES_CORE.md
│   └── DATABASE_SCHEMA.md
│
└── README.md
```
