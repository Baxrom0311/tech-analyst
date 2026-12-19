# RealTeach AI — Smart Glasses Teaching Assistant

Live teaching assistant for **INMO** smart glasses: the glasses stream camera and
audio to a NestJS backend, Gemini analyses the classroom in real time, and the
result is drawn back onto the glasses' HUD.

[![Kotlin](https://img.shields.io/badge/Android-Kotlin-3DDC84?logo=android&logoColor=white)](android/)
[![NestJS](https://img.shields.io/badge/NestJS-backend-E0234E?logo=nestjs&logoColor=white)](backend/)
[![Gemini](https://img.shields.io/badge/Gemini-Live%20%2B%20Vision-4285F4?logo=google&logoColor=white)](backend/src/modules/ai/)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

## Architecture

```
INMO glasses (Android)                    NestJS backend
├─ AdaptiveCameraSampler  ──frames──┐
├─ AudioRecordManager     ──audio───┼──WebSocket──>  glasses.gateway
├─ InmoSensorManager                │                ├─ gemini-live.service    (streaming dialogue)
├─ InmoTouchpadController           │                ├─ gemini-vision.service  (frame analysis)
└─ GlassHudOverlay        <──HUD────┘                ├─ audio-dsp.service      (signal conditioning)
                                                     ├─ intelligence.service   (fusion / decisions)
                                                     └─ rag.service            (lesson retrieval)
```

- **`AdaptiveCameraSampler`** raises and lowers the frame rate with scene change,
  so a static whiteboard does not burn bandwidth or Gemini quota.
- **`rag.service`** grounds answers in the lesson material rather than the model's
  own knowledge, via Prisma-stored lesson content.
- **`dataset.service`** records sessions for later evaluation.

## Run

```bash
# backend
cd backend && npm ci
npx prisma migrate dev && npx prisma db seed
npm run start:dev
npm test                       # intelligence.spec.ts

# glasses client
cd android && ./gradlew :app:assembleDebug
python test_glasses_flow.py    # end-to-end smoke test against a running backend
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
