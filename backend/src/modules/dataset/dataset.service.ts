import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class DatasetService {
  private readonly logger = new Logger(DatasetService.name);
  private readonly storageDir = path.resolve(process.cwd(), 'storage', 'dataset');

  constructor(private readonly prisma: PrismaService) {
    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir, { recursive: true });
    }
  }

  /**
   * Save raw audio chunk or complete segment for Whisper fine-tuning
   */
  async saveAudioSample(sessionId: string, audioBytes: Buffer, transcript: string, timestampMs: number) {
    const sessionDir = path.join(this.storageDir, sessionId, 'audio');
    if (!fs.existsSync(sessionDir)) {
      fs.mkdirSync(sessionDir, { recursive: true });
    }

    const filename = `audio_${timestampMs}.raw`;
    const filePath = path.join(sessionDir, filename);
    fs.writeFileSync(filePath, audioBytes);

    return this.prisma.datasetItem.create({
      data: {
        sessionId,
        datasetType: 'STT_WHISPER',
        mediaUrl: filePath,
        annotation: {
          transcript,
          timestampMs,
          format: 'PCM_16K_MONO',
        },
      },
    });
  }

  /**
   * Save camera frame sample for Classroom Vision & Emotion fine-tuning
   */
  async saveVisionSample(
    sessionId: string,
    frameBytes: Buffer,
    emotions: { focused: number; bored: number; confused: number; positive: number },
    timestampMs: number
  ) {
    const sessionDir = path.join(this.storageDir, sessionId, 'frames');
    if (!fs.existsSync(sessionDir)) {
      fs.mkdirSync(sessionDir, { recursive: true });
    }

    const filename = `frame_${timestampMs}.webp`;
    const filePath = path.join(sessionDir, filename);
    fs.writeFileSync(filePath, frameBytes);

    return this.prisma.datasetItem.create({
      data: {
        sessionId,
        datasetType: 'VISION_EMOTION',
        mediaUrl: filePath,
        annotation: {
          timestampMs,
          emotions,
        },
      },
    });
  }

  /**
   * Export all collected samples into HuggingFace JSONL format
   */
  async exportDatasetToJsonl(sessionId?: string): Promise<string> {
    const items = await this.prisma.datasetItem.findMany({
      where: sessionId ? { sessionId } : undefined,
    });

    const exportPath = path.join(this.storageDir, `export_${Date.now()}.jsonl`);
    const writeStream = fs.createWriteStream(exportPath, { flags: 'a' });

    for (const item of items) {
      writeStream.write(JSON.stringify(item) + '\n');
    }

    writeStream.end();
    this.logger.log(`Dataset exported to: ${exportPath}`);
    return exportPath;
  }
}
