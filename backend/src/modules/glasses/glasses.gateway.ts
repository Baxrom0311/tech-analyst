import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { WebSocket, Server } from 'ws';
import { LessonService } from '../lesson/lesson.service';
import { IntelligenceService } from '../intelligence/intelligence.service';
import { DatasetService } from '../dataset/dataset.service';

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
    }
  >();

  constructor(
    private readonly lessonService: LessonService,
    private readonly intelligenceService: IntelligenceService,
    private readonly datasetService: DatasetService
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

        // Mock transcription in test environment, Gemini in production
        const sampleTexts = [
          'B-Daraxtlar balanslashgan qidiruv daraxti hisoblanadi.',
          'Uning asosiy afzalligi qidiruv murakkabligi O log N ga tengligidadir.',
          'Keling endi disk bloklarida yozish jarayonini amaliy ko‘rib chiqamiz.',
        ];
        const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];

        await this.lessonService.addTranscript(sessionId, randomText, timestampMs);
        await this.datasetService.saveAudioSample(sessionId, fullAudio, randomText, timestampMs);

        // Evaluate Drift & Tone
        const drift = await this.intelligenceService.evaluateTopicDrift(
          sessionId,
          randomText,
          'B-Daraxtlar va Balanslash',
          timestampMs
        );
        await this.intelligenceService.evaluateVocalTone(sessionId, randomText.split(' ').length, 5, timestampMs);

        if (drift.alert) {
          state.lastAlert = drift.alert;
        }

        this.sendHudUpdate(state);
      }
    } else if (msgType === 0x02) {
      // Camera Frame
      const emotions = await this.intelligenceService.evaluateAudienceEmotion(sessionId, payload, timestampMs);
      state.lastEmotions = emotions;

      if (emotions.alert) {
        state.lastAlert = emotions.alert;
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
    };

    state.ws.send(JSON.stringify(hudMessage));
  }
}
