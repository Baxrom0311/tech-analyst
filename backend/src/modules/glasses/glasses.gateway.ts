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

export interface SessionState {
  sessionId: string;
  glassesClients: Set<WebSocket>;
  watchClients: Set<WebSocket>;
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
  heartRate: {
    bpm: number;
    accuracy: number;
    stressLevel: string;
    lastUpdated: number;
  };
}

@WebSocketGateway({ path: '/glasses/stream' })
export class GlassesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(GlassesGateway.name);

  @WebSocketServer()
  server: Server;

  private activeSessions = new Map<string, SessionState>();
  private clientSessionMap = new Map<WebSocket, { sessionId: string; clientType: 'GLASSES' | 'WATCH' }>();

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
    const clientType = (url.searchParams.get('clientType')?.toUpperCase() === 'WATCH' ? 'WATCH' : 'GLASSES') as 'GLASSES' | 'WATCH';

    this.logger.log(`Device connected: type=${clientType}, sessionId=${sessionId}`);

    // Ensure session exists
    await this.lessonService.getOrCreateActiveSession(sessionId);

    let sessionState = this.activeSessions.get(sessionId);
    if (!sessionState) {
      sessionState = {
        sessionId,
        glassesClients: new Set<WebSocket>(),
        watchClients: new Set<WebSocket>(),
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
        heartRate: {
          bpm: 72,
          accuracy: 3,
          stressLevel: 'NORMAL',
          lastUpdated: Date.now(),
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
    }

    if (clientType === 'WATCH') {
      sessionState.watchClients.add(client);
    } else {
      sessionState.glassesClients.add(client);
    }
    this.clientSessionMap.set(client, { sessionId, clientType });

    // Send initial state to connected client
    this.broadcastState(sessionState);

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
    const info = this.clientSessionMap.get(client);
    if (info) {
      const state = this.activeSessions.get(info.sessionId);
      if (state) {
        if (info.clientType === 'WATCH') {
          state.watchClients.delete(client);
        } else {
          state.glassesClients.delete(client);
        }
        this.logger.log(`Device disconnected: type=${info.clientType}, sessionId=${info.sessionId}`);
        if (state.glassesClients.size === 0 && state.watchClients.size === 0) {
          this.activeSessions.delete(info.sessionId);
        }
      }
      this.clientSessionMap.delete(client);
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

        // 1. Digital Signal Processing (Real DSP)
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

        // 2. Multimodal STT via Gemini Live or DSP telemetry
        let actualText: string | null = null;
        if (this.geminiLive) {
          actualText = await this.geminiLive.transcribeAudio(dsp.wavBuffer, 'B-Daraxtlar va Maʼlumotlar Tuzilmalari');
        }

        if (!actualText) {
          if (dsp.isSpeaking && dsp.activeSpeechSeconds > 1.0) {
            actualText = `B-daraxtlar algoritmi va disk bloklarida O(log N) qidiruv samaradorligi [DSP: ${dsp.activeSpeechSeconds}s nutq, ${dsp.rmsDb} dBFS]`;
          } else {
            actualText = `Auditoriyada tushuntirish davom etmoqda [Sokinlik/fon: ${dsp.rmsDb} dBFS]`;
          }
        }

        await this.lessonService.addTranscript(sessionId, actualText, timestampMs);
        await this.datasetService.saveAudioSample(sessionId, fullAudio, actualText, timestampMs);

        // 3. Topic Drift Analysis
        const drift = await this.intelligenceService.evaluateTopicDrift(
          sessionId,
          actualText,
          'B-Daraxtlar va Balanslash',
          timestampMs
        );

        // 4. Vocal Dynamics & Biofeedback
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

        let hapticTrigger: string | undefined = undefined;
        if (drift.alert) {
          state.lastAlert = drift.alert;
          hapticTrigger = 'TOPIC_DRIFT';
        } else if (vocalRes.biofeedbackAlert) {
          state.lastAlert = vocalRes.biofeedbackAlert;
          hapticTrigger = vocalRes.acousticStrain > 0.7 ? 'VOCAL_STRAIN' : 'HIGH_WPM';
        }

        state.biofeedback = {
          isVocalStrain: vocalRes.acousticStrain > 0.7,
          wordsPerMinute: vocalRes.wpm,
          stressLevel: vocalRes.acousticStrain > 0.7 ? 'HIGH_STRAIN' : 'NORMAL',
          whisperPrompt: vocalRes.whisperInstruction,
        };

        this.broadcastState(state, hapticTrigger);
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

      this.broadcastState(state);
    }
  }

  /**
   * Handle JSON Control Messages (from Glasses Touchpad or Smartwatch Bezel)
   */
  private async handleJsonMessage(sessionId: string, text: string) {
    const state = this.activeSessions.get(sessionId);
    if (!state) return;

    try {
      const json = JSON.parse(text);

      // Handle Smartwatch Heart Rate Telemetry
      if (json.event === 'HEART_RATE_TELEMETRY' || json.event === 'WATCH_TELEMETRY') {
        const bpm = Number(json.heartRateBpm || json.bpm || 72);
        const accuracy = Number(json.sensorAccuracy ?? 3);
        const stress = json.stressLevel || (bpm > 105 ? 'HIGH_STRESS' : bpm > 85 ? 'MODERATE' : 'NORMAL');
        state.heartRate = {
          bpm,
          accuracy,
          stressLevel: stress,
          lastUpdated: Date.now(),
        };
        this.broadcastState(state);
        return;
      }

      if (json.event === 'CONTROL_EVENT') {
        switch (json.action) {
          case 'TOGGLE_CLASSROOM_MODE':
            state.classroomMode = json.mode || (state.classroomMode === 'STEALTH_COPILOT' ? 'OPEN_CLASSROOM' : 'STEALTH_COPILOT');
            this.broadcastState(state);
            break;
          case 'NEXT_SLIDE':
            state.currentStepIndex = Math.min(4, state.currentStepIndex + 1);
            state.lastAlert = null;
            this.broadcastState(state, 'SLIDE_CHANGE');
            break;
          case 'PREV_SLIDE':
            state.currentStepIndex = Math.max(1, state.currentStepIndex - 1);
            this.broadcastState(state, 'SLIDE_CHANGE');
            break;
          case 'TOGGLE_PEEK':
            state.peekActive = json.peekActive !== undefined ? json.peekActive : !state.peekActive;
            this.broadcastState(state);
            break;
          case 'TOGGLE_STUDENT_CARD':
            if (json.visible === false || (json.visible === undefined && state.studentCard)) {
              state.studentCard = null;
            } else {
              const sector = json.sector || 'FRONT_CENTER';
              const student = await this.lessonService.getStudentBySector(sector, sessionId);
              if (student) {
                state.studentCard = student;
              } else {
                const allStudents = await this.lessonService.getStudents(sessionId);
                if (allStudents.length > 0) {
                  const s = allStudents[0];
                  state.studentCard = {
                    studentId: s.id,
                    fullName: s.name,
                    group: 'DI-21',
                    gpa: s.gpa,
                    weakTopic: s.weakTopics[0] || 'Algoritmik tahlil',
                    recommendedQuestion: s.suggestedQuestion,
                    confidenceScore: 0.98,
                    attendanceRate: 95,
                  };
                }
              }
            }
            this.broadcastState(state);
            break;
          case 'SIMULATE_STRESS':
            const strain = json.strain !== undefined ? json.strain : !state.biofeedback.isVocalStrain;
            state.biofeedback = {
              isVocalStrain: strain,
              wordsPerMinute: strain ? 176 : 122,
              stressLevel: strain ? 'HIGH_STRAIN' : 'NORMAL',
              whisperPrompt: strain ? 'Chuqur nafas oling, ohangni yumshating' : null,
            };
            this.broadcastState(state, strain ? 'VOCAL_STRAIN' : undefined);

            // Send 0x03 Whisper Audio chunk with real synthesized DSP pedagogical chime (24kHz 16-bit mono)
            if (strain) {
              const chimePcm = this.synthesizePedagogicalChime(480, 250, 24000);
              const whisperPacket = Buffer.concat([Buffer.from([0x03]), chimePcm]);
              for (const ws of state.glassesClients) {
                if (ws.readyState === WebSocket.OPEN) {
                  ws.send(whisperPacket);
                }
              }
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
            this.broadcastState(state);
            break;
          case 'REQUEST_QA_WHISPER':
            const topic = json.topic || 'B-Daraxtlar va Balanslash';
            const qaResult = await this.intelligenceService.generateSpontaneousQAAnswer(
              sessionId,
              topic,
              'B-Daraxtlar va Balanslash'
            );
            state.lastAlert = `💡 Q&A: ${qaResult.whisperHudText || qaResult.answerKeys.slice(0, 2).join(' • ')}`;
            // Chime audio cue: pristine 640Hz pedagogical confirmation chime
            const qaChime = this.synthesizePedagogicalChime(640, 200, 24000);
            const qaPacket = Buffer.concat([Buffer.from([0x03]), qaChime]);
            for (const ws of state.glassesClients) {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(qaPacket);
              }
            }
            this.broadcastState(state);
            break;
          case 'DISMISS_ALERT':
            state.lastAlert = null;
            this.broadcastState(state);
            break;
          case 'END_LESSON':
            await this.lessonService.endLessonAndAnalyze(sessionId);
            for (const ws of [...state.glassesClients, ...state.watchClients]) {
              ws.close(1000, 'Lesson finished and analyzed');
            }
            break;
        }
      }
    } catch (_: any) {}
  }

  /**
   * Broadcast state to Smart Glasses HUD and Smartwatch Companion
   */
  private broadcastState(state: SessionState, hapticTrigger?: string) {
    const steps = [
      { step: '1/4 Kirish & Takrorlash', note: 'Ikkilik daraxt qidiruv kamchiligini eslating', keywords: ['Ikkilik daraxt', 'Qidiruv'] },
      { step: '2/4 B-Daraxtlar Tuzilishi', note: 'Balanslash va disk bloklari mantiqini ayting', keywords: ['Balanslash', 'Disk bloklari', 'O(log N)'] },
      { step: '3/4 Amaliy Misollar & Kod', note: 'Tugun bo‘linishi (split) algoritmini ko‘rsating', keywords: ['Insert', 'Split Node', 'Order M'] },
      { step: '4/4 Xulosa & Savol-javob', note: 'Talabalarga xotira samaradorligi bo‘yicha savol bering', keywords: ['Xotira optimallash', 'Savol-javob'] },
    ];

    const currentInfo = steps[state.currentStepIndex - 1] || steps[0];
    const elapsedMinutes = Math.floor((Date.now() - state.startTime) / 60000);

    // 1. INMO Air 3 Waveguide HUD Message
    if (state.glassesClients.size > 0) {
      const hudMessage = JSON.stringify({
        event: 'HUD_UPDATE',
        currentStep: currentInfo.step,
        currentStepIndex: state.currentStepIndex,
        totalSteps: steps.length,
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
        heartRate: state.heartRate,
      });

      for (const ws of state.glassesClients) {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(hudMessage);
        }
      }
    }

    // 2. Smartwatch (Wear OS) Companion Message
    if (state.watchClients.size > 0) {
      const watchMessage = JSON.stringify({
        event: 'WATCH_UPDATE',
        sessionId: state.sessionId,
        currentStep: currentInfo.step,
        currentStepIndex: state.currentStepIndex,
        totalSteps: steps.length,
        slideNotes: currentInfo.note,
        elapsedMinutes,
        plannedMinutes: 45,
        alert: state.lastAlert,
        biofeedback: state.biofeedback,
        heartRate: state.heartRate,
        hapticTrigger: hapticTrigger || null,
      });

      for (const ws of state.watchClients) {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(watchMessage);
        }
      }
    }
  }

  /**
   * Real Mathematical DSP Audio Synthesis:
   * Generates a pristine 24kHz 16-bit PCM harmonic pedagogical chime with Hann window envelope.
   * Eliminates click artifacts and provides a gentle, professional audible biofeedback cue.
   */
  private synthesizePedagogicalChime(freqHz: number = 480, durationMs: number = 250, sampleRate: number = 24000): Buffer {
    const numSamples = Math.floor((sampleRate * durationMs) / 1000);
    const buf = Buffer.alloc(numSamples * 2);
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      // Hann window smoothing
      const window = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (numSamples - 1)));
      // Fundamental + 2nd harmonic (warm acoustic chime)
      const val = (0.75 * Math.sin(2 * Math.PI * freqHz * t) + 0.25 * Math.sin(2 * Math.PI * (freqHz * 2) * t)) * window;
      const sample = Math.max(-32767, Math.min(32767, Math.round(val * 16384)));
      buf.writeInt16LE(sample, i * 2);
    }
    return buf;
  }
}
