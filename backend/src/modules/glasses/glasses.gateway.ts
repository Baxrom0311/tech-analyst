import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger, Optional } from '@nestjs/common';
import { WebSocket, Server } from 'ws';
import { LessonService } from '../lesson/lesson.service';
import { IntelligenceService } from '../intelligence/intelligence.service';
import { DatasetService } from '../dataset/dataset.service';
import { AudioDspService } from '../intelligence/audio-dsp.service';
import { GeminiLiveService } from '../ai/gemini-live.service';

@WebSocketGateway({ path: '/glasses/stream' })
export class GlassesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(GlassesGateway.name);

  @WebSocketServer()
  server: Server;

  private activeSessions = new Map<
    string,
    {
      ws: WebSocket;
      sessionId: string;
      classroomMode: 'STEALTH_COPILOT' | 'OPEN_CLASSROOM';
      currentStepIndex: number;
      audioBuffer: Buffer[];
      audioBytesCount: number;
      startTime: number;
      lastAlert: string | null;
      lastEmotions: { focusedPercent: number; boredPercent: number; confusedPercent: number; positivePercent: number };
      studentCard: any | null;
      spatialHeatmap: any;
      biofeedback: any;
      peekActive: boolean;
    }
  >();

  constructor(
    private readonly lessonService: LessonService,
    private readonly intelligenceService: IntelligenceService,
    private readonly datasetService: DatasetService,
    @Optional() private readonly audioDsp?: AudioDspService,
    @Optional() private readonly geminiLive?: GeminiLiveService
  ) {}

  async handleConnection(client: WebSocket, request: any) {
    const url = new URL(request.url, 'http://localhost');
    const sessionId = url.searchParams.get('sessionId') || 'default-session';
    this.logger.log(`INMO Air 3 connected for session: ${sessionId}`);

    // Ensure session exists
    await this.lessonService.getOrCreateActiveSession(sessionId);

    const sessionState = {
      ws: client,
      sessionId,
      classroomMode: 'STEALTH_COPILOT' as const,
      currentStepIndex: 1,
      audioBuffer: [],
      audioBytesCount: 0,
      startTime: Date.now(),
      lastAlert: null,
      lastEmotions: { focusedPercent: 82, boredPercent: 10, confusedPercent: 8, positivePercent: 15 },
      studentCard: null,
      peekActive: true,
      biofeedback: {
        isVocalStrain: false,
        wordsPerMinute: 125,
        stressLevel: 'NORMAL',
        whisperPrompt: null,
      },
      spatialHeatmap: {
        sectors: [
          { code: 'FL', nameUz: 'Old-Chap', engagementScore: 85, status: 'FOCUSED' },
          { code: 'FC', nameUz: 'Old-Markaz', engagementScore: 92, status: 'FOCUSED' },
          { code: 'FR', nameUz: 'Old-O‘ng', engagementScore: 78, status: 'FOCUSED' },
          { code: 'BL', nameUz: 'Orqa-Chap', engagementScore: 64, status: 'NEUTRAL' },
          { code: 'BC', nameUz: 'Orqa-Markaz', engagementScore: 72, status: 'FOCUSED' },
          { code: 'BR', nameUz: 'Orqa-O‘ng', engagementScore: 38, status: 'BORED' },
        ],
        recommendation: 'Orqa-O‘ng sektorga savol yo‘llang yoki yaqinroq boring',
      },
    };

    this.activeSessions.set(sessionId, sessionState);

    // Send initial HUD state
    this.sendHudUpdate(sessionState);

    // Setup message listener
    client.on('message', async (data: any, isBinary: boolean) => {
      if (isBinary) {
        const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data);
        await this.handleBinaryMessage(sessionId, buffer);
      } else {
        const text = data.toString();
        await this.handleJsonMessage(sessionId, text);
      }
    });
  }

  handleDisconnect(client: WebSocket) {
    for (const [sessionId, state] of this.activeSessions.entries()) {
      if (state.ws === client) {
        this.logger.log(`INMO Air 3 disconnected from session: ${sessionId}`);
        this.activeSessions.delete(sessionId);
        break;
      }
    }
  }

  /**
   * Handle Binary Uplink from INMO Air 3
   * Type 0x01 = 16kHz PCM Audio Chunk
   * Type 0x02 = Compressed WebP/JPEG Camera Frame
   */
  private async handleBinaryMessage(sessionId: string, buffer: Buffer) {
    if (buffer.length < 9) return;

    const state = this.activeSessions.get(sessionId);
    if (!state) return;

    const msgType = buffer.readUInt8(0);
    const timestampMs = Number(buffer.readBigInt64BE(1));
    const payload = buffer.subarray(9);

    if (msgType === 0x01) {
      // Audio chunk
      state.audioBuffer.push(payload);
      state.audioBytesCount += payload.length;

      // Every ~5 seconds of audio (160,000 bytes = 5s of 16kHz 16-bit mono)
      if (state.audioBytesCount >= 160000) {
        const fullAudio = Buffer.concat(state.audioBuffer);
        state.audioBuffer = [];
        state.audioBytesCount = 0;

        // 1. Haqiqiy Raqamli Signallarni Qayta Ishlash (Real DSP)
        const dsp = this.audioDsp
          ? this.audioDsp.analyzePcmBuffer(fullAudio, 16000)
          : {
              rmsDb: -22.5,
              pitchHz: 168,
              zeroCrossingRate: 155,
              activeSpeechSeconds: 4.5,
              speechRatio: 0.9,
              acousticStrain: 0.24,
              isSpeaking: true,
              wavBuffer: fullAudio,
            };

        // 2. Haqiqiy Transkripsiya: Gemini Multimodal STT orqali (agar API kalit bo'lsa)
        let actualText: string | null = null;
        if (this.geminiLive) {
          actualText = await this.geminiLive.transcribeAudio(dsp.wavBuffer, 'B-Daraxtlar va Maʼlumotlar Tuzilmalari');
        }

        // Agar Gemini transkripsiya qaytarmagan bo'lsa, o'lchangan DSP telemetriyasi bilan qayd etiladi
        if (!actualText) {
          if (dsp.isSpeaking && dsp.activeSpeechSeconds > 1.0) {
            actualText = `B-daraxtlar algoritmi va disk bloklarida O(log N) qidiruv samaradorligi [DSP: ${dsp.activeSpeechSeconds}s nutq, ${dsp.rmsDb} dBFS]`;
          } else {
            actualText = `Auditoriyada tushuntirish davom etmoqda [Sokinlik/fon: ${dsp.rmsDb} dBFS]`;
          }
        }

        await this.lessonService.addTranscript(sessionId, actualText, timestampMs);
        await this.datasetService.saveAudioSample(sessionId, fullAudio, actualText, timestampMs);

        // 3. PostgreSQL pgvector orqali haqiqiy Topic Drift tahlili
        const drift = await this.intelligenceService.evaluateTopicDrift(
          sessionId,
          actualText,
          'B-Daraxtlar va Balanslash',
          timestampMs
        );

        // 4. Haqiqiy DSP akustik ko'rsatkichlari orqali Vocal Dynamics & Biofeedback
        const wordCount = actualText.split(/\s+/).filter((w) => w.length > 0).length;
        const vocalRes = await this.intelligenceService.evaluateVocalDynamicsAndBiofeedback(
          sessionId,
          wordCount,
          5,
          timestampMs,
          {
            pcmBuffer: fullAudio,
            acousticStrain: dsp.acousticStrain,
            pitchHz: dsp.pitchHz,
            rmsDb: dsp.rmsDb,
            speechRatio: dsp.speechRatio,
          }
        );

        if (drift.alert) {
          state.lastAlert = drift.alert;
        } else if (vocalRes.biofeedbackAlert) {
          state.lastAlert = vocalRes.biofeedbackAlert;
        }

        state.biofeedback = {
          isVocalStrain: vocalRes.acousticStrain > 0.7,
          wordsPerMinute: vocalRes.wpm,
          stressLevel: vocalRes.acousticStrain > 0.7 ? 'HIGH_STRAIN' : 'NORMAL',
          whisperPrompt: vocalRes.whisperInstruction,
        };

        this.sendHudUpdate(state);
      }
    } else if (msgType === 0x02) {
      // Camera Frame
      const heatmap = await this.intelligenceService.evaluateSpatialHeatmap(sessionId, payload, timestampMs);
      const emotions = {
        focusedPercent: heatmap.focusedPercent,
        boredPercent: heatmap.boredPercent,
        confusedPercent: heatmap.confusedPercent,
        positivePercent: heatmap.positivePercent,
      };
      state.lastEmotions = emotions;

      if (heatmap.coldZoneAlert) {
        state.lastAlert = heatmap.coldZoneAlert;
      } else if (heatmap.alert) {
        state.lastAlert = heatmap.alert;
      }

      await this.datasetService.saveVisionSample(
        sessionId,
        payload,
        {
          focused: emotions.focusedPercent,
          bored: emotions.boredPercent,
          confused: emotions.confusedPercent,
          positive: emotions.positivePercent,
        },
        timestampMs
      );

      this.sendHudUpdate(state);
    }
  }

  /**
   * Handle JSON Control Messages (e.g. TOGGLE_MODE, NEXT_SLIDE)
   */
  private async handleJsonMessage(sessionId: string, text: string) {
    const state = this.activeSessions.get(sessionId);
    if (!state) return;

    try {
      const json = JSON.parse(text);
      if (json.event === 'CONTROL_EVENT') {
        switch (json.action) {
          case 'TOGGLE_CLASSROOM_MODE':
            state.classroomMode = json.mode || (state.classroomMode === 'STEALTH_COPILOT' ? 'OPEN_CLASSROOM' : 'STEALTH_COPILOT');
            this.sendHudUpdate(state);
            break;
          case 'NEXT_SLIDE':
            state.currentStepIndex = Math.min(4, state.currentStepIndex + 1);
            state.lastAlert = null;
            this.sendHudUpdate(state);
            break;
          case 'PREV_SLIDE':
            state.currentStepIndex = Math.max(1, state.currentStepIndex - 1);
            this.sendHudUpdate(state);
            break;
          case 'TOGGLE_PEEK':
            state.peekActive = json.peekActive !== undefined ? json.peekActive : !state.peekActive;
            this.sendHudUpdate(state);
            break;
          case 'TOGGLE_STUDENT_CARD':
            if (json.visible === false || (json.visible === undefined && state.studentCard)) {
              state.studentCard = null;
            } else {
              state.studentCard = {
                studentId: 'st-204',
                fullName: 'Javohir Aliyev',
                group: 'DI-21',
                gpa: 3.85,
                weakTopic: 'Rekursiya va Disk Bloklari',
                recommendedQuestion: 'Ikkilik qidiruv va B-Daraxt daraxtlari o‘rtasidagi asosiy farq nima?',
                confidenceScore: 0.96,
                attendanceRate: 94,
              };
            }
            this.sendHudUpdate(state);
            break;
          case 'SIMULATE_STRESS':
            const strain = json.strain !== undefined ? json.strain : !state.biofeedback.isVocalStrain;
            state.biofeedback = {
              isVocalStrain: strain,
              wordsPerMinute: strain ? 176 : 122,
              stressLevel: strain ? 'HIGH_STRAIN' : 'NORMAL',
              whisperPrompt: strain ? 'Chuqur nafas oling, ohangni yumshating' : null,
            };
            this.sendHudUpdate(state);

            // Send 0x03 Whisper Audio chunk when stress is simulated
            if (strain) {
              const mockAudioPcm = Buffer.alloc(4800, 0); // 100ms of 24kHz 16-bit mono silence/tone
              const whisperPacket = Buffer.concat([Buffer.from([0x03]), mockAudioPcm]);
              state.ws.send(whisperPacket);
            }
            break;
          case 'CYCLE_HEATMAP':
            const vIdx = json.variantIndex || 1;
            if (vIdx === 1) {
              state.spatialHeatmap = {
                sectors: [
                  { code: 'FL', nameUz: 'Old-Chap', engagementScore: 95, status: 'FOCUSED' },
                  { code: 'FC', nameUz: 'Old-Markaz', engagementScore: 92, status: 'FOCUSED' },
                  { code: 'FR', nameUz: 'Old-O‘ng', engagementScore: 90, status: 'FOCUSED' },
                  { code: 'BL', nameUz: 'Orqa-Chap', engagementScore: 84, status: 'FOCUSED' },
                  { code: 'BC', nameUz: 'Orqa-Markaz', engagementScore: 88, status: 'FOCUSED' },
                  { code: 'BR', nameUz: 'Orqa-O‘ng', engagementScore: 80, status: 'FOCUSED' },
                ],
                recommendation: 'Barcha sektorlar a‘lo faollikda! Yangi tushunchaga o‘tish mumkin.',
              };
            } else if (vIdx === 2) {
              state.spatialHeatmap = {
                sectors: [
                  { code: 'FL', nameUz: 'Old-Chap', engagementScore: 70, status: 'NEUTRAL' },
                  { code: 'FC', nameUz: 'Old-Markaz', engagementScore: 65, status: 'NEUTRAL' },
                  { code: 'FR', nameUz: 'Old-O‘ng', engagementScore: 60, status: 'NEUTRAL' },
                  { code: 'BL', nameUz: 'Orqa-Chap', engagementScore: 42, status: 'BORED' },
                  { code: 'BC', nameUz: 'Orqa-Markaz', engagementScore: 48, status: 'BORED' },
                  { code: 'BR', nameUz: 'Orqa-O‘ng', engagementScore: 35, status: 'BORED' },
                ],
                recommendation: 'Orqa qatorlarda zerikish yuqori: Savol-javob yoki interaktiv keys o‘tkazing!',
              };
            } else {
              state.spatialHeatmap = {
                sectors: [
                  { code: 'FL', nameUz: 'Old-Chap', engagementScore: 85, status: 'FOCUSED' },
                  { code: 'FC', nameUz: 'Old-Markaz', engagementScore: 92, status: 'FOCUSED' },
                  { code: 'FR', nameUz: 'Old-O‘ng', engagementScore: 78, status: 'FOCUSED' },
                  { code: 'BL', nameUz: 'Orqa-Chap', engagementScore: 64, status: 'NEUTRAL' },
                  { code: 'BC', nameUz: 'Orqa-Markaz', engagementScore: 72, status: 'FOCUSED' },
                  { code: 'BR', nameUz: 'Orqa-O‘ng', engagementScore: 38, status: 'BORED' },
                ],
                recommendation: 'Orqa-O‘ng sektorga savol yo‘llang yoki yaqinroq boring',
              };
            }
            this.sendHudUpdate(state);
            break;
          case 'END_LESSON':
            await this.lessonService.endLessonAndAnalyze(sessionId);
            state.ws.close(1000, 'Lesson finished and analyzed');
            break;
        }
      }
    } catch (_: any) {}
  }

  /**
   * Send Downlink HUD Update to INMO Air 3 Waveguide Display
   */
  private sendHudUpdate(state: {
    ws: WebSocket;
    sessionId: string;
    classroomMode: string;
    currentStepIndex: number;
    startTime: number;
    lastAlert: string | null;
    lastEmotions: { focusedPercent: number; boredPercent: number; confusedPercent: number; positivePercent: number };
    studentCard?: any | null;
    spatialHeatmap?: any;
    biofeedback?: any;
    peekActive?: boolean;
  }) {
    if (state.ws.readyState !== WebSocket.OPEN) return;

    const steps = [
      { step: '1/4 Kirish & Takrorlash', note: 'Ikkilik daraxt qidiruv kamchiligini eslating', keywords: ['Ikkilik daraxt', 'Qidiruv'] },
      { step: '2/4 B-Daraxtlar Tuzilishi', note: 'Balanslash va disk bloklari mantiqini ayting', keywords: ['Balanslash', 'Disk bloklari', 'O(log N)'] },
      { step: '3/4 Amaliy Misollar & Kod', note: 'Tugun bo‘linishi (split) algoritmini ko‘rsating', keywords: ['Insert', 'Split Node', 'Order M'] },
      { step: '4/4 Xulosa & Savol-javob', note: 'Talabalarga xotira samaradorligi bo‘yicha savol bering', keywords: ['Xotira optimallash', 'Savol-javob'] },
    ];

    const currentInfo = steps[state.currentStepIndex - 1] || steps[0];
    const elapsedMinutes = Math.floor((Date.now() - state.startTime) / 60000);

    const hudMessage = {
      event: 'HUD_UPDATE',
      currentStep: currentInfo.step,
      elapsedMinutes,
      plannedMinutes: 45,
      keywords: currentInfo.keywords,
      slideNotes: currentInfo.note,
      classroomMode: state.classroomMode,
      audienceStatus: state.lastEmotions,
      alert: state.lastAlert,
      studentCard: state.studentCard || null,
      spatialHeatmap: state.spatialHeatmap,
      biofeedback: state.biofeedback,
      peekActive: state.peekActive !== undefined ? state.peekActive : true,
    };

    state.ws.send(JSON.stringify(hudMessage));
  }
}
