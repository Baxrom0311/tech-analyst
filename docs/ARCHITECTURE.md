# REALTEACH AI — SYSTEM ARCHITECTURE SPECIFICATION

> **Version:** 1.1.0  
> **Status:** Active / Core MVP Specification  
> **Primary Focus:** Smart Glasses Lesson Intelligence, Holographic HUD Copilot, Vocal Dynamics, Topic Drift & Audience Emotion Analytics.

---

## 1. STRATEGIK PRIORITETLAR (PHASED IMPLEMENTATION)

Loyiha ikkita asosiy bosqichga ajratilgan:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    PHASE 1: CORE MVP (ASOSIY YURAK)                     │
├─────────────────────────────────────────────────────────────────────────┤
│  1. Smart Glasses Gologramma / HUD Ko‘makchi (Reja, kalit so‘zlar,      │
│     slayd eslatmalari, real-time pedagogik signallar);                  │
│  2. O‘qituvchi Nutqi va Mazmun Analizi (Sohaga doirlik / Drift,         │
│     dars ohangi, talabalar bilan muloqot madaniyati);                   │
│  3. Kamera orqali Auditoriya Analitikasi (Talabalar kayfiyati,          │
│     faolligi, zerikish/tushunmovchilik, o‘qituvchi nigohi);             │
│  4. Gemini Live API Direct Streaming (16kHz PCM audio, 24kHz out);      │
│  5. NestJS Backend + PostgreSQL/pgvector + Professor Lesson Dashboard.  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     PHASE 2: EXTENDED PLATFORM                          │
├─────────────────────────────────────────────────────────────────────────┤
│  1. Talabalar to‘liq Web/Mobile portali va AI Tutor;                    │
│  2. Avtomatlashtirilgan topshiriqlar va testlar yaratish tizimi;        │
│  3. Universitet darajasidagi rektorat va dekanat boshqaruv paneli;      │
│  4. Kengaytirilgan LMS integratsiyasi (HEMIS / Moodle).                 │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. UMUMIY TIZIM DIAGRAMMASI (SYSTEM FLOW)

```mermaid
flowchart TD
    subgraph Client["Smart Glasses (Android Native)"]
        AR["AudioRecord (16kHz PCM)"]
        CAM["CameraX (10-15s Kadrlar)"]
        HUD["HUD View (Jetpack Compose)"]
    end

    subgraph AICloud["Google Gemini Cloud"]
        GL["Gemini Live WebSocket"]
        GV["Gemini Vision API"]
    end

    subgraph Backend["RealTeach API Platform (NestJS)"]
        AUTH["Auth & Ephemeral Token Service"]
        LESSON["Lesson Session Manager"]
        DRIFT["Topic Drift & Tone Analyzer"]
        EMOTION["Audience Emotion Aggregator"]
    end

    subgraph Storage["Data Layer"]
        PG[("PostgreSQL + pgvector")]
        RD[("Redis (Pub/Sub & Cache)")]
    end

    subgraph Web["Professor Dashboard (Next.js)"]
        REP["Lesson Intelligence & Analytics Report"]
    end

    %% Flow connections
    Client -->|1. Request Ephemeral Token (JWT)| AUTH
    AUTH -->|2. Mint Short-Lived Token| Client
    AR -->|3. Direct Audio Stream| GL
    CAM -->|4. Periodic Compressed Frame| GV
    GL -->|5. Real-time Audio & Whisper| Client
    GL -->|6. Speech Transcript| DRIFT
    GV -->|7. Mood & Gaze Metrics| EMOTION
    DRIFT --> LESSON
    EMOTION --> LESSON
    LESSON --> PG
    LESSON --> RD
    PG --> REP
```

---

## 3. ASOSIY QATLAMLAR VA MAS’ULIYATLAR

### 3.1. Smart Glasses Client (Android / Kotlin)
- **Apparat interfeysi:**
  - Mikrofon: 16-bit PCM, 16kHz, mono, 20–40ms buferlar;
  - Kamera: 10–15 soniyada 1 kadr (WebP formatda 70% siqilgan);
  - Displey: Minimalistik gologramma overlay (dars rejasi, kalit tezislar, auditoriya indikatori);
- **Direct Streaming:** Audio va video oqimi backend orqali aylanmasdan, to‘g‘ridan-to‘g‘ri Gemini Live WebSocket ga uzatiladi.

### 3.2. RealTeach Backend Platform (NestJS)
- **Xavfsizlik va Token Gateway:** Foydalanuvchi huquqlarini tekshirib, Gemini Live API uchun qisqa muddatli ephemeral token yaratadi;
- **Dars Sessiyalari Boshqaruvi:** Dars boshlanishi, to‘xtatilishi, transkript yozilishi va telemetriya qabul qilinishi;
- **Pedagogik Tahlil Moduli:**
  - *Topic Drift:* Transkriptni dars sillabusi vektorlari bilan solishtirish;
  - *Vocal Tone:* Temp va akustik ko‘rsatkichlarni pedagogik me’yorlarga moslash;
  - *Audience Affect:* Talabalar yuz ifodalari statistikasini dars daqiqalariga bog‘lash.

### 3.3. Ma’lumotlar Qatlami (PostgreSQL + pgvector)
- Kurslar, darslar, foydalanuvchilar;
- Dars transkriptlari va har daqiqalik telemetriya (`TopicDriftEvent`, `VocalToneMetric`, `AudienceEmotionMetric`);
- Dars sillabusi va o‘quv materiallarining semantik vektorlari (pgvector).

---

## 4. GEMINI LIVE VA XAVFSIZLIK MODELI

```text
1. Professor Glasses orqali darsni boshlaydi;
2. Android Client -> POST /ai/live/token (Header: Bearer JWT);
3. Backend foydalanuvchini tekshiradi va Google Cloud orqali Ephemeral Token yaratadi;
4. Ephemeral Token mijozga qaytariladi;
5. Android Client -> wss://generativelanguage.googleapis.com/... orqali to‘g‘ridan-to‘g‘ri oqimni boshlaydi;
6. Gemini API kaliti hech qachon mijoz qurilmasiga berilmaydi.
```

---

## 5. DARS SIKLI (LIFECYCLE OF A LESSON)

1. **Darsdan oldin (Pre-lesson):** O‘qituvchi mavzuni tanlaydi, sillabus va slaydlar bazadan yuklanadi;
2. **Dars davomida (In-lesson):**
   - Ovoz va kadrlar tahlil qilinadi;
   - Ko‘zoynakda dars rejasi va kalit atamalar chiqadi;
   - Talabalar zeriksa yoki mavzudan chetlashilsa HUD signal beradi;
3. **Dars yakunida (Post-lesson):**
   - Transkript, audio ohang, auditoriya emotsiyalari va o‘qituvchi nigohi birlashtirilib, to‘liq pedagogik tahlil generatsiya qilinadi;
   - Professor Web panelida hisobotni ko‘radi.
