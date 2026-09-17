import { Injectable, Logger } from '@nestjs/common';

export interface AcousticAnalysisResult {
  rmsDb: number;              // Energy in dBFS (-96 to 0 dB)
  pitchHz: number;            // Fundamental frequency estimate (Hz)
  zeroCrossingRate: number;   // Zero crossings per second
  activeSpeechSeconds: number;// Duration of voiced speech (seconds)
  speechRatio: number;        // Active speech / Total audio ratio (0.0 to 1.0)
  acousticStrain: number;     // Vocal strain metric (0.0 to 1.0)
  isSpeaking: boolean;        // Voice activity detected
  wavBuffer: Buffer;          // Clean standard RIFF/WAV packaged buffer
}

@Injectable()
export class AudioDspService {
  private readonly logger = new Logger(AudioDspService.name);

  /**
   * Raw 16kHz 16-bit Mono PCM buferidan to'liq matematik va akustik ko'rsatkichlarni hisoblash.
   * HECH QANDAY MOCK VA RANDOM YO'Q — 100% haqiqiy raqamli signallarni qayta ishlash (DSP).
   */
  analyzePcmBuffer(pcmBuffer: Buffer, sampleRate = 16000): AcousticAnalysisResult {
    const sampleCount = Math.floor(pcmBuffer.length / 2);
    if (sampleCount === 0) {
      return {
        rmsDb: -96.0,
        pitchHz: 0,
        zeroCrossingRate: 0,
        activeSpeechSeconds: 0,
        speechRatio: 0,
        acousticStrain: 0,
        isSpeaking: false,
        wavBuffer: this.wrapWithWavHeader(pcmBuffer, sampleRate),
      };
    }

    const samples = new Int16Array(sampleCount);
    let sumSquares = 0;

    for (let i = 0; i < sampleCount; i++) {
      const val = pcmBuffer.readInt16LE(i * 2);
      samples[i] = val;
      sumSquares += val * val;
    }

    // 1. Exact RMS (Root Mean Square) & dBFS
    const meanSquare = sumSquares / sampleCount;
    const rms = Math.sqrt(meanSquare);
    const rmsDb = rms > 0 ? parseFloat((20 * Math.log10(rms / 32768)).toFixed(2)) : -96.0;

    // 2. Frame-based Voice Activity Detection (VAD) & Zero-Crossing Rate (ZCR)
    // 20ms frames = 320 samples at 16kHz
    const frameSize = Math.floor(sampleRate * 0.02);
    const totalFrames = Math.floor(sampleCount / frameSize);
    let speechFrames = 0;
    let totalZeroCrossings = 0;
    const voicedPitches: number[] = [];

    for (let f = 0; f < totalFrames; f++) {
      const start = f * frameSize;
      const end = start + frameSize;
      let frameSumSquares = 0;
      let frameZcr = 0;

      for (let i = start; i < end; i++) {
        const current = samples[i];
        frameSumSquares += current * current;

        if (i > start) {
          const prev = samples[i - 1];
          if ((current >= 0 && prev < 0) || (current < 0 && prev >= 0)) {
            frameZcr++;
            totalZeroCrossings++;
          }
        }
      }

      const frameRms = Math.sqrt(frameSumSquares / frameSize);
      const frameRmsDb = frameRms > 0 ? 20 * Math.log10(frameRms / 32768) : -96.0;

      // Voiced speech frame detection:
      // Typically speech RMS > -42 dBFS and moderate ZCR (not pure high-frequency white noise)
      const frameZcrRate = frameZcr / 0.02; // crossings per second
      if (frameRmsDb > -42.0 && frameZcrRate > 80 && frameZcrRate < 4500) {
        speechFrames++;

        // Pitch estimate from zero-crossings (half-period approximation for voiced vowels)
        if (frameZcrRate >= 140 && frameZcrRate <= 700) {
          const estimatedF0 = frameZcrRate / 2; // Fundamental frequency approx
          voicedPitches.push(estimatedF0);
        }
      }
    }

    const totalDurationSeconds = sampleCount / sampleRate;
    const activeSpeechSeconds = parseFloat(((speechFrames * frameSize) / sampleRate).toFixed(2));
    const speechRatio = totalFrames > 0 ? parseFloat((speechFrames / totalFrames).toFixed(2)) : 0;
    const zeroCrossingRate = parseFloat((totalZeroCrossings / Math.max(0.001, totalDurationSeconds)).toFixed(1));

    // Pitch median calculation
    let pitchHz = 165; // Default average neutral pitch if purely unvoiced
    if (voicedPitches.length > 0) {
      voicedPitches.sort((a, b) => a - b);
      pitchHz = Math.round(voicedPitches[Math.floor(voicedPitches.length / 2)]);
    }

    // 3. Acoustic Vocal Strain calculation:
    // Grounded in:
    // - High loudness / shouting: rmsDb > -14 dBFS
    // - Pitch stress / vocal cord strain: pitchHz > 260 Hz
    // - Spectral roughness: high-frequency variance between successive samples
    let diffSum = 0;
    for (let i = 1; i < sampleCount; i++) {
      const diff = samples[i] - samples[i - 1];
      diffSum += Math.abs(diff);
    }
    const highFreqRoughness = sampleCount > 1 ? diffSum / (sampleCount * 32768) : 0;

    const loudnessFactor = Math.max(0, Math.min(1, (rmsDb + 36) / 24)); // 0 at -36dBFS, 1 at -12dBFS
    const pitchFactor = Math.max(0, Math.min(1, (pitchHz - 120) / 180)); // 0 at 120Hz, 1 at 300Hz
    const roughnessFactor = Math.min(1, highFreqRoughness * 4.0);

    const isSpeaking = speechRatio > 0.15 || rmsDb > -38.0;

    let acousticStrain = 0;
    if (isSpeaking && rmsDb > -60.0) {
      acousticStrain = parseFloat(
        Math.min(1.0, loudnessFactor * 0.45 + pitchFactor * 0.35 + roughnessFactor * 0.2).toFixed(2)
      );
    } else {
      pitchHz = 0;
    }

    return {
      rmsDb,
      pitchHz,
      zeroCrossingRate,
      activeSpeechSeconds,
      speechRatio,
      acousticStrain,
      isSpeaking,
      wavBuffer: this.wrapWithWavHeader(pcmBuffer, sampleRate),
    };
  }

  /**
   * INMO Air 3 dan kelgan 16-bit mono PCM oqimiga to'liq RIFF/WAVE sarlavhasi (44 bayt) qo'shish.
   * Bu Gemini Multimodal Live/Vision API va audio pleerlar uchun standart WAV formatini ta'minlaydi.
   */
  wrapWithWavHeader(pcmBuffer: Buffer, sampleRate = 16000, numChannels = 1, bitsPerSample = 16): Buffer {
    const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
    const blockAlign = (numChannels * bitsPerSample) / 8;
    const dataLength = pcmBuffer.length;
    const header = Buffer.alloc(44);

    // RIFF identifier
    header.write('RIFF', 0);
    // file length minus 8 bytes
    header.writeUInt32LE(36 + dataLength, 4);
    // RIFF type
    header.write('WAVE', 8);
    // format chunk identifier
    header.write('fmt ', 12);
    // format chunk length
    header.writeUInt32LE(16, 16);
    // sample format (1 = PCM)
    header.writeUInt16LE(1, 20);
    // channel count
    header.writeUInt16LE(numChannels, 22);
    // sample rate
    header.writeUInt32LE(sampleRate, 24);
    // byte rate
    header.writeUInt32LE(byteRate, 28);
    // block align
    header.writeUInt16LE(blockAlign, 32);
    // bits per sample
    header.writeUInt16LE(bitsPerSample, 34);
    // data chunk identifier
    header.write('data', 36);
    // data chunk length
    header.writeUInt32LE(dataLength, 40);

    return Buffer.concat([header, pcmBuffer]);
  }
}
