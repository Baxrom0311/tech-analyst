import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { IntelligenceService } from '../src/modules/intelligence/intelligence.service';
import { GeminiLiveService } from '../src/modules/ai/gemini-live.service';
import { GeminiVisionService, SectorName } from '../src/modules/ai/gemini-vision.service';
import { PrismaService } from '../src/prisma.service';

describe('RealTeach Multimodal AI & Intelligence Subsystem', () => {
  let intelligenceService: IntelligenceService;
  let geminiLiveService: GeminiLiveService;
  let geminiVisionService: GeminiVisionService;

  const mockPrismaService = {
    topicDriftEvent: {
      create: jest.fn().mockImplementation((args) => Promise.resolve({ id: 'drift-1', ...args.data })),
    },
    vocalToneMetric: {
      create: jest.fn().mockImplementation((args) => Promise.resolve({ id: 'tone-1', ...args.data })),
    },
    audienceEmotionMetric: {
      create: jest.fn().mockImplementation((args) => Promise.resolve({ id: 'emotion-1', ...args.data })),
    },
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'AI_PROVIDER') return 'mock';
      if (key === 'GEMINI_API_KEY') return undefined;
      return null;
    }),
  };

  beforeAll(async () => {
    process.env.AI_PROVIDER = 'mock';

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IntelligenceService,
        GeminiLiveService,
        GeminiVisionService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    intelligenceService = module.get<IntelligenceService>(IntelligenceService);
    geminiLiveService = module.get<GeminiLiveService>(GeminiLiveService);
    geminiVisionService = module.get<GeminiVisionService>(GeminiVisionService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // =========================================================================
  // 1. GEMINI LIVE SERVICE TESTS
  // =========================================================================
  describe('GeminiLiveService', () => {
    it('should be defined and initialize in mock mode without API key', () => {
      expect(geminiLiveService).toBeDefined();
      expect(geminiLiveService.isMockMode()).toBe(true);
    });

    it('should generate a valid Live session token and endpoint configuration', async () => {
      const config = await geminiLiveService.createLiveSessionToken({
        model: 'gemini-2.0-flash-exp',
        voice: 'Aoede',
      });

      expect(config).toBeDefined();
      expect(config.token).toContain('live_token');
      expect(config.model).toBe('gemini-2.0-flash-exp');
      expect(config.voice).toBe('Aoede');
      expect(config.endpoint).toContain('generativelanguage.googleapis.com');
      expect(config.provider).toBe('mock');
      expect(config.expiresAt).toBeGreaterThan(Date.now());
    });

    it('should process live voice queries and return whisper bullets and uzbek response', async () => {
      const query = "B-daraxtlarda balanslash qanday amalga oshiriladi?";
      const response = await geminiLiveService.processVoiceQuery(query, {
        courseName: "Ma'lumotlar Tuzilmalari",
        topicTitle: "B-Daraxtlar va Balanslash",
      });

      expect(response).toBeDefined();
      expect(response.transcription).toBe(query);
      expect(response.responseUzbek).toBeDefined();
      expect(response.whisperBullets.length).toBeGreaterThanOrEqual(2);
      expect(response.provider).toBe('mock');
      expect(response.latencyMs).toBeLessThan(1000);
    });

    it('should buffer and acknowledge audio stream chunk from INMO Air 3', async () => {
      const dummyAudioChunk = Buffer.alloc(3200); // 100ms of 16kHz audio
      const result = await geminiLiveService.streamAudioChunk(dummyAudioChunk, 'test-session');

      expect(result.chunkSizeBytes).toBe(3200);
      expect(result.status).toBe('BUFFERED_STREAM');
      expect(result.receivedAt).toBeLessThanOrEqual(Date.now());
    });
  });

  // =========================================================================
  // 2. GEMINI VISION SERVICE TESTS
  // =========================================================================
  describe('GeminiVisionService', () => {
    it('should be defined and analyze classroom frame with emotion classification', async () => {
      expect(geminiVisionService).toBeDefined();

      const dummyFrame = Buffer.from('mock_image_bytes_data_123456');
      const analysis = await geminiVisionService.analyzeClassroomFrame(dummyFrame);

      expect(analysis).toBeDefined();
      expect(analysis.focusedPercent).toBeGreaterThanOrEqual(0);
      expect(analysis.focusedPercent).toBeLessThanOrEqual(100);
      expect(analysis.boredPercent).toBeGreaterThanOrEqual(0);
      expect(analysis.confusedPercent).toBeGreaterThanOrEqual(0);
      expect(analysis.positivePercent).toBeGreaterThanOrEqual(0);
      expect(analysis.overallEngagement).toBeGreaterThan(0);
      expect(analysis.headCountEstimate).toBeGreaterThanOrEqual(15);
      expect(analysis.provider).toBe('mock');
    });

    it('should produce 6 spatial sectors and detect cold zone', async () => {
      const dummyFrame = Buffer.from('mock_frame_for_spatial_analysis');
      const analysis = await geminiVisionService.analyzeClassroomFrame(dummyFrame);

      const expectedSectors: SectorName[] = [
        'FRONT_LEFT', 'FRONT_CENTER', 'FRONT_RIGHT',
        'BACK_LEFT', 'BACK_CENTER', 'BACK_RIGHT'
      ];

      for (const sectorName of expectedSectors) {
        expect(analysis.sectors[sectorName]).toBeDefined();
        expect(analysis.sectors[sectorName].sector).toBe(sectorName);
        expect(analysis.sectors[sectorName].focusedPercent).toBeGreaterThanOrEqual(0);
        expect(analysis.sectors[sectorName].studentCount).toBeGreaterThan(0);
      }

      // Front center should typically have higher engagement than back left in classroom
      expect(analysis.sectors.FRONT_CENTER.focusedPercent).toBeGreaterThanOrEqual(
        analysis.sectors.BACK_LEFT.focusedPercent
      );
    });

    it('should trigger alert when confusion or boredom exceeds threshold', () => {
      const sectorsWithColdZone = {
        FRONT_LEFT: { sector: 'FRONT_LEFT' as const, focusedPercent: 85, boredPercent: 5, confusedPercent: 5, positivePercent: 5, studentCount: 5, engagementScore: 88, isColdZone: false },
        FRONT_CENTER: { sector: 'FRONT_CENTER' as const, focusedPercent: 90, boredPercent: 3, confusedPercent: 2, positivePercent: 5, studentCount: 6, engagementScore: 92, isColdZone: false },
        FRONT_RIGHT: { sector: 'FRONT_RIGHT' as const, focusedPercent: 85, boredPercent: 5, confusedPercent: 5, positivePercent: 5, studentCount: 5, engagementScore: 88, isColdZone: false },
        BACK_LEFT: { sector: 'BACK_LEFT' as const, focusedPercent: 40, boredPercent: 45, confusedPercent: 10, positivePercent: 5, studentCount: 4, engagementScore: 42, isColdZone: true },
        BACK_CENTER: { sector: 'BACK_CENTER' as const, focusedPercent: 70, boredPercent: 15, confusedPercent: 8, positivePercent: 7, studentCount: 5, engagementScore: 72, isColdZone: false },
        BACK_RIGHT: { sector: 'BACK_RIGHT' as const, focusedPercent: 65, boredPercent: 20, confusedPercent: 10, positivePercent: 5, studentCount: 4, engagementScore: 67, isColdZone: false },
      };

      const spatialResult = geminiVisionService.evaluateSpatialDistribution(sectorsWithColdZone);
      expect(spatialResult.coldZoneAlert).toBeDefined();
      expect(spatialResult.coldZoneAlert).toContain('BACK_LEFT');
      expect(spatialResult.dominantEngagementSector).toBe('FRONT_CENTER');
    });
  });

  // =========================================================================
  // 3. SYLLABUS DRIFT ENGINE TESTS
  // =========================================================================
  describe('IntelligenceService - Syllabus Drift Engine', () => {
    it('should compute high relevance when transcript adheres to expected syllabus topic', async () => {
      const onTopicTranscript = "Bugun B-Daraxtlar strukturasi va ularda balanslash algoritmini ko'rib chiqamiz. Tugunlar bo'linishi qidiruv tezligini ta'minlaydi.";
      const expectedTopic = "B-Daraxtlar va Balanslash";

      const result = await intelligenceService.evaluateTopicDrift(
        'session-101',
        onTopicTranscript,
        expectedTopic,
        1000,
        ['B-Daraxtlar', 'Balanslash', 'Tugunlar', 'Qidiruv']
      );

      expect(result.relevanceScore).toBeGreaterThanOrEqual(0.70);
      expect(result.isOffTopic).toBe(false);
      expect(result.alert).toBeNull();
      expect(result.driftReason).toBeNull();
      expect(result.matchedKeywords.length).toBeGreaterThan(0);
      expect(mockPrismaService.topicDriftEvent.create).toHaveBeenCalled();
    });

    it('should detect off-topic drift when discussion deviates into casual conversation', async () => {
      const offTopicTranscript = "Kechagi futbol o'yinini ko'rdingizmi? Real Madrid va Barselona zo'r o'yin qildi, tushlikka osh yeymiz.";
      const expectedTopic = "B-Daraxtlar va Balanslash";

      const result = await intelligenceService.evaluateTopicDrift(
        'session-102',
        offTopicTranscript,
        expectedTopic,
        2000
      );

      expect(result.relevanceScore).toBeLessThan(0.65);
      expect(result.isOffTopic).toBe(true);
      expect(result.alert).toContain('⚠️ Mavzuga qayting: "B-Daraxtlar va Balanslash"');
      expect(result.driftReason).toBeDefined();
    });

    it('should respect syllabusTopics parameter for extended keyword matching', async () => {
      const transcript = "Keling disk bloklaridagi indekslash va xotira murakkabligi mezonlarini solishtiramiz.";
      const expectedTopic = "B-Daraxtlar";
      const syllabusTopics = ["Disk bloklari", "Indekslash", "Xotira murakkabligi"];

      const result = await intelligenceService.evaluateTopicDrift(
        'session-103',
        transcript,
        expectedTopic,
        3000,
        syllabusTopics
      );

      expect(result.relevanceScore).toBeGreaterThanOrEqual(0.65);
      expect(result.isOffTopic).toBe(false);
      expect(result.matchedKeywords.some((k) => ['disk', 'bloklari', 'indekslash', 'xotira'].includes(k))).toBe(true);
    });
  });

  // =========================================================================
  // 4. VOCAL DYNAMICS & BIOFEEDBACK GUARD TESTS
  // =========================================================================
  describe('IntelligenceService - Vocal Dynamics & Biofeedback Guard', () => {
    it('should recognize normal engaging pace between 110 and 150 WPM', async () => {
      // 120 words in 60 seconds = 120 WPM
      const result = await intelligenceService.evaluateVocalDynamicsAndBiofeedback(
        'session-201',
        120,
        60,
        1000,
        { acousticStrain: 0.2, pitchHz: 150 }
      );

      expect(result.wpm).toBe(120);
      expect(result.toneType).toBe('ENGAGING_ENERGETIC');
      expect(result.interactionStyle).toBe('COLLABORATIVE');
      expect(result.biofeedbackAlert).toBeNull();
      expect(result.ethicsCompliance).toBeGreaterThan(0.9);
      expect(mockPrismaService.vocalToneMetric.create).toHaveBeenCalled();
    });

    it('should detect RUSHED pace (>165 WPM) and issue speed warning', async () => {
      // 180 words in 60 seconds = 180 WPM
      const result = await intelligenceService.evaluateVocalDynamicsAndBiofeedback(
        'session-202',
        180,
        60,
        2000
      );

      expect(result.wpm).toBe(180);
      expect(result.toneType).toBe('RUSHED');
      expect(result.biofeedbackAlert).toContain("⏱️ Nutq juda tez");
      expect(result.whisperInstruction).toBeDefined();
    });

    it('should detect MONOTONOUS pace (<85 WPM) and prompt teacher to boost energy', async () => {
      // 60 words in 60 seconds = 60 WPM
      const result = await intelligenceService.evaluateVocalDynamicsAndBiofeedback(
        'session-203',
        60,
        60,
        3000
      );

      expect(result.wpm).toBe(60);
      expect(result.toneType).toBe('MONOTONOUS');
      expect(result.biofeedbackAlert).toContain("📢 Nutq sust");
    });

    it('should trigger biofeedback whisper "Nafas oling, ohangni yumshating" on high acoustic strain', async () => {
      const result = await intelligenceService.evaluateVocalDynamicsAndBiofeedback(
        'session-204',
        130,
        60,
        4000,
        {
          acousticStrain: 0.85, // High strain
          pitchHz: 285,         // High pitch tension
        }
      );

      expect(result.biofeedbackAlert).toBe('🧘 Nafas oling, ohangni yumshating');
      expect(result.whisperInstruction).toContain('ohangni yumshating');
      expect(result.toneType).toBe('HARSH_AGGRESSIVE');
    });

    it('should maintain backward compatibility with evaluateVocalTone', async () => {
      const result = await intelligenceService.evaluateVocalTone('session-205', 130, 60, 5000);
      expect(result.wpm).toBe(130);
      expect(result.toneType).toBeDefined();
    });
  });

  // =========================================================================
  // 5. CLASSROOM SPATIAL HEATMAP ENGINE TESTS
  // =========================================================================
  describe('IntelligenceService - Classroom Spatial Heatmap Engine', () => {
    it('should calculate 6 sectors with attention and boredom distribution', async () => {
      const heatmap = await intelligenceService.evaluateSpatialHeatmap('session-301');

      expect(heatmap.sectors).toBeDefined();
      expect(Object.keys(heatmap.sectors).length).toBe(6);

      const frontCenter = heatmap.sectors.FRONT_CENTER;
      expect(frontCenter.focusedPercent).toBeGreaterThanOrEqual(80);
      expect(frontCenter.isColdZone).toBe(false);

      const backLeft = heatmap.sectors.BACK_LEFT;
      expect(backLeft.boredPercent).toBeGreaterThanOrEqual(30);
      expect(backLeft.isColdZone).toBe(true);

      expect(heatmap.coldZoneAlert).toContain('BACK_LEFT');
      expect(heatmap.dominantEngagementSector).toBe('FRONT_CENTER');
      expect(heatmap.overallEngagement).toBeGreaterThan(60);
    });

    it('should support custom sector inputs and detect right rear cold zone', async () => {
      const customSectors = {
        BACK_RIGHT: {
          focusedPercent: 35,
          boredPercent: 55,
          confusedPercent: 10,
          positivePercent: 0,
        },
      };

      const heatmap = await intelligenceService.evaluateSpatialHeatmap(
        'session-302',
        undefined,
        Date.now(),
        customSectors
      );

      expect(heatmap.sectors.BACK_RIGHT.isColdZone).toBe(true);
      expect(heatmap.coldZoneAlert).toContain('BACK_RIGHT');
    });

    it('should integrate with GeminiVisionService when camera frame is provided', async () => {
      const mockFrame = Buffer.from('classroom_camera_snapshot');
      const heatmap = await intelligenceService.evaluateSpatialHeatmap('session-303', mockFrame);

      expect(heatmap.sectors).toBeDefined();
      expect(heatmap.overallEngagement).toBeGreaterThan(0);
      expect(mockPrismaService.audienceEmotionMetric.create).toHaveBeenCalled();
    });

    it('should maintain backward compatibility with evaluateAudienceEmotion', async () => {
      const dummyFrame = Buffer.from('test_frame');
      const result = await intelligenceService.evaluateAudienceEmotion('session-304', dummyFrame, 1000);

      expect(result.focusedPercent).toBeDefined();
      expect(result.boredPercent).toBeDefined();
      expect(result.confusedPercent).toBeDefined();
      expect(result.positivePercent).toBeDefined();
    });
  });

  // =========================================================================
  // 6. SPONTANEOUS Q&A KNOWLEDGE WHISPER TESTS
  // =========================================================================
  describe('IntelligenceService - Spontaneous Q&A Knowledge Whisper', () => {
    it('should generate academic answer keys in under 1.5 seconds (1500ms benchmark)', async () => {
      const question = "B-daraxtda qidiruv murakkabligi nima uchun O(log N) ga teng?";
      const startTime = Date.now();

      const result = await intelligenceService.generateSpontaneousQAAnswer(
        'session-401',
        question,
        'B-Daraxtlar va Qidiruv Algoritmlari'
      );

      const durationMs = Date.now() - startTime;

      expect(durationMs).toBeLessThan(1500);
      expect(result.responseTimeMs).toBeLessThan(1500);
      expect(result.question).toBe(question);
      expect(result.answerKeys.length).toBeGreaterThanOrEqual(2);
      expect(result.academicFact).toContain('B-daraxt');
      expect(result.suggestedCounterQuestion).toBeDefined();
      expect(result.whisperHudText).toContain('•');
      expect(result.confidenceScore).toBeGreaterThanOrEqual(0.9);
    });

    it('should provide precise distinction between B-Tree and B+ Tree', async () => {
      const question = "B-Tree bilan B+ Tree ning qanday farqi bor?";
      const result = await intelligenceService.generateSpontaneousQAAnswer('session-402', question);

      expect(result.answerKeys.some((k) => k.includes('B-Tree') || k.includes('B+'))).toBe(true);
      expect(result.academicFact).toContain('B+ Tree');
      expect(result.suggestedCounterQuestion).toContain('PostgreSQL');
    });

    it('should explain node splitting algorithm for unexpected student inquiries', async () => {
      const question = "B-daraxtga yangi element qo'shganda tugun qanday bo'linadi (split)?";
      const result = await intelligenceService.generateSpontaneousQAAnswer('session-403', question);

      expect(result.answerKeys.some((k) => k.toLowerCase().includes('median') || k.toLowerCase().includes('ildiz'))).toBe(true);
      expect(result.academicFact).toContain('pastdan yuqoriga');
    });
  });

  describe('AudioDspService - Digital Signal Processing (DSP) Engine', () => {
    let audioDsp: any;

    beforeAll(async () => {
      const { AudioDspService } = await import('../src/modules/intelligence/audio-dsp.service');
      audioDsp = new AudioDspService();
    });

    it('should calculate exact mathematical RMS dBFS and zero-crossing rate from raw PCM', () => {
      // 1 second of 16kHz sine wave at 200 Hz
      const sampleRate = 16000;
      const freq = 200;
      const buffer = Buffer.alloc(sampleRate * 2);
      for (let i = 0; i < sampleRate; i++) {
        const sample = Math.round(16000 * Math.sin((2 * Math.PI * freq * i) / sampleRate));
        buffer.writeInt16LE(sample, i * 2);
      }

      const res = audioDsp.analyzePcmBuffer(buffer, sampleRate);
      expect(res.rmsDb).toBeGreaterThan(-10);
      expect(res.rmsDb).toBeLessThan(-3);
      expect(res.isSpeaking).toBe(true);
      expect(res.speechRatio).toBeGreaterThan(0.8);
      expect(res.wavBuffer.length).toBe(buffer.length + 44);
      expect(res.wavBuffer.subarray(0, 4).toString()).toBe('RIFF');
      expect(res.wavBuffer.subarray(8, 12).toString()).toBe('WAVE');
    });

    it('should detect silence when PCM buffer contains zero amplitudes', () => {
      const silenceBuffer = Buffer.alloc(16000 * 2, 0);
      const res = audioDsp.analyzePcmBuffer(silenceBuffer, 16000);

      expect(res.rmsDb).toBe(-96.0);
      expect(res.isSpeaking).toBe(false);
      expect(res.speechRatio).toBe(0);
      expect(res.acousticStrain).toBe(0);
    });

    it('should detect vocal strain when high amplitude and high frequency are present', () => {
      // Loud shouting audio at 350 Hz with full scale amplitude
      const sampleRate = 16000;
      const buffer = Buffer.alloc(sampleRate * 2);
      for (let i = 0; i < sampleRate; i++) {
        const sample = Math.round(30000 * Math.sin((2 * Math.PI * 350 * i) / sampleRate));
        buffer.writeInt16LE(sample, i * 2);
      }

      const res = audioDsp.analyzePcmBuffer(buffer, sampleRate);
      expect(res.acousticStrain).toBeGreaterThan(0.65);
    });
  });

  describe('RagService - PostgreSQL pgvector & 768-D Vector Embeddings', () => {
    let ragService: any;

    beforeAll(async () => {
      const { RagService } = await import('../src/modules/rag/rag.service');
      ragService = new RagService({} as any, { get: () => undefined } as any);
    });

    it('should generate a 768-dimensional normalized dense vector with L2 norm = 1.0', async () => {
      const vec = await ragService.generateEmbedding('B-Daraxtlar va disk bloklari');
      expect(vec.length).toBe(768);

      let sumSq = 0;
      for (const val of vec) {
        sumSq += val * val;
      }
      const norm = Math.sqrt(sumSq);
      expect(norm).toBeCloseTo(1.0, 2);
    });

    it('should yield higher cosine dot-product for semantically similar texts than dissimilar texts', async () => {
      const vecA = await ragService.generateEmbedding('B-Daraxtlar va balanslash algoritmlari');
      const vecB = await ragService.generateEmbedding('B-Daraxtlar qidiruv va balanslash amallari');
      const vecC = await ragService.generateEmbedding('Futbol chempionlar ligasi va kofe ichish');

      const dotProduct = (a: number[], b: number[]) => a.reduce((sum, val, idx) => sum + val * b[idx], 0);

      const simSimilar = dotProduct(vecA, vecB);
      const simDissimilar = dotProduct(vecA, vecC);

      expect(simSimilar).toBeGreaterThan(simDissimilar);
    });
  });
});
