import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { LessonService } from './lesson.service';
import { DatasetService } from '../dataset/dataset.service';
import { PrismaService } from '../../prisma.service';

@Controller('lessons')
export class LessonController {
  constructor(
    private readonly lessonService: LessonService,
    private readonly datasetService: DatasetService,
    private readonly prisma: PrismaService
  ) {}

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
}
