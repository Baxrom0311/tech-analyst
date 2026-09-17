package uz.realteach.glasses.core

import android.annotation.SuppressLint
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.AudioTrack
import android.media.MediaRecorder
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

/**
 * RealTeach INMO Air 3 Audio Manager
 * - Input: 16kHz PCM 16-bit Mono low-latency audio capture
 * - Output: 24kHz Native Audio playback with instant barge-in / interruption
 */
class AudioRecordManager(
    private val onAudioChunkCaptured: (ByteArray) -> Unit
) {
    private val sampleRate = 16000
    private val channelConfigIn = AudioFormat.CHANNEL_IN_MONO
    private val audioFormatIn = AudioFormat.ENCODING_PCM_16BIT
    private val bufferSizeIn = AudioRecord.getMinBufferSize(sampleRate, channelConfigIn, audioFormatIn)
        .coerceAtLeast(1280) // ~40ms chunk at 16kHz 16-bit

    private var audioRecord: AudioRecord? = null
    private var recordJob: Job? = null

    // Audio playback (Whisper from Gemini)
    private var audioTrack: AudioTrack? = null

    @SuppressLint("MissingPermission")
    fun startRecording(scope: CoroutineScope) {
        if (recordJob != null) return

        audioRecord = AudioRecord(
            MediaRecorder.AudioSource.VOICE_RECOGNITION,
            sampleRate,
            channelConfigIn,
            audioFormatIn,
            bufferSizeIn * 2
        )

        audioRecord?.startRecording()

        recordJob = scope.launch(Dispatchers.IO) {
            val buffer = ByteArray(bufferSizeIn)
            while (isActive && audioRecord?.recordingState == AudioRecord.RECORDSTATE_RECORDING) {
                val readBytes = audioRecord?.read(buffer, 0, buffer.size) ?: 0
                if (readBytes > 0) {
                    val chunk = buffer.copyOf(readBytes)
                    onAudioChunkCaptured(chunk)
                }
            }
        }
    }

    fun stopRecording() {
        recordJob?.cancel()
        recordJob = null
        try {
            audioRecord?.stop()
            audioRecord?.release()
        } catch (_: Exception) {}
        audioRecord = null
    }

    fun initAudioPlayback(outputSampleRate: Int = 24000) {
        val bufferSizeOut = AudioTrack.getMinBufferSize(
            outputSampleRate,
            AudioFormat.CHANNEL_OUT_MONO,
            AudioFormat.ENCODING_PCM_16BIT
        )
        audioTrack = AudioTrack.Builder()
            .setAudioFormat(
                AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(outputSampleRate)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()
            )
            .setBufferSizeInBytes(bufferSizeOut * 2)
            .setTransferMode(AudioTrack.MODE_STREAM)
            .build()
        audioTrack?.play()
    }

    fun playAudioChunk(pcmData: ByteArray) {
        audioTrack?.write(pcmData, 0, pcmData.size)
    }

    /**
     * Interruption (Barge-in): O'qituvchi gap boshlaganda AI ovozi shu zahotiyoq o'chadi
     */
    fun interruptAndFlush() {
        try {
            audioTrack?.pause()
            audioTrack?.flush()
            audioTrack?.play()
        } catch (_: Exception) {}
    }

    fun releasePlayback() {
        try {
            audioTrack?.stop()
            audioTrack?.release()
        } catch (_: Exception) {}
        audioTrack = null
    }
}
