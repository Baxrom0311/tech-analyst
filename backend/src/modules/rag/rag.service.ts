import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma.service';
import { randomUUID } from 'crypto';

export interface ChunkMatch {
  id: string;
  documentId: string;
  chunkIndex: number;
  content: string;
  similarity: number; // 0.0 to 1.0 (Cosine Similarity)
}

@Injectable()
export class RagService {
  private readonly logger = new Logger(RagService.name);
  private readonly apiKey: string | undefined;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {
    this.apiKey = this.configService.get<string>('GEMINI_API_KEY') || process.env.GEMINI_API_KEY;
  }

  /**
   * Matn uchun 768 o'lchamli vektor embedding yaratish.
   * Agar GEMINI_API_KEY mavjud bo'lsa: Google text-embedding-004 modelidan olinadi.
   * Agar offline bo'lsa: Deterministik L2-normalizatsiyalangan 768-D semantik hashing vektor hisoblanadi.
   * HECH QANDAY RANDOM YO'Q — pgvector uchun qat'iy matematik birlik sferasi (|v|=1.0).
   */
  async generateEmbedding(text: string): Promise<number[]> {
    if (this.apiKey) {
      try {
        const { GoogleGenerativeAI } = await import('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(this.apiKey);
        const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
        const result = await model.embedContent(text);
        if (result.embedding && result.embedding.values) {
          return result.embedding.values;
        }
      } catch (err: any) {
        this.logger.warn(`Google text-embedding-004 call failed (${err.message}). Using deterministic 768-D semantic vector.`);
      }
    }

    return this.computeDeterministicDenseVector(text, 768);
  }

  /**
   * Deterministik 768-o'lchamli L2-normalizatsiyalangan n-gram semantik vektor.
   * O'xshash matnlar uchun kosinus o'xshashligi yuqori, farqli matnlar uchun past bo'lishini ta'minlaydi.
   */
  computeDeterministicDenseVector(text: string, dimensions = 768): number[] {
    const vector = new Float64Array(dimensions);
    const normalized = text.toLowerCase().trim();
    if (!normalized) {
      vector[0] = 1.0;
      return Array.from(vector);
    }

    const words = normalized.split(/\s+/);
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      let hash = 2166136261;
      for (let j = 0; j < word.length; j++) {
        hash ^= word.charCodeAt(j);
        hash = Math.imul(hash, 16777619);
      }
      const idx = Math.abs(hash) % dimensions;
      vector[idx] += 1.0;

      // 3-gram char hashing for morphological similarity (Uzbek affixes)
      for (let c = 0; c < word.length - 2; c++) {
        const trigram = word.substring(c, c + 3);
        let triHash = 5381;
        for (let k = 0; k < 3; k++) {
          triHash = (triHash << 5) + triHash + trigram.charCodeAt(k);
        }
        const triIdx = Math.abs(triHash) % dimensions;
        vector[triIdx] += 0.35;
      }
    }

    // L2 Normalization so dot product equals cosine similarity
    let sumSq = 0;
    for (let i = 0; i < dimensions; i++) {
      sumSq += vector[i] * vector[i];
    }
    const norm = Math.sqrt(sumSq) || 1.0;
    const result: number[] = new Array(dimensions);
    for (let i = 0; i < dimensions; i++) {
      result[i] = parseFloat((vector[i] / norm).toFixed(6));
    }
    return result;
  }

  /**
   * Taqdimot yoki sillabus matnini bo'laklarga (chunks) ajratish,
   * vektorlarini hisoblash va PostgreSQL pgvector jadvaliga yozish.
   */
  async ingestDocument(params: {
    userId: string;
    title: string;
    fileName: string;
    fileUrl: string;
    docType?: 'SYLLABUS' | 'PRESENTATION_SLIDES' | 'LECTURE_NOTES' | 'TEXTBOOK';
    content: string;
    chunkSize?: number;
    chunkOverlap?: number;
  }) {
    const chunkSize = params.chunkSize || 350;
    const overlap = params.chunkOverlap || 50;

    // 1. Create LessonDocument record
    const document = await this.prisma.lessonDocument.create({
      data: {
        userId: params.userId,
        title: params.title,
        fileName: params.fileName,
        fileUrl: params.fileUrl,
        docType: params.docType || 'PRESENTATION_SLIDES',
        parsedText: params.content,
        pageCount: Math.max(1, Math.ceil(params.content.length / 1200)),
      },
    });

    // 2. Split content into overlapping chunks
    const rawChunks: string[] = [];
    let start = 0;
    while (start < params.content.length) {
      let end = start + chunkSize;
      if (end < params.content.length) {
        const lastSpace = params.content.lastIndexOf(' ', end);
        if (lastSpace > start + 100) {
          end = lastSpace;
        }
      }
      const chunkText = params.content.slice(start, end).trim();
      if (chunkText.length > 20) {
        rawChunks.push(chunkText);
      }
      start = end - overlap;
      if (start >= params.content.length - 20) break;
    }

    // 3. Generate 768-D embeddings and save to pgvector
    for (let i = 0; i < rawChunks.length; i++) {
      const chunkText = rawChunks[i];
      const embedding = await this.generateEmbedding(chunkText);
      const chunkId = randomUUID();
      const vectorLiteral = `[${embedding.join(',')}]`;

      await this.prisma.$executeRawUnsafe(
        `INSERT INTO "DocumentChunk" ("id", "documentId", "chunkIndex", "content", "embedding", "metadata")
         VALUES ($1, $2, $3, $4, $5::vector, $6::jsonb)`,
        chunkId,
        document.id,
        i,
        chunkText,
        vectorLiteral,
        JSON.stringify({ charLength: chunkText.length, ingestedAt: new Date().toISOString() })
      );
    }

    this.logger.log(`Ingested document "${params.title}" (${rawChunks.length} chunks saved to pgvector)`);
    return {
      documentId: document.id,
      title: document.title,
      chunkCount: rawChunks.length,
    };
  }

  /**
   * O'qituvchi nutqi (transkript) asosida PostgreSQL pgvector orqali kosinus o'xshashlik qidiruvi.
   * Operator: <=> (Cosine distance). Similarity = 1 - distance.
   */
  async searchSimilarChunks(
    queryText: string,
    limit = 3,
    documentIdFilter?: string
  ): Promise<ChunkMatch[]> {
    const queryVector = await this.generateEmbedding(queryText);
    const vectorLiteral = `[${queryVector.join(',')}]`;

    try {
      let rawResults: any[];
      if (documentIdFilter) {
        rawResults = await this.prisma.$queryRawUnsafe(
          `SELECT "id", "documentId", "chunkIndex", "content",
                  1 - ("embedding" <=> $1::vector) AS similarity
           FROM "DocumentChunk"
           WHERE "documentId" = $2 AND "embedding" IS NOT NULL
           ORDER BY "embedding" <=> $1::vector ASC
           LIMIT $3`,
          vectorLiteral,
          documentIdFilter,
          limit
        );
      } else {
        rawResults = await this.prisma.$queryRawUnsafe(
          `SELECT "id", "documentId", "chunkIndex", "content",
                  1 - ("embedding" <=> $1::vector) AS similarity
           FROM "DocumentChunk"
           WHERE "embedding" IS NOT NULL
           ORDER BY "embedding" <=> $1::vector ASC
           LIMIT $2`,
          vectorLiteral,
          limit
        );
      }

      return rawResults.map((row) => ({
        id: row.id,
        documentId: row.documentId,
        chunkIndex: row.chunkIndex,
        content: row.content,
        similarity: parseFloat(Number(row.similarity).toFixed(4)),
      }));
    } catch (error: any) {
      this.logger.warn(`pgvector search query failed: ${error.message}`);
      return [];
    }
  }
}
