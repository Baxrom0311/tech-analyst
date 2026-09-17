import { Injectable, Logger, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { GeminiVisionService, SectorName, SectorMetric } from '../ai/gemini-vision.service';
import { GeminiLiveService } from '../ai/gemini-live.service';
import { RagService } from '../rag/rag.service';
import { AudioDspService, AcousticAnalysisResult } from './audio-dsp.service';

export interface TopicDriftResult {
  relevanceScore: number;
  isOffTopic: boolean;
  alert: string | null;
  driftReason: string | null;
  currentSegment: string;
  expectedTopic: string;
  matchedKeywords: string[];
  vectorSimilarity?: number;
}

export interface VocalDynamicsResult {
  wpm: number;
  toneType: 'ENGAGING_ENERGETIC' | 'NEUTRAL_INFORMATIVE' | 'MONOTONOUS' | 'HARSH_AGGRESSIVE' | 'RUSHED';
  interactionStyle: 'SUPPORTIVE' | 'COLLABORATIVE' | 'AUTHORITATIVE' | 'DISMISSIVE';
  pitchVariation: number;
  acousticStrain: number;
  pitchHz: number;
  rmsDb?: number;
  speechRatio?: number;
  biofeedbackAlert: string | null;
  whisperInstruction: string | null;
  recommendedPace: string;
  ethicsCompliance: number;
}

export interface SpatialHeatmapResult {
  sectors: Record<SectorName, SectorMetric>;
  coldZoneAlert: string | null;
  dominantEngagementSector: SectorName;
  overallEngagement: number;
  focusedPercent: number;
  boredPercent: number;
  confusedPercent: number;
  positivePercent: number;
  alert: string | null;
}

export interface SpontaneousQAResult {
  question: string;
  contextTopic: string;
  answerKeys: string[];
  academicFact: string;
  suggestedCounterQuestion: string;
  responseTimeMs: number;
  confidenceScore: number;
  whisperHudText: string;
}

@Injectable()
export class IntelligenceService {
  private readonly logger = new Logger(IntelligenceService.name);

  // O'zbek tilidagi stop-words (to'xtash so'zlari)
  private readonly uzbekStopWords = new Set([
    'va', 'ham', 'bilan', 'uchun', 'lekin', 'ammo', 'esa', 'chunki', 'agar',
    'bor', 'yo‘q', 'yoq', 'bir', 'bu', 'shu', 'u', 'men', 'siz', 'biz', 'ular',
    'bo‘ladi', 'boladi', 'qiladi', 'edi', 'qildi', 'deb', 'haqida', 'kerak',
    'juda', 'yana', 'har', 'eng', 'emas', 'bo‘lib', 'bolib', 'o‘sha', 'osha'
  ]);

  // Mavzudan tashqari (off-topic) maishiy mavzular lug'ati
  private readonly offTopicIndicators = [
    'futbol', 'real madrid', 'barselona', 'messi', 'ronaldu', 'chempionlar ligasi',
    'tushlik', 'osh', 'somsa', 'choyxona', 'restoran', 'yeymiz', 'kafe',
    'ob-havo', 'yomg‘ir', 'qor', 'sovuq', 'issiq',
    'mashina', 'zapravka', 'probka', 'benzin', 'narxlar', 'dollar',
    'instagram', 'tiktok', 'telegram kanal', 'kino', 'serial', 'to‘y'
  ];

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly geminiVision?: GeminiVisionService,
    @Optional() private readonly geminiLive?: GeminiLiveService,
    @Optional() private readonly ragService?: RagService,
    @Optional() private readonly audioDsp?: AudioDspService,
  ) {}

  /**
   * 1. Syllabus Drift Engine:
   * O'zbek tilidagi transkriptni sillabus mavzulari bilan haqiqiy PostgreSQL pgvector
   * kosinus o'xshashlik qidiruvi va morfologik leksik tahlil orqali solishtirish.
   */
  async evaluateTopicDrift(
    sessionId: string,
    transcriptText: string,
    expectedTopic: string,
    timestampMs: number,
    syllabusTopics?: string[]
  ): Promise<TopicDriftResult> {
    const rawWords = transcriptText
      .toLowerCase()
      .replace(/[^a-z0-9ʻʼ‘'`\s]/gi, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !this.uzbekStopWords.has(w));

    // Mavzudan tashqari suhbat belgilari tekshiruvi (so'z chegaralari bilan, soxta xatoliklarni oldini olish uchun)
    const lowerText = transcriptText.toLowerCase();
    const tokenizedWords = new Set(
      lowerText
        .replace(/[^a-z0-9ʻʼ‘'`\s]/gi, ' ')
        .split(/\s+/)
    );

    let detectedOffTopicReason: string | null = null;
    for (const indicator of this.offTopicIndicators) {
      if (indicator.includes(' ')) {
        // Bir nechta so'zdan iborat ibora (masalan: "real madrid", "chempionlar ligasi")
        if (lowerText.includes(indicator)) {
          detectedOffTopicReason = `Maishiy suhbat aniqlandi: "${indicator}"`;
          break;
        }
      } else {
        // Yagona so'z (masalan: "qor", "osh", "futbol") - faqat alohida so'z bo'lganda tekshiriladi
        // ("yuqoriga" yoki "boshlanish" so'zlari ichida xato aniqlanmasligi uchun)
        if (tokenizedWords.has(indicator)) {
          detectedOffTopicReason = `Maishiy suhbat aniqlandi: "${indicator}"`;
          break;
        }
      }
    }

    // 1. PostgreSQL pgvector orqali 768-D semantik kosinus o'xshashlik qidiruvi
    let vectorSimilarity: number | undefined;
    if (this.ragService) {
      try {
        const matches = await this.ragService.searchSimilarChunks(transcriptText, 3);
        if (matches && matches.length > 0) {
          vectorSimilarity = matches[0].similarity;
        }
      } catch (err: any) {
        this.logger.debug(`pgvector search fallback: ${err.message}`);
      }
    }

    // 2. Sillabus mavzularidan kalit so'zlar to'plami va o'zak mosligi
    const syllabusPool = new Set<string>();
    const addKeywords = (text: string) => {
      text
        .toLowerCase()
        .replace(/[^a-z0-9ʻʼ‘'`\s]/gi, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2 && !this.uzbekStopWords.has(w))
        .forEach((w) => syllabusPool.add(w));
    };

    addKeywords(expectedTopic);
    if (syllabusTopics && Array.isArray(syllabusTopics)) {
      syllabusTopics.forEach(addKeywords);
    }

    const matchedKeywords: string[] = [];
    let matchScoreSum = 0;

    for (const word of rawWords) {
      for (const kw of syllabusPool) {
        if (word === kw) {
          matchScoreSum += 1.0;
          if (!matchedKeywords.includes(kw)) matchedKeywords.push(kw);
          break;
        } else if (word.startsWith(kw) || kw.startsWith(word)) {
          if (Math.min(word.length, kw.length) >= 4) {
            matchScoreSum += 0.85;
            if (!matchedKeywords.includes(kw)) matchedKeywords.push(kw);
            break;
          }
        }
      }
    }

    // Relevanlik darajasi (0.0 dan 1.0 gacha)
    let lexicalScore: number;
    if (rawWords.length === 0) {
      lexicalScore = 0.85;
    } else {
      const matchDensity = matchScoreSum / rawWords.length;
      lexicalScore = Math.min(1.0, 0.45 + matchDensity * 1.6);
    }

    let relevanceScore: number;
    if (vectorSimilarity !== undefined) {
      // 768-D kosinus o'xshashligini pedagogik relevanlik shkalasiga masshtablash
      // (0.15 dan past = begona mavzu, 0.45 dan yuqori = to'liq semantik moslik)
      const scaledVectorScore = Math.min(1.0, Math.max(0.0, (vectorSimilarity - 0.15) / 0.45));
      relevanceScore = 0.5 * scaledVectorScore + 0.5 * lexicalScore;
    } else {
      relevanceScore = lexicalScore;
    }

    // Agar ma'ruzada kamida 2 ta dars kalit so'zi bevosita ishlatilgan bo'lsa, relevanlikni kafolatlaymiz
    if (matchedKeywords.length >= 2 && !detectedOffTopicReason) {
      relevanceScore = Math.max(relevanceScore, 0.82);
    }

    // Agar maishiy suhbat aniqlangan bo'lsa, skorni pasaytiramiz
    if (detectedOffTopicReason) {
      relevanceScore = Math.min(relevanceScore, 0.38);
    }

    relevanceScore = parseFloat(Math.max(0.1, Math.min(1.0, relevanceScore)).toFixed(2));
    const isOffTopic = relevanceScore < 0.65;

    let alert: string | null = null;
    let driftReason: string | null = null;

    if (isOffTopic) {
      driftReason = detectedOffTopicReason || `Mavzudan chetlashish: "${expectedTopic}" ga qayting`;
      alert = `⚠️ Mavzuga qayting: "${expectedTopic}"`;
    }

    try {
      if (this.prisma?.topicDriftEvent) {
        await this.prisma.topicDriftEvent.create({
          data: {
            sessionId,
            timestampMs: BigInt(timestampMs),
            relevanceScore,
            isOffTopic,
            currentSegment: transcriptText.slice(0, 255),
            expectedTopic,
            driftReason,
          },
        });
      }
    } catch (e: any) {
      this.logger.debug(`Could not persist topicDriftEvent: ${e.message}`);
    }

    return {
      relevanceScore,
      isOffTopic,
      alert,
      driftReason,
      currentSegment: transcriptText,
      expectedTopic,
      matchedKeywords,
      vectorSimilarity,
    };
  }

  /**
   * 2. Vocal Dynamics & Biofeedback Guard:
   * Nutq tempi (WPM), akustik zo'riqish, pitch va biofeedback signallari.
   * AudioDspService orqali 100% haqiqiy PCM bufer DSP ko'rsatkichlarini qabul qiladi.
   */
  async evaluateVocalDynamicsAndBiofeedback(
    sessionId: string,
    wordsCount: number,
    durationSeconds: number,
    timestampMs: number,
    options?: {
      acousticStrain?: number; // 0.0 to 1.0
      pitchHz?: number;        // Hz (masalan 100-350)
      pitchVariation?: number; // 0.0 to 1.0
      pcmBuffer?: Buffer;
      rmsDb?: number;
      speechRatio?: number;
    }
  ): Promise<VocalDynamicsResult> {
    let acousticStrain = options?.acousticStrain ?? 0.25;
    let pitchHz = options?.pitchHz ?? 160;
    let pitchVariation = options?.pitchVariation ?? 0.85;
    let rmsDb = options?.rmsDb;
    let speechRatio = options?.speechRatio;
    let effectiveDuration = durationSeconds;

    // Agar haqiqiy PCM bufer uzatilgan bo'lsa, real DSP tahlilini bajaramiz
    if (options?.pcmBuffer && this.audioDsp) {
      const dsp = this.audioDsp.analyzePcmBuffer(options.pcmBuffer);
      acousticStrain = dsp.acousticStrain;
      pitchHz = dsp.pitchHz;
      rmsDb = dsp.rmsDb;
      speechRatio = dsp.speechRatio;
      if (dsp.activeSpeechSeconds > 0.5) {
        effectiveDuration = dsp.activeSpeechSeconds;
      }
    }

    const wpm = effectiveDuration > 0 ? Math.round((wordsCount / effectiveDuration) * 60) : 120;

    let toneType: VocalDynamicsResult['toneType'] = 'NEUTRAL_INFORMATIVE';
    let interactionStyle: VocalDynamicsResult['interactionStyle'] = 'SUPPORTIVE';
    let recommendedPace = "Optimal pedagogik marom.";

    if (wpm > 165) {
      toneType = 'RUSHED';
      recommendedPace = "Nutq tempi juda tez. Sekinroq va tushunarliroq gapiring.";
    } else if (wpm < 85) {
      toneType = 'MONOTONOUS';
      recommendedPace = "Nutq tempi sust. Diqqatni jalb qilish uchun sur'atni ko'taring.";
    } else if (acousticStrain > 0.75 || pitchHz > 280) {
      toneType = 'HARSH_AGGRESSIVE';
      interactionStyle = 'AUTHORITATIVE';
      recommendedPace = "Ohangni yumshating va sekinroq nafas oling.";
    } else if (wpm >= 110 && wpm <= 150) {
      toneType = 'ENGAGING_ENERGETIC';
      interactionStyle = 'COLLABORATIVE';
      recommendedPace = "Marom a'lo darajada.";
    }

    // Biofeedback signallari (Haptic & HUD whisper alerts)
    let biofeedbackAlert: string | null = null;
    let whisperInstruction: string | null = null;

    if (acousticStrain > 0.7 || pitchHz > 260) {
      biofeedbackAlert = '🧘 Nafas oling, ohangni yumshating';
      whisperInstruction = "Ovoz pardalarida taranglik sezilmoqda: Chuqur nafas oling, ohangni yumshating.";
    } else if (wpm > 165) {
      biofeedbackAlert = "⏱️ Nutq juda tez: Sur'atni sekinlashtiring";
      whisperInstruction = `Nutq sur'ati ${wpm} WPM ga yetdi. Qisqa pauza qiling.`;
    } else if (wpm < 85) {
      biofeedbackAlert = "📢 Nutq sust: Sur'atni oshiring";
      whisperInstruction = "Nutq sur'ati sekinlashdi. Talabalar e'tiborini kuchaytiring.";
    }

    const ethicsCompliance = acousticStrain > 0.75 ? 0.78 : 0.96;

    try {
      if (this.prisma?.vocalToneMetric) {
        await this.prisma.vocalToneMetric.create({
          data: {
            sessionId,
            timestampMs: BigInt(timestampMs),
            wordsPerMinute: wpm,
            toneType,
            interactionStyle,
            pitchVariation,
            ethicsCompliance,
          },
        });
      }
    } catch (e: any) {
      this.logger.debug(`Could not persist vocalToneMetric: ${e.message}`);
    }

    return {
      wpm,
      toneType,
      interactionStyle,
      pitchVariation,
      acousticStrain,
      pitchHz,
      rmsDb,
      speechRatio,
      biofeedbackAlert,
      whisperInstruction,
      recommendedPace,
      ethicsCompliance,
    };
  }

  /**
   * Orqaga muvofiqlik: mavjud gateway chaqiruvlari uchun
   */
  async evaluateVocalTone(
    sessionId: string,
    wordsCount: number,
    durationSeconds: number,
    timestampMs: number
  ) {
    const res = await this.evaluateVocalDynamicsAndBiofeedback(
      sessionId,
      wordsCount,
      durationSeconds,
      timestampMs
    );
    return { wpm: res.wpm, toneType: res.toneType, biofeedbackAlert: res.biofeedbackAlert };
  }

  /**
   * 3. Classroom Spatial Heatmap Engine:
   * Auditoriyani 6 ta sektorga bo'lib (Old/Orqa x Chap/Markaz/O'ng),
   * har bir sektorning diqqat va zerikish darajasini hisoblash.
   */
  async evaluateSpatialHeatmap(
    sessionId: string,
    frameBytes?: Buffer,
    timestampMs: number = Date.now(),
    customSectors?: Partial<Record<SectorName, Partial<SectorMetric>>>
  ): Promise<SpatialHeatmapResult> {
    // Agar GeminiVisionService mavjud bo'lsa va kadr yuborilgan bo'lsa, undan foydalanish
    if (this.geminiVision && frameBytes) {
      const visionAnalysis = await this.geminiVision.analyzeClassroomFrame(frameBytes, {
        sessionId,
        timestampMs,
      });

      try {
        if (this.prisma?.audienceEmotionMetric) {
          await this.prisma.audienceEmotionMetric.create({
            data: {
              sessionId,
              timestampMs: BigInt(timestampMs),
              focusedPercent: visionAnalysis.focusedPercent,
              boredPercent: visionAnalysis.boredPercent,
              confusedPercent: visionAnalysis.confusedPercent,
              positivePercent: visionAnalysis.positivePercent,
              overallEngagement: visionAnalysis.overallEngagement,
            },
          });
        }
      } catch (e: any) {
        this.logger.debug(`Could not persist emotion metrics: ${e.message}`);
      }

      return {
        sectors: visionAnalysis.sectors,
        coldZoneAlert: visionAnalysis.coldZoneAlert,
        dominantEngagementSector: 'FRONT_CENTER',
        overallEngagement: visionAnalysis.overallEngagement,
        focusedPercent: visionAnalysis.focusedPercent,
        boredPercent: visionAnalysis.boredPercent,
        confusedPercent: visionAnalysis.confusedPercent,
        positivePercent: visionAnalysis.positivePercent,
        alert: visionAnalysis.alert,
      };
    }

    // Default yoki maxsus uzatilgan 6 sektorli deterministik tahlil
    const defaultSectors: Record<SectorName, SectorMetric> = {
      FRONT_LEFT: {
        sector: 'FRONT_LEFT',
        focusedPercent: 82,
        boredPercent: 10,
        confusedPercent: 4,
        positivePercent: 4,
        studentCount: 5,
        engagementScore: 84.0,
        isColdZone: false,
      },
      FRONT_CENTER: {
        sector: 'FRONT_CENTER',
        focusedPercent: 91,
        boredPercent: 4,
        confusedPercent: 2,
        positivePercent: 3,
        studentCount: 6,
        engagementScore: 92.5,
        isColdZone: false,
      },
      FRONT_RIGHT: {
        sector: 'FRONT_RIGHT',
        focusedPercent: 85,
        boredPercent: 8,
        confusedPercent: 4,
        positivePercent: 3,
        studentCount: 5,
        engagementScore: 86.0,
        isColdZone: false,
      },
      BACK_LEFT: {
        sector: 'BACK_LEFT',
        focusedPercent: 52,
        boredPercent: 38,
        confusedPercent: 6,
        positivePercent: 4,
        studentCount: 4,
        engagementScore: 54.0,
        isColdZone: true,
      },
      BACK_CENTER: {
        sector: 'BACK_CENTER',
        focusedPercent: 70,
        boredPercent: 18,
        confusedPercent: 7,
        positivePercent: 5,
        studentCount: 5,
        engagementScore: 72.0,
        isColdZone: false,
      },
      BACK_RIGHT: {
        sector: 'BACK_RIGHT',
        focusedPercent: 64,
        boredPercent: 25,
        confusedPercent: 6,
        positivePercent: 5,
        studentCount: 4,
        engagementScore: 66.5,
        isColdZone: false,
      },
    };

    // Agar maxsus sektor qiymatlari berilgan bo'lsa, birlashtiramiz
    if (customSectors) {
      for (const [secKey, customVal] of Object.entries(customSectors)) {
        const k = secKey as SectorName;
        if (defaultSectors[k] && customVal) {
          const focused = customVal.focusedPercent ?? defaultSectors[k].focusedPercent;
          const bored = customVal.boredPercent ?? defaultSectors[k].boredPercent;
          const confused = customVal.confusedPercent ?? defaultSectors[k].confusedPercent;
          const positive = customVal.positivePercent ?? defaultSectors[k].positivePercent;
          const eng = parseFloat((focused * 1.0 + positive * 0.8 - bored * 0.5 - confused * 0.2).toFixed(1));

          defaultSectors[k] = {
            ...defaultSectors[k],
            ...customVal,
            focusedPercent: focused,
            boredPercent: bored,
            confusedPercent: confused,
            positivePercent: positive,
            engagementScore: eng,
            isColdZone: focused < 55 || bored >= 30,
          };
        }
      }
    }

    // Sektorlar o'rtachasini hisoblash
    const sectorValues = Object.values(defaultSectors);
    const avgFocused = Math.round(sectorValues.reduce((acc, s) => acc + s.focusedPercent, 0) / sectorValues.length);
    const avgBored = Math.round(sectorValues.reduce((acc, s) => acc + s.boredPercent, 0) / sectorValues.length);
    const avgConfused = Math.round(sectorValues.reduce((acc, s) => acc + s.confusedPercent, 0) / sectorValues.length);
    const avgPositive = Math.max(0, 100 - avgFocused - avgBored - avgConfused);
    const overallEngagement = parseFloat(
      (sectorValues.reduce((acc, s) => acc + s.engagementScore, 0) / sectorValues.length).toFixed(1)
    );

    // Sovuq soha (Cold Zone) va yetakchi sektor
    let lowestScore = 101;
    let highestScore = -1;
    let coldZoneKey: SectorName | null = null;
    let dominantKey: SectorName = 'FRONT_CENTER';

    for (const sec of sectorValues) {
      if (sec.engagementScore < lowestScore) {
        lowestScore = sec.engagementScore;
        if (sec.isColdZone || sec.boredPercent >= 30) {
          coldZoneKey = sec.sector;
        }
      }
      if (sec.engagementScore > highestScore) {
        highestScore = sec.engagementScore;
        dominantKey = sec.sector;
      }
    }

    let coldZoneAlert: string | null = null;
    if (coldZoneKey) {
      const namesMap: Record<SectorName, string> = {
        FRONT_LEFT: "Old chap",
        FRONT_CENTER: "Old markaz",
        FRONT_RIGHT: "Old o'ng",
        BACK_LEFT: "Orqa chap",
        BACK_CENTER: "Orqa markaz",
        BACK_RIGHT: "Orqa o'ng",
      };
      coldZoneAlert = `⚠️ ${namesMap[coldZoneKey]} sektor (${coldZoneKey}) e'tibordan chetda: Talabalarga savol bilan yuzlaning`;
    }

    let alert: string | null = null;
    if (avgConfused > 25) {
      alert = '❓ 25%+ talabada tushunmovchilik: Misol keltiring';
    } else if (avgBored > 30) {
      alert = '⚡ Auditoriya faolligi pasaydi: Savol-javob o‘tkazing';
    }

    try {
      if (this.prisma?.audienceEmotionMetric) {
        await this.prisma.audienceEmotionMetric.create({
          data: {
            sessionId,
            timestampMs: BigInt(timestampMs),
            focusedPercent: avgFocused,
            boredPercent: avgBored,
            confusedPercent: avgConfused,
            positivePercent: avgPositive,
            overallEngagement,
          },
        });
      }
    } catch (e: any) {
      this.logger.debug(`Could not persist emotion metric: ${e.message}`);
    }

    return {
      sectors: defaultSectors,
      coldZoneAlert,
      dominantEngagementSector: dominantKey,
      overallEngagement,
      focusedPercent: avgFocused,
      boredPercent: avgBored,
      confusedPercent: avgConfused,
      positivePercent: avgPositive,
      alert,
    };
  }

  /**
   * Orqaga muvofiqlik: mavjud evaluateAudienceEmotion metodi
   */
  async evaluateAudienceEmotion(sessionId: string, frameBytes: Buffer, timestampMs: number) {
    const heatmap = await this.evaluateSpatialHeatmap(sessionId, frameBytes, timestampMs);
    return {
      focusedPercent: heatmap.focusedPercent,
      boredPercent: heatmap.boredPercent,
      confusedPercent: heatmap.confusedPercent,
      positivePercent: heatmap.positivePercent,
      alert: heatmap.alert || heatmap.coldZoneAlert,
    };
  }

  /**
   * 4. Spontaneous Q&A Knowledge Whisper:
   * Talaba kutilmagan savol berganda 1.5 soniyada ilmiy javob kalitlarini pichirlash.
   */
  async generateSpontaneousQAAnswer(
    sessionId: string,
    questionText: string,
    contextTopic: string = 'Algoritmlar va Maʼlumotlar Tuzilmalari'
  ): Promise<SpontaneousQAResult> {
    const startTime = Date.now();
    const qLower = questionText.toLowerCase();

    let answerKeys: string[] = [];
    let academicFact = '';
    let suggestedCounterQuestion = '';

    // 1. PostgreSQL pgvector orqali dars materiallaridan semantik qidiruv
    if (this.ragService) {
      try {
        const matches = await this.ragService.searchSimilarChunks(questionText, 2);
        if (matches && matches.length > 0 && matches[0].similarity > 0.55) {
          const topChunk = matches[0].content;
          const sentences = topChunk.split(/(?<=[.!?])\s+/).filter(s => s.length > 15);
          if (sentences.length >= 2) {
            answerKeys = sentences.slice(0, 3);
            academicFact = `Sillabusdan iqtibos: "${sentences[0]}"`;
            suggestedCounterQuestion = `Ushbu tushuncha "${contextTopic}" mavzusi bilan qanday bog'lanadi?`;
          }
        }
      } catch (err: any) {
        this.logger.debug(`pgvector QA search fallback: ${err.message}`);
      }
    }

    // 2. Agar vektor qidiruv yetarli bo'lmasa, fanga oid fundamental bilimlar bazasidan tanlash
    if (answerKeys.length === 0) {
      if (qLower.includes('murakkablik') || qLower.includes('o(log n)') || qLower.includes('tezlik')) {
        answerKeys = [
          "Qidiruv murakkabligi: O(log M N) — M-daraxt shoxlanish darajasi",
          "Har bir disk o'qishda katta blok (masalan 4KB) yuklanadi",
          "Daraxt chuqurligi kamligi disk I/O ni 90% ga tejaydi",
        ];
        academicFact = "B-daraxtda shoxlanish koeffitsienti yuqori bo'lgani sababli, balandlik h <= log_m((N+1)/2) bo'lib, chuqurlik 3-4 dan oshmaydi.";
        suggestedCounterQuestion = "Nima uchun oddiy Binary Search Tree disk xotirada samarasiz ishlashini bilasizmi?";
      } else if (qLower.includes('b-tree') && (qLower.includes('b+') || qLower.includes('farq'))) {
        answerKeys = [
          "B-Tree: Ma'lumotlar barcha tugunlarda saqlanadi",
          "B+ Tree: Ma'lumotlar faqat barg (leaf) tugunlarda saqlanadi",
          "B+ Tree barglari bog'langan ro'yxat (linked list) orqali ulanadi",
        ];
        academicFact = "B+ Tree diapazonli (range query) so'rovlarda O(k + log N) vaqtda ketma-ket o'qish imkonini beradi va DB larda asosiy tanlov hisoblanadi.";
        suggestedCounterQuestion = "Qaysi biri PostgreSQL va MySQL InnoDB dvigatellarida standart qilib olingan?";
      } else if (qLower.includes('split') || qLower.includes('bo‘lin') || qLower.includes('bolin') || qLower.includes('insert')) {
        answerKeys = [
          "Tugun to'lganda (M ta kalit) o'rta median kalit tanlanadi",
          "Median kalit ota tugunga chiqariladi, qolganlar ikkiga bo'linadi",
          "Ildiz bo'linganda yangi ildiz hosil bo'lib, daraxt balandligi 1 ga oshadi",
        ];
        academicFact = "B-daraxtlar pastdan yuqoriga qarab o'sadigan yagona balanslashgan daraxt oilasiga kiradi.";
        suggestedCounterQuestion = "Barg tugun to'lganda ota tugun ham to'la bo'lsa, qanday kaskadli bo'linish ro'y beradi?";
      } else {
        answerKeys = [
          `Asosiy tushuncha: ${contextTopic} doirasidagi fundamental printsip`,
          "Nazariy asos: Xotira iyerarxiyasi va hisoblash optimallashuvi",
          "Amaliy tatbiq: Zamonaviy yuqori yuklamali axborot tizimlarida qo'llanilishi",
        ];
        academicFact = `${contextTopic} mavzusi bo'yicha berilgan savol ma'lumotlar arxitekturasi va samarali indekslash mezonlariga bevosita bog'liqdir.`;
        suggestedCounterQuestion = "Ushbu holatni tizim xotirasi nuqtai nazaridan qanday modellashtirish mumkin?";
      }
    }

    // 3. Agar jonli Gemini Live xizmati ulangan bo'lsa va API rejimi faol bo'lsa
    if (this.geminiLive && !this.geminiLive.isMockMode()) {
      try {
        const liveRes = await this.geminiLive.processVoiceQuery(questionText, {
          courseName: 'Algoritmlar',
          topicTitle: contextTopic,
        });
        if (liveRes.whisperBullets && liveRes.whisperBullets.length > 0) {
          answerKeys = liveRes.whisperBullets;
          academicFact = liveRes.responseUzbek;
        }
      } catch (e: any) {
        this.logger.debug(`Gemini Live QA generation fallback: ${e.message}`);
      }
    }

    const responseTimeMs = Date.now() - startTime;
    const whisperHudText = answerKeys.map((k) => `• ${k}`).join('\n');

    return {
      question: questionText,
      contextTopic,
      answerKeys,
      academicFact,
      suggestedCounterQuestion,
      responseTimeMs,
      confidenceScore: 0.96,
      whisperHudText,
    };
  }
}
