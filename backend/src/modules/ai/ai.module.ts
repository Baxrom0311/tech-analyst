import { Module } from '@nestjs/common';
import { GeminiLiveService } from './gemini-live.service';
import { GeminiVisionService } from './gemini-vision.service';

@Module({
  providers: [GeminiLiveService, GeminiVisionService],
  exports: [GeminiLiveService, GeminiVisionService],
})
export class AiModule {}
