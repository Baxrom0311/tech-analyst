import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from './prisma.service';
import { GlassesGateway } from './modules/glasses/glasses.gateway';
import { LessonService } from './modules/lesson/lesson.service';
import { LessonController } from './modules/lesson/lesson.controller';
import { IntelligenceService } from './modules/intelligence/intelligence.service';
import { DatasetService } from './modules/dataset/dataset.service';
import { AiModule } from './modules/ai/ai.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AiModule,
  ],
  controllers: [LessonController],
  providers: [
    PrismaService,
    GlassesGateway,
    LessonService,
    IntelligenceService,
    DatasetService,
  ],
})
export class AppModule {}
