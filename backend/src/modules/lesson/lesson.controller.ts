import { Controller, Get, Param, Post, Body, Query } from '@nestjs/common';
import { LessonService } from './lesson.service';
import { DatasetService } from '../dataset/dataset.service';
import { PrismaService } from '../../prisma.service';
import { RagService } from '../rag/rag.service';

@Controller('lessons')
export class LessonController {
  constructor(
    private readonly lessonService: LessonService,
    private readonly datasetService: DatasetService,
    private readonly prisma: PrismaService,
    private readonly ragService: RagService
  ) {}

  @Get()
  async getAllLessons() {
    return this.lessonService.getAllLessons();
  }

  @Get('dataset/all')
  async getAllDataset(@Query('sessionId') sessionId?: string) {
    return this.datasetService.getAllDatasetItems(sessionId);
  }

  @Get('students')
  async getStudents(@Query('sessionId') sessionId?: string) {
    return this.lessonService.getStudents(sessionId);
  }

  @Get(':id/students')
  async getLessonStudents(@Param('id') id: string) {
    return this.lessonService.getStudents(id);
  }

  @Get(':id/report')
  async getLessonReport(@Param('id') id: string) {
    const session = await this.prisma.lessonSession.findUnique({
      where: { id },
      include: {
        analysis: true,
        transcripts: { take: 50, orderBy: { timestampMs: 'asc' } },
        driftEvents: { take: 50, orderBy: { timestampMs: 'asc' } },
        toneMetrics: { take: 50, orderBy: { timestampMs: 'asc' } },
        emotions: { take: 50, orderBy: { timestampMs: 'asc' } },
      },
    });

    return session;
  }

  @Post('start')
  async startLesson(@Body() body: { sessionId: string; courseName?: string; topicTitle?: string }) {
    return this.lessonService.getOrCreateActiveSession(body.sessionId);
  }

  @Post(':id/end')
  async endLesson(@Param('id') id: string) {
    return this.lessonService.endLessonAndAnalyze(id);
  }

  @Get(':id/dataset/export')
  async exportDataset(@Param('id') id: string) {
    const filePath = await this.datasetService.exportDatasetToJsonl(id);
    return { success: true, exportPath: filePath };
  }

  @Post('upload-slides')
  async uploadSlides(
    @Body()
    body: {
      title: string;
      content: string;
      fileName?: string;
    }
  ) {
    let prof = await this.prisma.user.findFirst({ where: { role: 'PROFESSOR' } });
    if (!prof) {
      prof = await this.prisma.user.create({
        data: {
          email: 'prof.anvar@realteach.uz',
          passwordHash: 'argon2-dev-hash',
          fullName: 'Prof. Anvar Karimov',
          role: 'PROFESSOR',
        },
      });
    }

    const ingest = await this.ragService.ingestDocument({
      userId: prof.id,
      title: body.title,
      fileName: body.fileName || 'presentation.txt',
      fileUrl: `file:///storage/docs/${body.fileName || 'presentation.txt'}`,
      content: body.content,
    });

    const chunks = await this.prisma.documentChunk.findMany({
      where: { documentId: ingest.documentId },
      orderBy: { chunkIndex: 'asc' },
    });

    const slides = chunks.map((c, idx) => {
      const words = c.content.split(/\s+/).filter((w) => w.length > 5);
      const keywords = Array.from(new Set(words)).slice(0, 4);

      return {
        slideNumber: idx + 1,
        title: `${body.title}: ${idx + 1}-qism`,
        content: c.content,
        keywords: keywords.length > 0 ? keywords : ['Algoritm', 'Tuzilma', 'Optimallash'],
        notesForHUD: c.content.slice(0, 140) + '...',
      };
    });

    return {
      documentId: ingest.documentId,
      title: body.title,
      pageCount: slides.length,
      slides,
    };
  }
}
