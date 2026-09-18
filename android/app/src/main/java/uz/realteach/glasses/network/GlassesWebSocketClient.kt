package uz.realteach.glasses.network

import com.google.gson.Gson
import com.google.gson.JsonObject
import okhttp3.*
import okio.ByteString
import okio.ByteString.Companion.toByteString
import java.nio.ByteBuffer
import java.util.concurrent.TimeUnit

/**
 * RealTeach INMO Air 3 WebSocket Client
 * - Binary uplink for 16kHz PCM audio & periodic camera frames
 * - Downlink for Real-time HUD UI updates & 24kHz Whisper Audio
 */
class GlassesWebSocketClient(
    private val serverUrl: String,
    private val jwtToken: String,
    private val sessionId: String,
    private val onHudUpdateReceived: (HudUpdateState) -> Unit,
    private val onWhisperAudioReceived: (ByteArray) -> Unit,
    private val onConnectionChanged: (Boolean) -> Unit
) {
    private val client = OkHttpClient.Builder()
        .readTimeout(0, TimeUnit.MILLISECONDS)
        .pingInterval(10, TimeUnit.SECONDS)
        .build()

    private var webSocket: WebSocket? = null
    private val gson = Gson()

    fun connect() {
        val url = "$serverUrl?token=$jwtToken&sessionId=$sessionId"
        val request = Request.Builder().url(url).build()

        webSocket = client.newWebSocket(request, object : WebSocketListener() {
            override fun onOpen(ws: WebSocket, response: Response) {
                onConnectionChanged(true)
            }

            override fun onMessage(ws: WebSocket, text: String) {
                try {
                    val json = gson.fromJson(text, JsonObject::class.java)
                    if (json.has("event") && json.get("event").asString == "HUD_UPDATE") {
                        val state = gson.fromJson(text, HudUpdateState::class.java)
                        onHudUpdateReceived(state)
                    }
                } catch (_: Exception) {}
            }

            override fun onMessage(ws: WebSocket, bytes: ByteString) {
                val data = bytes.toByteArray()
                if (data.isNotEmpty()) {
                    val type = data[0]
                    if (type == 0x03.toByte()) { // 0x03 = Downlink Whisper Audio from AI
                        val audioPayload = data.copyOfRange(1, data.size)
                        onWhisperAudioReceived(audioPayload)
                    }
                }
            }

            override fun onClosing(ws: WebSocket, code: Int, reason: String) {
                onConnectionChanged(false)
            }

            override fun onFailure(ws: WebSocket, t: Throwable, response: Response?) {
                onConnectionChanged(false)
            }
        })
    }

    /**
     * Send Binary 16kHz PCM Audio: [0x01] + [8-byte timestamp] + [PCM bytes]
     */
    fun sendAudioChunk(pcmData: ByteArray) {
        val timestamp = System.currentTimeMillis()
        val buffer = ByteBuffer.allocate(1 + 8 + pcmData.size)
        buffer.put(0x01.toByte()) // 0x01 = Audio Frame
        buffer.putLong(timestamp)
        buffer.put(pcmData)
        webSocket?.send(buffer.array().toByteString())
    }

    /**
     * Send Binary Camera Frame: [0x02] + [8-byte timestamp] + [WebP/JPEG bytes]
     */
    fun sendCameraFrame(frameBytes: ByteArray) {
        val timestamp = System.currentTimeMillis()
        val buffer = ByteBuffer.allocate(1 + 8 + frameBytes.size)
        buffer.put(0x02.toByte()) // 0x02 = Camera Frame
        buffer.putLong(timestamp)
        buffer.put(frameBytes)
        webSocket?.send(buffer.array().toByteString())
    }

    fun sendControlEvent(action: String, payload: Map<String, Any> = emptyMap()) {
        val msg = JsonObject().apply {
            addProperty("event", "CONTROL_EVENT")
            addProperty("sessionId", sessionId)
            addProperty("action", action)
            payload.forEach { (k, v) ->
                when (v) {
                    is String -> addProperty(k, v)
                    is Number -> addProperty(k, v)
                    is Boolean -> addProperty(k, v)
                }
            }
        }
        webSocket?.send(msg.toString())
    }

    fun disconnect() {
        webSocket?.close(1000, "Lesson finished")
        webSocket = null
    }
}

data class HudUpdateState(
    val event: String = "HUD_UPDATE",
    val currentStep: String = "1/4 Kirish",
    val elapsedMinutes: Int = 0,
    val plannedMinutes: Int = 45,
    val keywords: List<String> = emptyList(),
    val slideNotes: String? = null,
    val classroomMode: String = "STEALTH_COPILOT", // "STEALTH_COPILOT" | "OPEN_CLASSROOM"
    val audienceStatus: AudienceStatusState = AudienceStatusState(),
    val alert: String? = null,
    val studentCard: StudentCognitiveCard? = null,
    val spatialHeatmap: SpatialHeatmapState = SpatialHeatmapState(),
    val biofeedback: BiofeedbackState = BiofeedbackState(),
    val peekActive: Boolean = true, // By default HUD starts visible or peek-triggered
    val gazeTarget: String = "AUDIENCE", // "AUDIENCE" | "TOP_RIGHT_HUD" | "BLACKBOARD"
    val heartRate: HeartRateTelemetryState = HeartRateTelemetryState()
)

data class HeartRateTelemetryState(
    val bpm: Float = 0f,
    val accuracy: Int = 3,
    val stressLevel: String = "NORMAL",
    val lastUpdated: Long = 0L
)

data class AudienceStatusState(
    val focusedPercent: Float = 100f,
    val boredPercent: Float = 0f,
    val confusedPercent: Float = 0f,
    val positivePercent: Float = 0f
)

/**
 * Talaba Kognitiv Kartochkasi (Student Context Chip - "Xotira Superkuchi")
 * O'qituvchi ma'lum bir talabaga qaraganda yuz aniqlanib chiqadigan individual kognitiv profil
 */
data class StudentCognitiveCard(
    val studentId: String = "st-101",
    val fullName: String = "Javohir Aliyev",
    val group: String = "DI-21",
    val gpa: Double = 3.8,
    val weakTopic: String = "Rekursiya va Qidiruv",
    val recommendedQuestion: String = "Ikkilik qidiruv va B-Daraxt daraxtlari o'rtasidagi asosiy farq nima?",
    val confidenceScore: Float = 0.94f,
    val attendanceRate: Int = 92
)

/**
 * Auditoriya Fazoviy Issiqlik Xaritasi Sektori
 */
data class HeatmapSector(
    val code: String, // "FL", "FC", "FR", "BL", "BC", "BR"
    val nameUz: String, // "Old-Chap", "Old-Markaz", "Old-O'ng", "Orqa-Chap", "Orqa-Markaz", "Orqa-O'ng"
    val engagementScore: Int, // 0-100%
    val status: String = "FOCUSED" // "FOCUSED", "NEUTRAL", "BORED", "CONFUSED"
)

/**
 * 6 Sektorli Auditoriya Fazoviy Issiqlik Xaritasi
 */
data class SpatialHeatmapState(
    val sectors: List<HeatmapSector> = listOf(
        HeatmapSector("FL", "Old-Chap", 85, "FOCUSED"),
        HeatmapSector("FC", "Old-Markaz", 92, "FOCUSED"),
        HeatmapSector("FR", "Old-O'ng", 78, "FOCUSED"),
        HeatmapSector("BL", "Orqa-Chap", 64, "NEUTRAL"),
        HeatmapSector("BC", "Orqa-Markaz", 72, "FOCUSED"),
        HeatmapSector("BR", "Orqa-O'ng", 38, "BORED")
    ),
    val recommendation: String? = "Orqa-O'ng sektorga savol yo'llang yoki yaqinroq boring"
)

/**
 * Biofeedback Stress Guard (O'qituvchi vokal zo'riqishi va nutq sur'ati nazorati)
 */
data class BiofeedbackState(
    val isVocalStrain: Boolean = false,
    val wordsPerMinute: Int = 125,
    val stressLevel: String = "NORMAL", // "NORMAL" | "ELEVATED" | "HIGH_STRAIN"
    val whisperPrompt: String? = "Nafas oling, ohangni yumshating"
)
