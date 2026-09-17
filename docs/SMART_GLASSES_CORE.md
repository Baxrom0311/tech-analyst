# REALTEACH AI: SMART GLASSES VA DARSLARNI REAL-TIME TAHLIL QILISH (LESSON INTELLIGENCE CORE)

> **Hujjat maqsadi:** RealTeach AI platformasining asosiy o‘zagi (yuragi) bo‘lgan **Smart Glasses (Aqlli Ko‘zoynak)** orqali darslarni real-time tahlil qilish, o‘qituvchiga gologramma/HUD ko‘makchi taqdim etish, nutq va dars o‘tish madaniyatini hamda talabalarning darsdagi kayfiyati va faolligini vizual tahlil qilish tizimining to‘liq texnik arxitekturasi.

---

## 1. LOYIHANING ASOSIY YURAGI VA PRIORITETI

RealTeach AI ning birlamchi (Core MVP) vazifasi — dars jarayonini o‘qituvchining ko‘zi va qulog‘i orqali bevosita idrok etuvchi aqlli tizimni yaratishdir:
- **O‘qituvchi uchun:** Ko‘zoynak oynasida ko‘rinib turuvchi aqlli gologramma assistent (reja, kalit so‘zlar, slayd eslatmalari va tezkor pedagogik signallar).
- **Ta’lim sifati uchun:** O‘qituvchi o‘z fani doirasida dars o‘tyaptimi yoki mavzudan chetlashyaptimi (Drift detection), darsni qanday ohangda tushuntiryapti, talabalar bilan muloqot odobi qanday?
- **Auditoriya uchun:** Ko‘zoynak kamerasi orqali talabalarning dars davomidagi emotsional holati (qiziqish, zerikish, tushunmovchilik, charchoq) va darsning qiziqarliligi bilan kayfiyat o‘rtasidagi to‘g‘ridan-to‘g‘ri bog‘liqlikni aniqlash.

---

## 2. GOLOGRAMMA / HUD ASSISTENTI (SMART GLASSES HUD)

O‘qituvchining ko‘zgu ekranida (Display HUD) dars davomida quyidagi yordamchi qatlamlar faoliyat yuritadi:

```text
┌───────────────────────────────────────────────────────────┐
│ [Reja: 2/4] B-Daraxtlar (21/45 daq)    |  🔋 82%  ● LIVE  │
├───────────────────────────────────────────────────────────┤
│                                                           │
│  🔑 Kalit atamalar: "Balanslash, Qidiruv O(log N)"        │
│                                                           │
│  💡 Slayd #4 Eslatma:                                     │
│  "Ikkilik daraxt bilan xotira taqsimoti farqini ayting"   │
│                                                           │
│  📊 Auditoriya holati: 🟢 76% Faol | ⚠️ 18% Tushunmadi    │
│  💬 AI Whisper: "Oddiyroq vizual misol keltiring..."      │
└───────────────────────────────────────────────────────────┘
```

### 2.1. Dinamik Dars Rejasi (Lesson Plan Tracker)
- Sillabus bo‘yicha belgilangan dars rejasi avtomatik ko‘rinib turadi:
  1. *Kirish & O‘tgan mavzuni takrorlash* (o‘tildi - 7 daqiqa);
  2. *Yangi mavzu: B-Daraxtlar strukturasi* (joriy bosqich - 21-daqiqa);
  3. *Amaliy algoritm va kod tahlili* (navbatdagi - 15 daqiqa);
  4. *Xulosa va Savol-javob* (5 daqiqa).
- Agar o‘qituvchi rejadagi vaqtdan orqada qolsa, HUD da muloyim ko‘rsatkich paydo bo‘ladi.

### 2.2. Kalit So‘zlar va Tezislar (Keywords & Flash Prompts)
- AI o‘qituvchining jonli nutqini eshitib, dars mavzusiga doir zaruriy kalit so‘zlar, formulalar, aniq ilmiy atamalar va ta’riflarni ko‘zgu burchagida chiqarib turadi;
- O‘qituvchi to‘xtalib qolganda yoki yangi tushunchaga o‘tganda "cheat-sheet" sifatida yordam beradi.

### 2.3. Slayd va Taqdimot Hamrohi (Presentation & Slide Companion)
- Auditoriya ekranidagi slayd raqami va mazmuni ko‘zoynak bilan sinxronlashadi;
- O‘qituvchiga har bir slayd bo‘yicha 2–3 ta asosiy urg‘ulanishi kerak bo‘lgan fikr va talabalarga berilishi tavsiya etiladigan savollar taqdim etiladi.

### 2.4. Real-time Pedagogik Ogohlantirishlar (Whisper Alerts)
- **Faollik pasayganda:** `⚡ Auditoriya zerikmoqda: Savol-javob o‘tkazing`;
- **Tushunmovchilik paydo bo‘lganda:** `❓ 40% talabada tushunmovchilik: Misol bilan mustahkamlang`;
- **Mavzudan chetlashganda:** `⚠️ Mavzuga qayting: "Normalizatsiya qoidalari"`.

### 2.5. "Xotira Superkuchi": Talabani Tanib Olish va Mos Savol (Student Context Chip)
- O‘qituvchi ma’lum bir talabaga tik qarab turganida (1.5 soniyadan ortiq nigoh fiksatsiyasi):
  - Kameradagi yuz qirqimi (face crop) orqali talaba aniqlanadi;
  - HUD burchagida shaffof kartochka paydo bo‘ladi:
    `👤 Javohir Aliyev | DI-21 | GPA: 3.8 | ⚠️ "Rekursiya" mavzusida qiynalgan | 💡 Savol: "Ikkilik qidiruv nima?"`;
  - O‘qituvchi talabani ismi bilan chaqirib, unga mos savol beradi.

### 2.6. Fazoviy Issiqlik Xaritasi (Spatial Classroom Heatmap HUD)
- Auditoriya 6 ta sektorga bo‘linadi (Old-Chap, Old-Markaz, Old-O‘ng, Orqa-Chap, Orqa-Markaz, Orqa-O‘ng);
- HUD ostida ixcham sektor indikatori chiqadi:
  `📍 HUD Sektor: [Old: 🟢 85% | O‘rta: 🟢 78% | Orqa-O‘ng: 🔴 40% Zerikish]`;
- O‘qituvchiga orqa qatorga qarab yurish yoki o‘sha sektorga savol yo‘llash tavsiya etiladi.

### 2.7. O‘qituvchi Stressi va Nutq Madaniyati Qo‘riqchisi (Biofeedback Guard)
- O‘qituvchi asabiylashib ovozini ko‘targanda yoki nutq tempi 170 WPM dan oshib ketganda:
  - Yo‘naltirilgan karnayga shaxsiy pichirlash: `"Nafas oling, ohangni yumshating"`;
  - HUD da tinchlantiruvchi ko‘k belgi chiqadi: `🧘 [Vokal zo‘riqish: Me’yorga qayting]`.

### 2.8. Gaze-Activated "Peek" Rejimi (INMO Air 3 Minimalizm)
- O‘qituvchi dars vaqtida chalg‘imasligi uchun doimiy matn turmaydi;
- Ko‘z markazga (auditoriyaga) qaraganda displey to‘liq shaffof bo‘ladi;
- O‘qituvchi ko‘zini yuqori-o‘ng burchakka qaratgandagina (yoki ko‘zoynak touchpadiga bir marta tekkanda) reja va kalit so‘zlar yorishib ko‘rinadi.

---

## 3. PEDAGOGIK NUTQ VA MAZMUN TAHLILI (CONTENT & SPEECH INTELLIGENCE)

O‘qituvchi nutqi ko‘zoynak mikrofoni orqali olinadi (16kHz PCM mono) va real-time quyidagi 3 yo‘nalishda tahlil qilinadi:

```text
O‘qituvchi Nutqi
      │
      ├──► 1. Transkripsiya (Live Uzbek STT)
      │          │
      │          ▼
      ├──► 2. Sohaga Doirlik va Drift Tahlili (Syllabus Adherence)
      │          ├── Rejadagi fan atamalari qamrovi
      │          ├── Mavzudan chetlashish vaqti va sababi
      │          └── Mavzuga muvofiqlik indeksi (%)
      │
      └──► 3. Nutq va Muloqot Ohangi (Vocal Dynamics & Ethics)
                 ├── Dars o‘tish ohangi (Monotonlik, shijoat, temp)
                 ├── Talabalar bilan muloqot odobi (Samimiylik, qat’iylik)
                 └── Salbiy/asabiy ohang signallari
```

### 3.1. Sohaga Doirlik va Mavzudan Chetlashish (Syllabus Drift Detection)
- **Relevance Scoring:** O‘qituvchi nutqidagi har 2 daqiqalik darcha (window) sillabus va dars rejasidagi semantik vektorlar (pgvector embedding) bilan solishtiriladi;
- **Drift Flags:**
  - *Mavzu ichida (In-topic):* 85–100% muvofiqlik (yashil);
  - *Yordamchi/Mantiqiy misol (Contextual example):* 60–84% muvofiqlik (sariq);
  - *Mavzudan butunlay chetlashish (Off-topic/Drift):* < 60% muvofiqlik (qizil) — masalan, maishiy suhbatlar, shaxsiy mavzular, boshqa fanga o‘tib ketish;
- Dars yakunida o‘qituvchining aniq chetlashgan daqiqalari xaritasi ko‘rsatiladi.

### 3.2. Dars O‘tish Ohangi (Vocal Dynamics)
- **Temp (Pacing):** Daqiqasiga aytilgan so‘zlar soni (ideal pedagogik temp: 110–140 so‘z/daqiqa);
- **Pitch & Energy:** Ovoz balandligi va intonatsiya o‘zgaruvchanligi (bir xil past ohangda uzoq gapirish monotonlik deb baholanadi);
- **Energiya darajasi:** O‘qituvchining darsdagi emotsional ishtiyoqi (yuqori, me’yoriy, tushkun/charchagan).

### 3.3. Talabalar Bilan Muloqot Ohangi va Madaniyati
- O‘qituvchi talabalarga savol berayotganda yoki talaba savoliga javob qaytarayotganda qanday ohangda muloqot qilmoqda?
  - *Rag‘batlantiruvchi / Samimiy:* "To‘g‘ri fikrlayapsiz, keling davom ettiramiz...";
  - *Talabchan / Rasmiy:* Tushunarli va qat’iy mezonlar;
  - *Tajovuzkor / Asabiy / Kamsituvchi:* "Shuni ham bilmaysanmi", agressiv intonatsiya, ovoz ko‘tarish — bu ko‘rsatkichlar qayd etiladi va dars hisobotida pedagogik etika bo‘yicha ogohlantirish beriladi.

---

## 4. KAMERA ORQALI VIZUAL AUDITORIYA ANALITIKASI (VISION INTELLIGENCE)

Ko‘zoynakning old kamerasi (CameraX) davriy ravishda auditoriyani ko‘rib turadi.

### 4.1. Davriy Kadr Olish (Periodic Frame Sampling)
- Smart ko‘zoynak batareyasi va qizib ketishini oldini olish uchun uzluksiz video oqimi emas, balki **har 10–15 soniyada 1 ta kadr** olinadi;
- Kadr qurilmaning o‘zida ixcham WebP formatiga siqiladi va Gemini Vision API ga yuboriladi.

### 4.2. Talabalar Kayfiyati va Yuz Ifodalari (Face Affect & Mood)
Kamera auditoriyadagi talabalarning yuz ifodalarini quyidagi toifalarda baholaydi:

| Toifa | Vizual Alomatlar | Pedagogik Ma’nosi |
| :--- | :--- | :--- |
| **Qiziqish / Diqqat (Focused)** | Nigoh o‘qituvchi yoki doskaga qaratilgan, qad ko‘tarilgan, faol kuzatish | Dars tushunarli va qiziqarli o‘tilmoqda |
| **Zerikish / Charchoq (Bored/Fatigued)** | Nigoh pastda/telefonda, bosh qo‘lga suyangan, esnash, loqaydlik | Monoton nazariya yoki uzoq to‘xtalish |
| **Tushunmovchilik (Confused)** | Qoshlar chimirilgan, bosh chayqash, ikkilanishli qarash | Mavzu murakkab yoki tushuntirish yetarli emas |
| **Faol / Ijobiy (Positive/Engaged)** | Jilmayish, qo‘l ko‘tarish, muhokamaga kirishish | Yuksak interaktiv muhit |

### 4.3. O‘qituvchining Nigoh Fokusi (Teacher Gaze Tracking)
- Ko‘zoynak kamerasining ko‘rish maydoni (Field of View) orqali o‘qituvchi dars vaqtida qayerga qarayotgani foizlarda hisoblanadi:
  - *Auditoriyaga (Talabalar bilan ko‘z kontakti):* 60% (tavsiya: kamida 50%);
  - *Doska yoki proyektor ekraniga:* 25%;
  - *Konspekt yoki partaga:* 10%;
  - *Auditoriyadan tashqariga (deraza, eshik):* 5%.

---

## 5. DARS QIZIQARLILIGI VA TALABALAR KAYFIYATI KORRELYATSIYASI

Bu tizimning eng ilg‘or xususiyati: **O‘qituvchi harakati bilan talabalar kayfiyatining o‘zaro bog‘liqligi (Cause-and-Effect Analysis)**:

```text
Vaqt (Daqiqa)    O‘qituvchi Harakati / Mavzu               Talabalar Kayfiyati
────────────────────────────────────────────────────────────────────────────────────────
00:00 - 10:00   Kirish, qiziqarli keys bilan boshlash      🟢 82% Qiziqish, yuqori diqqat
10:00 - 28:00   Monoton formulalar o‘qish (Drift boshlandi) 🟡 45% Zerikish, 30% Charchoq
28:00 - 32:00   HUD Alert keldi: "Interaktiv savol bering" ⚡
32:00 - 45:00   O‘qituvchi talabalar bilan savol-javob qildi 🟢 88% Faol ishtirok, jilmayish
```

Bu tahlil orqali o‘qituvchiga darsning qaysi daqiqasida qaysi metodika samara bergani aniq ko‘rsatiladi.

---

## 6. SMART GLASSES TEXNIK ARXITEKTURASI (ANDROID CLIENT)

```text
                     Android Smart Glasses Client
┌──────────────────────────────────────────────────────────────────────────┐
│                                                                          │
│   ┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐   │
│   │   AudioRecord    │    │     CameraX      │    │  Glass HUD View  │   │
│   │  (16kHz Mono)    │    │  (10-15s Frame)  │    │ (Compose Overlay)│   │
│   └────────┬─────────┘    └────────┬─────────┘    └────────▲─────────┘   │
│            │                       │                       │             │
│            ▼                       ▼                       │             │
│   ┌──────────────────┐    ┌──────────────────┐             │             │
│   │  Audio Encoder   │    │  Image Encoder   │             │             │
│   │  (PCM Chunks)    │    │  (WebP/JPEG)     │             │             │
│   └────────┬─────────┘    └────────┬─────────┘             │             │
│            │                       │                       │             │
│            └───────────┬───────────┘                       │             │
│                        │                                   │             │
│                        ▼                                   │             │
│            ┌────────────────────────┐                      │             │
│            │ Gemini Live WebSocket  │──────────────────────┘             │
│            │  (Direct Streaming)    │     (HUD Text, Audio, Alerts)      │
│            └───────────┬────────────┘                                    │
│                        │                                                 │
│                        │ Event telemetry                                 │
│                        ▼                                                 │
│            ┌────────────────────────┐                                    │
│            │ RealTeach Backend (Nest) │                                    │
│            │  (Sessions & Storage)  │                                    │
│            └────────────────────────┘                                    │
└──────────────────────────────────────────────────────────────────────────┘
```

1. **Direct Gemini Live Streaming:** Ko‘zoynak past kechikish uchun to‘g‘ridan-to‘g‘ri Gemini Live WebSocket ga ulanadi (backend bergan ephemeral token orqali).
2. **Audio Track & Interruption:** O‘qituvchi istalgan paytda gapirib AI ovozini to‘xtata oladi (Native barge-in/interruption).
3. **Telemetry to Backend:** Har 10–15 soniyadagi metrikalar (ohang, drift, kayfiyat, nigoh) backenddagi `LessonSession` ga HTTP/WS orqali yozib boriladi.

---

## 7. YAKUNIY DARS PEDAGOGIK HISOBOTI (LESSON REPORT)

Dars yakunlangach, o‘qituvchi va kafedra mudiriga quyidagi tahliliy hisobot taqdim etiladi:
1. **Dars davomiyligi:** Masalan, 80 daqiqa (Rejaga muvofiqlik: 94%);
2. **Mavzuga muvofiqlik (Topic Adherence):** 89% fan bo‘yicha, 11% chetlashish (12 daqiqa noo‘rin chetlashish qayd etildi);
3. **Pedagogik ohang bahosi:** 8.5/10 (Nutq tempi o‘rtacha 124 so‘z/daq, muloqot odobi: ijobiy va qo‘llab-quvvatlovchi);
4. **Auditoriya emotsional faolligi:**
   - 62% dars davomida to‘liq diqqat;
   - 21% zerikish/charchoq zonalari (asosan 25–40 daqiqalar oralig‘ida);
   - 17% tushunmovchilik (3-mavzu formulasida);
5. **O‘qituvchi nigohi fokusi:** 58% auditoriyaga, 30% doskaga, 12% partaga qaragan;
6. **AI Tavsiyalari:**
   - "Kelgusi darsda 25-daqiqadan so‘ng 5 daqiqalik amaliy mashq qo‘shing";
   - "B-Daraxtlarni o‘chirish algoritmini hayotiy misol bilan qayta tushuntirish tavsiya etiladi".
