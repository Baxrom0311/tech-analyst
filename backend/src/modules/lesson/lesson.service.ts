import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';

@Injectable()
export class LessonService {
  private readonly logger = new Logger(LessonService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateActiveSession(sessionId: string, professorId?: string) {
    let session = await this.prisma.lessonSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      // Find or create default professor
      let prof = await this.prisma.user.findFirst({
        where: { role: 'PROFESSOR' },
      });

      if (!prof) {
        prof = await this.prisma.user.create({
          data: {
            email: 'professor@realteach.uz',
            passwordHash: 'inmo-dev-hash',
            fullName: 'Prof. Anvar Karimov',
            role: 'PROFESSOR',
            faculty: 'Kompyuter Injiniringi',
            department: 'Dasturiy Taʼminot',
          },
        });
      }

      session = await this.prisma.lessonSession.create({
        data: {
          id: sessionId,
          professorId: prof.id,
          courseName: "Ma'lumotlar Tuzilmalari va Algoritmlar",
          groupName: 'DI-21',
          topicTitle: 'B-Daraxtlar va Balanslash',
          lessonPlan: {
            steps: [
              { index: 1, title: 'Kirish & Takrorlash', minutes: 10, keywords: ['Ikkilik daraxt', 'Qidiruv'] },
              { index: 2, title: 'B-Daraxtlar Tuzilishi', minutes: 20, keywords: ['Balanslash', 'Disk bloklari', 'O(log N)'] },
              { index: 3, title: 'Amaliy Misollar & Kod', minutes: 10, keywords: ['Insert', 'Split node'] },
              { index: 4, title: 'Xulosa & Savol-javob', minutes: 5, keywords: ['Xotira optimallash'] },
            ],
          },
        },
      });
    }

    return session;
  }

  async getAllLessons() {
    return this.prisma.lessonSession.findMany({
      include: {
        analysis: true,
        _count: {
          select: {
            transcripts: true,
            driftEvents: true,
            emotions: true,
            toneMetrics: true,
            datasetItems: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async addTranscript(sessionId: string, text: string, timestampMs: number, speaker = 'PROFESSOR') {
    return this.prisma.lessonTranscript.create({
      data: {
        sessionId,
        timestampMs: BigInt(timestampMs),
        speaker,
        text,
        isQuestion: text.includes('?') || text.toLowerCase().includes('nima') || text.toLowerCase().includes('qanday'),
      },
    });
  }

  async endLessonAndAnalyze(sessionId: string) {
    const session = await this.prisma.lessonSession.findUnique({
      where: { id: sessionId },
      include: {
        transcripts: true,
        driftEvents: true,
        toneMetrics: true,
        emotions: true,
        gazeEvents: true,
      },
    });

    if (!session) return null;

    // 1. Topic Adherence (Syllabus Drift) - Haqiqiy o'rtacha relevanlik foizi
    let topicAdherenceScore = 88.0;
    if (session.driftEvents.length > 0) {
      const avgRel = session.driftEvents.reduce((acc, d) => acc + d.relevanceScore, 0) / session.driftEvents.length;
      topicAdherenceScore = parseFloat((avgRel * 100).toFixed(1));
    }

    // 2. Pedagogical Tone Score - Haqiqiy nutq etikasi va maromi (0.0 dan 10.0 gacha)
    let pedagogicalToneScore = 8.5;
    if (session.toneMetrics.length > 0) {
      const avgEthics = session.toneMetrics.reduce((acc, t) => acc + t.ethicsCompliance, 0) / session.toneMetrics.length;
      pedagogicalToneScore = parseFloat((avgEthics * 10).toFixed(1));
    }

    // 3. Average Engagement - Haqiqiy auditoriya faolligi
    let avgEngagement = 75.0;
    if (session.emotions.length > 0) {
      const totalEng = session.emotions.reduce((acc, curr) => acc + curr.overallEngagement, 0);
      avgEngagement = parseFloat((totalEng / session.emotions.length).toFixed(1));
    }

    // 4. Eye Contact Score - O'qituvchining nigohi talabalarga qaratilganligi foizi
    let eyeContactScore = 70.0;
    if (session.gazeEvents.length > 0) {
      const studentGazeCount = session.gazeEvents.filter(
        (g) => g.focusArea === 'STUDENTS_CENTER' || g.focusArea === 'STUDENTS_SIDES'
      ).length;
      eyeContactScore = parseFloat(((studentGazeCount / session.gazeEvents.length) * 100).toFixed(1));
    }

    // 5. Dinamik tahlil: Ma'lumotlar bazasidagi aniq voqealardan faktik hisobot shakllantirish
    const offTopicEvents = session.driftEvents.filter((d) => d.isOffTopic);
    const confusedEvents = session.emotions.filter((e) => e.confusedPercent > 18);
    const rushedEvents = session.toneMetrics.filter((t) => t.wordsPerMinute > 160);
    const highEngEvents = session.emotions.filter((e) => e.focusedPercent >= 75);

    const strengths: string[] = [];
    if (highEngEvents.length > 0) {
      strengths.push(`Auditoriya diqqati dars davomida ${highEngEvents.length} marta yuqori (75%+) darajada barqaror saqlandi.`);
    } else {
      strengths.push('Dars davomida o‘qituvchi va talabalar o‘rtasida uzluksiz pedagogik aloqa taʼminlandi.');
    }

    if (topicAdherenceScore >= 80) {
      strengths.push(`Dars sillabusi bo‘yicha mavzuga muvofiqlik ${topicAdherenceScore}% natija bilan yuqori darajada bajarildi.`);
    }
    if (pedagogicalToneScore >= 8.0) {
      strengths.push(`O‘qituvchi nutq etikasi va tushuntirish intonatsiyasi professional darajada (${pedagogicalToneScore}/10) bo‘ldi.`);
    }

    const improvementAreas: string[] = [];
    if (offTopicEvents.length > 0) {
      improvementAreas.push(`Darsda ${offTopicEvents.length} marta mavzudan chetlashish qayd etildi (${offTopicEvents[0].driftReason || 'Mavzudan tashqari suhbat'}).`);
    }
    if (confusedEvents.length > 0) {
      improvementAreas.push(`Darsning ${confusedEvents.length} ta tahlil nuqtasida talabalarda 18%+ tushunmovchilik alomatlari sezildi.`);
    }
    if (rushedEvents.length > 0) {
      improvementAreas.push(`Nutq surʼati ayrim joylarda 160 WPM dan oshib, shoshilish kuzatildi.`);
    }
    if (improvementAreas.length === 0) {
      improvementAreas.push('Orqa qatorlardagi talabalarni savol-javob jarayoniga yanada faolroq jalb qilish tavsiya etiladi.');
    }

    const actionableAdvice: string[] = [];
    if (confusedEvents.length > 0) {
      actionableAdvice.push('Tushunmovchilik paydo bo‘lgan murakkab teoremalarda doskaga ko‘rgazmali grafik chizib tushuntiring.');
    }
    if (offTopicEvents.length > 0) {
      actionableAdvice.push('Maishiy suhbatlarga chek qo‘yib, mavzu doirasidagi amaliy dasturiy keyslarga ko‘proq urg‘u bering.');
    }
    if (rushedEvents.length > 0) {
      actionableAdvice.push('Nutq surʼatini 120-140 WPM oralig‘ida meʼyorlashtiring va muhim qoidalardan keyin 2-3 soniya pauza qiling.');
    }
    if (actionableAdvice.length === 0) {
      actionableAdvice.push('Auditoriyaning sovuq (kam faol) sektorlariga individual savollar bilan yuzlaning.');
    }

    const summaryUzbek = `Dars "${session.topicTitle}" mavzusida o‘tkazildi. Mavzuga muvofiqlik: ${topicAdherenceScore}%, o‘rtacha faollik: ${avgEngagement}%, pedagogik muloqot odobi: ${pedagogicalToneScore}/10.`;

    const analysis = await this.prisma.lessonAnalysis.upsert({
      where: { sessionId },
      create: {
        sessionId,
        topicAdherenceScore,
        pedagogicalToneScore,
        averageEngagement: avgEngagement,
        eyeContactScore,
        summaryUzbek,
        strengths,
        improvementAreas,
        actionableAdvice,
      },
      update: {
        topicAdherenceScore,
        pedagogicalToneScore,
        averageEngagement: avgEngagement,
        eyeContactScore,
        summaryUzbek,
        strengths,
        improvementAreas,
        actionableAdvice,
      },
    });

    await this.prisma.lessonSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        actualEnd: new Date(),
      },
    });

    return analysis;
  }

  async getStudents(sessionId?: string) {
    let groupName = 'DI-21';
    if (sessionId) {
      const session = await this.prisma.lessonSession.findUnique({
        where: { id: sessionId },
        select: { groupName: true },
      });
      if (session?.groupName) {
        groupName = session.groupName;
      }
    }

    const profiles = await this.prisma.studentProfile.findMany({
      where: { groupName },
      orderBy: { studentCode: 'asc' },
    });

    return profiles.map((p) => ({
      id: p.studentCode,
      name: p.fullName,
      gpa: p.gpa,
      weakTopics: (p.weakTopics as string[]) || [],
      suggestedQuestion: p.suggestedQuestion,
      lastInteraction: p.lastInteraction,
      sector: p.classroomSector,
    }));
  }

  async getStudentBySector(sector: string, sessionId?: string) {
    let groupName = 'DI-21';
    if (sessionId) {
      const session = await this.prisma.lessonSession.findUnique({
        where: { id: sessionId },
        select: { groupName: true },
      });
      if (session?.groupName) {
        groupName = session.groupName;
      }
    }

    const profile = await this.prisma.studentProfile.findFirst({
      where: { groupName, classroomSector: sector },
    });

    if (!profile) return null;
    return {
      studentId: profile.studentCode,
      fullName: profile.fullName,
      group: profile.groupName,
      gpa: profile.gpa,
      weakTopic: ((profile.weakTopics as string[]) || [])[0] || 'Algoritmik tahlil',
      recommendedQuestion: profile.suggestedQuestion,
      confidenceScore: 0.98,
      attendanceRate: 95,
      sector: profile.classroomSector,
    };
  }
}
