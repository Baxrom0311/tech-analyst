# REALTEACH AI — TO‘LIQ TIZIM VA KOGNITIV PEDAGOGIK ARXITEKTURA

> **Versiya:** 2.5.0 (Omni-Pedagogical & Hardware Specification)  
> **Asosiy apparat (Hardware):** INMO Air 3 (Mustaqil Android 14 / API 34 tizimi)  
> **Maqsad:** OTM o‘qituvchilariga ko‘zoynak orqali super-qobiliyatlar berish (gologramma HUD, talabalar yuzini tanish, individual savol maslahatchisi, stress nazorati), auditoriyani fazoviy tahlil qilish (issiqlik xaritasi), universitet uchun xolisona dars sifatini o‘lchash va milliy AI modellarini o‘qitish uchun dataset fabrikasini yaratish.

---

## 1. LOYIHANING TO‘LIQ ARXITEKTURA USTUNLARI (THE 9 CORE PILLARS)

RealTeach AI tizimi o‘zaro uyg‘unlashgan 9 ta asosiy innovatsion ustun ustiga qurilgan:

```text
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             REALTEACH AI ECOSYSTEM                               │
├──────────────────────────────┬───────────────────────────┬───────────────────────┤
│    1. INMO Air 3 Core        │    2. Teacher Superpowers │    3. Classroom Magic │
│ • Android 14 Standalone      │ • Xotira: Talabani tanish │ • Issiqlik xaritasi   │
│ • Gaze-Activated Peek HUD    │ • Kontekst & Baholar      │ • Dars ritmi & Dam    │
│ • Low-latency 16kHz PCM      │ • Moslashtirilgan savol   │ • Savol-javob yordami │
├──────────────────────────────┼───────────────────────────┼───────────────────────┤
│    4. Vocal & Biofeedback    │    5. Multimodal Gateway  │    6. Lesson Drift    │
│ • Ovoz tempi & Monotonlik    │ • NestJS WebSocket Proxy  │ • Sillabusga muvofiq  │
│ • Asabiylashish detektori    │ • Gemini Live (Ovoz)      │ • Mavzudan chetlashish│
│ • "Nafas oling" signali      │ • Gemini Vision (Kadrlar) │ • Relevance score     │
├──────────────────────────────┼───────────────────────────┼───────────────────────┤
│    7. Institutional Moat     │    8. Dataset Factory     │    9. Presentation    │
│ • Rektorat ob’ektiv reytingi │ • RealTeach-UzSTT korpusi │ • Avtomatik RAG       │
│ • Sillabusni avto-yangilash  │ • LLaVA-Classroom korpusi │ • Slayd cheat-sheet   │
│ • Kafedra tahliliy portali   │ • HuggingFace JSONL export│ • Dual-mode muloqot   │
└──────────────────────────────┴───────────────────────────┴───────────────────────┘
```

---

## 2. KENGAYTIRILGAN UMUMIY TIZIM DIAGRAMMASI (END-TO-END SYSTEM FLOW)

```mermaid
flowchart TD
    subgraph Glasses["INMO Air 3 (Android 14 Standalone)"]
        MIC["AudioRecord (16kHz PCM)"]
        CAM["CameraX (Adaptive 5-15s & Face Crop)"]
        HUD["Optical Waveguide Display (Peek HUD)"]
        SPK["Directional Near-ear Speaker"]
        TOUCH["Touchpad / Ring Controller"]
        BIO_SENSOR["Vocal Strain & Volume Monitor"]
    end

    subgraph Backend["RealTeach Backend Platform (NestJS)"]
        WS_GATEWAY["Lesson Ingestion WebSocket Gateway"]
        
        subgraph CognitiveEngines["Intellektual Motorlar"]
            FACE_RECOG["Student Context & Face Identifier"]
            HEATMAP_ENG["Spatial Classroom Heatmap Engine"]
            BIO_GUARD["Teacher Stress & Tone Limiter"]
            DRIFT_ENG["Syllabus Drift & Topic Tracker"]
            QA_WHISPER["Spontaneous Q&A Knowledge Whisper"]
            RHYTHM_ENG["Pacing & Brain-Break Engine"]
        end

        subgraph InstitutionalEngines["OTM va Boshqaruv"]
            QUALITY_SCORE["Objective Lesson Quality Scorer"]
            CURRICULUM_AI["Curriculum Auto-Refinement Engine"]
        end

        DATA_FACTORY["Dataset Pipeline (UzSTT & Vision JSONL)"]
    end

    subgraph AICloud["Google Gemini Cloud & Vector DB"]
        GL_LIVE["Gemini Live WebSocket (Real-time Speech)"]
        GV_VISION["Gemini Vision API (Audience Affect)"]
        PG_VECTOR[("PostgreSQL 17 + pgvector")]
        MEDIA_STORE[("MinIO / S3 Object Storage")]
    end

    subgraph WebPortal["Professor & Administration Web Portal"]
        RAG_PREP["Presentation & Syllabus RAG Uploader"]
        RECTOR_DASH["Rectorate Quality & Accreditation Dashboard"]
        DATASET_EXP["Dataset Export & Annotation Hub"]
    end

    %% Uplink streams
    MIC -->|16kHz PCM Chunks| WS_GATEWAY
    CAM -->|WebP Frames & Face Crops| WS_GATEWAY
    BIO_SENSOR -->|Acoustic Pitch/Strain| WS_GATEWAY
    TOUCH -->|Peek Activation / Next Slide| WS_GATEWAY

    %% Internal routing
    WS_GATEWAY <--> CognitiveEngines
    CognitiveEngines <--> GL_LIVE
    CognitiveEngines <--> GV_VISION
    CognitiveEngines <--> PG_VECTOR

    %% Downlinks to Glasses
    CognitiveEngines -->|Student Chip + Heatmap + Alert| WS_GATEWAY
    CognitiveEngines -->|Calm Biofeedback Whisper| WS_GATEWAY
    WS_GATEWAY -->|High-Contrast Peek Overlay| HUD
    WS_GATEWAY -->|Directional Whisper Audio| SPK

    %% Data Pipeline & Storage
    WS_GATEWAY --> DATA_FACTORY
    DATA_FACTORY --> MEDIA_STORE
    DATA_FACTORY --> PG_VECTOR
    CognitiveEngines --> InstitutionalEngines
    InstitutionalEngines --> PG_VECTOR

    %% Web UI
    RAG_PREP --> PG_VECTOR
    PG_VECTOR --> RECTOR_DASH
    DATA_FACTORY --> DATASET_EXP
```

---

## 3. ASOSIY INNOVATSION SUBSISTEMALAR (SUBSYSTEM SPECIFICATIONS)

### 3.1. "Xotira Superkuchi" va Shaxsiy Yondashuv (Student Recognition Subsystem)
* **Qanday ishlaydi:** Ko‘zoynak kamerasi o‘qituvchi ma’lum bir talabaga qaraganda uning yuzini kadr ichidan ajratib (face crop), bazadagi talabalar vektorlari bilan solishtiradi.
* **Ko‘zoynak HUD dagi ma’lumot:** O‘qituvchi ko‘z oldida ixcham va shaffof nishon (badge) paydo bo‘ladi:
  ```text
  ┌───────────────────────────────────────────────────────────┐
  │ 👤 Javohir Aliyev (DI-21) | GPA: 3.8                     │
  │ ⚠️ O‘tgan oraliqda qiynalgan: "B-Daraxtlarni muvozanatlash"│
  │ 💡 Tavsiya etilgan savol: "Ikkilik daraxt balandligi nima?"│
  └───────────────────────────────────────────────────────────┘
  ```
* **Pedagogik natija:** O‘qituvchi talabaga ismi bilan murojaat qiladi va uning individual darajasiga mos savol beradi.

---

### 3.2. Auditoriya Issiqlik Xaritasi (Classroom Spatial Attention Heatmap)
* **Fazoviy Panjara (Spatial Grid):** Auditoriya 6 ta sektorga ajratiladi:
  - `Old-Chap`, `Old-Markaz`, `Old-O‘ng`
  - `Orqa-Chap`, `Orqa-Markaz`, `Orqa-O‘ng`
* **Real-time Heatmap hisoblash:** Har bir sektordagi talabalarning yuz yo‘nalishi (nigohi) va emotsional faolligi alohida agregatsiya qilinadi.
* **HUD Ogohlantirish:** Agar biror sektor (masalan, `Orqa-O‘ng`) 5 daqiqadan ortiq 50% dan past faollik ko‘rsatsa:
  `📍 Diqqat: Orqa o‘ng qatorda zerikish 65%. O‘sha tomonga qarab yuring yoki savol bering!`

---

### 3.3. O‘qituvchi Stressi va Nutq Madaniyati Qo‘riqchisi (Biofeedback Guard)
* **Ovoz va Akustik Tahlil:** Mikrofon oqimidan o‘qituvchining ovoz balandligi (dB), intonatsiya piki va gapirish tezligi (WPM) doimiy kuzatiladi.
* **Asabiylashish / Charchoq indikatori:** O‘qituvchi ovozini haddan tashqari balandlatganda yoki asabiy intonatsiyaga o‘tganda tizim tashqi shovqin qilmasdan:
  - Ko‘zoynakka shaxsiy yumshoq whisper: `"Chuqur nafas oling, ohangni me’yorlashtiring"`;
  - HUD da tinchlantiruvchi ko‘k ramka va belgi (`🧘 O‘rtacha tempga qayting`).

---

### 3.4. Dars Ritmi va Kognitiv Dam Olish Datchigi (Brain-Break Engine)
* O‘quv psixologiyasiga ko‘ra, talabalar diqqati har 30–40 daqiqada keskin pasayadi.
* Tizim dars boshlanganidan keyin kognitiv yuklamani hisoblab boradi va 35-daqiqada:
  `☕ Darsning 35-daqiqasi: 3 daqiqalik qisqa interaktiv misol yoki hazil vaqti`.

---

### 3.5. Jonli Savol-Javob Maslahatchisi (Spontaneous Q&A Knowledge Whisper)
* Talaba o‘rtasidan o‘qituvchiga kutilmagan yoki murakkab ilmiy savol berilganda:
  1. Ko‘zoynak mikrofoni talabaning savolini yozib oladi;
  2. RAG va Gemini ilmiy ma’lumotlar bazasidan 1.5 soniya ichida eng to‘g‘ri ilmiy faktlarni ajratadi;
  3. O‘qituvchining qulog‘iga 2–3 ta kalit fakt pichirlanadi va HUD da qisqa tezislar ko‘rinadi.

---

### 3.6. Universitet Uchun Ob’ektiv Sifat Standarti (Institutional Quality Rating)
OTM ma’muriyati (Rektorat, Ta’lim sifatini nazorat qilish bo‘limi) uchun 100% ob’ektiv, inson omilisiz shakllanuvchi **Pedagogik Sifat Indeksi (0–100%)**:

$$\text{Quality Score} = (0.30 \times \text{Adherence}) + (0.25 \times \text{Tone}) + (0.30 \times \text{Engagement}) + (0.15 \times \text{Progress})$$

1. **Topic Adherence (30%):** Dars mavzusiga va sillabusga sodiqlik (mavzudan chetlashmaslik);
2. **Pedagogical Tone & Ethics (25%):** Nutq madaniyati, muloqot odobi, asabiylashmaslik;
3. **Classroom Engagement (30%):** Auditoriyaning darsdagi diqqati va faolligi;
4. **Student Progress (15%):** Dars davomidagi savol-javoblar va talabalar tushunish darajasining ijobiy o‘zgarishi.

---

### 3.7. Sillabusni Avtomatik Yangilash Tizimi (Curriculum Auto-Refinement)
* Agar fakultetdagi 15 ta guruhda ham darsning aynan bitta mavzusida (masalan, "Kriptografik xesh-funksiyalar") talabalarda tushunmovchilik 50% dan oshsa:
* Tizim kafedra mudiriga rasmiy taklifnoma generatsiya qiladi:  
  `"Hurmatli kafedra mudiri, 4-mavzu tushuntirilishida barcha guruhlarda tushunmovchilik yuqori bo‘lmoqda. O‘quv dasturiga qo‘shimcha 2 soat amaliy mashg‘ulot kiritish tavsiya etiladi."`

---

### 3.8. Gologramma HUD: "Gaze-Activated Peek" Dizayni (INMO Air 3 UX)
* **Muammo:** O‘qituvchi dars vaqtida ekrandagi doimiy yozuvlardan chalg‘imasligi kerak.
* **Yechim (Peek Mode):**
  - O‘qituvchi auditoriyaga to‘g‘ri qarab turganda displey **100% shaffof (ko‘rinmas)** bo‘ladi;
  - O‘qituvchi ko‘zini yuqori o‘ng burchakka qaratgandagina (yoki ko‘zoynak sensoriga barmoq tekkizganda) kerakli kalit so‘zlar va reja yorishib ko‘rinadi.

---

### 3.9. Milliy AI Modellar Uchun Dataset Fabrikasi (National AI Moat)
Har bir o‘tkazilgan darsdan quyidagi datasetlar doimiy jamg‘ariladi:
1. **RealTeach-UzSTT:** O‘zbek tilidagi ilmiy-texnik atamalar bilan boyitilgan audio-matn korpusi (Whisper fine-tuning);
2. **RealTeach-Affect:** O‘zbekiston OTM auditoriyalari sharoitidagi yuz ifodalari va talabalar holati korpusi (Vision model fine-tuning);
3. **Format:** HuggingFace `datasets` bilan 100% mos `manifest.jsonl`, audio WAV/FLAC va rasmlar WebP.
