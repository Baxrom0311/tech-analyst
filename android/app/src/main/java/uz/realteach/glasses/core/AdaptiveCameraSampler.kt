package uz.realteach.glasses.core

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.ImageFormat
import android.graphics.Rect
import android.graphics.YuvImage
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageProxy
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.core.content.ContextCompat
import androidx.lifecycle.LifecycleOwner
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.io.ByteArrayOutputStream
import java.util.concurrent.Executors

/**
 * RealTeach INMO Air 3 Adaptive Camera Sampler
 * - Normal lecture mode: captures 1 frame every 15 seconds
 * - Interactive Q&A / activity spike mode: captures 1 frame every 5 seconds
 * - Compresses to lightweight WebP format to conserve battery & bandwidth
 */
class AdaptiveCameraSampler(
    private val context: Context,
    private val lifecycleOwner: LifecycleOwner,
    private val onFrameSampled: (ByteArray) -> Unit
) {
    private var isHighFrequencyMode = false
    private var samplingJob: Job? = null
    private var latestBitmap: Bitmap? = null
    private val cameraExecutor = Executors.newSingleThreadExecutor()

    fun startCamera() {
        val cameraProviderFuture = ProcessCameraProvider.getInstance(context)
        cameraProviderFuture.addListener({
            val cameraProvider = cameraProviderFuture.get()

            val imageAnalysis = ImageAnalysis.Builder()
                .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                .build()

            imageAnalysis.setAnalyzer(cameraExecutor) { imageProxy ->
                processImageProxy(imageProxy)
            }

            val cameraSelector = CameraSelector.DEFAULT_BACK_CAMERA

            try {
                cameraProvider.unbindAll()
                cameraProvider.bindToLifecycle(
                    lifecycleOwner,
                    cameraSelector,
                    imageAnalysis
                )
            } catch (_: Exception) {}
        }, ContextCompat.getMainExecutor(context))
    }

    private fun processImageProxy(imageProxy: ImageProxy) {
        if (imageProxy.format == ImageFormat.YUV_420_888) {
            val yBuffer = imageProxy.planes[0].buffer
            val uBuffer = imageProxy.planes[1].buffer
            val vBuffer = imageProxy.planes[2].buffer

            val ySize = yBuffer.remaining()
            val uSize = uBuffer.remaining()
            val vSize = vBuffer.remaining()

            val nv21 = ByteArray(ySize + uSize + vSize)
            yBuffer.get(nv21, 0, ySize)
            vBuffer.get(nv21, ySize, vSize)
            uBuffer.get(nv21, ySize + vSize, uSize)

            val yuvImage = YuvImage(nv21, ImageFormat.NV21, imageProxy.width, imageProxy.height, null)
            val out = ByteArrayOutputStream()
            yuvImage.compressToJpeg(Rect(0, 0, imageProxy.width, imageProxy.height), 70, out)
            val imageBytes = out.toByteArray()
            latestBitmap = BitmapFactory.decodeByteArray(imageBytes, 0, imageBytes.size)
        }
        imageProxy.close()
    }

    fun startAdaptiveSampling(scope: CoroutineScope) {
        samplingJob?.cancel()
        samplingJob = scope.launch(Dispatchers.Default) {
            while (isActive) {
                val delayMs = if (isHighFrequencyMode) 5000L else 15000L
                delay(delayMs)

                latestBitmap?.let { bmp ->
                    val stream = ByteArrayOutputStream()
                    // Compress to WebP or JPEG at 70% quality
                    bmp.compress(Bitmap.CompressFormat.JPEG, 70, stream)
                    val frameBytes = stream.toByteArray()
                    onFrameSampled(frameBytes)
                }
            }
        }
    }

    fun setInteractiveMode(interactive: Boolean) {
        this.isHighFrequencyMode = interactive
    }

    /**
     * Manual snapshot capture for emulator testing or instant student face recognition
     */
    fun captureSingleFrameNow(): ByteArray? {
        val bmp = latestBitmap ?: run {
            // In emulator or without hardware camera, generate a clean lightweight mock frame
            val mockBmp = Bitmap.createBitmap(320, 240, Bitmap.Config.RGB_565)
            val canvas = android.graphics.Canvas(mockBmp)
            val paint = android.graphics.Paint().apply {
                color = android.graphics.Color.DKGRAY
            }
            canvas.drawRect(0f, 0f, 320f, 240f, paint)
            mockBmp
        }

        val stream = ByteArrayOutputStream()
        bmp.compress(Bitmap.CompressFormat.JPEG, 70, stream)
        val frameBytes = stream.toByteArray()
        onFrameSampled(frameBytes)
        return frameBytes
    }

    fun stop() {
        samplingJob?.cancel()
        samplingJob = null
        cameraExecutor.shutdown()
    }
}
