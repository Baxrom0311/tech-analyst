package uz.realteach.glasses.inmo

import android.view.KeyEvent
import android.view.MotionEvent
import android.util.Log

/**
 * INMO Air 3 Temple Touchpad & Physical Keys Controller
 * =====================================================
 * O'qituvchining ko'zoynak yon panelidagi datchik (Touchpad)
 * va tugmalar orqali bergan buyruqlarini aniq boshqarish:
 *
 * 1. Oldinga surish (Swipe Forward): Keyingi slayd (NEXT_SLIDE)
 * 2. Orqaga surish (Swipe Backward): Oldingi slayd (PREV_SLIDE)
 * 3. Bitta bosish (Single Tap): Peek rejimini qo'lda almashtirish (TOGGLE_PEEK)
 * 4. Ikkita bosish (Double Tap): Dars rejimi (Yashirin Copilot / Ochiq Auditoriya)
 * 5. Uzoq bosish (Long Press): Jonli Spontaneous Q&A Whisper chaqirish
 */
class InmoTouchpadController(
    private val onAction: (InmoTouchAction) -> Unit
) {
    private val tag = "InmoTouchpadController"

    enum class InmoTouchAction {
        NEXT_SLIDE,
        PREV_SLIDE,
        TOGGLE_PEEK,
        TOGGLE_CLASSROOM_MODE,
        TRIGGER_QA_WHISPER,
        DISMISS_ALERT
    }

    private var touchStartX = 0f
    private var touchStartY = 0f
    private var touchStartTime = 0L

    private var lastTapTime = 0L
    private val doubleTapTimeoutMs = 350L
    private val swipeMinDistancePx = 80f

    /**
     * Sensorli panel (Touchpad) MotionEvent larini tahlil qilish
     */
    fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.action) {
            MotionEvent.ACTION_DOWN -> {
                touchStartX = event.x
                touchStartY = event.y
                touchStartTime = System.currentTimeMillis()
                return true
            }
            MotionEvent.ACTION_UP -> {
                val deltaX = event.x - touchStartX
                val deltaY = event.y - touchStartY
                val duration = System.currentTimeMillis() - touchStartTime

                // Uzoq bosish (Long Press > 800ms)
                if (duration > 800 && Math.abs(deltaX) < 40 && Math.abs(deltaY) < 40) {
                    Log.i(tag, "🎮 Touchpad: Uzoq bosish -> TRIGGER_QA_WHISPER")
                    onAction(InmoTouchAction.TRIGGER_QA_WHISPER)
                    return true
                }

                // Gorizontal surish (Horizontal Swipe)
                if (Math.abs(deltaX) > swipeMinDistancePx && Math.abs(deltaX) > Math.abs(deltaY)) {
                    if (deltaX < 0) {
                        Log.i(tag, "🎮 Touchpad: Oldinga surish -> NEXT_SLIDE")
                        onAction(InmoTouchAction.NEXT_SLIDE)
                    } else {
                        Log.i(tag, "🎮 Touchpad: Orqaga surish -> PREV_SLIDE")
                        onAction(InmoTouchAction.PREV_SLIDE)
                    }
                    return true
                }

                // Qisqa bosishlar (Single / Double Tap)
                if (Math.abs(deltaX) < 40 && Math.abs(deltaY) < 40 && duration < 350) {
                    val now = System.currentTimeMillis()
                    if (now - lastTapTime < doubleTapTimeoutMs) {
                        // Double Tap
                        lastTapTime = 0L
                        Log.i(tag, "🎮 Touchpad: Ikkita bosish -> TOGGLE_CLASSROOM_MODE")
                        onAction(InmoTouchAction.TOGGLE_CLASSROOM_MODE)
                    } else {
                        // Single Tap
                        lastTapTime = now
                        Log.i(tag, "🎮 Touchpad: Bitta bosish -> TOGGLE_PEEK")
                        onAction(InmoTouchAction.TOGGLE_PEEK)
                    }
                    return true
                }
            }
        }
        return false
    }

    /**
     * INMO Air 3 apparat tugmalari (KeyEvent) ni tahlil qilish
     */
    fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        when (keyCode) {
            KeyEvent.KEYCODE_PAGE_DOWN, KeyEvent.KEYCODE_DPAD_RIGHT, KeyEvent.KEYCODE_VOLUME_UP -> {
                onAction(InmoTouchAction.NEXT_SLIDE)
                return true
            }
            KeyEvent.KEYCODE_PAGE_UP, KeyEvent.KEYCODE_DPAD_LEFT, KeyEvent.KEYCODE_VOLUME_DOWN -> {
                onAction(InmoTouchAction.PREV_SLIDE)
                return true
            }
            KeyEvent.KEYCODE_ENTER, KeyEvent.KEYCODE_DPAD_CENTER -> {
                onAction(InmoTouchAction.TOGGLE_PEEK)
                return true
            }
            KeyEvent.KEYCODE_BACK, KeyEvent.KEYCODE_ESCAPE -> {
                onAction(InmoTouchAction.DISMISS_ALERT)
                return true
            }
        }
        return false
    }
}
