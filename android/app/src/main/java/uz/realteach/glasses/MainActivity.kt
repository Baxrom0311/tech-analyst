package uz.realteach.glasses

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.view.GestureDetector
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.content.ContextCompat
import androidx.core.view.GestureDetectorCompat
import androidx.lifecycle.lifecycleScope
import uz.realteach.glasses.core.AdaptiveCameraSampler
import uz.realteach.glasses.core.AudioRecordManager
import uz.realteach.glasses.network.BiofeedbackState
import uz.realteach.glasses.network.GlassesWebSocketClient
import uz.realteach.glasses.network.HeatmapSector
import uz.realteach.glasses.network.HudUpdateState
import uz.realteach.glasses.network.SpatialHeatmapState
import uz.realteach.glasses.network.StudentCognitiveCard
import uz.realteach.glasses.ui.GlassHudOverlay
import kotlin.math.abs

/**
 * RealTeach INMO Air 3 Main Activity (Android 14, API 34)
 * - Optical Waveguide HUD boshqaruvi
 * - Gaze-Activated Peek Mode, Student Cognitive Card, Spatial Heatmap, Biofeedback Stress Guard
 * - Apparat vositalari: INMO uzuk (Ring), ko'zoynak dastasi touchpad/sensori, kamera va mikrofon
 * - Emulyator uchun to'liq klaviatura va sensor boshqaruvlari
 */
class MainActivity : ComponentActivity() {

    private lateinit var audioManager: AudioRecordManager
    private lateinit var cameraSampler: AdaptiveCameraSampler
    private var webSocketClient: GlassesWebSocketClient? = null

    private var hudState by mutableStateOf(HudUpdateState())
    private var isConnected by mutableStateOf(false)
    private var isPeekActive by mutableStateOf(true) // Gaze-Activated Peek Mode holati
    private var heatmapVariantIndex by mutableStateOf(0)

    private lateinit var gestureDetector: GestureDetectorCompat

    // WebSocket konfiguratsiyasi
    private val serverWsUrl = "ws://10.0.2.2:4000/glasses/stream"
    private val jwtToken = "dev-inmo-air3-token"
    private val sessionId = "sample-lesson-session-1"

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val recordAudioGranted = permissions[Manifest.permission.RECORD_AUDIO] ?: false
        val cameraGranted = permissions[Manifest.permission.CAMERA] ?: false

        if (recordAudioGranted && cameraGranted) {
            initGlassesServices()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // INMO Air 3 Waveguide displeyini doimo faol saqlash
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        // Sensor / Touchpad boshqaruvi (INMO dastasi yoki emulyator teginishi uchun)
        setupGestureDetection()

        setContent {
            GlassHudOverlay(
                state = hudState,
                isConnected = isConnected,
                isPeekActive = isPeekActive,
                onTogglePeek = { togglePeek() },
                onToggleMode = { toggleClassroomMode() },
                onNextSlide = { nextSlide() },
                onPrevSlide = { prevSlide() },
                onToggleStudentCard = { toggleStudentCard() },
                onToggleStress = { toggleStressGuard() }
            )
        }

        checkPermissionsAndStart()
    }

    private fun setupGestureDetection() {
        gestureDetector = GestureDetectorCompat(this, object : GestureDetector.SimpleOnGestureListener() {
            override fun onDown(e: MotionEvent): Boolean = true

            override fun onSingleTapConfirmed(e: MotionEvent): Boolean {
                togglePeek()
                return true
            }

            override fun onDoubleTap(e: MotionEvent): Boolean {
                toggleClassroomMode()
                return true
            }

            override fun onLongPress(e: MotionEvent) {
                toggleStudentCard()
            }

            override fun onFling(
                e1: MotionEvent?,
                e2: MotionEvent,
                velocityX: Float,
                velocityY: Float
            ): Boolean {
                if (e1 == null) return false
                val diffX = e2.x - e1.x
                val diffY = e2.y - e1.y

                if (abs(diffX) > abs(diffY) && abs(diffX) > 80 && abs(velocityX) > 100) {
                    if (diffX > 0) {
                        prevSlide() // O'ngga surish -> Oldingi slayd
                    } else {
                        nextSlide() // Chapga surish -> Keyingi slayd
                    }
                    return true
                }
                return false
            }
        })
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        return if (gestureDetector.onTouchEvent(event)) {
            true
        } else {
            super.onTouchEvent(event)
        }
    }

    private fun checkPermissionsAndStart() {
        val hasAudio = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
        val hasCamera = ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED

        if (hasAudio && hasCamera) {
            initGlassesServices()
        } else {
            permissionLauncher.launch(
                arrayOf(Manifest.permission.RECORD_AUDIO, Manifest.permission.CAMERA)
            )
        }
    }

    private fun initGlassesServices() {
        // 1. Initialize WebSocket Client
        webSocketClient = GlassesWebSocketClient(
            serverUrl = serverWsUrl,
            jwtToken = jwtToken,
            sessionId = sessionId,
            onHudUpdateReceived = { newState ->
                runOnUiThread {
                    hudState = newState
                    cameraSampler.setInteractiveMode(
                        newState.alert != null || newState.audienceStatus.confusedPercent > 25f
                    )
                }
            },
            onWhisperAudioReceived = { audioPcm ->
                audioManager.playAudioChunk(audioPcm)
            },
            onConnectionChanged = { connected ->
                runOnUiThread { isConnected = connected }
            }
        )
        webSocketClient?.connect()

        // 2. Initialize Audio Manager
        audioManager = AudioRecordManager { pcmChunk ->
            webSocketClient?.sendAudioChunk(pcmChunk)
            // Barge-in: agar o'qituvchi gapirsa, AI Whisper ovozini shu zahoti to'xtatish
            audioManager.interruptAndFlush()
        }
        audioManager.initAudioPlayback(outputSampleRate = 24000)
        audioManager.startRecording(lifecycleScope)

        // 3. Initialize Camera Sampler
        cameraSampler = AdaptiveCameraSampler(
            context = this,
            lifecycleOwner = this
        ) { frameBytes ->
            webSocketClient?.sendCameraFrame(frameBytes)
        }
        cameraSampler.startCamera()
        cameraSampler.startAdaptiveSampling(lifecycleScope)
    }

    /**
     * Gaze-Activated Peek Mode:
     * O'qituvchi markazga (auditoriyaga) qaraganda HUD 100% shaffof bo'ladi.
     * Nigohini yuqoriga qaratsa yoki sensor/tugma bosilsa, HUD yorishadi.
     */
    private fun togglePeek() {
        isPeekActive = !isPeekActive
        webSocketClient?.sendControlEvent(
            "TOGGLE_PEEK",
            mapOf("peekActive" to isPeekActive)
        )
    }

    /**
     * Stealth Copilot (faqat ko'zoynakda ko'rinadi) va Open Classroom rejimlarini almashtirish
     */
    private fun toggleClassroomMode() {
        val nextMode = if (hudState.classroomMode == "STEALTH_COPILOT") "OPEN_CLASSROOM" else "STEALTH_COPILOT"
        hudState = hudState.copy(classroomMode = nextMode)
        webSocketClient?.sendControlEvent("TOGGLE_CLASSROOM_MODE", mapOf("mode" to nextMode))
    }

    /**
     * Keyingi slayd
     */
    private fun nextSlide() {
        webSocketClient?.sendControlEvent("NEXT_SLIDE")
    }

    /**
     * Oldingi slayd
     */
    private fun prevSlide() {
        webSocketClient?.sendControlEvent("PREV_SLIDE")
    }

    /**
     * Talaba Kognitiv Kartochkasi ("Xotira Superkuchi"):
     * O'qituvchi ma'lum talabaga qaraganda yuz aniqlanib individual profil chiqadi
     */
    private fun toggleStudentCard() {
        hudState = if (hudState.studentCard == null) {
            hudState.copy(
                studentCard = StudentCognitiveCard(
                    studentId = "st-204",
                    fullName = "Javohir Aliyev",
                    group = "DI-21",
                    gpa = 3.85,
                    weakTopic = "Rekursiya va Disk Bloklari",
                    recommendedQuestion = "Ikkilik qidiruv va B-Daraxt daraxtlari o'rtasidagi asosiy farq nima?",
                    confidenceScore = 0.96f,
                    attendanceRate = 94
                )
            )
        } else {
            hudState.copy(studentCard = null)
        }
        webSocketClient?.sendControlEvent(
            "TOGGLE_STUDENT_CARD",
            mapOf("visible" to (hudState.studentCard != null))
        )
    }

    /**
     * Biofeedback Stress Guard:
     * Vokal zo'riqish yoki nutq tezligi 170 WPM dan oshganda tinchlantiruvchi ko'k ramka va whisper ko'rinadi
     */
    private fun toggleStressGuard() {
        val isStrained = !hudState.biofeedback.isVocalStrain
        hudState = hudState.copy(
            biofeedback = BiofeedbackState(
                isVocalStrain = isStrained,
                wordsPerMinute = if (isStrained) 176 else 120,
                stressLevel = if (isStrained) "HIGH_STRAIN" else "NORMAL",
                whisperPrompt = if (isStrained) "Chuqur nafas oling, ohangni yumshating" else null
            )
        )
        webSocketClient?.sendControlEvent(
            "SIMULATE_STRESS",
            mapOf("strain" to isStrained)
        )
    }

    /**
     * Auditoriya Fazoviy Issiqlik Xaritasi (Heatmap) holatini aylantirish
     */
    private fun cycleHeatmap() {
        heatmapVariantIndex = (heatmapVariantIndex + 1) % 3
        val nextHeatmap = when (heatmapVariantIndex) {
            1 -> SpatialHeatmapState(
                sectors = listOf(
                    HeatmapSector("FL", "Old-Chap", 95, "FOCUSED"),
                    HeatmapSector("FC", "Old-Markaz", 92, "FOCUSED"),
                    HeatmapSector("FR", "Old-O'ng", 90, "FOCUSED"),
                    HeatmapSector("BL", "Orqa-Chap", 84, "FOCUSED"),
                    HeatmapSector("BC", "Orqa-Markaz", 88, "FOCUSED"),
                    HeatmapSector("BR", "Orqa-O'ng", 80, "FOCUSED")
                ),
                recommendation = "Barcha sektorlar a'lo faollikda! Yangi tushunchaga o'tish mumkin."
            )
            2 -> SpatialHeatmapState(
                sectors = listOf(
                    HeatmapSector("FL", "Old-Chap", 70, "NEUTRAL"),
                    HeatmapSector("FC", "Old-Markaz", 65, "NEUTRAL"),
                    HeatmapSector("FR", "Old-O'ng", 60, "NEUTRAL"),
                    HeatmapSector("BL", "Orqa-Chap", 42, "BORED"),
                    HeatmapSector("BC", "Orqa-Markaz", 48, "BORED"),
                    HeatmapSector("BR", "Orqa-O'ng", 35, "BORED")
                ),
                recommendation = "Orqa qatorlarda zerikish yuqori: Savol-javob yoki interaktiv keys o'tkazing!"
            )
            else -> SpatialHeatmapState(
                sectors = listOf(
                    HeatmapSector("FL", "Old-Chap", 85, "FOCUSED"),
                    HeatmapSector("FC", "Old-Markaz", 92, "FOCUSED"),
                    HeatmapSector("FR", "Old-O'ng", 78, "FOCUSED"),
                    HeatmapSector("BL", "Orqa-Chap", 64, "NEUTRAL"),
                    HeatmapSector("BC", "Orqa-Markaz", 72, "FOCUSED"),
                    HeatmapSector("BR", "Orqa-O'ng", 38, "BORED")
                ),
                recommendation = "Orqa-O'ng sektorga savol yo'llang yoki yaqinroq boring"
            )
        }
        hudState = hudState.copy(spatialHeatmap = nextHeatmap)
        webSocketClient?.sendControlEvent(
            "CYCLE_HEATMAP",
            mapOf("variantIndex" to heatmapVariantIndex)
        )
    }

    /**
     * Manual Camera Snapshot sinovi
     */
    private fun captureTestFrame() {
        val frameBytes = cameraSampler.captureSingleFrameNow()
        if (frameBytes != null) {
            webSocketClient?.sendCameraFrame(frameBytes)
        }
    }

    /**
     * INMO Air 3 apparat tugmalari, uzuk (Ring) va Android Emulyatori klaviatura boshqaruvi
     */
    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        return when (keyCode) {
            // Slayd o'tkazish (Oldinga)
            KeyEvent.KEYCODE_VOLUME_UP,
            KeyEvent.KEYCODE_DPAD_RIGHT,
            KeyEvent.KEYCODE_PAGE_DOWN -> {
                nextSlide()
                true
            }

            // Slayd o'tkazish (Orqaga)
            KeyEvent.KEYCODE_VOLUME_DOWN,
            KeyEvent.KEYCODE_DPAD_LEFT,
            KeyEvent.KEYCODE_PAGE_UP -> {
                prevSlide()
                true
            }

            // Rejim almashtirish (Maxfiy Copilot / Ochiq dars)
            KeyEvent.KEYCODE_ENTER,
            KeyEvent.KEYCODE_DPAD_CENTER,
            KeyEvent.KEYCODE_BUTTON_A -> {
                toggleClassroomMode()
                true
            }

            // Gaze-Activated Peek Mode (Nigohni ko'tarish / Peek)
            KeyEvent.KEYCODE_DPAD_UP,
            KeyEvent.KEYCODE_P,
            KeyEvent.KEYCODE_SPACE,
            KeyEvent.KEYCODE_G -> {
                togglePeek()
                true
            }

            // Biofeedback Stress Guard (Vokal zo'riqish simulyatsiyasi)
            KeyEvent.KEYCODE_S -> {
                toggleStressGuard()
                true
            }

            // Talaba Kognitiv Kartochkasi ("Xotira Superkuchi")
            KeyEvent.KEYCODE_F,
            KeyEvent.KEYCODE_T -> {
                toggleStudentCard()
                true
            }

            // Auditoriya Fazoviy Issiqlik Xaritasi (Heatmap)
            KeyEvent.KEYCODE_H -> {
                cycleHeatmap()
                true
            }

            // Test kamerasi kadri olish
            KeyEvent.KEYCODE_C,
            KeyEvent.KEYCODE_CAMERA -> {
                captureTestFrame()
                true
            }

            else -> super.onKeyDown(keyCode, event)
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        audioManager.stopRecording()
        audioManager.releasePlayback()
        cameraSampler.stop()
        webSocketClient?.disconnect()
    }
}
