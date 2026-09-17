import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type SectorName =
  | 'FRONT_LEFT'
  | 'FRONT_CENTER'
  | 'FRONT_RIGHT'
  | 'BACK_LEFT'
  | 'BACK_CENTER'
  | 'BACK_RIGHT';

export interface SectorMetric {
  sector: SectorName;
  focusedPercent: number;
  boredPercent: number;
  confusedPercent: number;
  positivePercent: number;
  studentCount: number;
  engagementScore: number;
  isColdZone: boolean;
}

export interface ClassroomVisionAnalysis {
  focusedPercent: number;
  boredPercent: number;
  confusedPercent: number;
  positivePercent: number;
  overallEngagement: number;
  sectors: Record<SectorName, SectorMetric>;
  alert: string | null;
  coldZoneAlert: string | null;
  dominantEmotion: 'focused' | 'bored' | 'confused' | 'positive';
  headCountEstimate: number;
  provider: 'gemini' | 'mock';
}

@Injectable()
export class GeminiVisionService {
  private readonly logger = new Logger(GeminiVisionService.name);
  private readonly apiKey: string | undefined;
  private readonly provider: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('GEMINI_API_KEY') || process.env.GEMINI_API_KEY;
    this.provider = (
      this.configService.get<string>('AI_PROVIDER') ||
      process.env.AI_PROVIDER ||
      'mock'
    ).toLowerCase();

    this.logger.log(`GeminiVisionService initialized. Mode: ${this.isMockMode() ? 'MOCK' : 'LIVE GEMINI'}`);
  }

  public isMockMode(): boolean {
    return this.provider === 'mock' || !this.apiKey;
  }

  /**
   * Auditoriya kadrini Gemini Vision API orqali yoki mock rejimida tahlil qilish.
   * Talabalar emotsiyalari va 6 ta sektor bo'yicha fazoviy taqsimotni qaytaradi.
   */
  async analyzeClassroomFrame(
    frameBytes: Buffer,
    metadata?: { sessionId?: string; timestampMs?: number }
  ): Promise<ClassroomVisionAnalysis> {
    if (this.isMockMode()) {
      return this.generateMockVisionAnalysis(frameBytes);
    }

    try {
      const { GoogleGenerativeAI } = await import('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(this.apiKey!);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `Siz oliy taʼlim auditoriyasi tahlilchisisiz. Berilgan kadrda auditoriyadagi talabalarni tahlil qiling.
Auditoriyani 6 ta sektorga bo'ling:
- FRONT_LEFT (Old chap)
- FRONT_CENTER (Old markaz)
- FRONT_RIGHT (Old o'ng)
- BACK_LEFT (Orqa chap)
- BACK_CENTER (Orqa markaz)
- BACK_RIGHT (Orqa o'ng)

Har bir sektor uchun:
- focusedPercent (0-100)
- boredPercent (0-100)
- confusedPercent (0-100)
- positivePercent (0-100)
- studentCount (taxminiy talabalar soni)

Javobni quyidagi qat'iy JSON formatda qaytaring:
{
  "focusedPercent": 75,
  "boredPercent": 10,
  "confusedPercent": 5,
  "positivePercent": 10,
  "overallEngagement": 80.5,
  "headCountEstimate": 28,
  "sectors": {
    "FRONT_LEFT": { "focusedPercent": 80, "boredPercent": 10, "confusedPercent": 5, "positivePercent": 5, "studentCount": 5 },
    "FRONT_CENTER": { "focusedPercent": 90, "boredPercent": 5, "confusedPercent": 0, "positivePercent": 5, "studentCount": 6 },
    "FRONT_RIGHT": { "focusedPercent": 85, "boredPercent": 5, "confusedPercent": 5, "positivePercent": 5, "studentCount": 5 },
    "BACK_LEFT": { "focusedPercent": 60, "boredPercent": 25, "confusedPercent": 10, "positivePercent": 5, "studentCount": 4 },
    "BACK_CENTER": { "focusedPercent": 70, "boredPercent": 15, "confusedPercent": 10, "positivePercent": 5, "studentCount": 4 },
    "BACK_RIGHT": { "focusedPercent": 65, "boredPercent": 20, "confusedPercent": 10, "positivePercent": 5, "studentCount": 4 }
  }
}`;

      const imagePart = {
        inlineData: {
          data: frameBytes.toString('base64'),
          mimeType: 'image/jpeg',
        },
      };

      const result = await model.generateContent([prompt, imagePart]);
      const text = result.response.text();
      const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      return this.enrichVisionAnalysis(parsed, 'gemini');
    } catch (error: any) {
      this.logger.warn(`Gemini Vision API call failed, falling back to mock: ${error.message}`);
      return this.generateMockVisionAnalysis(frameBytes);
    }
  }

  /**
   * 6 ta sektor bo'yicha fazoviy taqsimotni va "cold zone" larni baholaydi.
   */
  evaluateSpatialDistribution(sectors: Record<SectorName, SectorMetric>): {
    coldZoneAlert: string | null;
    dominantEngagementSector: SectorName;
    avgEngagement: number;
  } {
    let lowestEngagement = 100;
    let highestEngagement = -1;
    let coldZoneSector: SectorName | null = null;
    let dominantSector: SectorName = 'FRONT_CENTER';
    let totalEng = 0;
    let count = 0;

    const sectorNames = Object.keys(sectors) as SectorName[];
    for (const name of sectorNames) {
      const sec = sectors[name];
      totalEng += sec.engagementScore;
      count++;

      if (sec.engagementScore < lowestEngagement) {
        lowestEngagement = sec.engagementScore;
        if (sec.isColdZone || sec.boredPercent >= 35 || sec.focusedPercent < 50) {
          coldZoneSector = name;
        }
      }

      if (sec.engagementScore > highestEngagement) {
        highestEngagement = sec.engagementScore;
        dominantSector = name;
      }
    }

    const avgEngagement = count > 0 ? parseFloat((totalEng / count).toFixed(1)) : 75;

    let coldZoneAlert: string | null = null;
    if (coldZoneSector) {
      const sectorUzbekNames: Record<SectorName, string> = {
        FRONT_LEFT: "Old chap qanot",
        FRONT_CENTER: "Old markaziy qator",
        FRONT_RIGHT: "Old o'ng qanot",
        BACK_LEFT: "Orqa chap qator",
        BACK_CENTER: "Orqa markaziy qator",
        BACK_RIGHT: "Orqa o'ng qator",
      };
      coldZoneAlert = `⚠️ ${sectorUzbekNames[coldZoneSector]} (${coldZoneSector}) e'tibordan chetda: Talabalarga savol bilan yuzlaning`;
    }

    return {
      coldZoneAlert,
      dominantEngagementSector: dominantSector,
      avgEngagement,
    };
  }

  /**
   * Deterministik va realistik mock tahlil yaratuvchi yordamchi metod.
   */
  private generateMockVisionAnalysis(frameBytes: Buffer): ClassroomVisionAnalysis {
    // Kadr hajmiga qarab biroz tebranish berish
    const seed = frameBytes.length % 17;
    const focused = Math.min(95, Math.max(55, 76 + (seed % 9) - 4));
    const bored = Math.min(35, Math.max(5, 14 + (seed % 7) - 3));
    const confused = Math.min(25, Math.max(2, 8 + (seed % 5) - 2));
    const positive = Math.max(0, 100 - focused - bored - confused);

    const baseData = {
      focusedPercent: focused,
      boredPercent: bored,
      confusedPercent: confused,
      positivePercent: positive,
      overallEngagement: parseFloat((focused * 1.0 + positive * 0.8 - bored * 0.5 - confused * 0.2).toFixed(1)),
      headCountEstimate: 24 + (seed % 6),
      sectors: {
        FRONT_LEFT: { focusedPercent: 82, boredPercent: 8, confusedPercent: 5, positivePercent: 5, studentCount: 4 },
        FRONT_CENTER: { focusedPercent: 88, boredPercent: 4, confusedPercent: 3, positivePercent: 5, studentCount: 5 },
        FRONT_RIGHT: { focusedPercent: 84, boredPercent: 7, confusedPercent: 4, positivePercent: 5, studentCount: 4 },
        BACK_LEFT: { focusedPercent: 58, boredPercent: 32, confusedPercent: 6, positivePercent: 4, studentCount: 4 },
        BACK_CENTER: { focusedPercent: 68, boredPercent: 18, confusedPercent: 8, positivePercent: 6, studentCount: 4 },
        BACK_RIGHT: { focusedPercent: 62, boredPercent: 26, confusedPercent: 7, positivePercent: 5, studentCount: 3 },
      },
    };

    return this.enrichVisionAnalysis(baseData, 'mock');
  }

  private enrichVisionAnalysis(parsed: any, provider: 'gemini' | 'mock'): ClassroomVisionAnalysis {
    const sectorKeys: SectorName[] = [
      'FRONT_LEFT',
      'FRONT_CENTER',
      'FRONT_RIGHT',
      'BACK_LEFT',
      'BACK_CENTER',
      'BACK_RIGHT',
    ];

    const sectors = {} as Record<SectorName, SectorMetric>;

    for (const key of sectorKeys) {
      const rawSec = parsed.sectors?.[key] || {
        focusedPercent: 70,
        boredPercent: 15,
        confusedPercent: 10,
        positivePercent: 5,
        studentCount: 4,
      };

      const f = rawSec.focusedPercent || 70;
      const b = rawSec.boredPercent || 15;
      const c = rawSec.confusedPercent || 10;
      const p = rawSec.positivePercent || 5;
      const eng = parseFloat(Math.max(0, Math.min(100, f * 1.0 + p * 0.8 - b * 0.5 - c * 0.2)).toFixed(1));
      const isCold = f < 50 || b >= 30;

      sectors[key] = {
        sector: key,
        focusedPercent: f,
        boredPercent: b,
        confusedPercent: c,
        positivePercent: p,
        studentCount: rawSec.studentCount || 4,
        engagementScore: eng,
        isColdZone: isCold,
      };
    }

    const spatial = this.evaluateSpatialDistribution(sectors);

    const focused = parsed.focusedPercent || 75;
    const bored = parsed.boredPercent || 12;
    const confused = parsed.confusedPercent || 8;
    const positive = parsed.positivePercent || 5;

    let alert: string | null = null;
    if (confused > 25) {
      alert = '❓ 25%+ talabada tushunmovchilik: Misol keltiring';
    } else if (bored > 30) {
      alert = '⚡ Auditoriya faolligi pasaydi: Savol-javob o‘tkazing';
    }

    // Dominant emotion
    let dominantEmotion: 'focused' | 'bored' | 'confused' | 'positive' = 'focused';
    const maxVal = Math.max(focused, bored, confused, positive);
    if (maxVal === bored) dominantEmotion = 'bored';
    else if (maxVal === confused) dominantEmotion = 'confused';
    else if (maxVal === positive) dominantEmotion = 'positive';

    return {
      focusedPercent: focused,
      boredPercent: bored,
      confusedPercent: confused,
      positivePercent: positive,
      overallEngagement: parsed.overallEngagement || spatial.avgEngagement,
      sectors,
      alert,
      coldZoneAlert: spatial.coldZoneAlert,
      dominantEmotion,
      headCountEstimate: parsed.headCountEstimate || 24,
      provider,
    };
  }
}
