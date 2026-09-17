# REALTEACH AI
## OTM professor-o‘qituvchilari va talabalarining ish samaradorligini oshiruvchi multimodal AI Agent Platformasi

---

# 0. SENING ASOSIY VAZIFANG

Sen senior software architect, AI engineer, backend engineer, frontend engineer, Android engineer va DevOps engineer sifatida ishlaysan.

Senga berilgan loyiha:

> **RealTeach AI — Oliy ta’lim tashkilotlari professor-o‘qituvchilari va talabalarining ish samaradorligini oshiruvchi multimodal AI Agent Platformasi.**
> 
> **LOYIHANING ASOSIY YURAGI (CORE MVP PRIORITY): Smart Glasses orqali dars jarayonini real-time tahlil qilish (Lesson Intelligence) va o‘qituvchiga aqlli HUD/Gologramma yordamchi (Copilot) taqdim etish.**

Sening birinchi darajali (Phase 1 / MVP) vazifang — quyidagi asosiy o‘zakni ishlab chiqish:

- **INMO Air 3 Gologramma/HUD Asistenti (Gaze-Activated Peek Mode):** Dars rejasi, kalit so‘zlar/tezislar, slayd eslatmalari va faqat nigoh yuqoriga qaralganda uyg‘onuvchi shaffof HUD interfeysi;
- **"Xotira Superkuchi" — Talabalarni Tanish va Mos Savol (Student Context Engine):** O‘qituvchi talabaga qaraganida uning ismi, GPA si, qaysi mavzuda qiynalganligi va unga berish mumkin bo‘lgan individual savol eslatmasi;
- **Auditoriya Fazoviy Issiqlik Xaritasi (Spatial Classroom Heatmap):** Sinfni 6 ta sektorga bo‘lib, qaysi qatorda (orqa-o‘ng, o‘rta) diqqat yoki zerikish ko‘proqligini aniqlash va o‘qituvchini o‘sha tomonga yo‘naltirish;
- **O‘qituvchi Stressi va Nutq Madaniyati Qo‘riqchisi (Biofeedback Guard):** Ovoz tarangligi va asabiylashishni sezib, shaxsiy karnayga "Nafas oling, ohangni yumshating" deb pichirlash;
- **Jonli Savol-Javob Maslahatchisi (Spontaneous Q&A Whisper):** Talabaning kutilmagan savoliga javob berish uchun 1.5 soniyada ilmiy faktlar tezisini pichirlash;
- **Dars Ritmi va Dam Olish Datchigi (Brain-Break Engine):** 35-daqiqadagi kognitiv charchoqni yengish uchun interaktiv pauza eslatmasi;
- **Sohaga Doirlik va Drift Tahlili (Syllabus Drift Engine):** Dars mavzusiga muvofiqlik indeksi va chetlashilgan daqiqalar xaritasi;
- **OTM Rektorati Uchun Ob’ektiv Sifat Standarti (Institutional Quality Rating):** Topic Adherence (30%), Tone/Ethics (25%), Engagement (30%) va Progress (15%) bo‘yicha 100% xolisona avtomatik baho;
- **Milliy Dataset Fabrikasi (National AI Moat):** Whisper va LLaVA modellarini o‘zbekcha ilmiy-pedagogik tilda fine-tune qilish uchun audio (RealTeach-UzSTT) va yuz kadrlari (RealTeach-Affect) arxivini to‘plab borish.

---

# 1. MUHIM CHEKLOVLAR

Quyidagi talablar qat’iy.

## 1.1. LOCAL LLM ISHLATMA

Local LLM ishlatilmasin.

Ollama, llama.cpp, vLLM yoki boshqa local inference MVP uchun kerak emas.

Barcha AI inference cloud API orqali bajariladi.

Asosiy AI provider:

> **Google Gemini API / Gemini Live API**

Model nomlari hardcode qilinmasin.

Environment/config orqali boshqarilsin.

---

# 2. GEMINI LIVE API

Real-time voice va multimodal interaction uchun Gemini Live API ishlat.

Gemini Live API WebSocket asosida ishlaydi.

Audio:

- input: PCM 16-bit
- 16 kHz
- mono
- low-latency chunks
- tavsiya etilgan chunk size: 20–40 ms

Output:

- Gemini native audio
- output audio 24 kHz

Gemini Live API audio, video va text input hamda audio/text outputni qo‘llaydi.

Ephemeral tokenlar client-side Live API ulanishi uchun ishlatiladi.

---

# 3. API KEY SECURITY

Gemini API key hech qachon:

- Android APK ichida;
- smart glasses application ichida;
- web frontend ichida;
- public JavaScript ichida

saqlanmasin.

Backend environment:

```env
GEMINI_API_KEY=
```

bo‘ladi.

Client:

```text
Client
  ↓
RealTeach Backend
  ↓
request ephemeral token
  ↓
Gemini Auth Token Service
  ↓
short-lived token
  ↓
Client
  ↓
Gemini Live WebSocket
```

Ephemeral tokenni backend autentifikatsiya qilingan foydalanuvchiga beradi.

Token imkon qadar:

- short-lived;
- single-use;
- model/config constrained

bo‘lsin.

Gemini ephemeral tokenlar Live API uchun ishlatiladi.

---

# 4. ASOSIY MAHSULOT G‘OYASI

RealTeach AI oddiy chatbot emas.

Oddiy chatbot:

```text
User
 ↓
Question
 ↓
Answer
```

RealTeach AI:

```text
User
 ↓
Context
 ↓
Intent detection
 ↓
Agent selection
 ↓
Knowledge retrieval
 ↓
Tool execution
 ↓
AI reasoning
 ↓
Action
 ↓
Result
 ↓
Analytics
 ↓
Feedback
```

Asosiy prinsip:

> **AI faqat javob bermaydi — ishni bajarishga yordam beradi.**

---

# 5. ASOSIY FOYDALANUVCHILAR

## PROFESSOR

Professor quyidagilarga ega:

- AI Teaching Copilot
- Lesson Planner
- Lesson Intelligence
- Assessment Agent
- Student Analytics
- Productivity Agent
- Research Assistant
- Material Generator
- Quiz Generator
- Assignment Generator
- Report Generator
- Voice Assistant
- Smart Glass Assistant

---

## STUDENT

Student:

- Personal AI Tutor
- Course Assistant
- Assignment Assistant
- Study Planner
- Knowledge Assistant
- Quiz Assistant
- Progress Analytics
- Voice AI Assistant

dan foydalanadi.

---

## ADMIN

Admin:

- university analytics
- professor activity
- student activity
- AI usage
- productivity analytics
- course analytics
- system monitoring

ni ko‘radi.

---

# 6. ASOSIY ARXITEKTURA

Quyidagi arxitekturani implement qil:

```text
                         ┌──────────────────────┐
                         │      WEB CLIENT      │
                         │   Next.js / React     │
                         └──────────┬───────────┘
                                    │
                         ┌──────────▼───────────┐
                         │    ANDROID APP       │
                         │      Kotlin          │
                         └──────────┬───────────┘
                                    │
                         ┌──────────▼───────────┐
                         │     SMART GLASSES    │
                         │  Android + Camera    │
                         │  Mic + Speaker       │
                         │  Display             │
                         └──────────┬───────────┘
                                    │
                                    │ HTTPS
                                    │ WebSocket
                                    ▼
                         ┌──────────────────────┐
                         │     API GATEWAY      │
                         │       NestJS         │
                         └──────────┬───────────┘
                                    │
                ┌───────────────────┼────────────────────┐
                │                   │                    │
                ▼                   ▼                    ▼
        ┌──────────────┐   ┌────────────────┐   ┌───────────────┐
        │ AUTH / RBAC  │   │ AGENT SYSTEM   │   │ PRODUCTIVITY  │
        └──────────────┘   └───────┬────────┘   │   ANALYTICS   │
                                   │             └───────────────┘
                                   │
                         ┌─────────▼─────────┐
                         │ AGENT ORCHESTRATOR│
                         └─────────┬─────────┘
                                   │
           ┌───────────────────────┼────────────────────────┐
           │                       │                        │
           ▼                       ▼                        ▼
   ┌───────────────┐      ┌───────────────┐       ┌──────────────┐
   │ PROFESSOR     │      │ STUDENT       │       │ ADMIN        │
   │ AGENT         │      │ AGENT         │       │ AGENT        │
   └───────┬───────┘      └───────┬───────┘       └──────┬───────┘
           │                       │                      │
           └───────────────────────┼──────────────────────┘
                                   │
                         ┌─────────▼──────────┐
                         │   TOOL EXECUTION   │
                         └─────────┬──────────┘
                                   │
              ┌────────────────────┼─────────────────────┐
              │                    │                     │
              ▼                    ▼                     ▼
       ┌────────────┐      ┌──────────────┐      ┌──────────────┐
       │ RAG TOOLS  │      │ DATA TOOLS   │      │ ACTION TOOLS │
       └─────┬──────┘      └──────┬───────┘      └──────┬───────┘
             │                    │                     │
             └────────────────────┼─────────────────────┘
                                  │
                        ┌─────────▼──────────┐
                        │    AI GATEWAY      │
                        └─────────┬──────────┘
                                  │
                         ┌────────▼─────────┐
                         │ GEMINI API       │
                         │ GEMINI LIVE API  │
                         └──────────────────┘

                         DATA LAYER
                              │
                ┌─────────────┼──────────────┐
                ▼             ▼              ▼
          PostgreSQL      pgvector         Redis
```

---

# 7. TEXNOLOGIYALAR

## Backend

Use:

- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM
- pgvector
- Redis
- WebSocket
- JWT
- RBAC
- Swagger/OpenAPI
- Zod yoki class-validator
- structured logging

---

# 8. FRONTEND

Use:

- Next.js
- TypeScript
- App Router
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Zustand yoki kerak bo‘lsa Redux Toolkit
- WebSocket client

Dashboard professional bo‘lsin.

Mobile responsive bo‘lsin.

---

# 9. ANDROID MOBILE APP

Native Android:

- Kotlin
- Jetpack Compose
- Android Architecture Components
- Coroutines
- Flow
- CameraX
- AudioRecord
- AudioTrack
- WebSocket
- secure token storage

Architecture:

```text
UI
 ↓
ViewModel
 ↓
UseCases
 ↓
Repositories
 ↓
API / Gemini Live
```

---

# 10. SMART GLASSES

Smart glasses Android asosida ishlaydi.

Uchta asosiy input:

```text
Microphone
Camera
Touch/Button
```

uchta asosiy output:

```text
Speaker
Display
Haptic/button feedback agar mavjud bo‘lsa
```

Smart glasses application Android application sifatida ishlab chiqilsin.

Agar glasses mavjud bo‘lgan Android SDK yoki hardware SDK bo‘lsa, abstraction layer orqali integratsiya qil.

Hardware-specific kodni butun applicationga tarqatma.

Masalan:

```text
GlassHardware
 ├── CameraProvider
 ├── MicrophoneProvider
 ├── SpeakerProvider
 ├── DisplayProvider
 └── ButtonProvider
```

---

# 11. SMART GLASSESDA DOIMIY LISTENING

Bu MVPning majburiy funksiyasi.

Professor dars vaqtida microphone doimiy ravishda listening mode'da bo‘lishi kerak.

Lekin bu:

> microphone recordingni doimiy serverga saqlash

degani emas.

Default:

```text
Mic
 ↓
Realtime audio buffer
 ↓
Gemini Live
```

Audio permanent storage qilinmasin.

Faqat lesson session uchun zarur transcript/metadata saqlansin.

---

# 12. VOICE ACTIVITY

Gemini Live API real-time voice interaction uchun ishlatiladi.

Professor gapiradi:

```text
MIC
 ↓
PCM 16kHz
 ↓
Gemini Live
 ↓
AI
 ↓
Audio response
 ↓
Speaker
```

Professor AI javob berayotgan paytda gapirsa:

```text
Professor speaks
       ↓
BARGE-IN
       ↓
Stop AI audio
       ↓
Clear output buffer
       ↓
Process new user speech
```

Model interruption event yuborsa, client buffered audio'ni darhol tozalashi kerak.

---

# 13. "ALWAYS LISTENING" REJIMI

Smart glassesda uchta rejim bo‘lsin:

### MODE 1 — ACTIVE

Doimiy voice interaction.

```text
Listening → AI → Listening
```

### MODE 2 — LESSON

Dars monitoring rejimi.

AI:

- transcript
- topic detection
- questions
- key concepts
- lesson events

ni yig‘adi.

### MODE 3 — PRIVACY

Mic + camera vaqtincha o‘chiriladi.

UI:

```text
🔴 PRIVACY MODE
Microphone OFF
Camera OFF
```

---

# 14. WAKE WORD

MVPda ikki xil interaction qo‘llab-quvvatla:

### Continuous mode

Professor gapiradi va AI context asosida javob beradi.

### Explicit mode

Masalan:

```text
"RealTeach..."
```

wake phrase.

Wake-word implementation hardwarega bog‘liq bo‘lsa abstraction qiling.

Wake-word bo‘lmasa:

```text
button press
```

orqali AI interactionni boshlash mumkin.

---

# 15. SMART GLASSES DISPLAY VA GOLOGRAMMA / HUD ASISTENTI

Bu tizimning asosiy interfeyslaridan biri.

Smart glasses displeyida o‘qituvchi uchun real-time "Gologramma/HUD Ko‘makchi" faoliyat yuritadi:

### 15.1. Dars Rejasi HUD (Dynamic Lesson Plan Tracker)
- Dars bosqichlari ko‘rinib turadi (1. Kirish [o‘tildi] → 2. Yangi mavzu tushuntirish [joriy] → 3. Amaliy misol → 4. Xulosa/Savol-javob);
- Rejadagi vaqt va sarflangan daqiqalar (masalan: `Mavzu: B-Daraxtlar | Qadam 2/4 | 18/45 daqiqa`);
- O‘qituvchi rejadagi vaqtdan orqada qolsa yoki shoshilsa yumshoq vizual ishora beriladi.

### 15.2. Kalit So‘zlar va Tezislar (Keywords & Flash Prompts)
- O‘qituvchi ma’ruza qilayotgan vaqtda mavzuga oid asosiy ilmiy atamalar, ta’riflar, formulalar va sanalar ko‘zgu burchagida avtomatik chiqib turadi;
- O‘qituvchi so‘zdan to‘xtab qolsa yoki yangi atamaga o‘tsa, kontekstga mos kalit tezislar paydo bo‘ladi.

### 15.3. Taqdimot va Slayd Ko‘makchisi (Slide Companion & Cheat Sheet)
- Proyektor/ekrandagi slayd bilan sinxronlashgan holda o‘qituvchiga dars matni bo‘yicha eslatmalar ("cheat sheet") ko‘rinadi;
- Slayddan keyingi o‘tilishi kerak bo‘lgan asosiy nuqta va talabalarga beriladigan savollar tavsiya qilinadi.

### 15.4. Tezkor Pedagogik Signallar (Real-time HUD Alerts)
- Auditoriyada diqqat pasaysa: `⚡ Faollik pasaydi: Savol-javob o‘tkazing`;
- Mavzudan uzoqlashganda: `⚠️ Mavzuga qaytish: "Normalizatsiya"`;
- Talabalarda tushunmovchilik: `❓ 40% talabada tushunmovchilik: Misol keltiring`.

---

# 16. TEXT VA HUD OVERLAY

Smart Glasses ekrani arxitekturasi:

```text
┌────────────────────────────────────────────────────────┐
│ [Reja: 2/4] B-Daraxtlar (18-daq)   |  🔋 85%  ● LIVE    │
├────────────────────────────────────────────────────────┤
│                                                        │
│  🔑 Kalit so‘z: "Balanslash, Qidiruv O(log N)"         │
│                                                        │
│  HUD Whisper:                                          │
│  "B-Daraxtning ikkilik daraxtdan farqini eslating..."  │
│                                                        │
│  Auditoriya holati: 🟢 78% Faol / 15% Diqqat           │
└────────────────────────────────────────────────────────┘
```

Talablar:
- Matnlar 1–3 qatordan oshmasin, ko‘zni charchatmaydigan font;
- Yuqori kontrast (High-contrast HUD: qora/shaffof fonda yashil/oq matn);
- O‘qituvchining ko‘rish maydonini to‘sib qo‘ymaslik (periferik ko‘rish burchagida joylashish).

---

# 17. SMART GLASSES KAMERA VA AUDITORIYA ANALITIKASI

Kamera faqat oddiy rasm olish uchun emas, balki **dars sifatini va auditoriya reaksiyasini vizual monitoring qilish** uchun ishlaydi:

1. **Davriy Frame Sampling (Periodic Sampling):**
   - Batareya va tarmoqni tejash uchun doimiy video stream o‘rniga har 10–15 soniyada bitta yuqori aniqlikdagi kadr olinadi va Gemini Vision API ga uzatiladi.
2. **Talabalar Kayfiyati va Faolligi Analizi (Student Emotion & Engagement Index):**
   - Talabalarning yuz ifodalari va bosh harakatlari:
     - **Qiziqish va diqqat (Engaged / Focused):** O‘qituvchiga/doskaga qarab turgan talabalar ulushi;
     - **Zerikish va charchoq (Bored / Fatigued / Drowsy):** Ko‘zini pastga qaratgan, partaga suyangan, chalg‘iganlar;
     - **Tushunmovchilik (Confused / Puzzled):** Qoshlarini chimirgan, ikkilangan ifodalar;
     - **Ijobiy/Faol (Positive / Collaborative):** Jilmayish, qo‘l ko‘tarish, darsda faol ishtirok.
3. **Dars Qiziqarliligi va Talabalar Kayfiyati Korrelyatsiyasi:**
   - Dars mazmuni bilan talabalar kayfiyati to‘g‘ridan-to‘g‘ri bog‘lanadi (masalan: O‘qituvchi hayotiy keys yoki interaktiv savol bergan vaqtda auditoriya faolligi 30% dan 85% ga ko‘tarilishi qayd etiladi).
4. **O‘qituvchining Nigohi Fokusi (Teacher Gaze Tracking):**
   - O‘qituvchi qayerga qarayapti: doskaga, slaydlarga, auditoriyaning markaziga, chetiga yoki tashqariga? O‘qituvchining talabalar bilan vizual kontakti (Eye contact score) foizlarda hisoblanadi.

---

# 18. KAMERA YORDAMIDAGI BOSHQA USE CASELAR

### OCR va Doska Tahlili
- Professor doskaga yozgan matn yoki formulalarni ko‘zoynak kamerasidan o‘qib oladi va dars transkriptiga kiritadi.

### Kod va Slayd Xatolarini Aniqlash
- Professor proyektordagi kod yoki diagrammaga qarab:
  > "Bu kodda xato bormi?"
  desa, AI real-time xatoni topib ko‘zoynakda ko‘rsatadi.

### Hujjat va Metodik Qo‘llanma Tushuntirish
- Partadagi kitob yoki chizmani ko‘rsatib, talabalarga tushuntirish uchun tezkor faktlarni olish.

---

# 19. LESSON SESSION

Professor ko‘zoynak orqali ovoz bilan yoki dasturdan darsni boshlaydi:
> "Start lesson" / "Darsni boshlash"

Backendda `LessonSession` ochiladi:
- id, professorId, courseId, groupId, startedAt;
- Rejalashtirilgan mavzu (Syllabus topic);
- Real-time holat: `ACTIVE_IN_PROGRESS`.

---

# 20. LESSON DATA OQIMI (SESSION STREAMING)

Dars davomida quyidagi oqimlar parallel saqlanadi va tahlil qilinadi:

```text
O‘qituvchi Mikrofoni ──► Live Transkript (O‘zbek tili)
                         ├── Mazmun tahlili (Sohaga doirlik / Drift)
                         └── Nutq ohangi & pedagogik etika

Ko‘zoynak Kamerasi  ──► 10-15s Kadrlar
                         ├── O‘qituvchi nigohi (Gaze tracking)
                         └── Talabalar kayfiyati & diqqati (Engagement index)

Smart Glasses HUD    ◄── Dars rejasi, kalit so‘zlar, slayd eslatmalari va ogohlantirishlar
```

---

# 21. LESSON CHUQUR PEDAGOGIK TAHLILI (DEEP LESSON INTELLIGENCE)

Dars tugashi bilan quyidagi ko‘p o‘lchamli tahlil generatsiya qilinadi:

### 21.1. Sohaga Doirlik va Mavzudan Chetlashish (Subject / Syllabus Drift Detection)
- O‘qituvchining nutqi rejalashtirilgan sillabus va dars mavzusiga qanchalik mos keldi?
- **Mavzuga muvofiqlik indeksi (Topic Adherence %):** Masalan, 88% dars mavzusi bo‘yicha, 12% tashqi mavzularga chetlashish;
- Chetlashilgan daqiqalar va mavzular aniq ko‘rsatiladi (masalan: "14-dan 22-daqiqagacha shaxsiy hayotiy voqea aytildi").

### 21.2. O‘qituvchi Dars O‘tish Ohangi (Vocal Dynamics & Pedagogical Tone)
- **Ohang turi:** Monoton, jonli, shijoatli, tushkun, haddan tashqari tez yoki past;
- **Nutq tezligi:** Daqiqasiga so‘zlar soni (ideal pedagogik temp 110–140 so‘z/daq);
- **Talabalar bilan muloqot ohangi:** Samimiy, tushuntiruvchi, rag‘batlantiruvchi, qat’iy, agressiv/asabiy yoki befarq. Talabalarni kamsituvchi yoki pedagogik etikaga zid so‘zlar/ohanglar avtomatik bayon qilinadi.

### 21.3. Talabalar Emotsiyasi va Auditoriya Qiziqishi Grafigi
- Darsning har bir daqiqasi bo‘yicha talabalarning o‘rtacha emotsional holati:
  - 0–15 daqiqa: 85% diqqat (Mavzuga kirish);
  - 15–35 daqiqa: 45% diqqat, 35% zerikish (Monoton nazariya);
  - 35–60 daqiqa: 90% faollik (Savol-javob va amaliy keys);
- O‘qituvchi o‘tgan metodlar bilan talabalar kayfiyati o‘rtasidagi bog‘liqlik aniqlanadi.

### 21.4. Yakuniy Tavsiyalar va Yaxshilash Rejasi (Pedagogical Recommendations)
- O‘qituvchiga darsni yaxshilash bo‘yicha 3 ta asosiy maslahat (masalan: "Nazariyani 15 daqiqadan oshirmaslik", "Auditoriya bilan ko‘proq ko‘z kontakti o‘rnatish", "Mavzudan chetlashishni kamaytirish").

---

# 22. PRODUCTIVITY ENGINE

Productivity Engine quyidagilarni o‘lchaydi:

```text
Lesson preparation
Assessment preparation
Report generation
Material creation
Student communication
Administrative work
Research
```

AI takroriy ishlarni aniqlaydi.

Masalan:

```text
Professor spent:
45 min preparing quiz

AI can automate:
question generation
answer generation
difficulty classification
formatting
```

---

# 23. PRODUCTIVITY INSIGHTS

Professor dashboard:

```text
THIS WEEK

Lesson preparation
4h 20m

Assessment
2h 10m

Reports
1h 40m

Student communication
2h
```

AI:

```text
AUTOMATION OPPORTUNITIES

Quiz generation
High

Report generation
High

Lesson material preparation
Medium
```

---

# 24. STUDENT AGENT

Student:

> "Normalizationni tushunmadim."

Agent:

1. student profile;
2. course;
3. current topic;
4. previous performance;
5. course material

dan context oladi.

Keyin personalized explanation beradi.

---

# 25. STUDENT PROGRESS

Student:

```text
Course
 ↓
Topics
 ↓
Mastery
 ↓
Weak areas
 ↓
Recommendations
```

Example:

```text
Databases

SQL          87%
Normalization 52%
Indexes       74%
Transactions  69%
```

AI:

> "Sizga keyingi o‘rganish uchun Normalization bo‘yicha reinforcement tavsiya qilinadi."

---

# 26. AGENT ORCHESTRATOR

Agent Orchestrator quyidagi vazifalarni bajaradi:

```text
Intent detection
Role detection
Context loading
Agent selection
Tool selection
Tool execution
AI call
Action execution
Response formatting
Audit logging
```

---

# 27. AGENTLAR

Implement:

```text
ProfessorAgent
StudentAgent
AdminAgent
LessonAgent
AssessmentAgent
ProductivityAgent
KnowledgeAgent
GlassAgent
```

Lekin MVPda bularni alohida deployment qilma.

Bular modular application ichida bo‘lsin.

---

# 28. TOOLS

Agent quyidagi toolsga ega bo‘lsin:

```text
get_user_context()
get_course()
get_lesson()
get_syllabus()
get_students()
get_attendance()
get_assessment_results()
get_student_progress()
search_knowledge()
search_course_materials()

create_lesson_plan()
create_quiz()
create_assignment()
create_explanation()
create_report()

analyze_lesson()
analyze_productivity()

publish_assignment()
send_notification()

create_productivity_task()
```

Har bir tool:

- typed input;
- typed output;
- authorization;
- validation;
- logging

ga ega bo‘lsin.

---

# 29. AI TOOL SECURITY

LLMga to‘g‘ridan-to‘g‘ri SQL execution bermang.

Noto‘g‘ri:

```text
LLM → SQL → Database
```

To‘g‘ri:

```text
LLM
 ↓
Typed Tool
 ↓
Authorization
 ↓
Service
 ↓
Database
```

---

# 30. RAG

Knowledge Base:

```text
University documents
Faculty documents
Course syllabus
Lecture notes
Books
Methodical materials
Professor materials
```

Pipeline:

```text
Document
 ↓
Parser
 ↓
Chunk
 ↓
Embedding
 ↓
pgvector
```

Query:

```text
User question
 ↓
Embedding
 ↓
Vector search
 ↓
Top relevant chunks
 ↓
LLM
```

RAG source citationni qo‘llab-quvvatla.

AI:

```text
Source:
Database Systems — Week 4
Page 17
```

ko‘rsatishi mumkin.

---

# 31. DATABASE

PostgreSQL ishlat.

Asosiy tables:

```text
users
roles
permissions

universities
faculties
departments

courses
course_members
groups

students
professors

lessons
lesson_sessions
lesson_transcripts
lesson_events
lesson_analyses

assignments
assignment_submissions

assessments
assessment_questions
assessment_results

student_progress

documents
document_chunks
embeddings

ai_sessions
ai_messages
agent_runs
tool_calls

productivity_events
productivity_insights

glass_devices
glass_sessions

notifications

audit_logs
```

Foreign keys va indexes to‘g‘ri qo‘yilsin.

---

# 32. AI SESSION

AI conversation:

```text
ai_sessions
```

ichida:

```text
id
userId
role
agentType
context
startedAt
endedAt
status
```

bo‘lsin.

---

# 33. AGENT RUN LOGGING

Har bir agent execution:

```text
agent_runs
```

ga yozilsin.

Masalan:

```text
agent
intent
userId
sessionId
toolsUsed
latency
status
error
createdAt
```

Bu debugging uchun majburiy.

---

# 34. TOOL CALL LOGGING

Har tool call:

```text
tool_calls
```

ga yozilsin.

Saqlansin:

```text
toolName
arguments
resultSummary
duration
status
userId
agentRunId
```

Sensitive data log qilinmasin.

---

# 35. API STRUCTURE

NestJS modules:

```text
auth
users
universities
faculties
courses
lessons
students
assessments
assignments
documents
rag
ai
agents
productivity
glasses
notifications
analytics
admin
```

---

# 36. API ENDPOINTS

Implement at minimum:

```http
POST /auth/login
POST /auth/register
POST /auth/refresh

GET /me

GET /courses
GET /courses/:id

GET /lessons
POST /lessons
POST /lessons/:id/start
POST /lessons/:id/end
GET /lessons/:id/analysis

GET /students/:id/progress
GET /students/:id/analytics

POST /assignments
GET /assignments
POST /assignments/:id/submit

POST /assessments
GET /assessments/:id/results

POST /documents
POST /documents/:id/index

POST /rag/search

POST /ai/chat

POST /ai/ephemeral-token

GET /productivity/overview
GET /productivity/insights

POST /glasses/register
POST /glasses/ephemeral-token
GET /glasses/sessions

GET /analytics/dashboard
```

---

# 37. GEMINI LIVE TOKEN ENDPOINT

Implement:

```http
POST /ai/live/token
```

Authentication:

```text
JWT required
```

Backend:

1. validate user;
2. validate device;
3. validate role;
4. determine allowed model/config;
5. request Gemini ephemeral token;
6. return short-lived token.

Never return:

```text
GEMINI_API_KEY
```

---

# 38. EPHEMERAL TOKEN CONSTRAINT

Token yaratishda imkon qadar configuration lock qil.

Masalan:

```text
model
response modalities
session resumption
```

client tomonidan o‘zgartirilmasin.

Bu security uchun muhim.

---

# 39. GEMINI LIVE CONNECTION

Client:

```text
POST /ai/live/token
       ↓
ephemeral token
       ↓
Gemini Live WebSocket
```

Ephemeral token bilan Live API WebSocketga ulanish amalga oshiriladi.

Client-to-Gemini direct streaming ishlat.

Backend real-time audio/video streamni proxy qilishi shart emas.

Backend:

- authentication;
- token provisioning;
- persistent data;
- business tools;
- analytics

uchun ishlaydi.

---

# 40. GEMINI LIVE TOOL CALLING

Gemini tool/function calling ishlatishi mumkin.

Flow:

```text
User
 ↓
Gemini Live
 ↓
Tool Call
 ↓
RealTeach Tool Gateway
 ↓
Authorization
 ↓
Tool
 ↓
Result
 ↓
Gemini
 ↓
Audio/Text response
```

---

# 41. SMART GLASSES REAL-TIME FLOW

```text
                    SMART GLASSES

              ┌─────────────────────┐
              │      Microphone     │
              └──────────┬──────────┘
                         │
                    PCM 16kHz
                         │
                         ▼
                Gemini Live Session
                         │
                         ▼
                 AI processing
                         │
               ┌─────────┴─────────┐
               │                   │
               ▼                   ▼
             AUDIO                TEXT
               │                   │
               ▼                   ▼
            Speaker             Display
```

Camera:

```text
Camera
 ↓
Frame
 ↓
Gemini Live / Vision
 ↓
AI
```

---

# 42. SMART GLASSES UI STATES

Implement:

```text
IDLE

CONNECTING

LISTENING

THINKING

SPEAKING

INTERRUPTED

CAMERA_ACTIVE

PRIVACY

ERROR

RECONNECTING
```

Har bir state uchun UI bo‘lsin.

---

# 43. GLASSES DISPLAY EXAMPLE

Idle:

```text
REALTEACH AI

Ready

🎤 Tap to talk
```

Listening:

```text
REALTEACH AI

● Listening...

""
```

Thinking:

```text
REALTEACH AI

Thinking...
```

Speaking:

```text
REALTEACH AI

REST API — bu...

🔊 Speaking
```

Privacy:

```text
PRIVACY MODE

MIC OFF
CAMERA OFF
```

Error:

```text
Connection lost

Reconnecting...
```

---

# 44. DOIMIY AUDIO LISTENINGDA MUHIM TALABLAR

Audio loop yaratma.

Smart glasses speakeridan chiqqan AI audio microphone tomonidan qayta olinib:

```text
AI → Mic → AI → Mic
```

bo‘lib ketmasin.

Buning uchun:

- Android audio routing;
- echo cancellation;
- Acoustic Echo Cancellation;
- output ducking;
- playback-aware microphone;
- interruption handling

ishlat.

Agar hardware AEC mavjud bo‘lsa foydalan.

Software fallback ham bo‘lsin.

---

# 45. AUDIO PIPELINE

Input:

```text
Microphone
 ↓
AudioRecord
 ↓
PCM 16-bit
 ↓
16kHz
 ↓
20–40ms chunks
 ↓
Gemini Live
```

Output:

```text
Gemini audio
 ↓
PCM 24kHz
 ↓
AudioTrack
 ↓
Speaker
```

---

# 46. BACKGROUND AUDIO

Android OS cheklovlarini hisobga ol.

Agar kerak bo‘lsa:

```text
Foreground Service
```

ishlat.

Notification:

```text
RealTeach AI is active
Microphone: ON
Camera: OFF
```

foydalanuvchiga aniq ko‘rinsin.

Yashirin microphone ishlatilmasin.

---

# 47. BATTERY OPTIMIZATION

Smart glassesda:

- camera default OFF;
- low-frequency background operations;
- audio streaming optimized;
- no unnecessary polling;
- WebSocket reconnect backoff;
- frame rate adaptive

bo‘lsin.

---

# 48. CAMERA BATTERY MODE

Camera:

```text
OFF
```

default.

Interaction:

```text
"Look at this"
```

yoki button orqali:

```text
CAPTURE
```

qilinadi.

---

# 49. SESSION RESUMPTION

Gemini Live session uzoq darslar uchun session managementga ega bo‘lishi kerak.

Session uzilib qolsa:

```text
Live connection
 ↓
Disconnected
 ↓
Reconnect
 ↓
Resume session if possible
 ↓
Continue
```

Client avtomatik exponential backoff ishlatsin.

---

# 50. DARS 80 DAQIQA BO‘LSA

Bitta Live API sessionni butun 80 daqiqa davomida o‘zgarmas holda ochiq qoldirishga tayanma.

Gemini Live API session duration/model limitations mavjud.

Shuning uchun:

```text
Lesson Session
      │
      ├── Live Session 1
      ├── Live Session 2
      ├── Live Session 3
      └── ...
```

kabi session lifecycle architecture qil.

Context:

```text
Lesson Context
```

backend tomonidan saqlansin.

Session qayta ochilganda:

```text
Current topic
Recent transcript summary
User profile
Course context
Lesson state
```

qayta berilsin.

---

# 51. LONG LESSON CONTEXT

Butun transcriptni har safar Gemini'ga yuborma.

Pipeline:

```text
Live transcript
 ↓
Segment
 ↓
Summary
 ↓
Important facts
 ↓
Lesson context
```

Keyin yangi sessionga compact context ber.

---

# 52. LESSON TRANSCRIPT

Transcript:

```text
Professor:
...

Student:
...

AI:
...
```

speaker attribution imkon qadar qilinsin.

Agar MVPda faqat professor mic bo‘lsa:

```text
speaker = professor
```

deb belgila.

---

# 53. LESSON EVENTS

AI quyidagilarni event sifatida qayd qilishi mumkin:

```text
TOPIC_STARTED
TOPIC_CHANGED
QUESTION_DETECTED
EXAMPLE_GIVEN
EXPLANATION
PRACTICE_STARTED
SUMMARY
AI_ASSIST_REQUEST
```

---

# 54. FRONTEND DASHBOARD

Professor dashboard:

```text
┌──────────────────────────────────────────┐
│ Good morning, Professor                 │
├──────────────────────────────────────────┤
│                                          │
│ Today's lessons        2                 │
│ AI assistance          14 interactions   │
│ Productivity           + insights        │
│                                          │
├──────────────────────────────────────────┤
│ Current lesson                           │
│ Database Systems                         │
│                                          │
│ [ Start AI Lesson ]                      │
├──────────────────────────────────────────┤
│ Productivity Insights                   │
│                                          │
│ Assessment automation     High           │
│ Report automation         High           │
└──────────────────────────────────────────┘
```

---

# 55. PROFESSOR LESSON PAGE

Show:

```text
Lesson title
Course
Group
Duration
Live status
Transcript
AI interactions
Detected topics
Student questions
```

Real-time:

```text
● LIVE

Listening
Transcript
AI assistant
```

---

# 56. LESSON REPORT PAGE

After lesson:

```text
Lesson Intelligence

Coverage
Interaction
Topics
Questions
Weak concepts
Time distribution
Recommendations
Next actions
```

---

# 57. STUDENT DASHBOARD

```text
My Courses

Databases
87%

Algorithms
74%

Networking
62%
```

AI recommendation:

```text
Recommended:

Normalization reinforcement
Estimated time: 15 minutes
```

---

# 58. ADMIN DASHBOARD

Show:

```text
Active professors
Active students
Lessons
AI sessions
AI interactions
Productivity events
Automation opportunities
```

Charts.

---

# 59. AI CHAT UI

Professor:

```text
Ask RealTeach AI...
```

Input:

- text
- microphone
- camera
- file

AI:

- text
- voice
- citations
- actions

---

# 60. MULTIMODAL INPUT

AI request can contain:

```text
TEXT
AUDIO
IMAGE
DOCUMENT
CONTEXT
```

Example:

```text
Professor uploads PDF
+
speaks:
"Shu hujjat asosida quiz tayyorla"
```

Agent:

```text
PDF
 ↓
RAG
 ↓
Gemini
 ↓
Quiz
```

---

# 61. ACTION CONFIRMATION

Destructive/external actionlar uchun confirmation kerak.

Masalan:

```text
AI:
I created the assignment.

Publish to 2-B group?

[Cancel] [Publish]
```

Professor:

```text
"Publish"
```

Shundan keyin action bajariladi.

---

# 62. PRODUCTIVITY ACTIONS

Professor:

> "Bugungi dars bo‘yicha report yarat."

AI → create report.

Professor:

> "Talabalarga yubor."

AI:

```text
Confirmation required
```

Professor:

> "Yubor."

AI → notification.

---

# 63. NOTIFICATION SYSTEM

Implement:

- in-app notifications;
- push notification architecture;
- email-ready abstraction.

MVPda in-app notification yetarli.

---

# 64. AUTH

JWT:

```text
Access token
Refresh token
```

Password:

```text
Argon2 yoki bcrypt
```

RBAC:

```text
ADMIN
PROFESSOR
STUDENT
```

---

# 65. SECURITY

Implement:

- input validation;
- rate limiting;
- CORS;
- helmet;
- JWT rotation;
- refresh token hashing;
- password hashing;
- audit logs;
- permission checks;
- file type validation;
- upload size limit;
- secure headers;
- secrets in environment.

---

# 66. FILE UPLOAD

Document upload:

```text
PDF
DOCX
TXT
PPTX
```

MVPda.

Pipeline:

```text
Upload
 ↓
Validate
 ↓
Store
 ↓
Parse
 ↓
Chunk
 ↓
Embed
 ↓
pgvector
```

---

# 67. AI HALLUCINATION CONTROL

AI:

- RAG context bo‘lsa source ko‘rsatsin;
- no evidence bo‘lsa "aniq ma'lumot topilmadi" desin;
- university-specific factlarni uydirmasin;
- gradesni o‘zi o‘zgartirmasin;
- external actionsni authorizationdan o'tkazsin.

---

# 68. PROFESSOR AI SYSTEM PROMPT

Professor Agent:

```text
You are RealTeach AI Professor Copilot.

Your purpose is to improve the professor's productivity,
teaching workflow, lesson quality, and student support.

You must:
- use available course context;
- use university knowledge when relevant;
- distinguish facts from suggestions;
- never invent university data;
- use tools instead of guessing database information;
- ask for confirmation before external actions;
- produce concise answers for voice mode;
- produce detailed answers for dashboard mode;
- prioritize actionable recommendations.
```

---

# 69. GLASSES VOICE RESPONSE RULE

Smart glassesda javoblar uzun bo‘lmasin.

Voice mode:

```text
Maximum 1–3 short sentences
```

Agar javob uzun bo‘lsa:

```text
"Qisqacha aytaman..."
```

va keyin:

```text
"To‘liq ma'lumotni ilovada ko‘rishingiz mumkin."
```

Dashboard mode esa batafsil javob beradi.

---

# 70. VOICE + TEXT SIMULTANEOUS OUTPUT

Smart glasses:

```text
AI audio → speaker
AI text → display
```

ikkalasi parallel ishlasin.

Audio response:

```text
🔊
```

Text:

```text
AI:
REST API ...
```

---

# 71. VOICE COMMANDS

Support:

```text
"Start lesson"
"Stop lesson"
"Pause listening"
"Resume listening"
"Explain this"
"Look at this"
"Create quiz"
"Create lesson plan"
"Show my productivity"
"Summarize this"
"Repeat"
"Shorter"
"Longer"
"Stop"
```

---

# 72. CONTEXTUAL COMMANDS

Professor:

> "Buni tushuntir."

AI oldingi camera frame yoki current contextni ishlatadi.

Professor:

> "Quiz yarat."

AI current lesson topicni ishlatadi.

Professor:

> "Talabalarga yubor."

AI current assignmentni contextdan topadi.

---

# 73. "REPEAT" COMMAND

AI oxirgi voice responseni qayta aytsin.

```text
"Repeat"
```

---

# 74. "SHORTER"

```text
"Shorter"
```

AI oldingi javobni 1 sentencega qisqartirsin.

---

# 75. "SHOW MORE"

Glass:

```text
Show more
```

Mobil/web:

```text
Open detailed response
```

---

# 76. OFFLINE BEHAVIOR

Local LLM yo‘q.

Internet yo‘q bo‘lsa:

```text
OFFLINE
```

glass:

```text
Connection unavailable.
AI temporarily unavailable.
```

Basic UI ishlashi mumkin.

Cached lesson metadata saqlanishi mumkin.

AI inference offline qilinmasin.

---

# 77. ERROR HANDLING

Har layerda:

```text
timeout
retry
backoff
fallback
logging
user-friendly message
```

bo‘lsin.

Gemini timeout:

```text
Retry
```

Token expired:

```text
Request new ephemeral token
```

WebSocket disconnected:

```text
Reconnect
```

---

# 78. OBSERVABILITY

Implement:

```text
structured logs
request ID
user ID
agent run ID
AI session ID
tool call ID
latency
error code
```

Sensitive data log qilma.

---

# 79. HEALTH ENDPOINTS

Implement:

```http
GET /health
GET /health/live
GET /health/ready
```

Health check:

```text
Database
Redis
AI provider configuration
```

---

# 80. TESTING

Backend:

- unit tests;
- integration tests;
- e2e tests.

Test:

```text
Auth
RBAC
Agent
Tools
RAG
Lesson
Assessment
Productivity
Ephemeral token endpoint
```

Android:

- ViewModel tests;
- audio pipeline tests;
- state machine tests;
- WebSocket reconnection tests.

Frontend:

- component tests;
- API integration tests.

---

# 81. MOCK GEMINI MODE

Development uchun:

```env
AI_PROVIDER=gemini
```

production.

Testing:

```env
AI_PROVIDER=mock
```

Mock provider yarat.

Bu testlarni tezlashtiradi.

---

# 82. AI PROVIDER ABSTRACTION

Create:

```text
AIProvider
```

interface.

Masalan:

```text
generateText()
generateStructured()
createLiveSession()
createEmbedding()
analyzeImage()
```

Gemini implementation:

```text
GeminiProvider
```

bo‘lsin.

Keyinchalik provider almashtirish oson bo‘lsin.

---

# 83. ENVIRONMENT

Create:

```text
.env.example
```

with:

```env
NODE_ENV=
PORT=

DATABASE_URL=
REDIS_URL=

JWT_SECRET=
JWT_REFRESH_SECRET=

GEMINI_API_KEY=
GEMINI_LIVE_MODEL=
GEMINI_TEXT_MODEL=
GEMINI_EMBEDDING_MODEL=

STORAGE_ENDPOINT=
STORAGE_BUCKET=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=

WEB_URL=
ANDROID_APP_ID=
```

Secretlarni commit qilma.

---

# 84. PROJECT STRUCTURE

Recommended:

```text
realteach-ai/
│
├── backend/
│   ├── src/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── courses/
│   │   ├── lessons/
│   │   ├── students/
│   │   ├── assessments/
│   │   ├── assignments/
│   │   ├── documents/
│   │   ├── rag/
│   │   ├── ai/
│   │   ├── agents/
│   │   ├── productivity/
│   │   ├── glasses/
│   │   ├── analytics/
│   │   └── notifications/
│   │
│   └── test/
│
├── web/
│   ├── app/
│   ├── components/
│   ├── features/
│   ├── lib/
│   └── tests/
│
├── android/
│   ├── app/
│   ├── core/
│   ├── data/
│   ├── domain/
│   ├── feature/
│   └── glass/
│
├── docs/
│
└── README.md
```

---

# 85. DEVELOPMENT PHASES

Developmentni quyidagi ketma-ketlikda bajargin.

## PHASE 1 — Architecture

Avval:

- architecture;
- modules;
- database;
- API;
- AI flows

ni yoz.

Kod yozishni boshlashdan oldin `ARCHITECTURE.md` yarat.

---

# PHASE 2 — Backend foundation

Implement:

- NestJS;
- PostgreSQL;
- Prisma;
- Redis;
- auth;
- RBAC;
- Swagger;
- logging;
- validation;
- health checks.

---

# PHASE 3 — Database

Prisma schema yarat.

Migration.

Seed:

```text
1 university
2 faculties
3 professors
10 students
5 courses
5 lessons
sample assessments
sample productivity events
sample documents
```

---

# PHASE 4 — AI Gateway

Implement:

```text
AIProvider
GeminiProvider
```

Implement:

```text
POST /ai/live/token
POST /ai/chat
```

---

# PHASE 5 — Agent Orchestrator

Implement:

```text
AgentOrchestrator
ProfessorAgent
StudentAgent
ProductivityAgent
LessonAgent
```

Tool registry yarat.

---

# PHASE 6 — RAG

Implement:

```text
Document ingestion
Parsing
Chunking
Embeddings
pgvector search
Source citation
```

---

# PHASE 7 — Lesson Intelligence Engine (MVP Core)

Implement:

```text
LessonSession
LiveTranscript
TopicDriftDetector (Sohaga doirlik va chetlashishni aniqlash)
VocalToneAnalyzer (Dars ohangi va muloqot madaniyati)
TeacherGazeTracker (O‘qituvchi nigoh fokusi)
AudienceEmotionAnalyzer (Talabalar kayfiyati va faolligi)
LessonCorrelationEngine (Dars qiziqarliligi ↔ Talabalar emotsiyasi)
PedagogicalRecommendations
```

---

# PHASE 8 — Productivity & Real-time Alerts Engine

Implement:

```text
RealtimeHUDAlerts (Faollik pasayishi, chetlashish, tushunmovchilik signallari)
ProductivityEvent
TimeSavingsMetrics (Haqiqiy tejalgan vaqt)
AutomationOpportunity
```

---

# PHASE 9 — Professor & Lesson Analytics Web Portal (MVP Core)

Professor uchun dars tahlili paneli:
- Dars transkripti va mavzudan chetlashish daqiqalari xaritasi;
- Dars va muloqot ohangi bo‘yicha pedagogik baho;
- Talabalar kayfiyati va faolligi grafigi (daqiqa va mavzular kesimida);
- Yaxshilash bo‘yicha tavsiyalar.

*(Talabalar portali va kengaytirilgan admin boshqaruvi Phase 2 ga o‘tkaziladi).*

---

# PHASE 10 — Android Smart Glasses Core Client

Implement:

- Native Android / Glasses Application (Kotlin, Jetpack Compose);
- Gemini Live WebSocket Client (ephemeral token orqali to‘g‘ridan-to‘g‘ri streaming);
- AudioRecord (16kHz PCM low-latency mono) va AudioTrack (24kHz native audio);
- CameraX periodic sampling (har 10–15 soniyada 1 ta kadr);
- Gologramma / HUD Overlay (Reja, kalit so‘zlar, slayd maslahatlari).

---

# PHASE 11 — Smart Glasses Gologramma / HUD Assistant

Implement:

```text
GlassHUDManager
 ├── LessonPlanHUD (Dars bosqichi va vaqt indikatori)
 ├── KeywordsOverlay (Avtomatik kalit so‘zlar va formulalar)
 ├── SlideCompanion (Slayd bo‘yicha konspekt va eslatmalar)
 └── AlertWhisper (Auditoriya holati va pedagogik signallar)
```

---

# PHASE 12 — Real-time Audio Pipeline & Voice Tone Analysis

Implement:

```text
Microphone (PCM 16kHz)
 ├── Gemini Live Streaming (Real-time ovozli muloqot va AI Whisper)
 ├── Speech-to-Text Transkripsiya
 └── Vocal Dynamics Analyzer (Pitch, temp, monotonlik, muloqot ohangi)
```

Interruption:
- O‘qituvchi gap boshlaganda AI ovozi darhol to‘xtaydi (`AudioTrack.flush()`).

---

# PHASE 13 — Audience Vision Analytics (Kamera orqali auditoriya tahlili)

Implement:

```text
Periodic Frame Capture (har 10-15s)
 ↓
JPEG/WebP compression
 ↓
Gemini Vision / Face & Gaze Analytics
 ↓
{
  engaged_percentage,
  bored_percentage,
  confused_percentage,
  positive_percentage,
  teacher_gaze_focus: "students" | "board" | "slides" | "outside"
}
 ↓
Local HUD Alert (agar faollik keskin tushsa yoki tushunmovchilik oshsa)
```

---

# PHASE 14 — Dars Tugashi va Keng Qamrovli Pedagogik Tahlil

Implement:

```text
END LESSON
 ↓
Transkript + Audio Tone + Gaze + Audience Emotions birlashtirish
 ↓
Gemini Pedagogical Evaluator
 ↓
Natija:
- Topic Adherence Score (% va chetlashish zonalari)
- Pedagogical Tone Score (etika, temp, motivatsiya)
- Audience Engagement Correlation (% qiziqish o‘zgarishi)
- Keyingi dars uchun amaliy tavsiyalar
```

---

# PHASE 16 — Testing

Run:

```text
backend unit tests
backend e2e
frontend tests
Android tests
```

No critical test failure may remain.

---

# PHASE 17 — Production preparation

Implement:

- environment configuration;
- secure secrets;
- logging;
- health checks;
- database migrations;
- backup documentation;
- deployment documentation;
- monitoring documentation.

---

# 86. NO DOCKER REQUIREMENT

MVP Dockerga bog‘lanmasin.

Production installation:

```text
Node.js
PostgreSQL
Redis
Nginx
PM2 yoki systemd
```

orqali ishlashi mumkin.

Agar Docker optional documentation sifatida kerak bo‘lsa alohida yozilishi mumkin, lekin application Dockerga bog‘liq bo‘lmasin.

---

# 87. DEPLOYMENT

Backend:

```text
Ubuntu Server
Nginx
HTTPS
Node.js
PM2/systemd
PostgreSQL
Redis
```

Frontend:

```text
Next.js
```

Android:

```text
APK
```

Smart glasses:

```text
APK
```

---

# 88. HTTPS

Production:

```text
https://api.realteach...
https://app.realteach...
```

WebSocket:

```text
wss://...
```

bo‘lsin.

---

# 89. DEMO DATA

Seed data orqali butun demo ishlasin.

Demo professor:

```text
Professor Demo
```

Demo studentlar:

```text
Student 01
...
Student 10
```

Demo course:

```text
Database Systems
```

Demo lesson:

```text
Database Normalization
```

---

# 90. DEMO SCENARIO

MVP yakunida quyidagi demo ishlashi shart.

### STEP 1

Professor login qiladi.

### STEP 2

Database Systems kursini ochadi.

### STEP 3

"Start AI Lesson" bosadi.

### STEP 4

Smart glasses ulanadi.

### STEP 5

Professor gapiradi.

Gemini Live javob beradi.

### STEP 6

Professor:

> "AI, normalizationni oddiy misolda tushuntir."

AI speaker orqali javob beradi.

Glass displayda text ham chiqadi.

### STEP 7

Professor kamera bilan doskadagi diagrammani ko‘rsatadi.

AI uni tushuntiradi.

### STEP 8

Professor:

> "Quiz yarat."

AI quiz yaratadi.

### STEP 9

Professor:

> "Publish."

Confirmation.

### STEP 10

Dars tugaydi.

### STEP 11

AI lesson analysis yaratadi.

### STEP 12

Dashboard:

```text
Topics
Questions
Weak concepts
Time distribution
Recommendations
```

ni ko‘rsatadi.

### STEP 13

AI productivity insight beradi.

### STEP 14

Student login qiladi.

AI unga weak topic asosida personalized task beradi.

### STEP 15

Student taskni bajaradi.

### STEP 16

AI natijani qayta analiz qiladi.

### STEP 17

Professor dashboardida:

```text
Before intervention
After intervention
```

ko‘rsatiladi.

---

# 91. MVP SUCCESS CRITERIA

MVP tugadi deb hisoblama, agar quyidagilardan biri ishlamasa:

```text
[ ] Login
[ ] RBAC
[ ] Professor dashboard
[ ] Student dashboard
[ ] Admin dashboard
[ ] Course
[ ] Lesson
[ ] AI chat
[ ] Gemini Live
[ ] Ephemeral token
[ ] Real-time microphone
[ ] AI audio response
[ ] AI text response
[ ] Interruption
[ ] Camera capture
[ ] Vision analysis
[ ] Smart glasses display
[ ] Smart glasses speaker
[ ] Always listening mode
[ ] Privacy mode
[ ] Lesson transcript
[ ] Lesson analysis
[ ] Productivity analytics
[ ] Agent orchestration
[ ] Tool calling
[ ] RAG
[ ] PostgreSQL
[ ] pgvector
[ ] Redis
[ ] Tests
[ ] Seed data
[ ] Documentation
[ ] Deployment
```

---

# 92. MUHIM: MOCK QILMA

MVPning asosiy funksiyalarini fake/mock qilib qo‘yma.

Masalan:

```text
"AI response"
```

uchun hardcoded:

```text
"Hello, I am AI..."
```

yozish mumkin emas.

Gemini API real ishlashi kerak.

Dashboarddagi asosiy analytics real database ma'lumotidan kelishi kerak.

Smart glasses real microphone/camera/speaker bilan ishlashi kerak.

---

# 93. EXCEPTION

Faqat automated tests uchun:

```text
AI_PROVIDER=mock
```

ishlatish mumkin.

Production/demo:

```text
AI_PROVIDER=gemini
```

bo‘lishi kerak.

---

# 94. UI QUALITY

UI:

- modern;
- minimal;
- professional;
- university SaaS style;
- responsive;
- accessible.

Dashboard ortiqcha elementlarga to‘lmasin.

Asosiy actionlar ko‘rinib tursin.

---

# 95. GLASSES UX

Smart glasses uchun UI juda minimal.

Professor dars paytida uzun menyular bilan ishlamasligi kerak.

Asosiy:

```text
● Listening

AI text

🔊 Speaking
```

yetarli.

---

# 96. VOICE UX

Voice response:

- tabiiy;
- qisqa;
- professorni darsdan chalg‘itmaydigan;
- Uzbek tilida;
- professional

bo‘lsin.

Professor Uzbek tilida gapirsa, AI Uzbek tilida javob bersin.

System prompt:

```text
Default language:
Uzbek Latin.

Voice responses must be concise.

Use professional educational terminology.

Do not speak long paragraphs unless explicitly requested.
```

---

# 97. PRIVACY

Default:

```text
Audio = realtime only
Video = on-demand
```

Permanent recording faqat explicit user action bilan.

UI doim:

```text
MIC ON/OFF
CAMERA ON/OFF
```

holatini ko‘rsatsin.

---

# 98. AUDIT

Muhim actionlar:

```text
login
lesson start
lesson end
AI tool call
assignment publish
document upload
AI session
glass connection
```

audit logga yozilsin.

---

# 99. README

README quyidagilarni o‘z ichiga olsin:

```text
Project overview
Architecture
Tech stack
Requirements
Environment variables
Installation
Database setup
Migrations
Seed
Running backend
Running frontend
Running Android
Smart glasses setup
Gemini setup
Ephemeral token setup
Testing
Deployment
Troubleshooting
```

---

# 100. DOCUMENTATION

Create:

```text
docs/
├── ARCHITECTURE.md
├── API.md
├── DATABASE.md
├── AI_AGENTS.md
├── GEMINI_LIVE.md
├── SMART_GLASSES.md
├── RAG.md
├── SECURITY.md
├── DEPLOYMENT.md
├── TESTING.md
└── DEMO.md
```

---

# 101. DEVELOPMENT QOIDASI

Har bir bosqichdan oldin:

1. mavjud repositoryni tekshir;
2. mavjud kodni tushun;
3. architecturega moslashtir;
4. duplicate code yozma;
5. mavjud ishlaydigan funksiyani buzma.

Agar repositoryda mavjud code bo‘lsa, uni o‘chirib tashlashdan oldin tahlil qil.

---

# 102. CODE QUALITY

Kod:

- TypeScript strict;
- typed;
- modular;
- testable;
- maintainable;
- secure

bo‘lsin.

Magic stringsni kamaytir.

Constants/enums ishlat.

Business logic controller ichiga yozilmasin.

---

# 103. BACKEND LAYERING

Backend:

```text
Controller
 ↓
Application Service
 ↓
Domain logic
 ↓
Repository
 ↓
Database
```

AI:

```text
Controller
 ↓
Agent Orchestrator
 ↓
Agent
 ↓
Tool
 ↓
Service
 ↓
Repository
```

---

# 104. FRONTEND LAYERING

```text
Page
 ↓
Feature
 ↓
Hook
 ↓
API client
```

API client centralized bo‘lsin.

---

# 105. ANDROID LAYERING

```text
UI
 ↓
ViewModel
 ↓
UseCase
 ↓
Repository
 ↓
DataSource
```

Gemini Live code UI ichida bo‘lmasin.

---

# 106. SMART GLASSES STATE MACHINE

Create:

```text
GlassState
```

states:

```text
DISCONNECTED
CONNECTING
CONNECTED
LISTENING
THINKING
SPEAKING
INTERRUPTED
CAMERA_ACTIVE
PRIVACY
ERROR
RECONNECTING
```

Transitionlar aniq bo‘lsin.

---

# 107. GEMINI LIVE SESSION MANAGER

Create:

```text
GeminiLiveSessionManager
```

Responsibilities:

```text
connect()
disconnect()
sendAudio()
sendImage()
sendText()
handleResponse()
handleToolCall()
handleInterruption()
resume()
reconnect()
close()
```

---

# 108. AUDIO MANAGER

Create:

```text
AudioInputManager
AudioOutputManager
```

Input:

```text
start()
stop()
pause()
resume()
```

Output:

```text
play()
stop()
clearBuffer()
```

---

# 109. CAMERA MANAGER

Create:

```text
CameraManager
```

Methods:

```text
captureFrame()
startPreview()
stopPreview()
```

Continuous streamingni MVPda default qilma.

---

# 110. GLASS DISPLAY MANAGER

Create:

```text
GlassDisplayManager
```

Methods:

```text
showIdle()
showListening()
showThinking()
showText()
showSpeaking()
showPrivacy()
showError()
```

---

# 111. AI RESPONSE MODEL

Response:

```text
AiResponse
{
  text
  audio
  citations
  actions
  metadata
}
```

---

# 112. ACTION MODEL

```text
Action
{
  type
  payload
  requiresConfirmation
}
```

Masalan:

```text
CREATE_ASSIGNMENT
PUBLISH_ASSIGNMENT
CREATE_REPORT
SEND_NOTIFICATION
```

---

# 113. HUMAN CONTROL

AI hech qachon professor yoki student nomidan muhim external actionni confirmation'siz bajarmasin.

Masalan:

```text
Create draft → automatic

Publish → confirmation

Send to 500 students → confirmation

Delete → confirmation
```

---

# 114. AI AGENT PRINCIPLE

Agent:

```text
Observe
Orient
Decide
Act
Evaluate
```

cycle asosida ishlasin.

---

# 115. PRODUCTIVITY ENGINE PRINCIPLE

Har bir automation uchun:

```text
Before
 ↓
Automation
 ↓
After
```

metric saqlansin.

Masalan:

```text
Quiz creation

Before:
30 min

AI:
5 min

Saved:
25 min
```

Bu real eventlardan hisoblanishi kerak.

---

# 116. NO FAKE PRODUCTIVITY METRICS

AI random:

```text
"32% efficiency increased"
```

deb yozmasin.

Faqat:

- recorded events;
- measured durations;
- completed actions

asosida hisobla.

Agar ma'lumot yetarli bo‘lmasa:

```text
Insufficient data
```

deb ko‘rsat.

---

# 117. FINAL MVP ARCHITECTURE

Final system:

```text
                         REALTEACH AI
                              │
         ┌────────────────────┼─────────────────────┐
         │                    │                     │
      WEB APP             ANDROID APP          SMART GLASSES
         │                    │                     │
         └────────────────────┼─────────────────────┘
                              │
                         HTTPS / WSS
                              │
                      ┌───────▼────────┐
                      │    NESTJS      │
                      │ API PLATFORM   │
                      └───────┬────────┘
                              │
            ┌─────────────────┼──────────────────┐
            │                 │                  │
            ▼                 ▼                  ▼
          AUTH            AI AGENTS          ANALYTICS
            │                 │                  │
            │          ┌──────┼──────┐           │
            │          │      │      │           │
            │       Professor Student Admin      │
            │          │      │      │           │
            │          └──────┼──────┘           │
            │                 │                  │
            │            TOOL SYSTEM             │
            │                 │                  │
            │        ┌────────┼─────────┐        │
            │        │        │         │        │
            │       RAG      DATA     ACTION     │
            │        │        │         │        │
            └────────┼────────┼─────────┼────────┘
                     │        │         │
                PostgreSQL   Redis   University APIs
                     │
                  pgvector
                     │
                     ▼
                AI GATEWAY
                     │
                     ▼
              GEMINI PLATFORM
                     │
          ┌──────────┼───────────┐
          │          │           │
       Gemini      Gemini      Gemini
       Live        Text        Vision
          │
          ▼
      REAL-TIME VOICE
```

---

# 118. YAKUNIY TALAB

Loyihani yarim holatda qoldirma.

"Keyin buni qo‘shish mumkin" deb asosiy funksiyalarni tashlab ketma.

Har bir phase yakunida:

1. code;
2. tests;
3. migration;
4. documentation;
5. integration

tayyor bo‘lsin.

Oxirida:

```bash
backend
frontend
android
smart glasses
database
Gemini Live
RAG
agents
analytics
tests
documentation
```

hammasi bir-biri bilan ishlaydigan holatda bo‘lsin.

---

# 119. FINAL ACCEPTANCE TEST

Finalda quyidagi scenario real qurilmada bajarilishi kerak:

```text
1. Professor login
2. Start lesson
3. Smart glasses connect
4. Microphone starts listening
5. Professor speaks Uzbek
6. Gemini Live receives audio
7. AI understands
8. AI responds with audio
9. Speaker plays response
10. Response text appears on glasses
11. Professor interrupts AI
12. AI stops speaking
13. New question processed
14. Professor activates camera
15. Camera captures frame
16. Gemini understands image
17. AI responds
18. Professor asks for quiz
19. Agent calls quiz tool
20. Quiz generated
21. Professor confirms publish
22. Assignment published
23. Lesson ends
24. Transcript finalized
25. Lesson analyzed
26. Weak topics detected
27. Productivity insights generated
28. Student receives assignment
29. Student completes assignment
30. Student AI analyzes result
31. Professor sees improvement
32. Admin sees aggregated analytics
```

Ushbu 32-step scenario ishlamasa MVPni complete deb hisoblama.

---

# 120. FINAL PRINCIPLE

RealTeach AI:

> **Not another chatbot.**

It is:

```text
AI Agent
+
Multimodal AI
+
Real-time Voice
+
Vision
+
RAG
+
University Data
+
Productivity Analytics
+
Automation
+
Smart Glasses
+
Human-in-the-loop
```

Asosiy maqsad:

> **Professor va talabaning o‘rniga ishlash emas, ularning ishini tezroq, sifatliroq va samaraliroq bajarishiga yordam berish.**

Final product statement:

> **RealTeach AI — oliy ta’limdagi professor-o‘qituvchi va talabalar uchun real ish jarayonlarini tushunadigan, ovoz, matn va tasvir bilan ishlaydigan, universitet bilim bazasidan foydalanadigan va amaliy vazifalarni bajarishda yordam beradigan multimodal AI Agent Platformasi.**

Smart glasses:

> **AI platformaning hands-free multimodal interfeysi.**

Gemini Live:

> **real-time voice interaction engine.**

Agent Orchestrator:

> **platformaning qaror va action engine'i.**

Productivity Engine:

> **asosiy business-value engine.**

Lesson Intelligence:

> **dars jarayonini tushunish va yaxshilash engine'i.**