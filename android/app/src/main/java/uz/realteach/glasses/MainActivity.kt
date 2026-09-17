package uz.realteach.glasses

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.view.KeyEvent
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.content.ContextCompat
import androidx.lifecycle.lifecycleScope
import uz.realteach.glasses.core.AdaptiveCameraSampler
import uz.realteach.glasses.core.AudioRecordManager
import uz.realteach.glasses.network.GlassesWebSocketClient
import uz.realteach.glasses.network.HudUpdateState
import uz.realteach.glasses.ui.GlassHudOverlay

/**
 * RealTeach INMO Air 3 Main Activity
 * - Controls hardware lifecycle (AudioRecord, CameraX, Waveguide Display)
 * - Handles INMO ring/touchpad gestures
 */
class MainActivity : ComponentActivity() {

    private lateinit var audioManager: AudioRecordManager
    private lateinit var cameraSampler: AdaptiveCameraSampler
    private var webSocketClient: GlassesWebSocketClient? = null

    private var hudState by mutableStateOf(HudUpdateState())
    private var isConnected by mutableStateOf(false)

    // Configuration - Backend URL (can be adjusted via settings or QR scan)
    private val serverWsUrl = "ws://10.0.2.2:4000/glasses/stream" // default local emulator or Wi-Fi IP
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

        // Keep screen on for INMO Air 3
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        setContent {
            GlassHudOverlay(
                state = hudState,
                isConnected = isConnected,
                onToggleMode = { toggleClassroomMode() }
            )
        }

        checkPermissionsAndStart()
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
            // Barge-in: if user is speaking, interrupt AI output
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

    private fun toggleClassroomMode() {
        val nextMode = if (hudState.classroomMode == "STEALTH_COPILOT") "OPEN_CLASSROOM" else "STEALTH_COPILOT"
        hudState = hudState.copy(classroomMode = nextMode)
        webSocketClient?.sendControlEvent("TOGGLE_CLASSROOM_MODE", mapOf("mode" to nextMode))
    }

    /**
     * Handle INMO Air 3 hardware keys / Ring controller
     */
    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        return when (keyCode) {
            KeyEvent.KEYCODE_VOLUME_UP, KeyEvent.KEYCODE_DPAD_RIGHT -> {
                webSocketClient?.sendControlEvent("NEXT_SLIDE")
                true
            }
            KeyEvent.KEYCODE_VOLUME_DOWN, KeyEvent.KEYCODE_DPAD_LEFT -> {
                webSocketClient?.sendControlEvent("PREV_SLIDE")
                true
            }
            KeyEvent.KEYCODE_ENTER, KeyEvent.KEYCODE_DPAD_CENTER -> {
                toggleClassroomMode()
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
