import { Module } from '@nestjs/common';
import { RagService } from './rag.service';
import { PrismaService } from '../../prisma.service';

@Module({
  providers: [RagService, PrismaService],
  exports: [RagService],
})
export class RagModule {}
