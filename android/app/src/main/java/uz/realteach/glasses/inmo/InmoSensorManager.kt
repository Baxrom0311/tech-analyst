package uz.realteach.glasses.inmo

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.util.Log

/**
 * INMO Air 3 Smart Glasses Head-Pose & Gaze IMU Tracker
 * =====================================================
 * O'qituvchi nigohi yo'nalishini (Gaze Orientation) 9 o'qli IMU sensori
 * (Rotation Vector & Gravity) orqali hisoblaydi.
 *
 * Gaze-Activated Peek Mode:
 * - Nigoh to'g'riga (auditoriyaga) qaratilganda (Pitch -5° dan +10° gacha): 100% Shaffof;
 * - Nigoh yuqoriga qaralganda (Pitch > +15°): HUD gologrammasi yorishadi.
 */
class InmoSensorManager(
    private val context: Context,
    private val onGazePeekTriggered: (isPeeking: Boolean, pitchDegrees: Float) -> Unit
) : SensorEventListener {

    private val tag = "InmoSensorManager"
    private val sensorManager = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
    private val rotationSensor: Sensor? = sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)
        ?: sensorManager.getDefaultSensor(Sensor.TYPE_GRAVITY)

    private val rotationMatrix = FloatArray(9)
    private val orientationAngles = FloatArray(3)

    private var isPeekingCurrent = false
    private var lastEventTime = 0L

    // Peek rejimini faollashtirish burchagi (Darajalarda)
    private val peekUpwardThresholdDeg = 15.0f
    private val peekDownwardRestoreDeg = 8.0f

    fun startListening(): Boolean {
        if (rotationSensor == null) {
            Log.w(tag, "INMO Air 3 IMU Rotation sensori topilmadi (emulyator/fallback rejimi).")
            return false
        }
        val registered = sensorManager.registerListener(
            this,
            rotationSensor,
            SensorManager.SENSOR_DELAY_GAME
        )
        Log.i(tag, "INMO Air 3 IMU Head-Tracking ishga tushdi: registered=$registered")
        return registered
    }

    fun stopListening() {
        sensorManager.unregisterListener(this)
        Log.i(tag, "INMO Air 3 IMU Head-Tracking to'xtatildi.")
    }

    override fun onSensorChanged(event: SensorEvent?) {
        if (event == null) return

        val now = System.currentTimeMillis()
        if (now - lastEventTime < 30) return // ~30Hz namuna olish yetarli
        lastEventTime = now

        if (event.sensor.type == Sensor.TYPE_ROTATION_VECTOR) {
            SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values)
            SensorManager.getOrientation(rotationMatrix, orientationAngles)

            // orientationAngles[1] = Pitch (Yuqoriga/pastga qarash burchagi radianlarda)
            val pitchDegrees = Math.toDegrees(orientationAngles[1].toDouble()).toFloat()

            evaluatePeekThreshold(pitchDegrees)
        } else if (event.sensor.type == Sensor.TYPE_GRAVITY) {
            val y = event.values[1]
            val z = event.values[2]
            val pitchDegrees = Math.toDegrees(Math.atan2(y.toDouble(), z.toDouble())).toFloat() - 90f
            evaluatePeekThreshold(pitchDegrees)
        }
    }

    private fun evaluatePeekThreshold(pitchDegrees: Float) {
        if (!isPeekingCurrent && pitchDegrees >= peekUpwardThresholdDeg) {
            isPeekingCurrent = true
            Log.d(tag, "👁️ Gaze Peek FAOL: Nigoh yuqoriga qaraldi (Pitch=${pitchDegrees.toInt()}°)")
            onGazePeekTriggered(true, pitchDegrees)
        } else if (isPeekingCurrent && pitchDegrees <= peekDownwardRestoreDeg) {
            isPeekingCurrent = false
            Log.d(tag, "👁️ Gaze Peek SOKIN: Nigoh auditoriyaga qaytdi (Pitch=${pitchDegrees.toInt()}°)")
            onGazePeekTriggered(false, pitchDegrees)
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
}
